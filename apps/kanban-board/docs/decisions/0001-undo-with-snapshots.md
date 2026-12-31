# 1. Undo keeps whole states

## Situation

Every change can be undone: moving a card, editing five fields at once, deleting a column with its cards or a whole board. There are two common ways. Either each action has a reverse action, or the app keeps the earlier states.

## Decision

The app keeps the last 100 states.

The reducer never changes an object in place. A new state shares every untouched board, column and card with the one before, so a step costs little memory. Reverse actions would need a second rule for each action, and each of those could be wrong in its own way.

An action that changes nothing returns the same object. The history compares by identity and records no empty step.

## Consequences

- A new action gets undo for free.
- The history lives in memory. A reload starts a new one.
- When another tab saves, this tab takes over the stored state and starts a new history. Otherwise undo could silently remove the work of the other tab.
