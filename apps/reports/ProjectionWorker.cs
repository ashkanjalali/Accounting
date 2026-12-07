using Accounting.Contracts;
using Confluent.Kafka;
using Dapper;
using Npgsql;
using System.Text.Json;

public sealed class ProjectionWorker(NpgsqlDataSource data,IConfiguration config,ILogger<ProjectionWorker> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try
            {
                using var consumer = new ConsumerBuilder<string,string>(new ConsumerConfig {
                    BootstrapServers=config["Kafka"], GroupId="accounting-turnover-v1",
                    EnableAutoCommit=false, EnableAutoOffsetStore=false, AutoOffsetReset=AutoOffsetReset.Earliest
                }).Build();
                consumer.Subscribe(Streams.Journal);
                try
                {
                    while (!ct.IsCancellationRequested)
                    {
                        var message = consumer.Consume(ct);
                        var entry = JsonSerializer.Deserialize<JournalPosted>(message.Message.Value)
                            ?? throw new InvalidDataException("Empty journal event");
                        await Apply(entry,ct);
                        consumer.Commit(message);
                    }
                }
                finally { consumer.Close(); }
            }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                log.LogWarning(ex,"Projection paused. Resuming at the committed offset");
                await Task.Delay(2000,ct);
            }
        }
    }

    private async Task Apply(JournalPosted entry,CancellationToken ct)
    {
        await using var db = await data.OpenConnectionAsync(ct);
        await using var tx = await db.BeginTransactionAsync(ct);
        var inserted = await db.ExecuteAsync(new CommandDefinition(
            "INSERT INTO applied(journal) VALUES (@Number) ON CONFLICT DO NOTHING",new {entry.Number},tx,cancellationToken:ct));
        if (inserted == 1)
        {
            var month = new DateTime(entry.Date.Year,entry.Date.Month,1);
            foreach (var group in entry.Lines.GroupBy(x => x.Account).OrderBy(g => g.Key))
                await db.ExecuteAsync(new CommandDefinition("""
                    INSERT INTO turnover(month,account,debit,credit) VALUES (@month,@account,@debit,@credit)
                    ON CONFLICT(month,account) DO UPDATE SET debit=turnover.debit+excluded.debit,
                        credit=turnover.credit+excluded.credit
                    """,new {month,account=group.Key,debit=group.Sum(x=>x.Debit),credit=group.Sum(x=>x.Credit)},tx,cancellationToken:ct));
        }
        await tx.CommitAsync(ct);
    }
}
