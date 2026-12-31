# Design

**Product.** A task board for one person who wants to see at a glance what moves and what is stuck.
**Character.** Calm, clear, quick.
**Idea.** Work fills up. The ring of a column is empty at the start, fuller with each step and a green tick at the end. The logo and the progress bar of a checklist say the same.

## Colour

Surfaces are neutral with a trace of green. One accent, green, means "done" and "go": the main button, the cursor, finished work. Amber marks work in progress, red what is overdue or wrong.

| Token    | Light     | Dark      | Use                               |
| -------- | --------- | --------- | --------------------------------- |
| `ground` | `#f3f6f4` | `#0f1413` | Page                              |
| `tray`   | `#e8edea` | `#161c1a` | Columns, sidebar                  |
| `raised` | `#ffffff` | `#1f2725` | Cards, dialogs, fields            |
| `hover`  | `#dde4e0` | `#2a3431` | Under the pointer, view switch    |
| `rule`   | `#d3dbd7` | `#2f3a37` | Quiet borders                     |
| `edge`   | `#7d8a85` | `#6f7d78` | Borders of fields                 |
| `ink`    | `#16211d` | `#e7edea` | Text                              |
| `muted`  | `#51605a` | `#a2b0ab` | Secondary text                    |
| `accent` | `#0b6b4d` | `#5bd6a7` | Main action, cursor, finished     |
| `active` | `#a86200` | `#f0b355` | Rings of columns between the ends |
| `alert`  | `#ad2a18` | `#ff9583` | Overdue, urgent, errors           |

Labels have six tones: coloured text on a tint of the same colour. Every text pair reaches at least 4.5:1.

## Type

Hanken Grotesk, 14px. The board name is 20px, card titles are medium weight, facts below them are 12px. Numbers have equal width, so card numbers line up. Fields are 16px on a phone, because smaller ones make iOS zoom in.

## Space and shape

A 4px grid. The larger the surface, the rounder it is: 8px for buttons, 12px for cards, 16px for columns and dialogs. Shadows say how high something lies: a card a little, a dragged card more, a dialog most.

## Screens

Wide screens have a sidebar with all boards. Narrow ones have a select, and the rest of the sidebar moves to a menu. Dialogs come up from the bottom edge on a phone, within reach of the thumb. There the calendar is a list of the days that have cards.

The metrics start with four numbers, then the charts. One series each, so one colour: green. Amber marks the bottleneck, together with its name. Every chart is also a table.

People are round marks with initials, in the same six tones as labels. The shape tells them apart: labels are square, people round. Rows keep their name on the left and the columns on top while the board scrolls.

## Motion

Short and only where something appears: dialogs and messages rise in 160ms, a card lifts under the pointer. The drawing on an empty board moves on its own. All of it stops when the system asks for reduced motion.

## Avoid

- Colour as the only sign of a state. Overdue has its own icon, a finished column its tick.
- Icons without a name. Each has a tooltip and a text for screen readers.
- Gradients, glass and decoration that says nothing about the work.
