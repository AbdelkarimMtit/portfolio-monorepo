import type { starter as english } from './starter.en';

export const starter: typeof english = {
  name: 'Website-Relaunch',
  columns: ['Zu erledigen', 'In Arbeit', 'Prüfung', 'Erledigt'],
  labels: [
    { name: 'Design', tone: 'violet' },
    { name: 'Inhalt', tone: 'blue' },
    { name: 'Code', tone: 'teal' },
    { name: 'Fehler', tone: 'red' },
  ],
  people: [
    { name: 'Ana Reis', tone: 'green' },
    { name: 'Ben Kurz', tone: 'orange' },
    { name: 'Mia Lang', tone: 'violet' },
  ],
  cardTemplates: [
    {
      name: 'Fehlerbericht',
      description: 'Was passiert, und was sollte stattdessen passieren?',
      labels: [3],
      checklist: ['Auf einem Testgerät zeigen', 'Ursache finden', 'Mit einem Test beheben'],
    },
    {
      name: 'Neue Seite',
      description: 'Für wen ist die Seite, und was soll man dort tun?',
      labels: [1],
      checklist: ['Text', 'Bilder', 'Auf dem Handy prüfen', 'Links prüfen'],
    },
  ],
  finished: [
    'Briefing schreiben',
    'Fotografen finden',
    'Alte Texte sammeln',
    'Repository einrichten',
    'Drei Hosting-Angebote vergleichen',
    'Farben festlegen',
    'Schrift auswählen',
    'Testserver einrichten',
    'Icons zeichnen',
    'Styleguide schreiben',
    'Kopfzeile bauen',
    'Fußzeile bauen',
    'Teamfotos machen',
    'Newsletter einrichten',
  ],
  cards: {
    services: {
      title: 'Texte für die Leistungsseite schreiben',
      description: 'Kurze Absätze. Jede Leistung bekommt ein Beispiel.',
    },
    privacy: {
      title: 'Datenschutzseite rechtlich prüfen lassen',
      description: 'Formular und Newsletter sind seit der letzten Prüfung neu.',
    },
    launch: {
      title: 'Tag der Umstellung planen',
      description: 'Wer macht was, und wann gehen wir zurück, falls etwas nicht klappt.',
      checklist: [
        'Termin festlegen',
        'Alte Seite einfrieren',
        'Domain umziehen',
        'Weiterleitungen prüfen',
      ],
    },
    images: {
      title: 'Alle Bilder verkleinern',
      description: 'Die meisten Fotos sind viel größer als ihr Platz auf der Seite.',
    },
    menu: {
      title: 'Menü schließt sich auf Handys zu früh',
      description: 'Es schließt sich, sobald sich der Finger ein wenig bewegt.',
      comment: 'Passiert auch auf kleinen Android-Geräten.',
    },
    form: {
      title: 'Kontaktformular bauen',
      description: 'Name, E-Mail und Nachricht. Fehler stehen neben dem Feld.',
      checklist: ['Felder und Beschriftungen', 'Fehlermeldungen', 'Bestätigung per E-Mail'],
    },
    home: {
      title: 'Startseite gestalten',
      description: 'Oben eine klare Aussage, danach die drei Leistungen.',
      checklist: ['Skizze', 'Layout für den Desktop', 'Layout für das Handy', 'Endgültige Fotos'],
      comment: 'Die neue Kopfzeile ist viel besser lesbar.',
    },
    sitemap: {
      title: 'Seitenstruktur festlegen',
      description: 'Zwölf Seiten statt vierzig.',
      checklist: ['Alte Seiten auflisten', 'Seiten gruppieren', 'Zustimmung aller einholen'],
    },
    interviews: {
      title: 'Fünf Kunden fragen, was sie suchen',
      description: 'Öffnungszeiten und Preise kamen jedes Mal vor.',
    },
  },
};
