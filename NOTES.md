# Flux-State Development Notes & Backlog

## Observations & Minor Logs
- Node 25 emits `[DEP0060] DeprecationWarning: The util._extend API is deprecated` from legacy `nodemon`/`concurrently` packages. (Harmless runtime notice).
- Large bundled chunks warning in Vite build (~2.2MB index bundle); can be optimized with code-splitting dynamic imports in a future pass.
