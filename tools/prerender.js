// Renders every project panel into index.html as real HTML so search engines read it.
// Run after editing PROJECTS: node tools/prerender.js
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '..', 'index.html');
let s = fs.readFileSync(file, 'utf8');
const m = s.match(/var PROJECTS = (\[[\s\S]*?\n\]);/);
const PROJECTS = Function('return ' + m[1])();
const byId = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
const esc = t => String(t).replace(/&(?!amp;|#)/g, '&amp;');
const play = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1v8l7-4z" fill="currentColor"/></svg>';
s = s.replace(/<section class="panel"( id="p-[^"]+")? data-project="([^"]+)">[\s\S]*?<\/section>/g, (all, _id, id) => {
  const p = byId[id]; if (!p) return all;
  const poster = p.poster ? ` style="background:url(${p.poster}) center/cover"` : '';
  const vid = (p.loop || p.reel) ? `<video muted loop playsinline preload="none" data-src="${p.loop || p.reel}"></video>` : '';
  const cta = p.link ? `<a class="watch" href="${p.link}">${esc(p.linkText)} ↗</a>`
            : (p.full ? `<button class="watch" type="button" data-watch="${p.id}">${play}Watch</button>` : '');
  return `<section class="panel" id="p-${p.id}" data-project="${p.id}"><div class="media"><div class="fallback ${p.grade}"${poster}></div>${vid}<div class="grain"></div><div class="shade"></div></div>` +
    `<div class="content gut"><div class="kicker">${esc(p.role)}</div><div class="row"><div><h2>${esc(p.name)}</h2><p>${esc(p.blurb)}</p></div>${cta}</div></div></section>`;
});
fs.writeFileSync(file, s);
console.log('prerendered', (s.match(/class="panel" id="p-/g) || []).length, 'panels');
