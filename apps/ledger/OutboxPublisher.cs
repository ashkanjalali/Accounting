using Accounting.Contracts;
using Confluent.Kafka;
using Microsoft.EntityFrameworkCore;

public sealed class OutboxPublisher(IServiceScopeFactory scopes, IConfiguration config, ILogger<OutboxPublisher> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        using var producer = new ProducerBuilder<string,string>(new ProducerConfig {
            BootstrapServers=config["Kafka"], EnableIdempotence=true, MessageTimeoutMs=10000
        }).Build();
        while (!ct.IsCancellationRequested)
        {
            try
            {
                using var scope = scopes.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<LedgerDb>();
                await using var tx = await db.Database.BeginTransactionAsync(ct);
                var batch = await db.Outbox.FromSqlRaw("SELECT * FROM \"Outbox\" ORDER BY \"Id\" LIMIT 50 FOR UPDATE SKIP LOCKED").ToListAsync(ct);
                await Task.WhenAll(batch.Select(row => producer.ProduceAsync(Streams.Journal,
                    new Message<string,string> { Key=row.Id.ToString(), Value=row.Payload },ct)));
                db.Outbox.RemoveRange(batch);
                await db.SaveChangesAsync(ct);
                await tx.CommitAsync(ct);
                if (batch.Count == 0) await Task.Delay(350,ct);
            }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                log.LogWarning(ex,"Journal delivery delayed");
                await Task.Delay(2000,ct);
            }
        }
    }
}
