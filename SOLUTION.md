# SOLUTION.md

## Approach & Trade-offs

### Backend
- **Blocking I/O**: Refactored all synchronous `fs.readFileSync`/`fs.writeFileSync` to async versions for non-blocking performance.
- **Stats Caching**: `/api/stats` now caches results and updates on file changes, reducing CPU load and improving response time.
- **Pagination & Search**: `/api/items` supports `page`, `limit`, and `q` for efficient server-side pagination and search.
- **Testing**: Added Jest unit tests for items routes, covering happy path and error cases.

### Frontend
- **Memory Leak**: Used `AbortController` to cancel fetch requests if the component unmounts, preventing memory leaks.
- **Pagination & Search**: UI supports paginated list and server-side search, with controls for navigation and input.
- **Virtualization**: Integrated `react-window` for efficient rendering of large lists.
- **UI/UX Polish**: Improved styling, accessibility, and added skeleton loading states for better user experience.

### Trade-offs
- **In-memory cache** for stats is simple and fast, but not distributed. For scale, consider Redis or similar.
- **Pagination** is handled in-memory; for very large datasets, a database would be preferable.
- **Virtualization** is client-side only; server still sends up to `limit` items per page.
- **Error handling** is robust for main flows, but payload validation is still a TODO for POST `/api/items`.

## How to Test
- Run `npm test` in both `backend` and `frontend` for unit tests.
- Start backend and frontend, verify pagination, search, and smooth scrolling for large lists.
- Try unmounting the items page during a slow network to confirm no memory leak.
