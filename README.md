# Portfolio

My frontend projects in one repository. Each one has its own purpose and its own look. They share the strict setup underneath: lint rules, TypeScript options, tests and CI.

Auf Deutsch: [README.de.md](README.de.md)

**Try them in the browser:** https://abdelkarimmtit.github.io/portfolio-monorepo/

## Projects

| Project                     | What it is                                                                                         |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| [Kanban](apps/kanban-board) | Task boards for the keyboard, with list, calendar, filters and undo. React, TypeScript, IndexedDB. |

## Run them yourself

You need Node 22.22 or newer. `corepack enable` provides pnpm.

```sh
git clone https://github.com/AbdelkarimMtit/portfolio-monorepo.git
cd portfolio-monorepo
pnpm install
pnpm --filter kanban-board dev
```

For another project, use the name of its folder in [`apps`](apps). Each has a README with its decisions and limits.

## How it is organised

| Path                                   | Content                                                               |
| -------------------------------------- | --------------------------------------------------------------------- |
| [`apps`](apps)                         | One folder for each project                                           |
| [`packages/tooling`](packages/tooling) | Shared ESLint, TypeScript and Prettier setup, tested against fixtures |
| [`scripts`](scripts)                   | Collects the finished apps into one site                              |
| [`CLAUDE.md`](CLAUDE.md)               | The rules that all the code follows                                   |

## Checks

`pnpm check` runs what CI runs: format, duplication, lint, types, tests, build and end-to-end tests. CI also scans the history for secrets.

## License

[MIT](LICENSE)
