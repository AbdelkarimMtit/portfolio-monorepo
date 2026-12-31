type StarterCardName =
  | 'services'
  | 'privacy'
  | 'launch'
  | 'images'
  | 'menu'
  | 'form'
  | 'home'
  | 'sitemap'
  | 'interviews';

interface StarterCard {
  title: string;
  description: string;
  checklist?: string[];
  comment?: string;
}

interface Label {
  name: string;
  tone: 'red' | 'orange' | 'green' | 'teal' | 'blue' | 'violet';
}

export const starter = {
  name: 'Website relaunch',
  columns: ['To do', 'In progress', 'Review', 'Done'],
  labels: [
    { name: 'Design', tone: 'violet' },
    { name: 'Content', tone: 'blue' },
    { name: 'Code', tone: 'teal' },
    { name: 'Bug', tone: 'red' },
  ] as Label[],
  people: [
    { name: 'Ana Reis', tone: 'green' },
    { name: 'Ben Kurz', tone: 'orange' },
    { name: 'Mia Lang', tone: 'violet' },
  ] as Label[],
  cardTemplates: [
    {
      name: 'Bug report',
      description: 'What happens, and what should happen instead?',
      labels: [3],
      checklist: ['Show it on a test device', 'Find the cause', 'Fix it with a test'],
    },
    {
      name: 'New page',
      description: 'Who is the page for, and what should they do on it?',
      labels: [1],
      checklist: ['Text', 'Pictures', 'Check on a phone', 'Check the links'],
    },
  ],
  finished: [
    'Write the brief',
    'Find a photographer',
    'Collect the old texts',
    'Set up the repository',
    'Compare three hosting offers',
    'Define the colours',
    'Choose the typeface',
    'Set up the test server',
    'Draw the icons',
    'Write the style guide',
    'Build the page header',
    'Build the footer',
    'Take the team photos',
    'Set up the newsletter',
  ],
  cards: {
    services: {
      title: 'Write the texts for the services page',
      description: 'Short paragraphs. Every service gets one example.',
    },
    privacy: {
      title: 'Check the privacy page with legal',
      description: 'The form and the newsletter are new since the last check.',
    },
    launch: {
      title: 'Plan the launch day',
      description: 'Who does what, and when we go back if something breaks.',
      checklist: [
        'Agree on a date',
        'Freeze the old site',
        'Move the domain',
        'Check all redirects',
      ],
    },
    images: {
      title: 'Compress all images',
      description: 'Most photos are far larger than the space they fill.',
    },
    menu: {
      title: 'Menu closes too early on phones',
      description: 'It closes as soon as a finger moves a little.',
      comment: 'Happens on small Android phones too.',
    },
    form: {
      title: 'Build the contact form',
      description: 'Name, email and message. Errors show next to the field.',
      checklist: ['Fields and labels', 'Error messages', 'Confirmation email'],
    },
    home: {
      title: 'Design the home page',
      description: 'One clear message at the top, then the three services.',
      checklist: ['Sketch', 'Desktop layout', 'Phone layout', 'Final photos'],
      comment: 'The new header is much easier to read.',
    },
    sitemap: {
      title: 'Agree on the sitemap',
      description: 'Twelve pages instead of forty.',
      checklist: ['List the old pages', 'Group them', 'Get a yes from everyone'],
    },
    interviews: {
      title: 'Ask five customers what they look for',
      description: 'Opening hours and prices came up every time.',
    },
  } as Record<StarterCardName, StarterCard>,
};
