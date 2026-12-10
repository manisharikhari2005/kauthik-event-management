# components/

Reusable React components. No page-specific markup lives here.

```
components/
  ui/       Primitive, style-only components (Button, Input, Modal, Badge).
  layout/   Structural chrome (Header, Footer, Shell, Sidebar).
  <feature>/ Feature components, grouped by domain (events/, registrations/, auth/).
```

Rules:

- One component per file, named in PascalCase, exported as a named export.
- Components must not call `fetch` directly. They use `services/` or a hook.
- Server Components by default. Add `"use client"` only when state,
  effects or browser APIs are needed.
