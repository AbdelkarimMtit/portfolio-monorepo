const REPOSITORY = 'https://github.com/AbdelkarimMtit/portfolio-monorepo';

function escapeHtml(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  return text.replace(/[&<>"]/g, (character) => entities[character]);
}

function renderApp({ name, title, summary }) {
  return `
        <li>
          <h2><a href="./${name}/">${escapeHtml(title)}</a></h2>
          <p>${escapeHtml(summary)}</p>
          <p><a href="${REPOSITORY}/tree/main/apps/${name}">Code of ${escapeHtml(title)}</a></p>
        </li>`;
}

/** The start page of the site: one entry for each app. */
export function renderIndex(apps) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="Frontend projects by Abdelkarim Omar Mtit, ready to try." />
    <title>Abdelkarim Omar Mtit, frontend projects</title>
    <style>
      :root { color-scheme: light dark; }
      body {
        max-width: 42rem; margin: 0 auto; padding: 4rem 1.25rem;
        font: 1.125rem/1.6 Georgia, 'Times New Roman', serif;
        color: light-dark(#1c1b19, #e9e6df); background: light-dark(#fbfaf7, #1a1917);
      }
      h1 { font-size: 2rem; line-height: 1.2; margin: 0; }
      h2 { font-size: 1.375rem; margin: 0; }
      p { margin: 0.25rem 0; }
      ul { list-style: none; margin: 3rem 0 0; padding: 0; }
      li { padding: 1.5rem 0; border-top: 1px solid light-dark(#85817a, #6f6b64); }
      a { color: inherit; text-underline-offset: 0.2em; }
      a:hover { text-decoration-thickness: 2px; }
      :focus-visible { outline: 3px solid; outline-offset: 3px; }
    </style>
  </head>
  <body>
    <main>
      <h1>Abdelkarim Omar Mtit</h1>
      <p>Frontend developer in Dresden. Each project below runs in your browser.</p>
      <ul>${apps.map(renderApp).join('')}
      </ul>
      <p><a href="${REPOSITORY}">All the code on GitHub</a></p>
    </main>
  </body>
</html>
`;
}
