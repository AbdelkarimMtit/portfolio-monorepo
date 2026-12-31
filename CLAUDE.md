# Rules

One pnpm monorepo. `apps/*` are independent projects, `packages/*` is what they share.

## Projects

- Each app has its own interface: components, colours, type and motion. No app imports the interface of another.
- Each app has a `DESIGN.md`, written before its code, and a `README.md` with a `README.de.md`.
- Code without a look moves to `packages/` when a second app needs it, not before.
- An app joins the public site with a `portfolio` entry in its `package.json` (see `scripts/apps.js`). Its build goes to `dist` and must work under any path, so Vite uses `base: './'`.
- Versions used by more than one app live in the catalog in `pnpm-workspace.yaml`.

## Code

- Code, commits and docs in English. Interfaces in German and English, with no loose text in components.
- Folders by feature: `src/features/<name>` with an `index.ts`. Other features import only that index. `src/shared` never imports features.
- The second copy of a business rule becomes a helper, hook or component. Code that only looks alike stays apart.
- Helpers are pure, named after what they do, and tested. No generic `utils.ts`. Prefer the platform, such as `Intl`.
- TypeScript strict. No `any`, no `@ts-ignore`. Validate everything from outside with Zod.
- Money is an integer number of cents.
- Components show, hooks coordinate, helpers calculate. No state for what can be calculated. `useEffect` only to synchronise with something outside React.
- Every screen handles loading, error, empty and success.
- Everything works with the keyboard, with a visible focus and WCAG 2.2 AA contrast. Check 360, 768 and 1280 px.
- Never two libraries for the same job.

## Tests

- No feature without tests. Test behaviour, not internals. Never skip a test to get a green build.
- Unit and component tests with Vitest and Testing Library, 90% coverage for helpers and rules. Playwright with axe for the main flows.
- Network calls are simulated with MSW. CI never depends on an outside API.
- `pnpm check` must pass before a merge.

## Git and safety

- One branch and one pull request for each feature. Conventional Commits. Merge only with green CI.
- No secrets, no personal data from the CV, no customer data or code from an employer.
- Credit third-party code and assets in the `THIRD_PARTY_NOTICES.md` of the app that uses them.
- Visual effects load after the content, respect `prefers-reduced-motion` and have a static fallback.
