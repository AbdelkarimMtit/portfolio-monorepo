# Kanban

Task boards for the desktop and the phone. Everything also works from the keyboard. Everything is saved in the browser, so there is no account and no server.

Auf Deutsch: [README.de.md](README.de.md)

**Try it:** https://abdelkarimmtit.github.io/portfolio-monorepo/kanban-board/

![A board with four columns of an example project](docs/board.png)

## What it does

- Several boards, each with its own columns, labels and card numbers such as `WEB-12`
- Three views of the same cards: board, sortable list and calendar
- People on cards, and rows by person or priority: drag a card to another row to hand it over
- Dependencies: a card names what blocks it, and says so when it is finished too early
- Templates for cards and for whole boards
- Metrics from the path of each card: time per card, cards done per week and the column where work gets stuck
- Cards with description, priority, due date, labels, checklist, comments and history
- Card limits for columns, with a warning when a column gets too full
- An archive, and undo and redo for the last 100 changes, also for deleted boards
- Filters such as `label:bug priority:high due:week`, typed or picked from a menu
- Drag and drop with mouse and touch, single keys, and a command list (`Ctrl+K`)
- Export and import as JSON, two open tabs that stay in step
- German and English, dark and light

## Keys

| Key                 | Action                                     |
| ------------------- | ------------------------------------------ |
| Arrows or `h j k l` | Move the cursor                            |
| `Shift` + arrows    | Move the card, or its date in the calendar |
| `Enter`             | Open the card                              |
| `n`, `a`, `x`       | New card, archive, delete                  |
| `u`, `r`            | Undo, redo (also `Ctrl+Z` and `Ctrl+Y`)    |
| `1`, `2`, `3`, `4`  | Board, list, calendar, metrics             |
| `/`, `:`, `?`       | Find, commands, all keys                   |

## Run it

From the root of the repository:

```sh
pnpm install
pnpm --filter kanban-board dev
```

`pnpm --filter kanban-board test` runs the unit and app tests, `test:e2e` the browser tests (run `build` first).

## How it is built

- **All rules are pure functions.** [`src/features/board/model`](src/features/board/model) holds the reducer, filters, navigation and calendar. It does not know React.
- **Undo keeps whole states.** Each change returns a new workspace that shares its unchanged parts with the last one. See the [decision](docs/decisions/0001-undo-with-snapshots.md).
- **Stored data is checked.** Zod validates what comes from IndexedDB or a file. Unreadable data can be downloaded and is never replaced without asking.
- **What is on screen lives in the address:** board, view, filter, sorting and month survive a reload.

Built with React, TypeScript, Tailwind CSS, Radix, Lucide, dnd-kit, Dexie and Zod. Tested with Vitest, Testing Library, Playwright and axe. The look is described in [DESIGN.md](DESIGN.md).

## Limits

- One person, one browser. People are names on a board, not accounts. Accounts, chat and notifications need a server.
- No file attachments.
- When two tabs change something at the same moment, the last save wins, and a tab that takes over a change starts a new undo history.

Third-party work is credited in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
