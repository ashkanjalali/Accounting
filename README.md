# Ledger House | AJF Accounting

A single-entity EUR general ledger built with the licensed AJF UI 1.3.0 components, an Nx workspace and two ASP.NET Core services. The finance workspace includes a chart of accounts, a multi-line journal editor, journal history, trial balance, income statement and balance sheet.

## Start on Windows

Install Docker Desktop with Linux containers. The initial build downloads container images, NuGet packages and npm packages. Extract this project, open PowerShell in its root and run the following command with the path to your existing AJF owner archive.

```powershell
.\tools\start.ps1 -OwnerZip "$env:USERPROFILE\Downloads\AJF-Complete-Owner(1).zip"
```

Open **http://localhost:8080** when the containers are running. The PowerShell script restores the signed build and runtime grants from your archive into Git-ignored paths. The web build uses it as a BuildKit secret. The repository includes the public verifier and framework notices. Keep the owner grant in your private workspace. Renew the signed grants with the AJF owner when their term ends.

On Linux or macOS, from the project root:

```sh
mkdir -p owner-local deploy/public
unzip -p "/path/to/AJF-Complete-Owner(1).zip" AJF-Framework/owner-local/build-grant.json > owner-local/build-grant.json
unzip -p "/path/to/AJF-Complete-Owner(1).zip" AJF-Framework/deploy/public/ajf-license.json > deploy/public/ajf-license.json
docker compose up --build -d
```

Use `docker compose ps` to see startup status and `docker compose logs ledger reports` to inspect service failures. Stop with `docker compose down`. Named volumes retain both databases and broker data.

## First posting

1. Choose **New journal**, leave **Manual journal** selected and use today's posting date.
2. Enter **Opening capital** as the memo. Debit account **1000 · Bank** by **1,000.00** and credit **3000 · Owner capital** by the same amount. Type `1000.00` in the amount fields.
3. Post and expand the journal to inspect its lines. The journal appears when the ledger transaction commits.
4. Open **Trial balance**, select the posting month, then use **Refresh** after event delivery. Both sides should total EUR 1,000. The balance sheet should show EUR 1,000 of assets and equity. Net income should be zero.
5. For a sale on credit select **Issue sales invoice**. It selects receivables and revenue. **Receive customer payment** selects bank and receivables. Supplier bill and payment templates follow the same posting workflow. These templates record the accounting entry. Invoice documents, aging and payment processing are outside this edition.

Create additional four-digit accounts under **Chart of accounts**. Expand journals to inspect individual lines. The trial balance exports closing balances to CSV. Financial statements use the selected month, while the journal lists posting sequence across dates. Post a compensating journal and reference the original number in its memo to correct an entry. Posted journals are immutable through the API.

## Service boundaries

| Project | Responsibility | Storage and communication |
| --- | --- | --- |
| apps/web | Responsive AJF workspace, theme selector, grids, journal drafts and report export | Same-origin JSON API through Nginx |
| apps/ledger | Authoritative accounts, journal validation, idempotency and transactional outbox | EF Core and its own PostgreSQL database. HTTP/2 gRPC for commands and journal queries |
| apps/reports | HTTP facade and reporting projection | Pooled gRPC channel to Ledger. Kafka consumer. Dapper over its own PostgreSQL database |
| libs/contracts | gRPC service definitions and version-one event model | Shared at compile time |
| libs/ui | Original AJF web components, theme assets and client license verifier | Registered through the framework's signed startup routine |

A post carries a request UUID. The ledger records integer cents, checks that debit and credit totals agree, validates account codes and commits the header, lines and outgoing event together. A retried UUID returns its original journal number. Reusing the UUID with changed content produces HTTP 409.

The publisher locks pending outbox rows in batches and deletes them after Kafka acknowledgement. A crash can repeat a message. The reporting service records the journal number and updates monthly totals in one database transaction before committing its Kafka offset. Duplicate deliveries leave balances unchanged. A broker outage delays statements. The journal remains the authoritative posting record.

## Read performance

- Journal history uses a descending primary-key cursor with 25 entries per request. Expand a row to render its AJF detail grid.
- Trial balances read monthly account aggregates. Transaction volume within an existing account-month does not increase the number of rows scanned by that report.
- Overview requests independent data concurrently, reuses the loaded chart of accounts and ignores responses from superseded views. Refresh reloads the chart.
- A single gRPC channel and Npgsql connection pool serve repeated requests. Static and JSON responses use Nginx compression where supported.

## Development and verification

Use Node 22.12+ in the 22.x line and the .NET 10 SDK for local builds. From the project root, after extracting both grants:

```sh
npm ci
npm test
npm run build
npx nx show projects
```

With the stack running, `npm run smoke` posts a real test transaction. Use a disposable, idle database. It checks rejection of unbalanced entries, concurrent idempotent retries, conflicting UUIDs, journal visibility and eventual Kafka delivery into the trial balance.

| HTTP endpoint | Use |
| --- | --- |
| GET /api/accounts | Ordered chart of accounts |
| POST /api/accounts | Create a four-digit account with code, name and category |
| POST /api/journals | Post requestId, date, memo and lines with account, debit and credit in integer cents |
| GET /api/journals?before=100 | Next page with journal numbers smaller than 100. Omit before for the first page |
| GET /api/trial-balance?month=2026-12 | Cumulative and monthly debit and credit totals per active account, encoded as strings of cents |

The Compose deployment is for local single-user operation. It binds the gateway to loopback and uses development database credentials. The AJF license verifies framework entitlement. Multi-user authentication, role approvals, period locking, tax filing and backup operations require separate implementation before shared financial use. Initial schema creation targets fresh databases. PostgreSQL schema upgrades need versioned migrations for existing installations.
