import { runGeoAudit } from '../workers/automation-worker/src/geo-audit';

const baseUrl = process.argv[2] || 'https://hairurbane.com';
const report = await runGeoAudit({ baseUrl });
console.log(`GEO audit ${baseUrl}`);
console.log(JSON.stringify(report.summary, null, 2));
for (const target of report.targets) {
  const failures = target.checks.filter((check) => check.status !== 'pass');
  if (failures.length) {
    console.log(`\n${target.url}`);
    for (const failure of failures) {
      console.log(`  - ${failure.id} [${failure.status}] ${failure.recommendation || ''}`);
    }
  }
}
process.exit(report.summary.fail > 0 ? 1 : 0);
