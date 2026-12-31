import type { metrics as english } from './metrics.en';

export const metrics: typeof english = {
  cycleTime: 'Zeit pro Karte',
  cycleTimeHint: 'Übliche Zeit vom Beginn der Arbeit bis zum Ende',
  leadTime: 'Von der Idee bis fertig',
  leadTimeHint: 'Übliche Zeit vom Schreiben der Karte bis zum Ende',
  finishedLately: 'Fertig in 7 Tagen',
  finishedBefore: (count) => `${count} in den 7 Tagen davor`,
  inProgress: 'In Arbeit',
  inProgressHint: 'Begonnen und noch nicht fertig',
  none: 'Noch keine',

  perWeek: 'Fertig pro Woche',
  weekOf: 'Woche ab',
  finishedCards: 'Fertige Karten',
  scatter: 'Zeit pro Karte',
  scatterHint: (typical) =>
    `Jeder Punkt ist eine fertige Karte. Die Linie zeigt die übliche Zeit, ${typical}.`,
  typical: 'Üblich',
  days: 'Tage',
  finishedOn: 'Fertig am',
  took: 'Zeit',
  asTable: 'Als Tabelle zeigen',

  bottlenecks: 'Wo Karten warten',
  bottlenecksHint: 'Übliche Zeit in jeder Spalte. Die erste ist Planung und gilt nie als Engpass.',
  slowest: 'Engpass',
  cardsNow: (count) => (count === 1 ? 'jetzt 1 Karte' : `jetzt ${count} Karten`),
  waiting: 'Am längsten ohne Bewegung',
  waitingHint: 'Karten in Arbeit, die am längsten in ihrer Spalte sind',
  inColumnFor: (column, time) => `${column}, ${time}`,
  slowerThanUsual: 'länger als üblich',
  nothingWaiting: 'Keine Karte ist in Arbeit',
  nothingFinished:
    'In den letzten 8 Wochen wurde nichts fertig. Karten in der letzten Spalte erscheinen hier.',
};
