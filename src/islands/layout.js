// Growing Up with Magic — Eight Islands layout engine.
// Pure, deterministic geometry: every data-bearing shape is derived from the film table.
//   island area      ∝ number of films whose PRIMARY island it is (one island per film, no double counting)
//   island position  ← force layout pulled together by shared films (primary ↔ secondary links)
//   film position    ← inside its primary island, leaning toward the islands of its secondary themes
//   coastline        ← density field of the island's own films (+ seeded noise for a hand-drawn shore)
import * as d3 from 'd3';

export const ISLANDS = [
  {
    id: 'family',
    num: 'I',
    name: 'Family & Belonging',
    epithet: 'Village of Lit Windows',
    land: '#F3C892',
    mid: '#E7A469',
    high: '#D98A55',
    ink: '#6E3B1F',
    gem: '#F08A3C',
    motifs: ['cottage', 'tree', 'cottage', 'lantern'],
  },
  {
    id: 'identity',
    num: 'II',
    name: 'Identity & Self-Discovery',
    epithet: 'Forest of Mirrors',
    land: '#CDBDF0',
    mid: '#AD98E3',
    high: '#9179D4',
    ink: '#3E2F72',
    gem: '#8D6CE6',
    motifs: ['tallTree', 'tallTree', 'crystal', 'tallTree'],
  },
  {
    id: 'childhood',
    num: 'III',
    name: 'Childhood & Maturing',
    epithet: 'Carousel Fields',
    land: '#F8E9B4',
    mid: '#F5D0D6',
    high: '#EEB7C4',
    ink: '#6F4B33',
    gem: '#F287B2',
    motifs: ['carousel', 'balloon', 'tower', 'tree'],
  },
  {
    id: 'love',
    num: 'IV',
    name: 'Love & Loss',
    epithet: 'Lake of Remembered Light',
    land: '#EAB1C4',
    mid: '#D88AA5',
    high: '#C06D8C',
    ink: '#561A36',
    gem: '#C2335F',
    motifs: ['rose', 'lantern', 'rose', 'tree'],
  },
  {
    id: 'friendship',
    num: 'V',
    name: 'Friendship & Connection',
    epithet: 'Harbour of Bridges',
    land: '#B2E6CF',
    mid: '#86D6C2',
    high: '#69C2B0',
    ink: '#1F5249',
    gem: '#22B39C',
    motifs: ['cottage', 'tree', 'bridge', 'tree'],
  },
  {
    id: 'courage',
    num: 'VI',
    name: 'Courage & Adventure',
    epithet: 'Peaks of the Unknown',
    land: '#8FCFA3',
    mid: '#69B887',
    high: '#4E9E73',
    ink: '#173F2E',
    gem: '#2F7FD6',
    motifs: ['mountain', 'palm', 'mountain', 'tree'],
  },
  {
    id: 'dreams',
    num: 'VII',
    name: 'Dreams & Purpose',
    epithet: 'Observatory Heights',
    land: '#9C9EDB',
    mid: '#7F80C8',
    high: '#6667B3',
    ink: '#1E1D4A',
    gem: '#FFC93C',
    motifs: ['observatory', 'star', 'stairs', 'star'],
  },
  {
    id: 'acceptance',
    num: 'VIII',
    name: 'Acceptance & Society',
    epithet: 'Plaza of Many Windows',
    land: '#AEDDD5',
    mid: '#C3B2E6',
    high: '#9FCFE0',
    ink: '#24485A',
    gem: 'rainbow',
    motifs: ['dome', 'flags', 'tower', 'tree'],
  },
];
export const ISLAND = Object.fromEntries(ISLANDS.map((i) => [i.id, i]));
export const RAINBOW = ['#F08A3C', '#FFC93C', '#22B39C', '#2F7FD6', '#8D6CE6', '#F287B2'];

