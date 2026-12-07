namespace Accounting.Contracts;

public sealed record JournalLine(string Account, long Debit, long Credit);
public sealed record JournalPosted(long Number, DateOnly Date, string Memo, JournalLine[] Lines);
public static class Streams
{
    public const string Journal = "accounting.journal-posted.v1";
}
