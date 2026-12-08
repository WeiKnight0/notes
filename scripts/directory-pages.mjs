import fs from 'node:fs';
import path from 'node:path';
import { directoryPages } from '../notes/directory-pages.mjs';
import { escapeHtml, publicPath, root } from './site.mjs';

const algorithmTemplateCount = fs.readdirSync(path.join(root, 'notes/algorithm-templates/content'))
  .filter((file) => /\.md$/i.test(file)).length;

export function subjectArt(subject, id) {
  const line = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  const node = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--art-paper)" stroke="currentColor" stroke-width="2.4"/>`;
  let drawing;
  switch (subject.art) {
    case 'chip': drawing = `<g ${line}><rect x="170" y="70" width="140" height="140" rx="12"/><rect x="198" y="98" width="84" height="84" rx="5"/>${[100,125,155,180].map((v) => `<path d="M${v+90} 45v25m0 140v25M145 ${v}h25m140 0h25"/>`).join('')}<path d="M220 125h40m-40 25h25"/></g>`; break;
    case 'layers': drawing = `<g ${line}><path d="m120 95 120-55 120 55-120 55Z" fill="var(--art-paper)"/><path d="m120 130 120 55 120-55M120 165l120 55 120-55M120 200l120 55 120-55"/></g>`; break;
    case 'language': drawing = `<g ${line}><rect x="85" y="55" width="210" height="100" rx="12" fill="var(--art-paper)"/><path d="m115 155-10 25 45-25M115 85h150m-150 25h95"/><rect x="210" y="170" width="185" height="55" rx="10" fill="var(--art-paper)"/><path d="M235 197h60m20 0h55"/><path d="M310 80h50v65m-10-10 10 10 10-10"/></g>`; break;
    case 'graph': drawing = `<path ${line} d="M240 65 150 130 330 130M150 130 100 200M150 130 200 200M330 130 290 200M330 130 390 200"/>${[[240,65],[150,130],[330,130],[100,200],[200,200],[290,200],[390,200]].map(([x,y]) => node(x,y,14)).join('')}`; break;
    case 'network': drawing = `<path ${line} d="M240 130 105 65M240 130 105 205M240 130 375 65M240 130 375 205M105 65H375M105 205H375" stroke-dasharray="5 7"/>${[[105,65],[105,205],[375,65],[375,205]].map(([x,y]) => `<rect x="${x-26}" y="${y-18}" width="52" height="36" rx="7" fill="var(--art-paper)" stroke="currentColor" stroke-width="2.4"/>`).join('')}${node(240,130,29)}`; break;
    case 'neural': drawing = `<g ${line}>${[65,135,205].flatMap((y) => [45,105,165,225].map((z) => `<path d="M135 ${y} 240 ${z} 345 ${y}" opacity=".45"/>`)).join('')}</g>${[135,345].flatMap((x) => [65,135,205].map((y) => node(x,y,12))).join('')}${[45,105,165,225].map((y) => node(240,y,12)).join('')}`; break;
    default: drawing = `<g ${line}><rect x="95" y="55" width="290" height="180" rx="12" fill="var(--art-paper)"/><path d="M95 88h290"/><circle cx="113" cy="72" r="2"/><circle cx="127" cy="72" r="2"/><circle cx="141" cy="72" r="2"/>${subject.art === 'code' ? '<path d="m175 125-30 30 30 30m130-60 30 30-30 30m-45-75-32 90"/>' : '<path d="m128 120 23 20-23 20m47 0h100m-147 35h185"/>'}</g>`;
  }
  return `<svg class="subject-art" viewBox="0 0 480 280" role="img" aria-labelledby="art-${id}"><title id="art-${id}">${escapeHtml(subject.title)}主题插图</title><defs><pattern id="grid-${id}" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="currentColor" opacity=".09"/></pattern></defs><rect width="480" height="280" fill="url(#grid-${id})"/><circle cx="240" cy="140" r="115" fill="currentColor" opacity=".045"/>${drawing}</svg>`;
}


