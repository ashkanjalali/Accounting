using Accounting.Contracts;
using Accounting.Rpc;
using Dapper;
using Grpc.Core;
using Grpc.Net.Client;
using Npgsql;
using System.Globalization;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(NpgsqlDataSource.Create(builder.Configuration.GetConnectionString("Database")!));
builder.Services.AddSingleton(_ => GrpcChannel.ForAddress(builder.Configuration["Ledger"]!));
builder.Services.AddSingleton(sp => new Ledger.LedgerClient(sp.GetRequiredService<GrpcChannel>()));
builder.Services.AddHostedService<ProjectionWorker>();
var app = builder.Build();
var source = app.Services.GetRequiredService<NpgsqlDataSource>();
await using (var setup = await source.OpenConnectionAsync())
    await setup.ExecuteAsync("""
        CREATE TABLE IF NOT EXISTS applied (journal bigint PRIMARY KEY);
        CREATE TABLE IF NOT EXISTS turnover (
          month date NOT NULL, account text NOT NULL, debit numeric NOT NULL, credit numeric NOT NULL,
          PRIMARY KEY (month, account));
        """);

app.Use(async (http,next) => {
    try { await next(); }
    catch (RpcException e) when (!http.Response.HasStarted) {
        http.Response.StatusCode = e.StatusCode switch {
            StatusCode.InvalidArgument => 400, StatusCode.AlreadyExists => 409, _ => 503 };
        await http.Response.WriteAsJsonAsync(new {error=http.Response.StatusCode == 503 ? "Ledger unavailable. Retry with the same request ID." : e.Status.Detail});
    }
});
app.MapGet("/api/accounts", async (Ledger.LedgerClient client, CancellationToken ct) =>
    (await client.AccountsAsync(new Empty(),deadline:DateTime.UtcNow.AddSeconds(8),cancellationToken:ct)).Items
        .Select(x => new {x.Code,x.Name,x.Category}));
app.MapPost("/api/accounts", async (NewAccount input, Ledger.LedgerClient client, CancellationToken ct) => {
    var account = new Account { Code=input.Code??"", Name=input.Name??"", Category=input.Category??"" };
    await client.CreateAccountAsync(account,deadline:DateTime.UtcNow.AddSeconds(8),cancellationToken:ct);
    return Results.Ok(new {account.Code,account.Name,account.Category});
});
app.MapPost("/api/journals", async (Draft draft, Ledger.LedgerClient client,CancellationToken ct) => {
    if (draft.Lines == null || draft.Lines.Length > 64 || draft.Lines.Any(x => x is null))
        return Results.BadRequest(new {error="Enter 2 to 64 journal lines."});
    var cmd = new PostRequest {RequestId=draft.RequestId??"",Date=draft.Date??"",Memo=draft.Memo??""};
    cmd.Lines.AddRange(draft.Lines.Select(x => new Posting {Account=x.Account??"",Debit=x.Debit,Credit=x.Credit}));
    var reply = await client.PostAsync(cmd,deadline:DateTime.UtcNow.AddSeconds(12),cancellationToken:ct);
    return Results.Ok(new {number=reply.Number.ToString()});
});
app.MapGet("/api/journals",async (long? before, Ledger.LedgerClient client,CancellationToken ct) =>
    (await client.JournalAsync(new PageRequest {Before=before??0},deadline:DateTime.UtcNow.AddSeconds(8),cancellationToken:ct))
    .Entries.Select(x => new {number=x.Number.ToString(),x.Date,x.Memo,lines=x.Lines.Select(l=>new {l.Account,l.Debit,l.Credit})}));
app.MapGet("/api/trial-balance",async (string month,NpgsqlDataSource data,CancellationToken ct) => {
    if (!DateOnly.TryParseExact(month+"-01","yyyy-MM-dd",CultureInfo.InvariantCulture,DateTimeStyles.None,out var cutoff))
        return Results.BadRequest(new {error="Use YYYY-MM."});
    await using var db = await data.OpenConnectionAsync(ct);
    var rows = await db.QueryAsync<Balance>(new CommandDefinition("""
        SELECT account, SUM(debit)::text AS Debit, SUM(credit)::text AS Credit,
            COALESCE(SUM(debit) FILTER (WHERE month=@Cutoff),0)::text AS PeriodDebit,
            COALESCE(SUM(credit) FILTER (WHERE month=@Cutoff),0)::text AS PeriodCredit
        FROM turnover WHERE month <= @Cutoff GROUP BY account ORDER BY account
        """,new {Cutoff=cutoff.ToDateTime(TimeOnly.MinValue)},cancellationToken:ct));
    return Results.Ok(rows);
});
app.Run();

public sealed record NewAccount(string? Code,string? Name,string? Category);
public sealed record Draft(string? RequestId,string? Date,string? Memo,JournalLine[]? Lines);
public sealed class Balance
{
    public string Account {get;set;} = "";
    public string Debit {get;set;} = "0";
    public string Credit {get;set;} = "0";
    public string PeriodDebit {get;set;} = "0";
    public string PeriodCredit {get;set;} = "0";
}
