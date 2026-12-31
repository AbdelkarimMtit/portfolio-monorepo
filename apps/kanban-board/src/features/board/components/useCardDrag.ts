import {
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragMoveEvent,
} from '@dnd-kit/core';
import { useState } from 'react';
import { getDropDestination } from '../model/dropTarget';
import type { Destination } from '../model/navigation';
import type { VisibleColumn } from '../model/visibleColumns';

interface Drag {
  cardId: string;
  destination: Destination | null;
}

/** Turns pointer movement into a destination. The keyboard has its own path through the shortcuts. */
export function useCardDrag(
  columns: VisibleColumn[],
  onMove: (cardId: string, destination: Destination) => void,
) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // A short press first, so that swiping over cards still scrolls.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );

  const columnIds = new Set(columns.map((column) => column.id));
  const preferCards: CollisionDetection = (args) => {
    const hits = pointerWithin(args);
    const cardHits = hits.filter((hit) => !columnIds.has(String(hit.id)));
    return cardHits.length > 0 ? cardHits : hits;
  };

  function followPointer({ active, over }: DragMoveEvent) {
    const dragged = active.rect.current.translated;
    setDrag({
      cardId: String(active.id),
      destination:
        over && dragged ? getDropDestination(columns, String(over.id), dragged, over.rect) : null,
    });
  }

  return {
    drag,
    contextProps: {
      sensors,
      collisionDetection: preferCards,
      onDragMove: followPointer,
      onDragOver: followPointer,
      onDragCancel: () => {
        setDrag(null);
      },
      onDragEnd: () => {
        if (drag?.destination) onMove(drag.cardId, drag.destination);
        setDrag(null);
      },
    },
  };
}