export function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(seed, base = 1 / 95, octaves = 5) {
  const rand = mulberry32(seed),
    lattice = new Float32Array(256 * 256);
  for (let i = 0; i < lattice.length; i++) lattice[i] = rand();
  const v = (x, y) => lattice[((x & 255) << 8) | (y & 255)],
    s = (t) => t * t * (3 - 2 * t);
  const n = (x, y) => {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      fx = s(x - ix),
      fy = s(y - iy);
    const a = v(ix, iy) + (v(ix + 1, iy) - v(ix, iy)) * fx,
      b = v(ix, iy + 1) + (v(ix + 1, iy + 1) - v(ix, iy + 1)) * fx;
    return a + (b - a) * fy;
  };
  return (x, y) => {
    let sum = 0,
      amp = 1,
      f = base,
      norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += amp * n(x * f + o * 19.7, y * f + o * 31.3);
      norm += amp;
      amp *= 0.52;
      f *= 2.13;
    }
    return (sum / norm) * 2 - 1;
  };
}

/** Join atlas.json films with the eight-island annotation rows. */
export function prepareFilms(atlas, islandRows, imdbRows = []) {
  const byId = new Map(islandRows.map((r) => [r.film_id, r]));
  const imdbById = new Map(imdbRows.filter((r) => r.film_id).map((r) => [r.film_id, r])); // IMDb title pages checked by the human reviewer
  return atlas.films.map((f) => {
    const row = byId.get(f.id);
    if (!row) throw new Error(`Missing island coding for ${f.id}`);
    const verified = f.rating?.averageRating,
      supp = f.supplementary_rating?.candidate_averageRating;
    const imdb = imdbById.get(f.id),
      checked = imdb && imdb.imdb_rating !== '' ? +imdb.imdb_rating : NaN;
    const rating = Number.isFinite(checked)
      ? checked
      : Number.isFinite(verified)
        ? verified
        : Number.isFinite(supp)
          ? supp
          : null;
    const md = f.release_date ? d3.timeParse('%Y-%m-%d')(f.release_date) : null;
    const yearFrac = md ? f.year + d3.timeDay.count(d3.timeYear(md), md) / 365 : f.year + 0.5;
    const secondary = row.secondary_islands ? row.secondary_islands.split(';').filter(Boolean) : [];
    return {
      ...f,
      rating,
      yearFrac,
      ratingSource: Number.isFinite(checked)
        ? `IMDb title page · checked by reviewer ${imdb.observed_at}${imdb.imdb_votes ? ` · ${imdb.imdb_votes} votes` : ''}`
        : Number.isFinite(verified)
          ? 'pixarfilms package · IMDb snapshot'
          : 'Class JMP table · IMDb ÷ 10 (scale unconfirmed)',
      imdbSummary: imdb?.imdb_summary || '',
      imdbYear: imdb?.imdb_year ? +imdb.imdb_year : null,
      primary: row.primary_island,
      secondary,
      islands: [row.primary_island, ...secondary],
      rationale: row.rationale,
      basis: row.basis,
      islandReview: row.review_status,
      themeNames: [...new Set(f.themes.map((t) => t.theme))],
      stageNames: [...new Set(f.life_stages.map((t) => t.life_stage))],
      characters: [
        ...new Set(f.relationships.flatMap((r) => [r.source_character, r.target_character])),
      ],
    };
  });
}

/** Undirected island–island weights: number of films whose primary is one and secondary the other. */
export function islandLinks(films) {
  const w = new Map();
  for (const f of films)
    for (const s of f.secondary) {
      const key = [f.primary, s].sort().join('|');
      w.set(key, (w.get(key) || 0) + 1);
    }
  return [...w]
    .map(([k, weight]) => {
      const [a, b] = k.split('|');
      return { source: a, target: b, weight };
    })
    .sort((x, y) => d3.ascending(x.source + x.target, y.source + y.target));
}

/** Films that share at least two islands (primary or secondary) with `film`. */
export function kindred(film, films) {
  const mine = new Set(film.islands);
  return films
    .filter((g) => g.id !== film.id)
    .map((g) => {
      const shared = g.islands.filter((i) => mine.has(i));
      return { film: g, shared, jaccard: shared.length / new Set([...mine, ...g.islands]).size };
    })
    .filter((d) => d.shared.length >= 2)
    .sort((a, b) => b.jaccard - a.jaccard || d3.ascending(a.film.year, b.film.year));
}

export const symbolSize = d3.scaleLinear([5.4, 8.5], [8, 16.5]).clamp(true);

