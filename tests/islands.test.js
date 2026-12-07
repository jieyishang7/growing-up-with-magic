import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as d3 from 'd3';
import { ISLANDS, prepareFilms, buildMap, kindred, islandLinks } from '../src/islands/layout.js';

const atlas = JSON.parse(fs.readFileSync(new URL('../public/atlas.json', import.meta.url)));
const rows = d3.csvParse(
  fs.readFileSync(new URL('../data/annotations/film_islands.csv', import.meta.url), 'utf8'),
);
const films = prepareFilms(atlas, rows);
const ids = new Set(ISLANDS.map((i) => i.id));
const crosswalk = {
  Family: 'family',
  Belonging: 'family',
  Identity: 'identity',
  Independence: 'childhood',
  Love: 'love',
  Loss: 'love',
  Memory: 'love',
  Friendship: 'friendship',
  Fear: 'courage',
  Purpose: 'dreams',
};

test('eight fixed islands; every film has exactly one primary island', () => {
  assert.equal(ISLANDS.length, 8);
  assert.equal(rows.length, 95);
  assert.equal(new Set(rows.map((r) => r.film_id)).size, 95);
  for (const f of films) {
    assert.ok(ids.has(f.primary), f.id);
    for (const s of f.secondary) {
      assert.ok(ids.has(s), `${f.id} ${s}`);
      assert.notEqual(s, f.primary);
    }
    assert.ok(f.rationale.length > 10);
  }
  assert.equal(
    d3.sum(ISLANDS, (i) => films.filter((f) => f.primary === i.id).length),
    95,
  );
});

test('island coding never contradicts the earlier source-checked theme codes', () => {
  for (const f of films)
    for (const t of f.themes)
      assert.ok(f.islands.includes(crosswalk[t.theme]), `${f.id}: ${t.theme}`);
});

test('every film carries a real rating; no invented values', () => {
  for (const f of films) {
    assert.ok(Number.isFinite(f.rating), f.id);
    assert.ok(f.rating >= 1 && f.rating <= 10);
  }
});

test('map geometry: land area ∝ film count, films on their own island, deterministic', () => {
  const a = buildMap(films),
    b = buildMap([...films].reverse());
  for (const isl of a.islands) {
    assert.ok(
      Math.abs(isl.landArea / isl.targetArea - 1) < 0.08,
      `${isl.id} area ratio ${isl.landArea / isl.targetArea}`,
    );
    for (const m of isl.members)
      assert.ok(isl.sample(m.x, m.y) > isl.threshold, `${m.film.id} off-shore`);
  }
  const pos = (m) => new Map(m.films.map((n) => [n.film.id, [Math.round(n.x), Math.round(n.y)]]));
  const pa = pos(a);
  for (const [id, p] of pos(buildMap(films))) assert.deepEqual(p, pa.get(id));
  assert.equal(b.films.length, 95);
});

test('connections only for films sharing at least two islands', () => {
  const coco = films.find((f) => f.id === 'pixar-coco');
  for (const k of kindred(coco, films)) assert.ok(k.shared.length >= 2);
  const links = islandLinks(films);
  assert.equal(
    d3.sum(links, (l) => l.weight),
    d3.sum(films, (f) => f.secondary.length),
  );
});