export function renderDirectory(page, notes, base) {
  const href = (route) => publicPath(base, route ? `${route}/` : '');
  const count = (route) => {
    const directory = directoryPages.find((item) => item.route === route);
    if (directory?.groups?.length) {
      return new Set(directory.groups.flatMap((group) => (group.entries || []).map((entry) => entry.route))).size;
    }
    return notes.filter((item) => item.route.startsWith(`${route}/`)).length;
  };
  const updated = `<time datetime="${escapeHtml(page.date)}">${new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(page.date))}</time>`;
  const tags = (page.tags || []).map((tag) => `<span>${escapeHtml(tag)}</span>`).join('');
  if (!page.route) {
    const resources = (page.resources || []).map((item) => `<a href="${escapeHtml(item.href)}">${escapeHtml(item.title)} ↗</a>`).join('');
    const resolveItem = (item) => {
      const directory = directoryPages.find((entry) => entry.route === item.route);
      if (directory) {
        return {
          route: directory.route,
          label: item.label || directory.label,
          title: item.title || directory.title,
          description: item.description || directory.description,
          meta: item.meta || `${count(directory.route)} notes`,
        };
      }
      const meta = item.meta
        || (item.route === 'algorithm-templates' ? `${algorithmTemplateCount} templates` : '');
      return {
        route: item.route,
        label: item.label || '',
        title: item.title || item.route,
        description: item.description || '',
        meta,
      };
    };
    const domains = (page.domains || []).map((domain) => ({
      ...domain,
      items: (domain.items || []).map(resolveItem),
    }));
    const totalSubjects = domains.reduce((sum, domain) => sum + domain.items.length, 0);
    const jumpLinks = domains.map((domain) => `<a class="domain-nav-link" href="#${escapeHtml(domain.id)}"><span>${escapeHtml(domain.title)}</span><span class="domain-nav-count">${domain.items.length}</span></a>`).join('');
    const sections = domains.map((domain) => {
      const domainCards = domain.items.map((item) => `<a class="subject-card subject-card--compact" href="${href(item.route)}"><div class="subject-card-copy"><p class="catalog-eyebrow">${escapeHtml(item.label)}</p><h3>${escapeHtml(item.title)}</h3><p class="subject-description">${escapeHtml(item.description)}</p><div class="subject-card-bottom"><span>${escapeHtml(item.meta)}</span><span class="card-action">Explore <span aria-hidden="true">→</span></span></div></div></a>`).join('');
      return `<section class="domain-section" id="${escapeHtml(domain.id)}" aria-labelledby="domain-${escapeHtml(domain.id)}"><div class="domain-header"><div class="domain-heading"><p class="catalog-eyebrow">${escapeHtml(domain.eyebrow)}</p><h2 id="domain-${escapeHtml(domain.id)}">${escapeHtml(domain.title)}</h2>${domain.description ? `<p class="domain-description">${escapeHtml(domain.description)}</p>` : ''}</div><span class="domain-count">${domain.items.length} subjects</span></div><div class="subject-grid subject-grid--compact">${domainCards}</div></section>`;
    }).join('');
    return `<main class="catalog-main home-catalog"><header class="home-intro"><div class="home-intro-copy"><h1>${escapeHtml(page.title)}</h1><p class="home-description">${escapeHtml(page.description)}</p><div class="catalog-meta"><span>${domains.length} domains</span><span>${totalSubjects} subjects</span><span>${notes.length} notes</span><span>Updated ${updated}</span></div></div><img class="home-cover" src="${publicPath(base, page.cover)}" alt="" width="640" height="420" fetchpriority="high" /></header><nav class="domain-nav" aria-label="Domains"><span class="domain-nav-label catalog-eyebrow">DOMAINS</span>${jumpLinks}</nav><div class="home-domains">${sections}</div>${resources ? `<aside class="catalog-resources"><span class="catalog-eyebrow">ELSEWHERE</span><h2>Code & resources</h2>${resources}</aside>` : ''}</main>`;
  }
  const renderHtml = (html) => html.replaceAll('{{base}}', base);
  const introduction = page.introHtml ? `<div class="catalog-introduction catalog-prose">${renderHtml(page.introHtml)}</div>` : '';
  const supplements = (page.supplements || []).map((section) => `<section class="catalog-supplement" id="${escapeHtml(section.id)}"><h2>${escapeHtml(section.title)}</h2><div class="catalog-prose">${renderHtml(section.html)}</div></section>`).join('');
  const footer = page.footerHtml ? `<footer class="catalog-page-note">${renderHtml(page.footerHtml)}</footer>` : '';
  const groups = page.groups.map((group, i) => {
    const entries = (group.entries || []).map((entry) => `<li><a href="${href(entry.route)}"><span>${escapeHtml(entry.title)}</span><span class="note-arrow" aria-hidden="true">→</span></a></li>`).join('');
    const prose = group.html ? `<div class="catalog-prose">${group.html.replaceAll('{{base}}', base)}</div>` : '';
    const art = { title: group.title, art: group.art || page.art };
    return `<section class="catalog-module" id="${escapeHtml(group.id)}" aria-labelledby="module-${i}"><div class="module-heading"><div class="module-art">${subjectArt(art, `module-${i}`)}</div><h2 id="module-${i}">${escapeHtml(group.title)}</h2>${group.entries ? `<p class="module-count">${group.entries.length} notes</p>` : ''}</div><div class="module-content">${prose}${entries ? `<ul class="module-notes">${entries}</ul>` : ''}</div></section>`;
  }).join('');
  return `<main class="catalog-main"><nav class="catalog-breadcrumb" aria-label="Breadcrumb"><a class="catalog-back" href="${base}">← All subjects</a><span>${escapeHtml(page.title)}</span></nav><header class="subject-intro"><div class="subject-intro-copy"><p class="catalog-eyebrow">${escapeHtml(page.label)}</p><h1>${escapeHtml(page.title)}</h1><p class="subject-description">${escapeHtml(page.description)}</p><div class="catalog-meta"><span>${count(page.route)} notes</span><span>Updated ${updated}</span>${tags}</div></div><div class="subject-hero-art">${subjectArt(page, 'hero')}</div></header>${introduction}<div class="catalog-section-heading"><h2>Contents</h2></div><div class="catalog-modules">${groups}</div>${supplements}${footer}</main>`;
}
