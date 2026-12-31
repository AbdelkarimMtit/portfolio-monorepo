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
import { getCellId, getDrop, type Drop } from '../model/dropTarget';
import type { Lane, LaneValues } from '../model/lanes';
import type { Destination } from '../model/navigation';

interface Drag {
  cardId: string;
  drop: Drop | null;
}

/** Turns pointer movement into a destination. The keyboard has its own path through the shortcuts. */
export function useCardDrag(
  lanes: Lane[],
  onMove: (cardId: string, destination: Destination, values: LaneValues) => void,
) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // A short press first, so that swiping over cards still scrolls.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );

  const cellIds = new Set(
    lanes.flatMap((lane) => lane.columns.map((column) => getCellId(lane.id, column.id))),
  );
  const preferCards: CollisionDetection = (args) => {
    const hits = pointerWithin(args);
    const cardHits = hits.filter((hit) => !cellIds.has(String(hit.id)));
    return cardHits.length > 0 ? cardHits : hits;
  };

  function followPointer({ active, over }: DragMoveEvent) {
    const dragged = active.rect.current.translated;
    setDrag({
      cardId: String(active.id),
      drop: over && dragged ? getDrop(lanes, String(over.id), dragged, over.rect) : null,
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
        if (drag?.drop) {
          const { laneId, ...destination } = drag.drop;
          const lane = lanes.find(({ id }) => id === laneId);
          onMove(drag.cardId, destination, lane?.values ?? {});
        }
        setDrag(null);
      },
    },
  };
}
