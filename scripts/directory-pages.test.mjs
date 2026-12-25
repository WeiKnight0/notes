import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { parseFragment } from 'parse5';
import { directoryPages } from '../notes/directory-pages.mjs';
import { renderDirectory } from './directory-pages.mjs';
import { filesUnder, noteRoute, root } from './site.mjs';

const content = path.join(root, 'notes/content');
const sources = (await filesUnder(content)).filter((file) => file.endsWith('.md'));
const notes = sources.map((source) => ({ source, route: noteRoute(source) }));
function collect(html, tag, attribute) {
  const values = [];
  const visit = (node) => {
    if (node.tagName === tag) values.push(node.attrs.find(({ name }) => name === attribute)?.value);
    (node.childNodes || []).forEach(visit);
  };
  visit(parseFragment(html));
  return values;
}

test('standalone directories cover every note with valid routes under both site bases', () => {
  const routes = new Set([...notes, ...directoryPages].map((item) => item.route));
  const linked = new Set();
  for (const base of ['/notes/', '/']) {
    for (const page of directoryPages) {
      const rendered = collect(renderDirectory(page, notes, base), 'a', 'href');
      for (const entry of (page.groups || []).flatMap((group) => group.entries || [])) {
        assert.ok(routes.has(entry.route), `Missing route: ${entry.route}`);
        assert.ok(rendered.includes(`${base}${entry.route}/`));
        linked.add(entry.route);
      }
    }
  }
  const unlisted = notes.filter((note) => !linked.has(note.route)).map((note) => note.route);
  assert.deepEqual(unlisted, ['AI/CS224N/progress']);
  assert.equal(new Set(directoryPages.map((page) => page.route)).size, directoryPages.length);
});

test('directories render aligned modules without duplicate numbering and retain prose', () => {
  const home = renderDirectory(directoryPages.find((page) => !page.route), notes, '/notes/');
  assert.equal(collect(home, 'svg', 'aria-labelledby').length, 0);
  assert.equal(collect(home, 'section', 'class').filter((value) => value === 'domain-section').length, 4);
  assert.deepEqual(
    collect(home, 'a', 'href').filter((href) => href?.startsWith('#')),
    ['#cs-fundamentals', '#artificial-intelligence', '#development-practice', '#interview-prep'],
  );
  assert.equal(collect(home, 'a', 'class').filter((value) => value?.includes('subject-card')).length, 24);
  assert.ok(home.includes('面试八股'));
  assert.ok(home.includes('/notes/Interview/CS-Fundamentals/'));
  assert.ok(home.includes('/notes/Interview/Database/'));
  assert.ok(home.includes('/notes/Interview/Architecture/'));
  assert.ok(home.includes('/notes/Interview/Tools/'));
  assert.ok(home.includes('/notes/Interview/Python/'));
  assert.ok(home.includes('/notes/Interview/CPP/'));
  assert.ok(home.includes('/notes/Interview/Golang/'));
  assert.ok(home.includes('/notes/Interview/Java/'));
  assert.ok(home.includes('/notes/Interview/Testing/'));
  assert.ok(home.includes('/notes/Interview/AI-Agent/'));
  assert.ok(!home.includes('domain-empty'));
  assert.ok(home.includes('AI 工具与项目'));
  assert.ok(home.includes('/notes/algorithm-templates/'));
  assert.ok(!home.includes('domain-overview-link'));
  for (const page of directoryPages.filter((page) => page.route)) {
    const html = renderDirectory(page, notes, '/notes/');
    assert.equal(collect(html, 'svg', 'aria-labelledby').length, 0);
    assert.equal(collect(html, 'section', 'class').filter((value) => value === 'catalog-module').length, page.groups.length);
    if (page.groups.length > 1) {
      assert.ok(html.includes('module-nav'));
      assert.deepEqual(
        collect(html, 'a', 'href').filter((href) => href?.startsWith('#')),
        page.groups.map((group) => `#${group.id}`),
      );
    } else {
      assert.ok(!html.includes('module-nav'));
      assert.ok(!html.includes('module-header'));
      assert.ok(html.includes('catalog-modules--single'));
    }
    assert.ok(!html.includes('group-number'));
    assert.ok(!html.includes('note-number'));
    assert.ok(!html.includes('{{base}}'));
  }
  const organization = renderDirectory(directoryPages.find((page) => page.route === 'Computer-Organization'), notes, '/notes/');
  assert.ok(organization.includes('许可说明'));
  assert.ok(organization.includes('/notes/Computer-Organization/SOURCE-LICENSE.txt'));
  assert.ok(!organization.includes('id="来源与许可"'));
  assert.ok(organization.indexOf('catalog-page-note') > organization.lastIndexOf('catalog-module"'));
  const c = renderDirectory(directoryPages.find((page) => page.route === 'C-Language'), notes, '/notes/');
  assert.ok(!c.includes('catalog-introduction'));
  assert.ok(!c.includes('参考文献'));
  for (const page of directoryPages) {
    assert.ok(!('tags' in page), `${page.route || 'home'} has legacy tags field`);
  }
  for (const page of directoryPages.filter((page) => page.route)) {
    assert.ok(!('art' in page) && !('color' in page) && !('introHtml' in page) && !('supplements' in page), `${page.route} has legacy directory fields`);
    assert.ok(page.groups.every((group) => group.entries?.length > 0 && !('art' in group) && !('html' in group)), `${page.route} has a non-note or legacy module`);
  }
});

test('directory renderer and configuration do not import Markdown processing', async () => {
  const renderer = await fs.readFile(path.join(root, 'scripts/directory-pages.mjs'), 'utf8');
  assert.ok(!renderer.includes('renderMarkdown'));
  assert.ok(!renderer.includes('parseFragment'));
  assert.ok(!sources.includes('index.md'));
});


test('AI subjects are standalone top-level directories with direct home cards', async () => {
  assert.equal(directoryPages.find((page) => page.route === 'AI'), undefined);
  const aiDirectories = directoryPages.filter((page) => page.route.startsWith('AI/'));
  assert.equal(aiDirectories.length, 6);
  for (const base of ['/notes/', '/']) {
    const home = renderDirectory(directoryPages.find((page) => !page.route), notes, base);
    const homeLinks = collect(home, 'a', 'href');
    assert.ok(!homeLinks.includes(`${base}AI/`));
    for (const page of aiDirectories) {
      assert.ok(homeLinks.includes(`${base}${page.route}/`));
      const html = renderDirectory(page, notes, base);
      assert.ok(collect(html, 'a', 'href').includes(base));
      assert.ok(!collect(html, 'a', 'href').includes(`${base}AI/`));
      assert.ok(html.includes(`${page.groups[0].entries.length} notes`));
    }
  }
  for (const page of aiDirectories) {
    for (const entry of page.groups.flatMap((group) => group.entries)) {
      const source = await fs.readFile(path.join(content, `${entry.route}.md`), 'utf8');
      assert.ok(source.split('---')[1].includes(`parent: ${page.route}/`), entry.route);
    }
  }
});
