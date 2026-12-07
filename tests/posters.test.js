import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const posters = JSON.parse(fs.readFileSync(new URL('../src/posters-data.json', import.meta.url)));
const films = JSON.parse(fs.readFileSync(new URL('../public/atlas.json', import.meta.url))).films;
test('every film has a year-matched sourced poster; version evidence remains explicit', () => {
  assert.equal(Object.keys(posters).length, 95);
  for (const f of films) {
    const p = posters[f.id];
    assert.ok(p, f.id);
    assert.equal(p.year, f.year);
    assert.equal(p.title, f.title);
    assert.ok(p.release_evidence.includes(String(f.year)));
    const official = p.version === 'official_catalogue_poster';
    if (official) {
      if (f.studio === 'Pixar') {
        assert.equal(p.source, 'https://www.pixar.com/feature-films');
        assert.ok(p.src.startsWith('https://images.squarespace-cdn.com/'));
      } else {
        assert.equal(p.source, 'https://disneyanimation.com/films/');
        assert.ok(p.src.startsWith('https://cdn.disneyanimation.com/uploads/'));
        assert.equal(f.studio, 'Disney Animation');
      }
    } else {
      assert.ok(p.source.startsWith('https://en.wikipedia.org/wiki/'));
      assert.ok(p.file_source.includes('/wiki/File:'));
      assert.ok(
        p.src.startsWith('https://upload.wikimedia.org/') ||
          p.src.startsWith('https://thumb.wikimedia.org/'),
      );
    }
    assert.ok(p.caption);
    assert.ok(p.review_status.includes('not_independently_reviewed'));
  }
  assert.equal(
    Object.values(posters).filter((p) => p.version === 'official_catalogue_poster').length,
    95,
  ); // every film uses its studio's official catalogue poster
});
