export const metrics = {
  cycleTime: 'Time per card',
  cycleTimeHint: 'Typical time from the start of the work until it is finished',
  leadTime: 'From idea to done',
  leadTimeHint: 'Typical time from writing the card until it is finished',
  finishedLately: 'Done in 7 days',
  finishedBefore: (count: number) => `${count} in the 7 days before`,
  inProgress: 'In progress',
  inProgressHint: 'Started and not finished',
  none: 'None yet',

  perWeek: 'Done per week',
  weekOf: 'Week from',
  finishedCards: 'Cards done',
  scatter: 'Time per card',
  scatterHint: (typical: string) =>
    `Each dot is a finished card. The line marks the typical time, ${typical}.`,
  typical: 'Typical',
  days: 'Days',
  finishedOn: 'Finished on',
  took: 'Time',
  asTable: 'Show as table',

  bottlenecks: 'Where cards wait',
  bottlenecksHint:
    'Typical time in each column. The first one is planning, so it never counts as a bottleneck.',
  slowest: 'Bottleneck',
  cardsNow: (count: number) => (count === 1 ? '1 card now' : `${count} cards now`),
  waiting: 'Longest without a move',
  waitingHint: 'Cards in progress that have been in their column the longest',
  inColumnFor: (column: string, time: string) => `${column}, ${time}`,
  slowerThanUsual: 'longer than usual',
  nothingWaiting: 'No card is in progress',
  nothingFinished:
    'Nothing was finished in the last 8 weeks. Move a card to the last column to see it here.',
};
