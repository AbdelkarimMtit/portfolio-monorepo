# Portfolio

Meine Frontend-Projekte in einem Repository. Jedes hat seinen eigenen Zweck und sein eigenes Aussehen. Gemeinsam ist ihnen die strenge Grundlage: Lint-Regeln, TypeScript-Optionen, Tests und CI.

In English: [README.md](README.md)

**Im Browser ausprobieren:** https://abdelkarimmtit.github.io/portfolio-monorepo/

## Projekte

| Projekt                                  | Was es ist                                                                                                   |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [Kanban](apps/kanban-board/README.de.md) | Aufgaben-Boards für die Tastatur, mit Liste, Kalender, Filtern und Rückgängig. React, TypeScript, IndexedDB. |

## Selbst starten

Sie brauchen Node 22.22 oder neuer. `corepack enable` stellt pnpm bereit.

```sh
git clone https://github.com/AbdelkarimMtit/portfolio-monorepo.git
cd portfolio-monorepo
pnpm install
pnpm --filter kanban-board dev
```

Für ein anderes Projekt setzen Sie den Namen seines Ordners in [`apps`](apps) ein. Jeder enthält eine README mit Entscheidungen und Grenzen.

## Prüfungen

`pnpm check` führt dasselbe aus wie die CI: Format, Duplikate, Lint, Typen, Tests, Build und End-to-End-Tests. Die CI sucht zusätzlich in der Historie nach Geheimnissen.

## Lizenz

[MIT](LICENSE)
