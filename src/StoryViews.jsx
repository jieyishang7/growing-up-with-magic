import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { themeNames, themeColor } from './model.js';
import { Poster, posters } from './Posters.jsx';
import { gallerySelection } from './galleryModel.js';
import { riverLayout, galaxyLayout, timeDomain } from './storyLayouts.js';
export const storyViews = [
  ['river', 'Emotion River'],
  ['galaxy', 'Story Galaxy'],
  ['garden', 'Emotional Garden'],
];
export const viewNotes = {
  river:
    'Each strand connects recorded appearances of one theme across release years. No audience change is inferred.',
  galaxy: 'Film–theme links show documented membership. Drag to rearrange; scroll to zoom.',
  garden:
    'Each fixed petal position is one theme. Filled petals mean documented presence, not intensity.',
};
function Mark({
  film,
  x,
  y,
  selected,
  setSelected,
  setHover,
  markSize,
  markStyle,
  birth,
  label = false,
}) {
  const young = birth && film.year - +birth >= 0 && film.year - +birth <= 18;
  const color = young ? '#f0b96b' : film.studio === 'Pixar' ? '#77a4ef' : '#e16bb8';
  return (
    <g
      className="story-film"
      transform={`translate(${x},${y})`}
      tabIndex="0"
      role="button"
      aria-label={`${film.title}, ${film.year}`}
      onClick={() => setSelected(film.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setSelected(film.id);
        }
      }}
      onMouseEnter={() => setHover(film.id)}
      onMouseLeave={() => setHover(null)}
      onFocus={() => setHover(film.id)}
      onBlur={() => setHover(null)}
    >
      <title>
        {film.title} · {film.year}
      </title>
      {selected === film.id && (
        <circle r={markSize + 7} fill="none" stroke="#f0b96b" strokeWidth="1" />
      )}
      {markStyle === 'ticks' ? (
        <path
          d={`M${-markSize},${film.studio === 'Pixar' ? -markSize : markSize}L${markSize},${film.studio === 'Pixar' ? markSize : -markSize}`}
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
        />
      ) : film.studio === 'Pixar' ? (
        <path
          d={`M0,${-markSize - 1}L${markSize + 1},0L0,${markSize + 1}L${-markSize - 1},0Z`}
          fill={markStyle === 'ring' ? '#080d25' : color}
          stroke={color}
        />
      ) : (
        <circle r={markSize} fill={markStyle === 'ring' ? '#080d25' : color} stroke={color} />
      )}
      <circle r={Math.max(13, markSize + 6)} fill="transparent" />
      {(selected === film.id || label) && (
        <text className="story-label" x={markSize + 11} y="4">
          {film.title}
        </text>
      )}
    </g>
  );
}
function Shelf({ films, ...props }) {
  return (
    <g className="unknown-shelf">
      <line x1="70" x2="950" y1="530" y2="530" stroke="#a495ed33" />
      <text x="70" y="548" className="axis-label">
        {films.length} FILMS AWAITING CODING · EXCLUDED FROM THIS THEMATIC VIEW
      </text>
      {films.map((f, i) => (
        <Mark
          key={f.id}
          film={f}
          x={80 + (i % 44) * 20}
          y={569 + Math.floor(i / 44) * 17}
          {...props}
          markSize={Math.min(props.markSize, 3.5)}
        />
      ))}
    </g>
  );
}
function Years({ domain = [1937, 2026] }) {
  const x = d3.scaleLinear().domain(domain).range([140, 935]);
  return (
    <g>
      {x.ticks(6).map((y) => (
        <g key={y}>
          <line
            x1={x(y)}
            x2={x(y)}
            y1="85"
            y2="485"
            stroke="#a495ed"
            strokeDasharray="2 6"
            opacity=".15"
          />
          <text x={x(y)} y="507" textAnchor="middle" className="axis-label">
            {y}
          </text>
        </g>
      ))}
      <text x="140" y="70" className="axis-label">
        RELEASE YEAR →
      </text>
    </g>
  );
}
export function RiverScenery({ films, match = () => true }) {
  const nodes = useMemo(() => riverLayout(films).filter((n) => match(n.film)), [films, match]);
  const line = d3
    .line()
    .x((d) => d[0])
    .y((d) => d[1])
    .curve(d3.curveCatmullRom.alpha(0.6));
  const band = d3
    .area()
    .x((d) => d[0])
    .y0((d) => d[1] - 3)
    .y1((d) => d[1] + 3)
    .curve(d3.curveCatmullRom.alpha(0.6));
  return (
    <>
      <Years domain={timeDomain(films)} />
      {themeNames.map((t, i) => {
        const members = nodes
          .filter((n) => n.film.themes.some((a) => a.theme === t))
          .sort((a, b) => a.x - b.x);
        if (!members.length) return null;
        const lane = 110 + i * 35;
        const pts = [[135, lane], ...members.map((n) => [n.x, n.y + (i - 4.5) * 2]), [950, lane]];
        return (
          <g key={t}>
            <text x="116" y={lane + 3} textAnchor="end" fill={themeColor(t)} fontSize="10">
              {t}
            </text>
            <path
              d={band(pts)}
              fill={themeColor(t)}
              fillOpacity=".12"
              stroke={themeColor(t)}
              strokeWidth=".4"
              strokeOpacity=".4"
            />
            <path
              d={line(pts)}
              fill="none"
              stroke={themeColor(t)}
              strokeWidth="1.1"
              opacity=".75"
            />
            {members.map((n) => (
              <circle
                key={n.film.id}
                cx={n.x}
                cy={n.y + (i - 4.5) * 2}
                r="1.5"
                fill={themeColor(t)}
              >
                <title>
                  {n.film.title} → {t}
                </title>
              </circle>
            ))}
          </g>
        );
      })}
    </>
  );
}
function River({ films, ...props }) {
  const nodes = riverLayout(films);
  return (
    <>
      <RiverScenery films={films} />
      {nodes.map((n) => (
        <Mark key={n.film.id} film={n.film} x={n.x} y={n.y} {...props} />
      ))}
      <Shelf films={films.filter((f) => !f.themes.length)} {...props} />
    </>
  );
}
function Galaxy({ films, ...props }) {
  const ref = useRef();
  const layout = useMemo(() => galaxyLayout(films), [films.map((f) => f.id).join('|')]);
  useEffect(() => {
    const root = d3.select(ref.current);
    const group = root.select('.galaxy-drawing');
    const nodes = layout.nodes.map((n) => ({ ...n }));
    const links = layout.links.map((l) => ({ source: l.source.id, target: l.target.id }));
    const sim = d3
      .forceSimulation(nodes)
      .force(
        'link',
        d3
          .forceLink(links)
          .id((n) => n.id)
          .distance(115),
      )
      .force('charge', d3.forceManyBody().strength(-180))
      .force('collide', d3.forceCollide(30))
      .stop();
    const byId = new Map(nodes.map((n) => [n.id, n]));
    function paint() {
      group.selectAll('[data-node]').attr('transform', function () {
        const n = byId.get(this.getAttribute('data-node'));
        return `translate(${n.x},${n.y})`;
      });
      group.selectAll('[data-edge]').attr('d', function () {
        const [a, b] = this.getAttribute('data-edge').split('|');
        const s = byId.get(a),
          t = byId.get(b);
        return `M${s.x},${s.y}Q${(s.x + t.x) / 2 + 20},${(s.y + t.y) / 2 - 25} ${t.x},${t.y}`;
      });
    }
    root.call(
      d3
        .zoom()
        .scaleExtent([0.7, 4])
        .on('zoom', (e) => group.attr('transform', e.transform)),
    );
    group.selectAll('[data-node]').call(
      d3
        .drag()
        .on('start', function (e) {
          e.sourceEvent.stopPropagation();
          sim.alpha(0.2).on('tick', paint).restart();
        })
        .on('drag', function (e) {
          const n = byId.get(this.getAttribute('data-node'));
          n.fx = e.x;
          n.fy = e.y;
          paint();
        })
        .on('end', () => sim.alphaTarget(0)),
    );
    return () => {
      root.on('.zoom', null);
      sim.stop();
    };
  }, [layout]);
  return (
    <g ref={ref}>
      <g className="galaxy-drawing">
        {layout.links.map((l, i) => (
          <path
            data-edge={`${l.source.id}|${l.target.id}`}
            key={i}
            d={`M${l.source.x},${l.source.y}Q${(l.source.x + l.target.x) / 2 + 20},${(l.source.y + l.target.y) / 2 - 25} ${l.target.x},${l.target.y}`}
            fill="none"
            stroke={themeColor(l.target.id)}
            strokeWidth=".9"
            opacity=".45"
          />
        ))}
        {layout.nodes.map((n) => (
          <g key={n.id} data-node={n.id} transform={`translate(${n.x},${n.y})`}>
            {n.theme ? (
              <g>
                <circle r="19" fill={themeColor(n.id)} fillOpacity=".08" />
                <circle r="7" fill={themeColor(n.id)} />
                <text className="story-label" x="13" y="-10" fill={themeColor(n.id)}>
                  {n.id}
                </text>
              </g>
            ) : (
              <Mark film={n.film} x="0" y="0" {...props} label />
            )}
          </g>
        ))}
      </g>
      <Shelf films={films.filter((f) => !f.themes.length)} {...props} />
    </g>
  );
}
function Garden({ films, ...props }) {
  const coded = films.filter((f) => f.themes.length);
  return (
    <>
      {coded.map((f, i) => {
        const x = 130 + (i % 5) * 185,
          y = 170 + Math.floor(i / 5) * 180;
        return (
          <g key={f.id} transform={`translate(${x},${y})`}>
            <path d="M0,7C-14,45 14,55 0,72" fill="none" stroke="#a495ed" opacity=".3" />
            <path
              d="M0,50Q-37,30 -29,48Q-18,68 0,50"
              fill="#8458cc33"
              stroke="#8458cc77"
              strokeWidth=".7"
            />
            {themeNames.map((t, j) => {
              const a = (j / 10) * Math.PI * 2,
                on = f.themes.some((r) => r.theme === t);
              return (
                <g key={t} transform={`rotate(${(a * 180) / Math.PI})`}>
                  <path
                    d="M0,-9C-24,-27 -17,-50 0,-61C17,-50 24,-27 0,-9Z"
                    fill={on ? themeColor(t) : 'none'}
                    fillOpacity=".18"
                    stroke={on ? themeColor(t) : '#77718a'}
                    strokeOpacity={on ? 0.9 : 0.14}
                    strokeWidth={on ? 1 : 0.5}
                  />
                  {on && (
                    <path
                      d="M0,-10Q-6,-35 0,-59"
                      fill="none"
                      stroke={themeColor(t)}
                      strokeWidth=".7"
                      opacity=".7"
                    />
                  )}
                  <title>
                    {t}: {on ? 'documented' : 'unknown / not recorded'}
                  </title>
                </g>
              );
            })}
            <Mark film={f} x="0" y="0" {...props} />
            <text
              x="0"
              y="92"
              textAnchor="middle"
              className="garden-title"
              onClick={() => props.setSelected(f.id)}
            >
              {f.title}
            </text>
            <text x="0" y="107" textAnchor="middle" className="axis-label">
              {f.year} · {f.themes.length} themes · pending review
            </text>
          </g>
        );
      })}
      <Shelf films={films.filter((f) => !f.themes.length)} {...props} />
      <g transform="translate(80,73)">
        {themeNames.map((t, i) => (
          <g key={t} transform={`translate(${i * 89},0)`}>
            <circle r="2" fill={themeColor(t)} />
            <text x="6" y="3" fontSize="8" fill="#afa2c2">
              {t}
            </text>
          </g>
        ))}
      </g>
    </>
  );
}
export default function StoryViews({ view, films, ...props }) {
  const Components = { river: River, galaxy: Galaxy, garden: Garden };
  const Component = Components[view];
  const count = films.filter((f) => f.themes.length).length;
  return (
    <svg
      className="story-view"
      viewBox="0 0 1000 630"
      role="img"
      aria-label={`${storyViews.find((v) => v[0] === view)?.[1]}: ${count} partially coded films`}
    >
      <Component films={films} {...props} />
      {!count && (
        <text x="500" y="290" textAnchor="middle" fill="#b6a7cc" fontSize="15">
          No coded films match these filters
        </text>
      )}
      <text x="70" y="622" className="axis-label">
        {count} / {films.length} MATCHING FILMS WITH PARTIAL CODING · HUMAN SECOND REVIEW PENDING
      </text>
    </svg>
  );
}

