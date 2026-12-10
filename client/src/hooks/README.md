# hooks/

Client-side React hooks that are shared by more than one component.

- Name files `useSomething.ts` and export a single named hook.
- A hook that talks to the API must call `services/`, not `fetch` directly.
- A hook used by one component stays next to that component.
