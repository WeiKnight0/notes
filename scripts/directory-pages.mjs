import fs from 'node:fs';
import path from 'node:path';
import { directoryPages } from '../notes/directory-pages.mjs';
import { escapeHtml, publicPath, root } from './site.mjs';

const algorithmTemplateCount = fs.readdirSync(path.join(root, 'notes/algorithm-templates/content'))
  .filter((file) => /\.md$/i.test(file)).length;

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
      const domainCards = domain.items.map((item) => `<a class="subject-card" href="${href(item.route)}"><div class="subject-card-copy"><p class="catalog-eyebrow">${escapeHtml(item.label)}</p><h3>${escapeHtml(item.title)}</h3><p class="subject-description">${escapeHtml(item.description)}</p><div class="subject-card-bottom"><span>${escapeHtml(item.meta)}</span><span class="card-action">Explore <span aria-hidden="true">→</span></span></div></div></a>`).join('');
      const countLabel = domain.items.length ? `${domain.items.length} subjects` : 'Coming soon';
      const body = domain.items.length
        ? `<div class="subject-grid">${domainCards}</div>`
        : `<div class="domain-empty"><p>${escapeHtml(domain.emptyText || '内容持续整理中，敬请期待。')}</p></div>`;
      return `<section class="domain-section" id="${escapeHtml(domain.id)}" aria-labelledby="domain-${escapeHtml(domain.id)}"><div class="domain-header"><div class="domain-heading"><p class="catalog-eyebrow">${escapeHtml(domain.eyebrow)}</p><h2 id="domain-${escapeHtml(domain.id)}">${escapeHtml(domain.title)}</h2>${domain.description ? `<p class="domain-description">${escapeHtml(domain.description)}</p>` : ''}</div><span class="domain-count">${countLabel}</span></div>${body}</section>`;
    }).join('');
    return `<main class="catalog-main home-catalog"><header class="home-intro"><div class="home-intro-copy"><h1>${escapeHtml(page.title)}</h1><p class="home-description">${escapeHtml(page.description)}</p><div class="catalog-meta"><span>${domains.length} domains</span><span>${totalSubjects} subjects</span><span>${notes.length} notes</span><span>Updated ${updated}</span></div></div><img class="home-cover" src="${publicPath(base, page.cover)}" alt="" width="640" height="420" fetchpriority="high" /></header><nav class="domain-nav" aria-label="Domains"><span class="domain-nav-label catalog-eyebrow">DOMAINS</span>${jumpLinks}</nav><div class="home-domains">${sections}</div>${resources ? `<aside class="catalog-resources"><span class="catalog-eyebrow">ELSEWHERE</span><h2>Code & resources</h2>${resources}</aside>` : ''}</main>`;
  }
  const footer = page.footerHtml ? `<footer class="catalog-page-note">${page.footerHtml.replaceAll('{{base}}', base)}</footer>` : '';
  const hasMultipleGroups = page.groups.length > 1;
  const sectionNav = hasMultipleGroups
    ? `<nav class="domain-nav module-nav" aria-label="Sections"><span class="domain-nav-label catalog-eyebrow">SECTIONS</span>${page.groups.map((group) => `<a class="domain-nav-link" href="#${escapeHtml(group.id)}"><span>${escapeHtml(group.title)}</span>${group.entries ? `<span class="domain-nav-count">${group.entries.length}</span>` : ''}</a>`).join('')}</nav>`
    : '';
  const groups = page.groups.map((group, i) => {
    const entries = (group.entries || []).map((entry) => `<li><a href="${href(entry.route)}"><span class="note-title">${escapeHtml(entry.title)}</span><span class="note-arrow" aria-hidden="true">→</span></a></li>`).join('');
    const heading = hasMultipleGroups
      ? `<div class="module-header"><h2 id="module-${i}">${escapeHtml(group.title)}</h2>${group.entries ? `<span class="module-count">${group.entries.length} notes</span>` : ''}</div>`
      : '';
    const labelAttr = hasMultipleGroups ? `aria-labelledby="module-${i}"` : `aria-label="${escapeHtml(group.title)}"`;
    return `<section class="catalog-module" id="${escapeHtml(group.id)}" ${labelAttr}>${heading}<div class="module-card"><ul class="module-notes">${entries}</ul></div></section>`;
  }).join('');
  const sectionMeta = hasMultipleGroups ? `<span>${page.groups.length} sections</span>` : '';
  const modulesClass = hasMultipleGroups ? 'catalog-modules' : 'catalog-modules catalog-modules--single';
  return `<main class="catalog-main subject-catalog"><nav class="catalog-breadcrumb" aria-label="Breadcrumb"><a class="catalog-back" href="${base}">← All subjects</a><span class="breadcrumb-sep" aria-hidden="true">/</span><span>${escapeHtml(page.title)}</span></nav><header class="subject-intro"><p class="catalog-eyebrow">${escapeHtml(page.label)}</p><h1>${escapeHtml(page.title)}</h1><p class="subject-description">${escapeHtml(page.description)}</p><div class="catalog-meta"><span>${count(page.route)} notes</span>${sectionMeta}<span>Updated ${updated}</span></div></header>${sectionNav}<div class="${modulesClass}">${groups}</div>${footer}</main>`;
}
