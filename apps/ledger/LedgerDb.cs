using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

public sealed class LedgerDb(DbContextOptions<LedgerDb> options) : DbContext(options)
{
    public DbSet<Entry> Entries => Set<Entry>();
    public DbSet<AccountRow> Accounts => Set<AccountRow>();
    public DbSet<OutboxRow> Outbox => Set<OutboxRow>();

    protected override void OnModelCreating(ModelBuilder m)
    {
        m.Entity<Entry>().HasIndex(x => x.RequestId).IsUnique();
        m.Entity<EntryLine>().HasOne<AccountRow>().WithMany().HasForeignKey(x => x.Account);
        m.Entity<EntryLine>().ToTable(t => t.HasCheckConstraint("positive_side",
            "(\"Debit\" > 0 AND \"Credit\" = 0) OR (\"Credit\" > 0 AND \"Debit\" = 0)"));
        m.Entity<AccountRow>().HasData(
            new AccountRow("1000","Bank","Asset"), new AccountRow("1100","Receivables","Asset"),
            new AccountRow("2000","Payables","Liability"), new AccountRow("3000","Owner capital","Equity"),
            new AccountRow("4000","Service revenue","Revenue"), new AccountRow("5000","Operating expense","Expense"));
    }
}
public sealed record AccountRow([property:Key] string Code, string Name, string Category);
public sealed class Entry
{
    [Key] public long Number { get; set; }
    public Guid RequestId { get; set; }
    public required string Fingerprint { get; set; }
    public DateOnly Date { get; set; }
    public required string Memo { get; set; }
    public List<EntryLine> Lines { get; set; } = [];
}
public sealed class EntryLine
{
    public long Id { get; set; }
    public required string Account { get; set; }
    public long Debit { get; set; }
    public long Credit { get; set; }
}
public sealed class OutboxRow
{
    [Key] public long Id { get; set; }
    public required string Payload { get; set; }
}
