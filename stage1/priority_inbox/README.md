# Priority Inbox - Stage 1

This project implements the Stage 1 priority inbox for campus notifications.

## Requirements
- Node.js (>= 18)
- TypeScript

## Setup
```bash
npm install
```

## Logging Middleware
A custom logging adapter shim (`src/logging_adapter.ts`) is used for all runtime logs. It logs both to the console (`stderr`) and to timestamped files within the `logs/` directory.

## Running the Application
The `fetchNotifications.ts` script fetches notifications and outputs strictly the top-10 list in JSON format to stdout, saving the results to a file. It uses exit code `0` on success and `1` on failure.

**To run with simulated data (without API access):**
```bash
npx ts-node src/fetchNotifications.ts --simulate --top 10 --out top10.json > top10.json
```

**To simulate streaming batches:**
```bash
npx ts-node src/simulateStream.ts
```
This generates `top10_snapshot_1.json`, `top10_snapshot_2.json`, etc., in the root directory.

## Testing
Run unit tests with deterministic timestamps and streaming updates checking using Jest:
```bash
npx jest --testRegex "test_priority.ts$" > test_output.txt
```

## Artifacts Location
- Final JSON: `top10.json`
- Snapshots: `top10_snapshot_X.json`
- Test Output: `test_output.txt`
- Logs: `logs/run_TIMESTAMP.log`
- Design Doc: `Notification_System_Design.md`
