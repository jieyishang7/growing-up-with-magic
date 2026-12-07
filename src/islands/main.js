import * as d3 from 'd3';
import islandCsv from '../../data/annotations/film_islands.csv?raw';
import posters from '../posters-data.json';
import {
  ISLANDS,
  ISLAND,
  RAINBOW,
  prepareFilms,
  buildMap,
  kindred,
  symbolSize,
  mulberry32,
} from './layout.js';
import { MOTIFS, LANDMARKS } from './motifs.js';
import './islands.css';

const BASE = import.meta.env.BASE_URL;
const IVORY = '#FFF8E7',
  GOLD = '#FFD166',
  SEA = '#1D2352';
const CHILD_MIN = 3,
  CHILD_MAX = 12;
const $ = (s) => document.querySelector(s);

fetch(`${BASE}atlas.json`)
  .then((r) => {
    if (!r.ok) throw Error('dataset unavailable');
    return r.json();
  })
  .then(init)
  .catch((e) => {
    $('#map').textContent = `Unable to load the atlas: ${e.message}`;
  });

/* ---------- Film symbol geometry (data glyph) ---------- */
const petal = (L, pixar) => {
  if (pixar) {
    const w = L * 0.36;
    return `M0,0L${w},${-L * 0.46}L0,${-L}L${-w},${-L * 0.46}Z`;
  }
  const w = L * 0.44;
  return `M0,0C${w},${-L * 0.22} ${w * 0.92},${-L * 0.86} 0,${-L}C${-w * 0.92},${-L * 0.86} ${-w},${-L * 0.22} 0,0Z`;
};
const gemFill = (islandId, i = 0) =>
  ISLAND[islandId].gem === 'rainbow' ? RAINBOW[i % RAINBOW.length] : ISLAND[islandId].gem;
const gemSolid = (id) => (ISLAND[id].gem === 'rainbow' ? '#3FB6C9' : ISLAND[id].gem);

function drawGlyph(g, f, L) {
  const pixar = f.studio === 'Pixar';
  g.append('circle')
    .attr('class', 'g-shadow')
    .attr('r', L * 0.95)
    .attr('cx', 1.6)
    .attr('cy', 2.6);
  const outline = g.append('g').attr('class', 'g-outline');
  f.secondary.slice(0, 4).forEach((s, i) =>
    outline
      .append('path')
      .attr('d', petal(L * 0.66, pixar))
      .attr('transform', `rotate(${45 + 90 * i})`),
  );
  for (let i = 0; i < 4; i++)
    outline
      .append('path')
      .attr('d', petal(L, pixar))
      .attr('transform', `rotate(${90 * i})`);
  f.secondary.slice(0, 4).forEach((s, i) => {
    g.append('path')
      .attr('class', 'g-petal sec')
      .attr('d', petal(L * 0.66, pixar))
      .attr('transform', `rotate(${45 + 90 * i})`)
      .attr('fill', ISLAND[s].gem === 'rainbow' ? 'url(#rainbowGrad)' : ISLAND[s].gem);
  });
  for (let i = 0; i < 4; i++) {
    g.append('path')
      .attr('class', 'g-petal pri')
      .attr('d', petal(L, pixar))
      .attr('transform', `rotate(${90 * i})`)
      .attr('fill', gemFill(f.primary, i));
    if (pixar)
      g.append('path')
        .attr('class', 'g-facet')
        .attr('d', `M0,${-L * 0.18}L0,${-L * 0.9}`)
        .attr('transform', `rotate(${90 * i})`);
  }
  g.append('circle')
    .attr('class', 'g-core')
    .attr('r', Math.max(2, L * 0.2));
}

