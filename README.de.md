# Portfolio

Meine Frontend-Projekte in einem Repository. Jedes hat seinen eigenen Zweck und sein eigenes Aussehen. Gemeinsam ist ihnen die strenge Grundlage: Lint-Regeln, TypeScript-Optionen, Tests und CI.

In English: [README.md](README.md)

**Im Browser ausprobieren:** https://abdelkarimmtit.github.io/portfolio-monorepo/

## Selbst starten

Sie brauchen Node 22.22 oder neuer. `corepack enable` stellt pnpm bereit.

```sh
git clone https://github.com/AbdelkarimMtit/portfolio-monorepo.git
cd portfolio-monorepo
pnpm install
pnpm --filter <projekt> dev
```

`<projekt>` ist der Name eines Ordners in [`apps`](apps). Jeder enthält eine README mit Entscheidungen und Grenzen.

## Prüfungen

`pnpm check` führt dasselbe aus wie die CI: Format, Duplikate, Lint, Typen, Tests, Build und End-to-End-Tests. Die CI sucht zusätzlich in der Historie nach Geheimnissen.

## Lizenz

[MIT](LICENSE)
