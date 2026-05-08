# Stage 1

## Problem Summary and Deliverables
The Campus Notifications system requires a priority-based inbox that dynamically maintains the top-10 unread notifications. We need to fetch notifications from an evaluation API, calculate their priority using specific weights, and simulate a real-time stream of incoming notifications. Key deliverables include the fetching logic, the streaming min-heap algorithm, unit tests, logging integration, and this design document.

## Algorithm Explanation
The core logic determines priority based on two factors: type weight and timestamp. 
- **Weights**: Placement = 3, Result = 2, Event = 1.
- **Tie-breaker**: If weights are equal, the more recent notification (newer timestamp) takes precedence.

To efficiently maintain the top 10 notifications across a potentially unbounded stream of data, we use a **Min-Heap**.

## Why Min-Heap and Complexity Analysis
A min-heap is ideal for maintaining the top $k$ items. We store exactly $k=10$ elements in the heap, where the root is always the *lowest* priority notification among the top 10.
- When a new notification arrives, if its priority is higher than the root's, we pop the root and push the new notification. 
- **Time Complexity**: $O(N \log k)$ where $N$ is the total number of notifications processed. For each notification, updating the heap takes $O(\log k)$. Since $k=10$ is constant, this effectively becomes $O(N)$ making it highly scalable for streaming data.
- **Space Complexity**: $O(k)$ since we only ever store $k$ notifications in memory at any given time.

## Streaming Updates Explanation
The `simulateStream.ts` script demonstrates how the system handles live incoming notifications. It first populates the heap with an initial batch, then injects 3 smaller simulated batches. The heap incrementally updates, shifting out lower-priority items when higher-priority ones arrive, avoiding the need to sort the entire dataset from scratch on every update.

## Logging Integration
All runtime logging uses a deterministic `logging_adapter.ts` shim. This adapter ensures logs are cleanly formatted with timestamps and output to both `console.error` and a persistent file in the `logs/` directory.

## Running the Application
Ensure you have `Node.js` installed and dependencies loaded via `npm install`.

- **Fetch Notifications**: 
  `npx ts-node src/fetchNotifications.ts --simulate > top10.json`
- **Simulate Streaming**: 
  `npx ts-node src/simulateStream.ts`
- **Run Tests**: 
  `npx jest --testRegex "test_priority.ts$"`

Outputs are saved in the `logs/` folder and `top10.json` in the root.

## Assumptions and Edge Cases
- **Timestamp Format**: We assume ISO 8601 strings, parsed in UTC to ensure deterministic comparisons.
- **401/403 Handling**: The fetcher handles authentication errors by saving the full response to `API_error.txt`.
- **Rate Limits**: Simulated delays or retry mechanisms would be needed for production if the API enforces rate limits.

## Stage 2: Frontend Architecture
Implemented a Next.js + React UI using Material UI components. The min-heap logic was moved to a React hook useNotifications.ts which handles priority logic (O(N log k)), type filtering, and persisting viewedIDs to localStorage. The UI supports viewing Top-N priority messages with instant updates via the processStream function.