function init(atlas) {
  const films = prepareFilms(atlas, d3.csvParse(islandCsv));
  const map = buildMap(films);
  const { W, H } = map;
  const nodeById = new Map(map.films.map((n) => [n.film.id, n]));

  const state = {
    island: null,
    studio: 'all',
    y0: 1937,
    y1: 2026,
    birth: null,
    selected: null,
    hover: null,
    k: 1,
  };

  /* ---------- SVG scaffold ---------- */
  const svg = d3
    .select('#map')
    .append('svg')
    .attr('class', 'map-svg')
    .attr('role', 'img')
    .attr(
      'aria-label',
      'Map of eight islands; each film is a flower-shaped symbol on its primary island.',
    );
  const defs = svg.append('defs');
  defs.html(
    MOTIFS +
      LANDMARKS +
      `
    <pattern id="stipple" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><path d="M3,4h4M15,11h3M8,19h4M20,22h2" stroke="#2A1E3F" stroke-width=".7" stroke-linecap="round"/><circle cx="21" cy="5" r=".7" fill="#2A1E3F"/><circle cx="5" cy="14" r=".6" fill="#2A1E3F"/><circle cx="13" cy="24" r=".5" fill="#2A1E3F"/></pattern>
    <radialGradient id="seaGlow" cx="50%" cy="46%" r="62%"><stop offset="0" stop-color="#2E3778"/><stop offset=".55" stop-color="#232A5E"/><stop offset=".92" stop-color="#171B45"/></radialGradient>
    <linearGradient id="rainbowGrad" x1="0" y1="1" x2="0" y2="0">${RAINBOW.map((c, i) => `<stop offset="${i / (RAINBOW.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>
    <radialGradient id="memGlow"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".95"/><stop offset=".45" stop-color="#FFD166" stop-opacity=".45"/><stop offset="1" stop-color="#FFD166" stop-opacity="0"/></radialGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    ${ISLANDS.map((i) => `<linearGradient id="land-${i.id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${d3.color(i.land).brighter(0.25)}"/><stop offset="1" stop-color="${i.land}"/></linearGradient>`).join('')}
  `,
  );
  const zoomLayer = svg.append('g').attr('class', 'zoom-layer');
  const world = zoomLayer.append('g').attr('class', 'world');
  const geo = d3.geoPath(d3.geoIdentity().scale(map.cell));

  // Sea
  world
    .append('rect')
    .attr('x', -W)
    .attr('y', -H)
    .attr('width', W * 3)
    .attr('height', H * 3)
    .attr('fill', '#171B45');
  world.append('rect').attr('width', W).attr('height', H).attr('fill', 'url(#seaGlow)');
  const rand = mulberry32(42);
  const nearLand = (x, y) => map.islands.some((i) => i.sample(x, y) > i.threshold * 0.16);
  const grat = world.append('g').attr('class', 'graticule').attr('aria-hidden', 'true');
  for (let x = -W; x < W * 2; x += 240) grat.append('path').attr('d', `M${x},${-H}V${H * 2}`);
  for (let y = -H; y < H * 2; y += 240) grat.append('path').attr('d', `M${-W},${y}H${W * 2}`);
  const roseA = [W - 190, H - 200];
  let roseB = null;
  for (let k = 0; k < 900; k++) {
    const x = 200 + rand() * (W - 400),
      y = 200 + rand() * (H - 400);
    const clear = d3.min(map.islands, (i) => Math.hypot(i.x - x, i.y - y) - i.r * 1.45);
    if (Math.hypot(x - roseA[0], y - roseA[1]) > 700 && (!roseB || clear > roseB[2]))
      roseB = [x, y, clear];
  }
  const rhumb = world.append('g').attr('class', 'rhumb').attr('aria-hidden', 'true');
  for (const [cx, cy] of [roseA, roseB])
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      rhumb
        .append('path')
        .attr('d', `M${cx},${cy}L${cx + Math.cos(a) * 3200},${cy + Math.sin(a) * 3200}`)
        .classed('major', i % 4 === 0);
    }
  const waves = world.append('g').attr('class', 'sea-waves');
  for (let k = 0; k < 260; k++) {
    const x = rand() * W,
      y = rand() * H;
    if (nearLand(x, y) || nearLand(x + 40, y + 12)) continue;
    waves
      .append('use')
      .attr('href', '#m-wavebank')
      .attr('transform', `translate(${x},${y}) scale(${0.7 + rand() * 0.7})`);
  }
  const ships = world.append('g').attr('class', 'ships').attr('aria-hidden', 'true');
  const shipSpots = [];
  for (let k = 0; k < 2000 && shipSpots.length < 3; k++) {
    const x = 150 + rand() * (W - 300),
      y = 150 + rand() * (H - 300);
    if (
      map.islands.some(
        (i) => i.sample(x, y) > i.threshold * 0.05 || Math.hypot(i.x - x, i.y - y) < i.r * 1.55,
      )
    )
      continue;
    if (
      shipSpots.some((p) => Math.hypot(p[0] - x, p[1] - y) < 600) ||
      Math.hypot(x - roseA[0], y - roseA[1]) < 260 ||
      Math.hypot(x - roseB[0], y - roseB[1]) < 200
    )
      continue;
    shipSpots.push([x, y]);
  }
  shipSpots.forEach(([x, y], i) =>
    ships
      .append('use')
      .attr('href', '#m-ship')
      .attr('transform', `translate(${x},${y}) scale(${i % 2 ? -1.5 : 1.5},1.5)`),
  );
  const sparkle = world.append('g').attr('class', 'sea-sparkle');
  for (let k = 0; k < 160; k++) {
    const x = rand() * W,
      y = rand() * H;
    if (nearLand(x, y)) continue;
    sparkle
      .append('circle')
      .attr('cx', x)
      .attr('cy', y)
      .attr('r', 0.5 + rand() * 1.1)
      .attr('opacity', 0.15 + rand() * 0.4);
  }

  // Sea routes between islands (data: films linking two islands)
  const routeW = d3.scaleLinear([1, map.wmax], [0.8, 5.5]);
  const routePath = (r) => {
    const { a, b } = r,
      mx = (a.x + b.x) / 2,
      my = (a.y + b.y) / 2,
      dx = b.x - a.x,
      dy = b.y - a.y,
      len = Math.hypot(dx, dy);
    const bend = 0.12 * (r.source < r.target ? 1 : -1);
    return `M${a.x},${a.y}Q${mx - (dy / len) * len * bend},${my + (dx / len) * len * bend} ${b.x},${b.y}`;
  };
  const routes = world
    .append('g')
    .attr('class', 'routes')
    .selectAll('path')
    .data(map.routes)
    .join('path')
    .attr('d', routePath)
    .attr('stroke-width', (d) => routeW(d.weight));

  // Islands: ripples → shadow → land → terrain bands → coast ink
  const islandsG = world.append('g').attr('class', 'islands');
  const islandG = islandsG
    .selectAll('g.island')
    .data(map.islands)
    .join('g')
    .attr('class', (d) => `island island-${d.id}`);
  islandG
    .append('path')
    .attr('class', 'ripple r3')
    .attr('d', (d) => geo(d.contours.ripple3));
  islandG
    .append('path')
    .attr('class', 'ripple r2')
    .attr('d', (d) => geo(d.contours.ripple2));
  islandG
    .append('path')
    .attr('class', 'shallows')
    .attr('d', (d) => geo(d.contours.ripple1));
  islandG
    .append('path')
    .attr('class', 'land-shadow')
    .attr('d', (d) => geo(d.contours.shore))
    .attr('transform', 'translate(5,8)');
  islandG
    .append('path')
    .attr('class', 'beach')
    .attr('d', (d) => geo(d.contours.shore));
  islandG
    .append('path')
    .attr('class', 'land')
    .attr('d', (d) => geo(d.contours.shore))
    .attr('fill', (d) => `url(#land-${d.id})`);
  islandG
    .append('path')
    .attr('class', 'meadow')
    .attr('d', (d) => geo(d.contours.meadow))
    .attr('fill', (d) => d.mid);
  islandG
    .append('path')
    .attr('class', 'highland')
    .attr('d', (d) => geo(d.contours.high))
    .attr('fill', (d) => d.high);
  islandG
    .append('path')
    .attr('class', 'texture')
    .attr('d', (d) => geo(d.contours.shore));
  islandG
    .append('g')
    .attr('class', 'topo')
    .attr('stroke', (d) => d.ink)
    .selectAll('path')
    .data((d) => d.topo)
    .join('path')
    .attr('d', (c) => geo(c))
    .attr('class', (c, i) => (i === 0 ? 'inner-coast' : ''));
  islandG
    .append('path')
    .attr('class', 'coast')
    .attr('d', (d) => geo(d.contours.shore))
    .attr('stroke', (d) => d.ink);

  // Decorative cartography: compass + sea name + boats + sky lanterns
  const deco = world.append('g').attr('class', 'deco').attr('aria-hidden', 'true');
  drawCompass(deco, roseA[0], roseA[1], 1);
  drawCompass(deco, roseB[0], roseB[1], 0.55);
  deco
    .append('text')
    .attr('class', 'sea-name')
    .attr('x', roseB[0])
    .attr('y', roseB[1] - 92)
    .text('The Sea of Stories');
  deco
    .append('text')
    .attr('class', 'sea-name small')
    .attr('x', roseB[0])
    .attr('y', roseB[1] - 68)
    .text('dotted routes · films shared between islands');

  // Connections for the selected film
  const linkG = world.append('g').attr('class', 'film-links');

  // Films (data)
  const filmG = world
    .append('g')
    .attr('class', 'films')
    .selectAll('g.film')
    .data(map.films, (d) => d.film.id)
    .join('g')
    .attr('class', (d) => `film ${d.film.studio === 'Pixar' ? 'pixar' : 'disney'}`)
    .attr('transform', (d) => `translate(${d.x},${d.y})`)
    .attr('tabindex', 0)
    .attr('role', 'button')
    .attr(
      'aria-label',
      (d) =>
        `${d.film.title}, ${d.film.year}, ${d.film.studio}. Island: ${ISLAND[d.film.primary].name}.`,
    );
  const glyph = filmG.append('g').attr('class', 'glyph');
  const bloom = glyph.append('g').attr('class', 'bloom');
  bloom
    .append('circle')
    .attr('class', 'memory-glow')
    .attr('r', (d) => d.size * 2.6);
  bloom
    .append('circle')
    .attr('class', 'memory-ring')
    .attr('r', (d) => d.size + 6);
  bloom
    .append('circle')
    .attr('class', 'select-ring')
    .attr('r', (d) => d.size + 9);
  bloom.each(function (d) {
    drawGlyph(d3.select(this), d.film, d.size);
  });
  bloom
    .append('circle')
    .attr('class', 'hit')
    .attr('r', (d) => d.size + 7);

  // Labels
  const labelG = world.append('g').attr('class', 'labels');
  const filmLabel = labelG
    .selectAll('g.flabel')
    .data(map.films)
    .join('g')
    .attr('class', 'flabel')
    .attr('transform', (d) => `translate(${d.x},${d.y})`);
  filmLabel
    .append('text')
    .attr('class', 'ft')
    .attr('y', (d) => d.size + 15)
    .attr('fill', (d) => ISLAND[d.island].ink)
    .text((d) => d.film.title);
  const detail = filmLabel.append('g').attr('class', 'fdetail');
  detail
    .append('text')
    .attr('class', 'fm')
    .attr('y', (d) => d.size + 29)
    .attr('fill', (d) => ISLAND[d.island].ink)
    .text((d) => `${d.film.year} · IMDb ${d.film.rating?.toFixed(1) ?? '—'}`);
  detail
    .append('rect')
    .attr('class', 'fp-frame')
    .attr('x', (d) => d.size + 5)
    .attr('y', (d) => -d.size - 14)
    .attr('width', 30)
    .attr('height', 44);
  const posterImg = detail
    .append('image')
    .attr('x', (d) => d.size + 7)
    .attr('y', (d) => -d.size - 12)
    .attr('width', 26)
    .attr('height', 40)
    .attr('preserveAspectRatio', 'xMidYMid slice');
  let postersLoaded = false;

  const islandLabel = labelG
    .selectAll('g.ilabel')
    .data(map.islands)
    .join('g')
    .attr('class', 'ilabel')
    .each((d) => {
      const [[, y0]] = geo.bounds(d.contours.ripple2);
      d.lx = d.x;
      d.ly = Math.max(40, y0 + 6);
    })
    .attr('transform', (d) => `translate(${d.lx},${d.ly})`)
    .on('click', (e, d) => zoomToIsland(d));
  islandLabel
    .append('text')
    .attr('class', 'il-num')
    .attr('y', -30)
    .text((d) => d.num);
  islandLabel
    .append('text')
    .attr('class', 'il-name')
    .text((d) => d.name);
  islandLabel
    .append('text')
    .attr('class', 'il-sub')
    .attr('y', 19)
    .text((d) => `${d.epithet}  ·  ${d.count} films`);

  // Ornaments (procedural, NOT data) — inserted beneath film connections and symbols
  const inkOf = Object.fromEntries(ISLANDS.map((i) => [i.id, i.ink]));
  const orn = world
    .insert('g', '.film-links')
    .attr('class', 'ornaments')
    .attr('aria-hidden', 'true')
    .selectAll('use')
    .data(map.ornaments)
    .join('use')
    .attr('href', (d) => `#m-${d.motif}`)
    .attr(
      'transform',
      (d) => `translate(${d.x},${d.y}) scale(${d.flip ? -d.scale : d.scale},${d.scale})`,
    )
    .style('color', (d) => inkOf[d.island])
    .attr('class', 'orn');
  const landmarks = world
    .insert('g', '.film-links')
    .attr('class', 'landmarks')
    .attr('aria-hidden', 'true')
    .selectAll('use')
    .data(map.islands.filter((i) => i.landmark))
    .join('use')
    .attr('href', (d) => `#L-${d.id}`)
    .attr(
      'transform',
      (d) => `translate(${d.landmark.x},${d.landmark.y}) scale(${d.landmark.scale})`,
    )
    .style('color', (d) => d.ink);

  /* ---------- Zoom ---------- */
  const zoom = d3
    .zoom()
    .scaleExtent([0.3, 8])
    .on('zoom', (e) => {
      zoomLayer.attr('transform', e.transform);
      state.k = e.transform.k;
      glyph.attr('transform', `scale(${Math.pow(state.k, -0.45)})`);
      filmLabel.attr(
        'transform',
        (d) => `translate(${d.x},${d.y}) scale(${Math.pow(state.k, -0.75)})`,
      );
      islandLabel
        .attr(
          'transform',
          (d) => `translate(${d.lx},${d.ly}) scale(${Math.pow(Math.max(state.k, 0.5), -0.55)})`,
        )
        .classed('faded', state.k > 3);
      const k = state.k,
        ok = Math.pow(Math.max(k, 1), -0.35);
      orn.attr(
        'transform',
        (d) =>
          `translate(${d.x},${d.y}) scale(${(d.flip ? -d.scale : d.scale) * ok},${d.scale * ok})`,
      );
      landmarks.attr(
        'transform',
        (d) =>
          `translate(${d.landmark.x},${d.landmark.y}) scale(${d.landmark.scale * Math.pow(Math.max(k, 1), -0.2)})`,
      );
      svg
        .classed('zoom-global', k < 0.8)
        .classed('zoom-mid', k >= 0.8 && k < 1.45)
        .classed('zoom-close', k >= 1.45)
        .classed('zoom-detail', k >= 2.6);
      if (k >= 2.6 && !postersLoaded) {
        postersLoaded = true;
        posterImg.attr('href', (d) => posters[d.film.id]?.src ?? null);
      }
      updateLabels();
    });
  svg.call(zoom).on('dblclick.zoom', null);
  const fitTransform = () => {
    const vw = innerWidth,
      vh = innerHeight,
      L = Math.min(300, vw * 0.2),
      R = 330,
      T = 34,
      B = 92;
    const k = Math.min((vw - L - R) / (W - 300), (vh - T - B) / (H - 300));
    return d3.zoomIdentity
      .translate(L + (vw - L - R - W * k) / 2, T + (vh - T - B - H * k) / 2)
      .scale(k);
  };
  svg.call(zoom.transform, fitTransform());
  addEventListener('resize', () => svg.call(zoom.transform, fitTransform()));
  function zoomTo(x, y, k) {
    const vw = innerWidth - (state.selected ? 430 : 340),
      vh = innerHeight;
    svg
      .transition()
      .duration(1100)
      .ease(d3.easeCubicInOut)
      .call(zoom.transform, d3.zoomIdentity.translate(vw / 2 - x * k, vh / 2 - y * k).scale(k));
  }
  function zoomToIsland(isl) {
    const [[x0, y0], [x1, y1]] = geo.bounds(isl.contours.ripple1);
    const k = Math.min((innerWidth - 420) / (x1 - x0), (innerHeight - 160) / (y1 - y0)) * 0.9;
    zoomTo((x0 + x1) / 2, (y0 + y1) / 2, Math.min(k, 3.4));
  }
  $('#zoom-in').onclick = () => svg.transition().duration(400).call(zoom.scaleBy, 1.5);
  $('#zoom-out').onclick = () =>
    svg
      .transition()
      .duration(400)
      .call(zoom.scaleBy, 1 / 1.5);
  $('#zoom-reset').onclick = () => {
    clearSelection();
    svg.transition().duration(1000).call(zoom.transform, fitTransform());
  };

  /* ---------- Matching & visual state ---------- */
  const isChildhood = (f) =>
    state.birth != null && f.year - state.birth >= CHILD_MIN && f.year - state.birth <= CHILD_MAX;
  const matches = (f) =>
    (state.studio === 'all' || (state.studio === 'pixar') === (f.studio === 'Pixar')) &&
    f.year >= state.y0 &&
    f.year <= state.y1 &&
    (!state.island || f.islands.includes(state.island));
  let kin = new Set();

  function render(animate = true) {
    const sel = state.selected;
    const t = animate ? d3.transition().duration(450).ease(d3.easeCubicOut) : null;
    const op = (d) => {
      const f = d.film;
      if (sel) return f.id === sel.id || kin.has(f.id) ? 1 : 0.16;
      if (!matches(f)) return 0.1;
      if (state.birth != null && !isChildhood(f)) return 0.38;
      return 1;
    };
    const sc = (d) => (op(d) < 0.2 ? 0.7 : 1);
    (t ? filmG.transition(t) : filmG).style('opacity', op);
    (t ? bloom.transition(t) : bloom).attr('transform', (d) => `scale(${sc(d)})`);
    filmG
      .classed('memory', (d) => isChildhood(d.film))
      .classed('selected', (d) => sel && d.film.id === sel.id);
    filmG.classed(
      'secondary-hit',
      (d) =>
        state.island && d.film.primary !== state.island && d.film.islands.includes(state.island),
    );
    islandG.classed('dim', (d) => state.island && d.id !== state.island);
    routes
      .classed(
        'active',
        (d) => state.island && (d.source === state.island || d.target === state.island),
      )
      .classed(
        'dim',
        (d) => state.island && d.source !== state.island && d.target !== state.island,
      );
    d3.selectAll('.island-key li').classed('on', function () {
      return this.dataset.island === state.island;
    });
    const n = films.filter(matches).length;
    $('#match-count').textContent = `${n} of ${films.length} films`;
    updateLabels();
    updateTimeline();
  }

  function updateLabels() {
    const sel = state.selected,
      filtered = state.island || state.studio !== 'all' || state.y0 > 1937 || state.y1 < 2026;
    filmLabel.classed('show', (d) => {
      const f = d.film;
      if (state.hover === f.id) return true;
      if (sel) return f.id === sel.id || kin.has(f.id);
      if (state.k >= 1.45) return matches(f);
      if (state.birth != null && isChildhood(f) && matches(f)) return state.k >= 1.15;
      return filtered && state.k >= 1.25 && matches(f);
    });
  }

  /* ---------- Hover tooltip ---------- */
  const tip = d3.select('#tip');
  filmG
    .on('mouseenter focus', (e, d) => {
      state.hover = d.film.id;
      showTip(e, d.film);
      updateLabels();
      d3.select(e.currentTarget).raise();
    })
    .on('mousemove', (e, d) => placeTip(e))
    .on('mouseleave blur', () => {
      state.hover = null;
      tip.classed('on', false);
      updateLabels();
    })
    .on('click', (e, d) => {
      e.stopPropagation();
      select(d.film);
    })
    .on('keydown', (e, d) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select(d.film);
      }
    });
  svg.on('click', () => {
    if (state.selected) clearSelection();
  });

  function showTip(e, f) {
    const p = posters[f.id],
      isl = ISLAND[f.primary];
    tip
      .html(
        `
      ${p ? `<img src="${p.src}" alt="" referrerpolicy="no-referrer" loading="lazy">` : ''}
      <div class="tip-body">
        <div class="tip-island" style="color:${gemSolid(f.primary)}">${isl.num} · ${isl.name}</div>
        <div class="tip-title">${f.title}</div>
        <div class="tip-meta">${f.year} · ${f.studio === 'Pixar' ? 'Pixar' : 'Walt Disney Animation'}</div>
        <div class="tip-rating"><span>IMDb</span> ${f.rating != null ? f.rating.toFixed(1) : '—'}</div>
        ${f.secondary.length ? `<div class="tip-also">also sails to ${f.secondary.map((s) => `<b style="color:${gemSolid(s)}">${ISLAND[s].name}</b>`).join(', ')}</div>` : ''}
        ${f.themeNames.length ? `<div class="tip-themes">Coded themes: ${f.themeNames.join(' · ')}</div>` : ''}
        ${isChildhood(f) ? `<div class="tip-memory">Premiered when you were ${f.year - state.birth}</div>` : ''}
      </div>`,
      )
      .classed('on', true);
    placeTip(e);
  }
  function placeTip(e) {
    const node = tip.node(),
      r = node.getBoundingClientRect();
    let x = (e.clientX ?? r.left) + 18,
      y = (e.clientY ?? r.top) + 18;
    if (e.type === 'focus') {
      const b = e.currentTarget.getBoundingClientRect();
      x = b.right + 12;
      y = b.top;
    }
    if (x + r.width > innerWidth - 12) x -= r.width + 36;
    if (y + r.height > innerHeight - 12) y = innerHeight - r.height - 12;
    tip.style('transform', `translate(${x}px,${y}px)`);
  }

  /* ---------- Selection, connections & folio ---------- */
  function select(f, fly = false) {
    state.selected = f;
    const ks = kindred(f, films);
    kin = new Set(ks.map((d) => d.film.id));
    const me = nodeById.get(f.id);
    linkG
      .selectAll('path')
      .data(ks, (d) => d.film.id)
      .join((enter) =>
        enter
          .append('path')
          .attr('stroke-dasharray', '1000')
          .attr('stroke-dashoffset', 1000)
          .call((s) =>
            s
              .transition()
              .duration(900)
              .delay((d, i) => i * 40)
              .attr('stroke-dashoffset', 0),
          ),
      )
      .attr('d', (d) => {
        const o = nodeById.get(d.film.id),
          mx = (me.x + o.x) / 2,
          my = (me.y + o.y) / 2,
          dx = o.x - me.x,
          dy = o.y - me.y;
        return `M${me.x},${me.y}Q${mx - dy * 0.18},${my + dx * 0.18} ${o.x},${o.y}`;
      })
      .attr('stroke-width', (d) => 0.6 + 2.4 * d.jaccard)
      .attr('stroke-opacity', (d) => 0.25 + 0.7 * d.jaccard);
    openFolio(f, ks);
    render();
    if (fly) zoomTo(me.x, me.y, Math.max(state.k, 2.4));
  }
  function clearSelection() {
    state.selected = null;
    kin = new Set();
    linkG.selectAll('path').remove();
    $('#folio').classList.remove('open');
    render();
  }

  function openFolio(f, ks) {
    const p = posters[f.id],
      isl = ISLAND[f.primary];
    const ev = [
      ...f.themes.map((t) => ({ label: t.theme, ...t })),
      ...f.life_stages.map((t) => ({ label: `Life stage · ${t.life_stage}`, ...t })),
    ];
    $('#folio-body').innerHTML = `
      <div class="folio-head" style="--gem:${gemSolid(f.primary)}">
        ${p ? `<figure><img src="${p.src}" alt="Poster for ${f.title}" referrerpolicy="no-referrer"><figcaption>${p.credit ? `Poster © ${p.credit}` : ''} · via <a href="${p.source}" target="_blank" rel="noreferrer">${p.version === 'official_catalogue_poster' ? (p.source.includes('pixar.com') ? 'Pixar' : 'Disney Animation') : 'Wikipedia'}</a></figcaption></figure>` : ''}
        <div class="eyebrow">${isl.num} · ${isl.name}</div>
        <h2 id="folio-title">${f.title}</h2>
        <p class="folio-meta">${f.year} · ${f.studio === 'Pixar' ? 'Pixar Animation Studios' : 'Walt Disney Animation Studios'}</p>
        <p class="folio-rating"><span class="big">${f.rating != null ? f.rating.toFixed(1) : '—'}</span> IMDb rating<small>${f.ratingSource}</small></p>
        ${state.birth != null ? `<p class="folio-memory">${f.year - state.birth >= 0 ? `You were <b>${f.year - state.birth}</b> when it premiered.` : `It premiered ${state.birth - f.year} years before you were born.`}</p>` : ''}
      </div>
      <section><h3>Why this island</h3><p class="rationale">${f.rationale}</p>
        <p class="prov">${f.basis} · ${f.islandReview.replaceAll('_', ' ')}</p></section>
      ${f.secondary.length ? `<section><h3>Also sails to</h3><ul class="chips">${f.secondary.map((s) => `<li style="--gem:${gemSolid(s)}">${ISLAND[s].num} · ${ISLAND[s].name}</li>`).join('')}</ul></section>` : ''}
      ${ev.length ? `<section><h3>Source-checked evidence</h3>${ev.map((t) => `<article><b>${t.label}</b><p>${t.evidence}</p><a href="${t.source_url}" target="_blank" rel="noreferrer">source ↗</a></article>`).join('')}</section>` : ''}
      ${f.relationships.length ? `<section><h3>Characters</h3>${f.relationships.map((r) => `<p class="rel"><b>${r.source_character}</b> &amp; <b>${r.target_character}</b> — ${r.relationship}</p>`).join('')}</section>` : ''}
      <section><h3>Kindred journeys <span>${ks.length} films share ≥ 2 islands</span></h3>
        ${
          ks.length
            ? `<ul class="kin">${ks
                .slice(0, 12)
                .map(
                  (d) =>
                    `<li><button data-id="${d.film.id}"><i style="background:${gemSolid(d.film.primary)}"></i>${d.film.title} <span>${d.film.year}</span></button></li>`,
                )
                .join('')}</ul>`
            : '<p class="prov">No other film shares two or more of its islands.</p>'
        }
      </section>
      <p class="prov foot"><a href="${f.source_url}" target="_blank" rel="noreferrer">Catalogue source ↗</a></p>`;
    $('#folio').classList.add('open');
    $('#folio-body').scrollTop = 0;
    $('#folio-body')
      .querySelectorAll('.kin button')
      .forEach(
        (b) =>
          (b.onclick = () =>
            select(
              films.find((x) => x.id === b.dataset.id),
              true,
            )),
      );
  }
  $('#folio-close').onclick = clearSelection;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') clearSelection();
  });

  /* ---------- Island key (legend + filter) ---------- */
  const key = d3
    .select('#island-key')
    .selectAll('li')
    .data(map.islands)
    .join('li')
    .attr('data-island', (d) => d.id)
    .html(
      (d) =>
        `<button><svg viewBox="-16 -16 32 32" width="26" height="26"></svg><span class="k-num">${d.num}</span><span class="k-name">${d.name}</span><span class="k-count">${d.count}</span></button>`,
    );
  key.select('svg').each(function (d) {
    const g = d3.select(this).append('g');
    const fake = { studio: 'Disney', primary: d.id, secondary: [] };
    drawGlyph(g, fake, 12);
  });
  key
    .select('button')
    .on('click', (e, d) => {
      state.island = state.island === d.id ? null : d.id;
      clearSelectionSoft();
      render();
    })
    .on('dblclick', (e, d) => zoomToIsland(d));
  function clearSelectionSoft() {
    if (state.selected) {
      state.selected = null;
      kin = new Set();
      linkG.selectAll('path').remove();
      $('#folio').classList.remove('open');
    }
  }

  d3.selectAll('#studio button').on('click', function () {
    state.studio = this.dataset.studio;
    d3.selectAll('#studio button').classed('on', function () {
      return this.dataset.studio === state.studio;
    });
    clearSelectionSoft();
    render();
  });

  /* ---------- Search (films + characters) ---------- */
  const options = [
    ...films.map((f) => ({ label: `${f.title} (${f.year})`, film: f })),
    ...films.flatMap((f) => f.characters.map((c) => ({ label: `${c} — ${f.title}`, film: f }))),
  ];
  $('#search-list').innerHTML = options
    .map((o) => `<option value="${o.label.replaceAll('"', '&quot;')}">`)
    .join('');
  $('#search').addEventListener('change', (e) => {
    const q = e.target.value.trim().toLowerCase();
    const hit =
      options.find((o) => o.label.toLowerCase() === q) ||
      options.find((o) => o.label.toLowerCase().includes(q));
    if (hit) {
      state.island = null;
      state.studio = 'all';
      state.y0 = 1937;
      state.y1 = 2026;
      setBrush();
      select(hit.film, true);
      e.target.blur();
    }
  });

  /* ---------- Birth year ---------- */
  $('#birth').addEventListener('input', (e) => {
    const v = +e.target.value;
    state.birth = v >= 1900 && v <= 2026 ? v : null;
    const n = state.birth != null ? films.filter(isChildhood).length : 0;
    $('#birth-note').textContent =
      state.birth != null
        ? n
          ? `${n} films premiered while you were ${CHILD_MIN}–${CHILD_MAX}. They glow gold.`
          : `No films premiered while you were ${CHILD_MIN}–${CHILD_MAX}.`
        : `Films released when you were ${CHILD_MIN}–${CHILD_MAX} will glow.`;
    render();
  });

  /* ---------- Timeline (brush + play) ---------- */
  const tl = d3.select('#timeline svg'),
    TW = 560,
    TH = 58;
  tl.attr('viewBox', `0 0 ${TW} ${TH}`);
  const tx = d3.scaleLinear([1936.5, 2026.5], [14, TW - 14]);
  const stacks = d3.rollup(
    films,
    (v) => v.sort((a, b) => d3.ascending(a.primary, b.primary)),
    (f) => f.year,
  );
  const dots = [];
  for (const [y, list] of stacks)
    list.forEach((f, i) => dots.push({ f, x: tx(y), y: TH - 18 - i * 6.2 }));
  const memBand = tl
    .append('rect')
    .attr('class', 'mem-band')
    .attr('y', 0)
    .attr('height', TH - 12);
  const tdots = tl
    .append('g')
    .selectAll('circle')
    .data(dots)
    .join('circle')
    .attr('cx', (d) => d.x)
    .attr('cy', (d) => d.y)
    .attr('r', 2.5)
    .attr('fill', (d) => gemSolid(d.f.primary));
  tl.append('g')
    .attr('class', 'tl-axis')
    .attr('transform', `translate(0,${TH - 11})`)
    .call(
      d3
        .axisBottom(tx)
        .tickValues([1940, 1960, 1980, 2000, 2020])
        .tickFormat(d3.format('d'))
        .tickSize(3),
    );
  const brush = d3
    .brushX()
    .extent([
      [10, 0],
      [TW - 10, TH - 12],
    ])
    .on('brush end', (e) => {
      if (!e.sourceEvent) return;
      if (!e.selection) {
        state.y0 = 1937;
        state.y1 = 2026;
      } else {
        state.y0 = Math.ceil(tx.invert(e.selection[0]));
        state.y1 = Math.floor(tx.invert(e.selection[1]));
      }
      clearSelectionSoft();
      render(false);
    });
  const brushG = tl.append('g').attr('class', 'brush').call(brush);
  function setBrush() {
    if (state.y1 < state.y0) [state.y0, state.y1] = [state.y1, state.y0];
    if (state.y0 <= 1937 && state.y1 >= 2026) brushG.call(brush.move, null);
    else brushG.call(brush.move, [tx(state.y0 - 0.45), tx(state.y1 + 0.45)]);
  }
  function updateTimeline() {
    tdots
      .attr('opacity', (d) => (matches(d.f) ? 1 : 0.18))
      .attr('r', (d) => (isChildhood(d.f) ? 3.2 : 2.5))
      .attr('stroke', (d) => (isChildhood(d.f) ? GOLD : 'none'));
    if (state.birth != null)
      memBand
        .attr('x', tx(state.birth + CHILD_MIN - 0.5))
        .attr('width', tx(state.birth + CHILD_MAX + 0.5) - tx(state.birth + CHILD_MIN - 0.5))
        .attr('opacity', 1);
    else memBand.attr('opacity', 0);
    $('#year-readout').textContent =
      state.y0 <= 1937 && state.y1 >= 2026 ? '1937 – 2026' : `${state.y0} – ${state.y1}`;
  }
  let playing = null;
  $('#play').onclick = () => {
    if (playing) {
      playing.stop();
      playing = null;
      $('#play').textContent = '▶';
      return;
    }
    clearSelectionSoft();
    $('#play').textContent = '❚❚';
    const start = performance.now(),
      dur = 14000;
    state.y0 = 1937;
    playing = d3.timer(() => {
      const p = Math.min(1, (performance.now() - start) / dur);
      const y = Math.round(1937 + p * (2026 - 1937));
      if (y !== state.y1) {
        state.y1 = y;
        setBrush();
        render(false);
      }
      if (p >= 1) {
        playing.stop();
        playing = null;
        $('#play').textContent = '▶';
      }
    });
  };

  /* ---------- Legend: size key drawn with the real glyph ---------- */
  const lg = d3.select('#lg-size svg');
  [6, 7, 8].forEach((r, i) => {
    const g = lg.append('g').attr('transform', `translate(${18 + i * 52},0)`);
    drawGlyph(g.append('g'), { studio: 'Disney', primary: 'dreams', secondary: [] }, symbolSize(r));
    g.append('text')
      .attr('x', symbolSize(r) + 4)
      .attr('y', 4)
      .text(r.toFixed(1));
  });

  /* ---------- Legend toggle ---------- */
  $('#legend-toggle').onclick = (e) => {
    const c = $('#legend').classList.toggle('collapsed');
    e.currentTarget.setAttribute('aria-expanded', String(!c));
  };
  $('#coverage').textContent =
    `${films.filter((f) => f.themes.length).length} films carry earlier source-checked theme codes`;

  /* ---------- Opening: islands rise, then films bloom in release order ---------- */
  render(false);
  islandG
    .style('opacity', 0)
    .transition()
    .delay((d, i) => 150 + i * 110)
    .duration(1100)
    .style('opacity', 1);
  orn.style('opacity', 0).transition().delay(900).duration(1400).style('opacity', 1);
  routes.style('opacity', 0).transition().delay(1300).duration(1600).style('opacity', null);
  islandLabel
    .style('opacity', 0)
    .transition()
    .delay((d, i) => 700 + i * 110)
    .duration(900)
    .style('opacity', null);
  bloom
    .attr('transform', 'scale(0)')
    .transition()
    .delay((d) => 1100 + (d.film.yearFrac - 1937) * 26)
    .duration(700)
    .ease(d3.easeBackOut.overshoot(1.6))
    .attr('transform', 'scale(1)');
}

function drawCompass(g, x, y, s = 1) {
  const c = g
    .append('g')
    .attr('class', 'compass')
    .attr('transform', `translate(${x},${y}) scale(${s})`);
  c.append('circle').attr('r', 78);
  c.append('circle').attr('r', 70).attr('class', 'thin');
  c.append('circle').attr('r', 30).attr('class', 'thin');
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2,
      r0 = i % 8 ? 72 : 66;
    c.append('line')
      .attr('x1', Math.cos(a) * r0)
      .attr('y1', Math.sin(a) * r0)
      .attr('x2', Math.cos(a) * 78)
      .attr('y2', Math.sin(a) * 78)
      .attr('class', 'thin');
  }
  const ray = (len, w, rot, cls) =>
    c
      .append('path')
      .attr('d', `M0,${-len}L${w},0L0,${len * 0.12}L${-w},0Z`)
      .attr('transform', `rotate(${rot})`)
      .attr('class', cls);
  for (let i = 0; i < 4; i++) ray(46, 6, 45 + i * 90, 'ray minor');
  for (let i = 0; i < 4; i++) ray(66, 9, i * 90, 'ray major');
  c.append('circle').attr('r', 4).attr('class', 'hub');
  c.append('text').attr('y', -88).text('N');
}
