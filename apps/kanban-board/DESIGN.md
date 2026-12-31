# Design

**Product.** A task board for people who would rather keep their hands on the keyboard.
**Character.** Terse, exact, dry.
**World.** Text-mode tools: file managers, process monitors, terminal multiplexers.
**Moment.** The ASCII drawing on an empty board. Nothing else moves.
**Signature.** The cursor is inverse video: the focused card is a solid block of the accent.

## Colour

Surfaces and text are neutral. One accent, marigold, marks the cursor and nothing else. Red marks overdue dates and errors.

| Token       | Dark      | Light     | Use                          |
| ----------- | --------- | --------- | ---------------------------- |
| `ground`    | `#151719` | `#f5f5f2` | Page                         |
| `raised`    | `#1e2124` | `#ffffff` | Dialogs, bars, dragged card  |
| `rule`      | `#5f666c` | `#80868b` | Lines between panes, borders |
| `ink`       | `#e2e4e1` | `#1b1d1f` | Text                         |
| `muted`     | `#a3a9ad` | `#555b60` | Secondary text               |
| `accent`    | `#e8b84a` | `#7d5700` | Cursor, focus ring           |
| `on-accent` | `#151719` | `#ffffff` | Text on the cursor           |
| `alert`     | `#ff8f7d` | `#ad2a18` | Overdue, errors              |

Labels have six tones: red, orange, green, teal, blue and violet. A tone is only a small square in front of the name, so the name stays readable and marigold stays with the cursor.

Every text pair reaches at least 4.5:1.

## Type

JetBrains Mono everywhere, 14px on a 24px line. Hierarchy comes from weight and position, not size. Dialog titles are the only 16px text.

## Space and shape

A 4px grid. Columns are panes divided by one-pixel rules, cards are rows. No rounded corners, shadows or icons.

## Views

The board is panes, the list is a table, the calendar is a grid of days. All three use the same cursor. On a narrow screen the panes scroll sideways and the calendar becomes a list of the days that have cards.

## Motion

None, except the ASCII drawing, which stops when the system asks for reduced motion.

## Avoid

- Green text on black, scan lines, glow and fake boot sequences. This is a tool, not a film prop.
- Cards inside cards.
- Colour as the only sign of a state: priority and overdue are also written out.