export function buildMap(films, { areaPerFilm = 6200, cell = 6, seed = 7 } = {}) {
  const counts = d3.rollup(
    films,
    (v) => v.length,
    (f) => f.primary,
  );
  const links = islandLinks(films),
    wmax = d3.max(links, (l) => l.weight) || 1;

  // 1. Islands — radius from film count, mutual position from shared films.
  const nodes = ISLANDS.map((isl, i) => {
    const count = counts.get(isl.id) || 0,
      r = Math.sqrt((count * areaPerFilm) / Math.PI);
    const a = (i / ISLANDS.length) * Math.PI * 2;
    return { ...isl, count, r, x: Math.cos(a) * 520, y: Math.sin(a) * 360 };
  });
  const simLinks = links.map((l) => ({ ...l }));
  d3.forceSimulation(nodes)
    .force(
      'link',
      d3
        .forceLink(simLinks)
        .id((d) => d.id)
        .distance((l) => (l.source.r + l.target.r) * 1.08 + 90 * (1 - l.weight / wmax))
        .strength((l) => 0.08 + 0.5 * (l.weight / wmax)),
    )
    .force('charge', d3.forceManyBody().strength(-260))
    .force('collide', d3.forceCollide((d) => d.r * 1.3 + 30).iterations(3))
    .force('x', d3.forceX(0).strength(0.02))
    .force('y', d3.forceY(0).strength(0.16))
    .stop()
    .tick(700);

  const pad = 190;
  const x0 = d3.min(nodes, (d) => d.x - d.r) - pad,
    x1 = d3.max(nodes, (d) => d.x + d.r) + pad;
  const y0 = d3.min(nodes, (d) => d.y - d.r) - pad,
    y1 = d3.max(nodes, (d) => d.y + d.r) + pad;
  const W = Math.ceil((x1 - x0) / cell) * cell,
    H = Math.ceil((y1 - y0) / cell) * cell;
  for (const n of nodes) {
    n.x -= x0;
    n.y -= y0;
  }
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

  // 2. Films — inside the primary island, leaning toward secondary islands.
  const fnodes = films.map((f, i) => {
    const home = byId[f.primary];
    let tx = home.x,
      ty = home.y;
    if (f.secondary.length) {
      const cx = d3.mean(f.secondary, (s) => byId[s].x),
        cy = d3.mean(f.secondary, (s) => byId[s].y);
      const dx = cx - home.x,
        dy = cy - home.y,
        len = Math.hypot(dx, dy) || 1;
      const lean = home.r * (0.3 + 0.14 * Math.min(f.secondary.length, 3));
      tx += (dx / len) * lean;
      ty += (dy / len) * lean;
    }
    const a = i * 2.39996;
    return {
      film: f,
      home,
      tx,
      ty,
      x: tx + Math.cos(a) * 6,
      y: ty + Math.sin(a) * 6,
      size: symbolSize(f.rating ?? 6),
    };
  });
  const contain = () => {
    for (const n of fnodes) {
      const dx = n.x - n.home.x,
        dy = n.y - n.home.y,
        d = Math.hypot(dx, dy),
        max = n.home.r * 0.8;
      if (d > max) {
        n.x = n.home.x + (dx / d) * max;
        n.y = n.home.y + (dy / d) * max;
      }
    }
  };
  d3.forceSimulation(fnodes)
    .force('x', d3.forceX((d) => d.tx).strength(0.11))
    .force('y', d3.forceY((d) => d.ty).strength(0.11))
    .force('collide', d3.forceCollide((d) => d.size + 12).iterations(4))
    .force('contain', contain)
    .stop()
    .tick(420);
  contain();

  // 3. Coastlines — density of each island's films, calibrated so land area ∝ film count.
  const noise = makeNoise(seed),
    warp = makeNoise(seed + 5, 1 / 160, 3),
    fine = makeNoise(seed + 9, 1 / 22, 2);
  const gw = W / cell,
    gh = H / cell;
  const contourGen = d3.contours().size([gw, gh]);
  const islands = nodes.map((isl) => {
    const members = fnodes.filter((n) => n.home === isl);
    const grid = new Float64Array(gw * gh);
    const reach = isl.r * 2.3,
      sF = 32;
    const lr = mulberry32(seed * 977 + isl.id.length * 131 + isl.count * 17);
    const rot = lr() * Math.PI * 2,
      stretch = 1.25 + lr() * 0.35;
    const lobes = [{ x: isl.x, y: isl.y, s: isl.r * 0.42, w: 0.75 }];
    for (let k = 0; k < 4; k++) {
      const a = rot + k * (Math.PI / 2) + (lr() - 0.5) * 0.9,
        d = isl.r * (0.35 + lr() * 0.4) * (k % 2 ? 1 : stretch);
      lobes.push({
        x: isl.x + Math.cos(a) * d,
        y: isl.y + Math.sin(a) * d,
        s: isl.r * (0.22 + lr() * 0.16),
        w: 0.45 + lr() * 0.4,
      });
    }
    // Bays: negative bites into the shore, only where no film lives nearby.
    const bites = [];
    for (let k = 0; k < 7 && bites.length < 3; k++) {
      const a = lr() * Math.PI * 2,
        d = isl.r * (0.78 + lr() * 0.2);
      const bx = isl.x + Math.cos(a) * d,
        by = isl.y + Math.sin(a) * d,
        s = isl.r * (0.16 + lr() * 0.08);
      if (members.some((m) => Math.hypot(m.x - bx, m.y - by) < s * 2.1 + m.size)) continue;
      bites.push({ x: bx, y: by, s, w: 0.5 + lr() * 0.25 });
    }
    // Islets: small satellite isles off the coast (they count toward the island's land area).
    const islets = [];
    for (let k = 0; k < 2 + Math.round(isl.count / 5); k++) {
      const a = lr() * Math.PI * 2,
        d = isl.r * (1.12 + lr() * 0.28);
      islets.push({
        x: isl.x + Math.cos(a) * d,
        y: isl.y + Math.sin(a) * d,
        s: 7 + lr() * 9,
        w: 0.8 + lr() * 0.5,
      });
    }
    const gx0 = Math.max(0, Math.floor((isl.x - reach) / cell)),
      gx1 = Math.min(gw - 1, Math.ceil((isl.x + reach) / cell));
    const gy0 = Math.max(0, Math.floor((isl.y - reach) / cell)),
      gy1 = Math.min(gh - 1, Math.ceil((isl.y + reach) / cell));
    for (let gy = gy0; gy <= gy1; gy++)
      for (let gx = gx0; gx <= gx1; gx++) {
        const x = (gx + 0.5) * cell,
          y = (gy + 0.5) * cell;
        const wx = x + 46 * warp(x, y),
          wy = y + 46 * warp(y + 811, x + 377);
        let v = 0;
        for (const L of lobes)
          v += L.w * Math.exp(-((wx - L.x) ** 2 + (wy - L.y) ** 2) / (2 * L.s * L.s));
        for (const L of islets)
          v += L.w * Math.exp(-((wx - L.x) ** 2 + (wy - L.y) ** 2) / (2 * L.s * L.s));
        for (const m of members) v += Math.exp(-((x - m.x) ** 2 + (y - m.y) ** 2) / (2 * sF * sF));
        for (const B of bites)
          v -= B.w * Math.exp(-((wx - B.x) ** 2 + (wy - B.y) ** 2) / (2 * B.s * B.s));
        grid[gy * gw + gx] = Math.max(0, v) * (1 + 0.5 * noise(x, y) + 0.16 * fine(x, y));
      }
    const area = (t) => {
      const [c] = contourGen.thresholds([t])(grid);
      let a = 0;
      for (const poly of c.coordinates) {
        a += Math.abs(d3.polygonArea(poly[0]));
        for (const h of poly.slice(1)) a -= Math.abs(d3.polygonArea(h));
      }
      return a * cell * cell;
    };
    const target = isl.count * areaPerFilm;
    let lo = 0.01,
      hi = 1.4;
    for (let k = 0; k < 28; k++) {
      const mid = (lo + hi) / 2;
      if (area(mid) > target) lo = mid;
      else hi = mid;
    }
    let t = (lo + hi) / 2;
    // Every film symbol must sit on land: lower the shoreline if a film would touch water.
    const sample = (x, y) =>
      grid[
        Math.min(gh - 1, Math.max(0, Math.floor(y / cell))) * gw +
          Math.min(gw - 1, Math.max(0, Math.floor(x / cell)))
      ];
    for (const m of members)
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2,
          rr = m.size + 7;
        t = Math.min(t, sample(m.x + Math.cos(a) * rr, m.y + Math.sin(a) * rr) * 0.97);
      }
    const levels = {
      shore: t,
      meadow: t * 1.75,
      high: t * 2.7,
      ripple1: t * 0.6,
      ripple2: t * 0.36,
      ripple3: t * 0.2,
    };
    const contours = Object.fromEntries(
      Object.entries(levels).map(([k, v]) => [k, contourGen.thresholds([v])(grid)[0]]),
    );
    const topo = [1.13, 1.4, 2.1, 2.4, 3.3, 4].map((f) => contourGen.thresholds([t * f])(grid)[0]);
    // Landmark site (ornament, NOT data): largest scale whose whole footprint stays on land, clear of films.
    const onLand = (x, y) => sample(x, y) > t * 1.25;
    let landmark = null;
    for (let sc = 1.3; sc >= 0.55 && !landmark; sc -= 0.05) {
      let best = null;
      for (let gy = gy0; gy <= gy1; gy += 2)
        for (let gx = gx0; gx <= gx1; gx += 2) {
          const x = (gx + 0.5) * cell,
            y = (gy + 0.5) * cell;
          const foot = [
            [0, 0],
            [-40, 0],
            [40, 0],
            [0, -62],
            [-32, -40],
            [32, -40],
            [-20, -70],
            [20, -70],
          ];
          if (!foot.every(([dx, dy]) => onLand(x + dx * sc, y + dy * sc))) continue;
          const cy = y - 34 * sc;
          const clear = d3.min(
            members,
            (m) => Math.hypot((m.x - x) / 46, (m.y - cy) / 42) * 44 - m.size - 10,
          );
          if (clear >= 44 * sc && (!best || clear > best.clear)) best = { x, y, clear };
        }
      if (best) landmark = { x: best.x, y: best.y, scale: sc };
    }
    return {
      ...isl,
      threshold: t,
      targetArea: target,
      landArea: area(t),
      contours,
      topo,
      sample,
      members,
      landmark,
      grid,
      gw,
      gh,
    };
  });

  // 4. Procedural ornaments (NOT data): Poisson-ish scatter on land, away from film symbols.
  const rand = mulberry32(seed * 101);
  const ornaments = [];
  for (const isl of islands) {
    const n = Math.round(isl.landArea / 1500),
      placed = [];
    for (let tries = 0; tries < n * 30 && placed.length < n; tries++) {
      const a = rand() * Math.PI * 2,
        d = Math.sqrt(rand()) * isl.r * 1.5;
      const x = isl.x + Math.cos(a) * d,
        y = isl.y + Math.sin(a) * d;
      if (isl.sample(x, y) < isl.threshold * 1.25) continue;
      if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < 21)) continue;
      if (isl.members.some((m) => Math.hypot(m.x - x, m.y - y) < m.size + 19)) continue;
      if (
        isl.landmark &&
        Math.hypot(isl.landmark.x - x, (isl.landmark.y - 34 * isl.landmark.scale - y) * 0.9) <
          52 * isl.landmark.scale
      )
        continue;
      placed.push({
        x,
        y,
        island: isl.id,
        motif: isl.motifs[Math.floor(rand() * isl.motifs.length)],
        scale: 0.8 + rand() * 0.45,
        flip: rand() < 0.5,
      });
    }
    ornaments.push(...placed);
  }
  ornaments.sort((a, b) => a.y - b.y);

  const filmNodes = fnodes.map((n) => ({
    film: n.film,
    x: n.x,
    y: n.y,
    size: n.size,
    island: n.home.id,
  }));
  const routes = links.map((l) => ({ ...l, a: byId[l.source], b: byId[l.target] }));
  return { W, H, cell, islands, films: filmNodes, routes, wmax, ornaments };
}
