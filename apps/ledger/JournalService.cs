using System.Globalization;
using System.Security.Cryptography;
using System.Text.Json;
using Accounting.Contracts;
using Accounting.Rpc;
using Google.Protobuf;
using Grpc.Core;
using Microsoft.EntityFrameworkCore;
using Npgsql;

public sealed class JournalService(LedgerDb db) : Ledger.LedgerBase
{
    public override async Task<Account> CreateAccount(Account input, ServerCallContext context)
    {
        input.Name = input.Name.Trim();
        if (input.Code.Length != 4 || !input.Code.All(char.IsAsciiDigit) || input.Name.Length is < 1 or > 80 ||
            input.Category is not ("Asset" or "Liability" or "Equity" or "Revenue" or "Expense"))
            throw Invalid("Use a four-digit code, an account name and a valid classification.");
        db.Accounts.Add(new AccountRow(input.Code,input.Name,input.Category));
        try { await db.SaveChangesAsync(context.CancellationToken); }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState:"23505" })
        {
            throw new RpcException(new Status(StatusCode.AlreadyExists,"This account code already exists."));
        }
        return input;
    }

    public override async Task<AccountList> Accounts(Empty request, ServerCallContext context)
    {
        var accounts = await db.Accounts.AsNoTracking().OrderBy(x => x.Code).ToListAsync(context.CancellationToken);
        var result = new AccountList();
        result.Items.AddRange(accounts.Select(x => new Account { Code=x.Code, Name=x.Name, Category=x.Category }));
        return result;
    }

    public override async Task<Receipt> Post(PostRequest request, ServerCallContext context)
    {
        var ct = context.CancellationToken;
        if (!Guid.TryParse(request.RequestId, out var key) || key == Guid.Empty ||
            !DateOnly.TryParseExact(request.Date, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date))
            throw Invalid("Supply a request ID and a valid accounting date.");
        request.Memo = request.Memo.Trim();
        if (request.Memo.Length is < 1 or > 160 || request.Lines.Count is < 2 or > 64)
            throw Invalid("Enter a memo and between 2 and 64 lines.");
        const long max = 99_999_999_999;
        if (request.Lines.Any(x => x.Debit < 0 || x.Credit < 0 || x.Debit > max || x.Credit > max ||
                (x.Debit == 0) == (x.Credit == 0)) ||
            request.Lines.Sum(x => x.Debit) != request.Lines.Sum(x => x.Credit))
            throw Invalid("Each line needs one positive side. Total debits and credits must match.");
        var codes = request.Lines.Select(x => x.Account).Distinct().ToArray();
        if (codes.Length < 2 || await db.Accounts.CountAsync(x => codes.Contains(x.Code), ct) != codes.Length)
            throw Invalid("Use at least two distinct accounts from the chart.");
        request.RequestId = key.ToString();
        var fingerprint = Convert.ToHexString(SHA256.HashData(request.ToByteArray()));
        var existing = await Replay(key, fingerprint, ct);
        if (existing != null) return existing;

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        var entry = new Entry { RequestId=key, Date=date, Memo=request.Memo, Fingerprint=fingerprint,
            Lines=request.Lines.Select(x => new EntryLine { Account=x.Account, Debit=x.Debit, Credit=x.Credit }).ToList() };
        db.Entries.Add(entry);
        try
        {
            await db.SaveChangesAsync(ct);
            var posted = new JournalPosted(entry.Number, date, entry.Memo,
                entry.Lines.Select(x => new JournalLine(x.Account, x.Debit, x.Credit)).ToArray());
            db.Outbox.Add(new OutboxRow { Payload=JsonSerializer.Serialize(posted) });
            await db.SaveChangesAsync(ct);
            await tx.CommitAsync(ct);
            return new Receipt { Number=entry.Number };
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState:"23505" })
        {
            await tx.RollbackAsync(ct);
            db.ChangeTracker.Clear();
            return await Replay(key, fingerprint, ct) ?? throw new RpcException(new Status(StatusCode.Aborted,"Retry posting."));
        }
    }

    private async Task<Receipt?> Replay(Guid key, string fingerprint, CancellationToken ct)
    {
        var match = await db.Entries.AsNoTracking().Where(x => x.RequestId == key)
            .Select(x => new {x.Number,x.Fingerprint}).SingleOrDefaultAsync(ct);
        if (match == null) return null;
        if (match.Fingerprint != fingerprint)
            throw new RpcException(new Status(StatusCode.AlreadyExists,"This request ID belongs to another journal."));
        return new Receipt { Number=match.Number };
    }

    public override async Task<JournalPage> Journal(PageRequest request, ServerCallContext context)
    {
        var page = await db.Entries.AsNoTracking().Where(x => request.Before == 0 || x.Number < request.Before)
            .OrderByDescending(x => x.Number).Take(25).Include(x => x.Lines).ToListAsync(context.CancellationToken);
        var result = new JournalPage();
        foreach (var e in page)
        {
            var row = new JournalEntry { Number=e.Number, Date=e.Date.ToString("yyyy-MM-dd",CultureInfo.InvariantCulture), Memo=e.Memo };
            row.Lines.AddRange(e.Lines.OrderBy(x => x.Id).Select(x => new Posting { Account=x.Account, Debit=x.Debit, Credit=x.Credit }));
            result.Entries.Add(row);
        }
        return result;
    }

    private static RpcException Invalid(string message) => new(new Status(StatusCode.InvalidArgument,message));
}