export function FlowerPortrait({ f }) {
  return (
    <svg
      viewBox="-75 -80 150 190"
      role="img"
      aria-label={`${f.title}: ${f.themes.map((t) => t.theme).join(', ')}`}
    >
      <path d="M0,9C-12,48 12,55 0,83" fill="none" stroke="#a495ed" strokeOpacity=".45" />
      <path
        d="M0,59Q-35,28 -31,54Q-18,71 0,59"
        fill="#8458cc22"
        stroke="#8458cc66"
        strokeWidth=".7"
      />
      {themeNames.map((t, i) => {
        const on = f.themes.some((r) => r.theme === t);
        return (
          <g key={t} transform={`rotate(${i * 36})`}>
            <path
              d="M0,-8C-23,-28 -18,-50 0,-62C18,-50 23,-28 0,-8Z"
              fill={on ? themeColor(t) : 'none'}
              fillOpacity=".2"
              stroke={on ? themeColor(t) : '#a495ed'}
              strokeWidth={on ? 1 : 0.5}
              strokeOpacity={on ? 1 : 0.13}
            />
            {on && (
              <path d="M0,-10Q-7,-35 0,-60" fill="none" stroke={themeColor(t)} strokeWidth=".6" />
            )}
          </g>
        );
      })}
      <circle r="4" fill={f.studio === 'Pixar' ? '#77a4ef' : '#e16bb8'} />
    </svg>
  );
}
function FlipFilmCard({ f, selected, setSelected, onEvidence }) {
  const [flipped, setFlipped] = useState(
    () =>
      f.themes.length > 0 && ['pixar-up', 'pixar-inside-out', 'pixar-turning-red'].includes(f.id),
  );
  const coded = f.themes.length > 0;
  return (
    <article className={`garden-item flip-film-card ${selected === f.id ? 'selected' : ''}`}>
      <button
        className="flower-select flip-trigger"
        aria-pressed={flipped}
        aria-label={`${flipped ? 'Show poster' : coded ? 'Show emotional flower' : 'Show film notes'} for ${f.title}`}
        onClick={() => {
          setFlipped(!flipped);
          setSelected(f.id);
        }}
      >
        <div className="flip-scene">
          <div className={`flip-inner ${flipped ? 'is-flipped' : ''}`}>
            <div className="flip-face flip-front" aria-hidden={flipped}>
              <Poster filmId={f.id} />
              <span className="flip-hint">
                {coded ? 'Reveal emotional flower' : 'View film notes'}
              </span>
            </div>
            <div className="flip-face flip-back" aria-hidden={!flipped}>
              {coded ? (
                <>
                  <FlowerPortrait f={f} />
                  <div className="flip-tags">
                    {f.themes.map((t) => (
                      <span key={t.theme} style={{ color: themeColor(t.theme) }}>
                        {t.theme}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flip-pending">
                  <span className="eyebrow">STORY NOTES</span>
                  <span className="pending-year">{f.year}</span>
                  <p>Theme evidence is still being reviewed.</p>
                </div>
              )}
              <span className="flip-hint">Return to poster</span>
            </div>
          </div>
        </div>
        <span className="eyebrow">
          {f.studio} · {f.year}
        </span>
        <h3>{f.title}</h3>
      </button>
      {f.life_stages.length > 0 && <p>{f.life_stages.map((s) => s.life_stage).join(' · ')}</p>}
      {posters[f.id] && (
        <a className="poster-credit" href={posters[f.id].source} target="_blank" rel="noreferrer">
          Poster © {posters[f.id].credit} · source ↗
        </a>
      )}
      <button className="garden-evidence" onClick={(e) => onEvidence(f.id, e.currentTarget)}>
        Evidence ↗
      </button>
    </article>
  );
}
export function GardenGallery({ films, selected, setSelected, onEvidence }) {
  const [expanded, setExpanded] = useState(false),
    [studio, setStudio] = useState('All studios'),
    [decade, setDecade] = useState('All decades');
  const container = useRef();
  const result = gallerySelection(films, { expanded, studio, decade });
  const browse = () => {
    setExpanded(true);
    container.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <div className="garden-browser" ref={container}>
      {expanded && (
        <div className="gallery-toolbar">
          <div>
            <span className="eyebrow">THE FILM ARCHIVE</span>
            <p>{result.total} films</p>
          </div>
          <label>
            Studio
            <select
              aria-label="Poster studio"
              value={studio}
              onChange={(e) => {
                setStudio(e.target.value);
              }}
            >
              {['All studios', 'Disney Animation', 'Pixar'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Decade
            <select
              aria-label="Poster decade"
              value={decade}
              onChange={(e) => {
                setDecade(e.target.value);
              }}
            >
              <option>All decades</option>
              {Array.from({ length: 10 }, (_, i) => 1930 + i * 10).map((y) => (
                <option key={y} value={y}>
                  {y}s
                </option>
              ))}
            </select>
          </label>
          <button
            className="gallery-featured"
            onClick={() => {
              setExpanded(false);
              setStudio('All studios');
              setDecade('All decades');
              container.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            Back to featured stories
          </button>
        </div>
      )}
      <div className="garden-gallery">
        {result.items.map((f) => (
          <FlipFilmCard
            key={f.id}
            f={f}
            selected={selected}
            setSelected={setSelected}
            onEvidence={onEvidence}
          />
        ))}
        {!result.items.length && <p>No films match these filters.</p>}
      </div>
      {!expanded ? (
        <div className="gallery-more">
          <button className="browse-all-films" onClick={browse}>
            {films.length === 95 ? 'Browse all 95 films' : `Browse ${films.length} matching films`}
          </button>
        </div>
      ) : (
        <div className="gallery-more">
          <button
            className="browse-all-films"
            onClick={() => {
              setExpanded(false);
              setStudio('All studios');
              setDecade('All decades');
              container.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            Show featured stories only
          </button>
        </div>
      )}
    </div>
  );
}
