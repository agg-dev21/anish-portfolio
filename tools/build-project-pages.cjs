/* Writes work-<id>.html for every project in work.js.
   Each one is project.html with that project's title, description and preview image
   written into the <head>, so a link shared on WhatsApp, iMessage, LinkedIn or Discord
   shows the right card. Run it again after changing project.html or work.js:

       node tools/build-project-pages.cjs
*/
const fs = require('fs'), path = require('path');
const SITE = 'https://anishg-portfolio.vercel.app/';
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { WORK } = new Function(read('work.js') + '; return { WORK };')();
const base = read('project.html');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

for (const p of WORK.filter(w => !w.custom)) {
  const title = `${p.name}, by Anish Goel`;
  const desc = p.line || 'A project by Anish Goel, game developer and designer.';
  const img = SITE + 'images/share/' + p.id + '.jpg';
  const url = `${SITE}work-${p.id}.html`;
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:site_name" content="Anish Goel" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<link rel="canonical" href="${url}" />`,
  ].join('\n');
  let page = base.replace(/<title>[\s\S]*?(?=<link rel="icon")/, head + '\n');
  page = page.replace('<script src="work.js"></script>', `<script>window.PROJECT_ID = '${p.id}';</script>\n<script src="work.js"></script>`);
  page = page.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Made from project.html by tools/build-project-pages.cjs. Edit project.html, then run that script again. -->');
  fs.writeFileSync(path.join(ROOT, `work-${p.id}.html`), page);
  console.log(`work-${p.id}.html  ${title}  ${img.split('/').pop()}`);
}
