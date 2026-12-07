import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as d3 from 'd3';
import {
  colors,
  themeColor,
  themeNames,
  jaccard,
  landscape,
  timePosition,
  decadeLabelPosition,
} from './model.js';
import './style.css';
import { Poster } from './Posters.jsx';
import { riverLayout, journeyPosition } from './storyLayouts.js';
import { RiverScenery, GardenGallery } from './StoryViews.jsx';
import { AudienceRecords } from './AudienceRecords.jsx';
const chapters = [
  'Time Tunnel',
  'Radial Time Disc',
  'Emotional Landscape',
  'Fingerprints',
  'Story Tree',
  'Story Universe',
  'Audience Echoes',
];
function Atlas({ data }) {
  const [mode, setMode] = useState(0),
    [studio, setStudio] = useState('All studios'),
    [theme, setTheme] = useState('All themes'),
    [stage, setStage] = useState('All life stages'),
    [decade, setDecade] = useState('All decades'),
    [selected, setSelected] = useState('pixar-inside-out'),
    [comparison, setComparison] = useState('pixar-coco'),
    [hover, setHover] = useState(null),
    [chapter, setChapter] = useState(0);
  const manualView = useRef(false);
  const notebookReturn = useRef(null);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const markSize = 2.5,
    markStyle = 'solid',
    birth = '';
  const showResearchChapters = false;
  const films = data.films;
  const positions = useMemo(() => landscape(films), [films]);
  const match = (f) =>
    (studio === 'All studios' || f.studio === studio) &&
    (theme === 'All themes' || f.themes.some((t) => t.theme === theme)) &&
    (stage === 'All life stages' || f.life_stages.some((s) => s.life_stage === stage)) &&
    (decade === 'All decades' || Math.floor(f.year / 10) * 10 === +decade);
  const matches = films.filter(match),
    active = films.find((f) => f.id === (hover || selected)),
    picked = films.find((f) => f.id === selected),
    other = films.find((f) => f.id === comparison);
  const go = (i) => {
    manualView.current = true;
    setChapter(i);
    if (i < 3) {
      setMode(i);
      document.getElementById('journey').scrollIntoView({ behavior: 'smooth' });
    } else document.getElementById('chapter-' + i).scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => {
    if (comparison === selected)
      setComparison(films.find((f) => f.id !== selected && f.themes.length)?.id || films[0].id);
  }, [selected, comparison, films]);
  useEffect(() => {
    if (!notebookOpen) return;
    const panel = document.querySelector('.film-notebook');
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setNotebookOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const controls = [...panel.querySelectorAll('button,select,a[href],summary')].filter(
        (el) => el.getClientRects().length,
      );
      const first = controls[0],
        last = controls.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      (notebookReturn.current || document.querySelector('.source-toggle'))?.focus();
    };
  }, [notebookOpen]);
  const shared =
    other && picked
      ? picked.themes.filter((t) => other.themes.some((a) => a.theme === t.theme))
      : [];
  return (
    <>
      <div className="atlas-workspace">
        {showResearchChapters && (
          <section className="intro">
            <div className="eyebrow">
              <span className="live" /> DISNEY ANIMATION × PIXAR · 1937—2026
            </div>
            <h1>
              The stories
              <br />
              that <em>grow</em> with us.
            </h1>
            <div className="intro-bottom">
              <p>
                We don’t just grow up watching stories.
                <br />
                We grow into the experiences they portray.
              </p>
              <p className="intro-question">
                How do animated films explore universal emotions
                <br />
                across the different stages of human life?
              </p>
              <button className="round" onClick={() => go(0)} aria-label="Enter the atlas">
                ↓
              </button>
            </div>
            <div className="stats">
              <span>
                <b>95</b> films
              </span>
              <span>
                <b>89</b> years between endpoints
              </span>
              <span>
                <b>10 / 95</b> partially theme-coded
              </span>
              <span>RESEARCH IN PROGRESS ↗</span>
            </div>
          </section>
        )}
        <div id="scroll-track" inert={notebookOpen ? true : undefined}>
          <section id="journey" className="journey">
            <div className="workspace-tools">
              <details className="filter-drawer">
                <summary>
                  Controls
                  {[
                    studio !== 'All studios',
                    theme !== 'All themes',
                    stage !== 'All life stages',
                    decade !== 'All decades',
                  ].filter(Boolean).length > 0 && (
                    <span className="filter-count">
                      {
                        [
                          studio !== 'All studios',
                          theme !== 'All themes',
                          stage !== 'All life stages',
                          decade !== 'All decades',
                        ].filter(Boolean).length
                      }
                    </span>
                  )}
                  <span className="filter-chevron">⌄</span>
                </summary>
                <div className="controlbar">
                  <label>
                    Studio
                    <select value={studio} onChange={(e) => setStudio(e.target.value)}>
                      {['All studios', 'Disney Animation', 'Pixar'].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Theme
                    <select value={theme} onChange={(e) => setTheme(e.target.value)}>
                      {['All themes', ...data.themes].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Story life
                    <select value={stage} onChange={(e) => setStage(e.target.value)}>
                      {['All life stages', ...data.life_stages].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Film time
                    <select value={decade} onChange={(e) => setDecade(e.target.value)}>
                      <option>All decades</option>
                      {d3.range(1930, 2030, 10).map((d) => (
                        <option key={d} value={d}>
                          {d}s
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    onClick={() => {
                      setStudio('All studios');
                      setTheme('All themes');
                      setStage('All life stages');
                      setDecade('All decades');
                    }}
                  >
                    Reset filters
                  </button>
                </div>
              </details>
              <button
                className="source-toggle"
                onClick={(e) => {
                  notebookReturn.current = e.currentTarget;
                  setNotebookOpen(true);
                }}
              >
                Sources ↗
              </button>
            </div>
            <div className="viz-shell">
              <Journey
                films={films}
                positions={positions}
                mode={mode}
                match={match}
                selected={selected}
                setSelected={setSelected}
                setHover={setHover}
                birth={birth}
                markSize={markSize}
                markStyle={markStyle}
                onInspect={(id) => {
                  setSelected(id);
                  notebookReturn.current = document.activeElement;
                  setNotebookOpen(true);
                }}
              />
              <div className="viz-corner">
                <h1 className="atlas-corner-title">Growing Up with Magic</h1>
                {matches.length} / 95 FILMS MATCH
                <br />
                <span>
                  {markStyle === 'ticks' ? '╱' : '●'} Disney Animation{' '}
                  <span className="pixar">{markStyle === 'ticks' ? '╲' : '◆'} Pixar</span>
                </span>
              </div>
            </div>
            <div className="morph-control" role="navigation" aria-label="Explore five views">
              {[...chapters.slice(0, 3), 'Emotion River'].map((n, i) => (
                <button
                  key={n}
                  className={Math.round(mode) === i ? 'active' : ''}
                  aria-pressed={Math.round(mode) === i}
                  onClick={() => {
                    setHover(null);
                    manualView.current = true;
                    setMode(i);
                    setChapter(i);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <span className="step-number">{i + 1}</span>
                  <span className="step-title">{n}</span>
                </button>
              ))}
              <button
                onClick={() =>
                  document.getElementById('garden-below').scrollIntoView({ behavior: 'smooth' })
                }
              >
                <span className="step-number">5</span>
                <span className="step-title">Emotional Garden</span>
              </button>
            </div>
            <div className="film-strip">
              <div>
                <span className="eyebrow">
                  {active.studio} · {active.year}
                </span>
                <h3>{active.title}</h3>
              </div>
              <div>
                <small>STORY LIFE</small>
                <p>{active.life_stages.map((s) => s.life_stage).join(' · ') || 'Not yet coded'}</p>
              </div>
              <div>
                <small>DOCUMENTED THEMES</small>
                <p>
                  {active.themes.map((t) => t.theme).join(' · ') || 'Unknown — awaiting evidence'}
                </p>
              </div>
              <button
                className="evidence-trigger"
                onClick={(e) => {
                  notebookReturn.current = e.currentTarget;
                  setSelected(active.id);
                  setNotebookOpen(true);
                }}
              >
                View evidence ↗
              </button>
            </div>
          </section>
        </div>
        {showResearchChapters && (
          <>
            <section id="chapter-3" className="chapter fingerprints">
              <div className="section-head">
                <div>
                  <div className="eyebrow">04 / EMOTIONAL FINGERPRINTS</div>
                  <h2>
                    Every story leaves
                    <br />a different impression.
                  </h2>
                </div>
                <p>
                  Categorical presence, never emotional intensity.
                  <br />
                  Hollow glyphs are uncoded, not emotionless.
                  <br />
                  The same ten positions carry the same themes.
                </p>
              </div>
              <div className="legend">
                {themeNames.map((t) => (
                  <button
                    key={t}
                    aria-pressed={theme === t}
                    onClick={() => {
                      setTheme(theme === t ? 'All themes' : t);
                    }}
                  >
                    <i style={{ background: themeColor(t) }} />
                    {t}
                  </button>
                ))}
              </div>
              <div className="fingerprint-wall">
                {matches.map((f) => (
                  <button
                    className={`fingerprint ${f.id === selected ? 'chosen' : ''}`}
                    key={f.id}
                    onClick={() => setSelected(f.id)}
                    title={`Select ${f.title}`}
                  >
                    <Glyph film={f} />
                    <strong>{f.title}</strong>
                    <small>
                      {f.year} ·{' '}
                      {f.themes.length ? `${f.themes.length} documented themes` : 'Awaiting coding'}
                    </small>
                  </button>
                ))}
              </div>
              <div className="compare">
                <div>
                  <span className="eyebrow">SIDE BY SIDE</span>
                  <h3>
                    {picked.title} <em>×</em>
                  </h3>
                </div>
                <div className="compare-glyphs">
                  <Glyph film={picked} />
                  {other && <Glyph film={other} />}
                </div>
                <label>
                  Compare with
                  <select value={comparison} onChange={(e) => setComparison(e.target.value)}>
                    {films
                      .filter((f) => f.id !== selected)
                      .map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.title}
                        </option>
                      ))}
                  </select>
                </label>
                <p>
                  {picked.themes.length && other?.themes.length
                    ? `Shared documented themes: ${shared.map((t) => t.theme).join(', ') || 'none in current annotations'}. Jaccard similarity: ${jaccard(picked, other).toFixed(2)}.`
                    : 'Both films need theme annotations before comparison.'}
                  <small>
                    Partial annotations can understate shared themes. This is not a measure of
                    emotional depth.
                  </small>
                </p>
              </div>
            </section>
            <section id="chapter-4" className="chapter">
              <div className="section-head">
                <div>
                  <div className="eyebrow">05 / STORY TREE</div>
                  <h2>
                    Many ages.
                    <br />
                    Intertwined lives.
                  </h2>
                </div>
                <p>
                  A film can inhabit more than one stage.
                  <br />
                  Expand a branch to inspect the evidence.
                  <br />
                  Character relationships remain separate from theme links.
                </p>
              </div>
              <StoryTree films={films} match={match} setSelected={setSelected} />
            </section>
            <section id="chapter-5" className="chapter">
              <div className="section-head">
                <div>
                  <div className="eyebrow">06 / STORY UNIVERSE</div>
                  <h2>
                    A constellation
                    <br />
                    of shared experiences.
                  </h2>
                </div>
                <p>
                  Film → theme links encode documented membership.
                  <br />
                  Drag nodes. Zoom into the connections.
                  <br />
                  {matches.filter((f) => f.themes.length).length} coded films in the current
                  selection.
                </p>
              </div>
              <Universe
                films={matches.filter((f) => f.themes.length)}
                selected={selected}
                setSelected={setSelected}
                setTheme={setTheme}
              />
            </section>
            <section id="chapter-6" className="chapter">
              <div className="section-head">
                <div>
                  <div className="eyebrow">07 / IMDb AUDIENCE ECHOES</div>
                  <h2>
                    How the audience
                    <br />
                    rates the stories.
                  </h2>
                </div>
                <p>
                  31 historical Pixar rating records. Observation dates unknown.
                  <br />
                  Acquired October 29, 2026 from pixarfilms.
                  <br />
                  Ratings do not measure nostalgia or viewer growth.
                </p>
              </div>
              <Ratings films={matches} setSelected={setSelected} />
              <p className="note">
                Disney ratings remain unavailable. No audience reviews or viewer demographics have
                been collected. Secondary snapshot values have not yet been independently reconciled
                to IMDb title IDs.
              </p>
            </section>
            <section id="evidence" className="chapter evidence">
              <div className="eyebrow">OPEN NOTEBOOK / SELECTED FILM</div>
              <label>
                Inspect a film
                <select value={selected} onChange={(e) => setSelected(e.target.value)}>
                  {films.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.title} ({f.year})
                    </option>
                  ))}
                </select>
              </label>
              <h2>{picked.title}</h2>
              <p>
                <a href={picked.source_url} target="_blank" rel="noreferrer">
                  Film metadata source ↗
                </a>{' '}
                · {picked.verification} · precision: {picked.date_precision}
              </p>
              {[...picked.themes, ...picked.life_stages, ...picked.relationships].map((r, i) => (
                <article key={i}>
                  <b>
                    {r.theme ||
                      r.life_stage ||
                      `${r.source_character} → ${r.target_character}: ${r.relationship}`}
                  </b>
                  <p>{r.evidence}</p>
                  <a href={r.source_url} target="_blank" rel="noreferrer">
                    Source ↗
                  </a>
                  <small>
                    {r.evidence_locator} · {r.coding_rule} · {r.review_status.replaceAll('_', ' ')}{' '}
                    · {r.coded_at}
                  </small>
                </article>
              ))}
              {!picked.themes.length && (
                <p>No theme annotations yet. Missing evidence is never encoded as absence.</p>
              )}
            </section>
            <section id="methodology" className="chapter methodology">
              <div className="eyebrow">METHOD & LIMITS / VERSION 0.1</div>
              <h2>
                A beautiful atlas.
                <br />
                An open research process.
              </h2>
              <div className="method-grid">
                <div>
                  <h3>Three different clocks</h3>
                  <p>
                    <b>Film Time</b> records release year. <b>Story Life</b> describes documented
                    fictional experiences. <b>Viewer Time</b> estimates your age at release, without
                    assuming you watched the film then.
                  </p>
                </div>
                <div>
                  <h3>Coverage, honestly</h3>
                  <p>
                    {data.coverage.theme_films}/95 films have partial theme annotations;{' '}
                    {data.coverage.life_stage_films}/95 have life-stage coding;{' '}
                    {data.coverage.relationship_films}/95 have relationship evidence. Zero films
                    have a completed human second review. This purposive pilot cannot establish
                    historical or studio-wide trends.
                  </p>
                </div>
                <div>
                  <h3>How the landscape works</h3>
                  <p>
                    Binary positive theme sets → Jaccard similarity → deterministic pairwise stress
                    layout (420 iterations). Density contours summarize only coded film positions.
                    Distances are exploratory and depend on incomplete annotations. Uncoded films
                    stay in an indexed shelf.
                  </p>
                </div>
                <div>
                  <h3>Trace every mark</h3>
                  <p>
                    Source-linked, original paraphrases accompany every annotation. Fine timeline
                    guides encode fractional years; they are not additional observations. Existing
                    raw files and analyses are preserved. IMDb alone supplies audience ratings.
                  </p>
                  <a href={`${import.meta.env.BASE_URL}atlas.json`} download>
                    Download the atlas & provenance ↗
                  </a>
                </div>
              </div>
            </section>
          </>
        )}
        {notebookOpen && (
          <div className="notebook-backdrop" onClick={() => setNotebookOpen(false)}>
            <aside
              className="film-notebook"
              role="dialog"
              aria-modal="true"
              aria-labelledby="notebook-title"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setNotebookOpen(false);
              }}
            >
              <button
                className="notebook-close"
                onClick={() => setNotebookOpen(false)}
                autoFocus
                aria-label="Close film notes"
              >
                Close ×
              </button>
              <div className="eyebrow">FILM NOTES / EVIDENCE & SOURCES</div>
              <label>
                Inspect a film
                <select value={selected} onChange={(e) => setSelected(e.target.value)}>
                  {films.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.title} ({f.year})
                    </option>
                  ))}
                </select>
              </label>
              <Poster key={picked.id} filmId={picked.id} className="notebook-cover" credit />
              <h2 id="notebook-title">{picked.title}</h2>
              <p>
                {picked.studio} · {picked.year} · {picked.date_precision} precision
              </p>
              <a href={picked.source_url} target="_blank" rel="noreferrer">
                Metadata source ↗
              </a>
              <p className="notebook-status">{picked.verification}</p>
              <AudienceRecords film={picked} />
              {[...picked.themes, ...picked.life_stages, ...picked.relationships].map((r, i) => (
                <article key={i}>
                  <b>
                    {r.theme ||
                      r.life_stage ||
                      `${r.source_character} → ${r.target_character}: ${r.relationship}`}
                  </b>
                  <p>{r.evidence}</p>
                  <a href={r.source_url} target="_blank" rel="noreferrer">
                    Source ↗
                  </a>
                  <small>
                    {r.evidence_locator} · {r.review_status.replaceAll('_', ' ')} · {r.coded_at}
                  </small>
                </article>
              ))}
              {!picked.themes.length && (
                <p className="notebook-status">
                  Not yet theme-coded. Missing evidence is unknown, never zero.
                </p>
              )}
              <details className="workspace-method">
                <summary>How to read this atlas</summary>
                <p>
                  Film Time is release year. Story Life describes fictional experiences. Viewer Time
                  is approximate calendar age at release, not age at first viewing.
                </p>
                <p>
                  Theme coding covers {data.coverage.theme_films}/95 films partially; none have a
                  completed human second review. The landscape uses Jaccard similarity and a
                  deterministic stress layout. Only coded films enter contours; uncoded films remain
                  on a shelf. Fine rings are time guides, not additional observations.
                </p>
                <a href={`${import.meta.env.BASE_URL}atlas.json`} download>
                  Download data & provenance ↗
                </a>
              </details>
            </aside>
          </div>
        )}
      </div>
      <section id="garden-below" className="garden-below" inert={notebookOpen ? true : undefined}>
        <div className="garden-below-heading">
          <div>
            <span className="eyebrow">05 / EMOTIONAL GARDEN</span>
            <h2>The stories, in bloom.</h2>
            <p>Explore the film posters. Flower marks show documented themes where available.</p>
          </div>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Back to atlas ↑
          </button>
        </div>
        <GardenGallery
          films={matches}
          selected={selected}
          setSelected={setSelected}
          onEvidence={(id, trigger) => {
            notebookReturn.current = trigger;
            setSelected(id);
            setNotebookOpen(true);
          }}
        />
      </section>
    </>
  );
}
function Journey({
  films,
  positions,
  mode,
  match,
  selected,
  setSelected,
  setHover,
  birth,
  markSize = 2.5,
  markStyle = 'solid',
  onInspect,
}) {
  const ref = useRef(),
    group = useRef();
  const [animated, setAnimated] = useState(mode);
  const current = useRef(mode);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = mode;
      setAnimated(mode);
      return;
    }
    const from = current.current;
    const timer = d3.timer((t) => {
      const v = d3.interpolateNumber(from, mode)(d3.easeCubicInOut(Math.min(t / 650, 1)));
      current.current = v;
      setAnimated(v);
      if (t >= 650) timer.stop();
    });
    return () => timer.stop();
  }, [mode]);
  useEffect(() => {
    const svg = d3.select(ref.current);
    if (mode > 1.8) {
      const zoom = d3
        .zoom()
        .scaleExtent([0.7, 5])
        .on('zoom', (e) => d3.select(group.current).attr('transform', e.transform));
      svg.call(zoom);
      return () => svg.on('.zoom', null);
    }
    d3.select(group.current).attr('transform', null);
  }, [mode > 1.8]);
  const guides = useMemo(() => d3.range(1937, 2026.01, 0.25), []);
  const m = animated;
  const unfold = Math.max(0, Math.min(1, m - 2));
  const riverPositions = useMemo(
    () => new Map(riverLayout(films).map((n) => [n.film.id, [n.x, n.y]])),
    [films],
  );
  const contours = useMemo(
    () =>
      d3
        .contourDensity()
        .x((d) => d[0])
        .y((d) => d[1])
        .size([1000, 630])
        .bandwidth(48)
        .thresholds(20)(
        films.filter((f) => f.themes.length && match(f)).map((f) => positions.get(f.id)),
      ),
    [films, positions, match],
  );
  return (
    <svg
      ref={ref}
      className="journey-svg"
      viewBox={d3
        .interpolateArray(
          [130, 15, 740, 640],
          [0, 0, 1000, 640],
        )(Math.max(0, Math.min(1, m - 1)))
        .join(' ')}
      role="img"
      aria-label="95 films continuously transform from time tunnel through thematic landscape to emotion river"
    >
      <defs>
        <linearGradient id="ink">
          <stop stopColor="#8458cc" />
          <stop offset=".55" stopColor="#d62c9b" />
          <stop offset="1" stopColor="#a495ed" />
        </linearGradient>
      </defs>
      <g ref={group}>
        <g opacity={Math.max(0, 1 - Math.max(0, m - 1))}>
          {guides.map((y) => {
            const t = (y - 1937) / 89;
            const r0 = 34 + Math.pow(t, 1.8) * 300,
              r1 = 80 + t * 205;
            const r = d3.interpolateNumber(r0, r1)(Math.min(m, 1));
            return (
              <ellipse
                key={y}
                cx="500"
                cy={d3.interpolateNumber(255 + t * 100, 330)(Math.min(m, 1))}
                rx={r}
                ry={r * d3.interpolateNumber(0.74, 1)(Math.min(m, 1))}
                fill="none"
                stroke="url(#ink)"
                strokeWidth={Number.isInteger(y) ? 0.65 : 0.35}
                opacity={Number.isInteger(y) ? 0.65 : 0.24}
              />
            );
          })}
          {d3.range(0, 360, 2).map((a) => {
            const t = (a / 360) * Math.PI * 2 - Math.PI / 2;
            return (
              <line
                key={a}
                x1={500 + Math.cos(t) * 78}
                y1={330 + Math.sin(t) * 78}
                x2={500 + Math.cos(t) * 294}
                y2={330 + Math.sin(t) * 294}
                stroke="#a495ed"
                strokeWidth=".3"
                opacity={m * 0.18}
              />
            );
          })}
          {d3.range(1940, 2030, 10).map((y) => {
            const { anchor, label } = decadeLabelPosition(y, m);
            return (
              <g key={y} className="decade-guide" data-year={y}>
                <line
                  x1={anchor[0]}
                  y1={anchor[1]}
                  x2={label[0]}
                  y2={label[1]}
                  stroke="#b7a2d1"
                  strokeWidth=".5"
                  opacity={Math.max(0, 1 - m) * 0.6}
                />
                <text
                  x={label[0]}
                  y={label[1]}
                  textAnchor="middle"
                  className={`axis-label ${m < 0.95 ? 'depth-year' : ''}`}
                >
                  {y}
                </text>
              </g>
            );
          })}
        </g>
        <g opacity={Math.min(1, Math.max(0, m - 1)) * (1 - unfold)}>
          {contours.map((c, i) => (
            <path
              key={i}
              d={d3.geoPath()(c)}
              fill={i % 3 === 0 ? '#8458cc' : 'none'}
              fillOpacity=".025"
              stroke={i % 2 ? '#d62c9b' : '#8458cc'}
              strokeWidth=".7"
              opacity=".6"
            />
          ))}
          <text x="80" y="548" className="axis-label">
            UNCODED ARCHIVE · NOT INCLUDED IN SIMILARITY OR CONTOURS
          </text>
          <line x1="80" x2="920" y1="555" y2="555" stroke="#46445c" />
          {themeNames.map((t, i) => {
            const fs = films.filter((f) => f.themes.some((a) => a.theme === t) && match(f));
            if (!fs.length) return null;
            return (
              <text
                key={t}
                x={d3.mean(fs, (f) => positions.get(f.id)[0])}
                y={d3.mean(fs, (f) => positions.get(f.id)[1]) - 30 - (i % 2) * 10}
                className="cluster-label"
                fill={themeColor(t)}
              >
                {t.toUpperCase()}
              </text>
            );
          })}
        </g>
        <g opacity={unfold}>
          <RiverScenery films={films} match={match} />
          <line x1="70" x2="950" y1="530" y2="530" stroke="#a495ed33" />
          <text x="70" y="548" className="axis-label">
            UNCODED ARCHIVE · EXCLUDED FROM THEME STRANDS
          </text>
        </g>
        {films.map((f, i) => {
          const [x, y] = journeyPosition(f, i, m, films, positions, riverPositions),
            visible = match(f),
            picked = f.id === selected;
          const young = birth && f.year - +birth >= 0 && f.year - +birth <= 18;
          return (
            <g
              key={f.id}
              className="film-node"
              opacity={visible ? 1 : 0.08}
              transform={`translate(${x},${y})`}
              tabIndex={visible ? 0 : -1}
              role="button"
              aria-label={`${f.title}, ${f.year}, ${f.studio}`}
              onFocus={() => setHover(f.id)}
              onBlur={() => setHover(null)}
              onMouseEnter={() => setHover(f.id)}
              onMouseLeave={() => setHover(null)}
              onClick={() => {
                setSelected(f.id);
                onInspect?.(f.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelected(f.id);
                  onInspect?.(f.id);
                }
              }}
            >
              <title>
                {f.title} · {f.year}
              </title>
              {picked && <circle r={markSize + 8} fill="none" stroke="#f0b96b" strokeWidth=".8" />}
              {markStyle === 'ticks' ? (
                <line
                  x1={-markSize * 1.25}
                  x2={markSize * 1.25}
                  y1="0"
                  y2="0"
                  transform={`rotate(${f.studio === 'Pixar' ? 45 : -45})`}
                  stroke={young ? '#f0b96b' : f.studio === 'Pixar' ? '#77a4ef' : '#e16bb8'}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              ) : f.studio === 'Pixar' ? (
                <path
                  d={`M0,${-markSize - 1}L${markSize + 1},0L0,${markSize + 1}L${-markSize - 1},0Z`}
                  fill={markStyle === 'ring' ? '#080d25' : young ? '#f0b96b' : '#77a4ef'}
                  stroke={young ? '#f0b96b' : '#77a4ef'}
                  strokeWidth="1.5"
                />
              ) : (
                <circle
                  r={picked ? markSize + 1 : markSize}
                  fill={markStyle === 'ring' ? '#080d25' : young ? '#f0b96b' : '#e16bb8'}
                  stroke={young ? '#f0b96b' : '#e16bb8'}
                  strokeWidth="1.5"
                />
              )}
              <circle r={Math.max(14, markSize + 7)} fill="transparent" />
              {picked && (
                <text x={markSize + 12} y="4" className="selected-label">
                  {f.title} · {f.year}
                </text>
              )}
            </g>
          );
        })}
      </g>
      <text
        x="500"
        y={m < 1 ? '254' : '326'}
        textAnchor="middle"
        opacity={Math.max(0, 1 - m)}
        className="tunnel-center"
      >
        1937
        <tspan x="500" dy="20">
          THE BEGINNING
        </tspan>
      </text>
    </svg>
  );
}
function Glyph({ film }) {
  const arcs = d3.arc();
  return (
    <svg
      viewBox="0 0 110 110"
      aria-label={`${film.title}: ${film.themes.length} documented themes`}
    >
      <g transform="translate(55,55)">
        {[22, 29, 36, 43, 49].map((r) => (
          <circle key={r} r={r} stroke="#a495ed" strokeWidth=".35" opacity=".3" fill="none" />
        ))}
        {themeNames.map((t, i) => {
          const on = film.themes.some((a) => a.theme === t),
            a = (i / 10) * Math.PI * 2;
          return (
            <g key={t}>
              {[28, 33, 38, 43].map((r) => (
                <path
                  key={r}
                  d={arcs({
                    innerRadius: r,
                    outerRadius: r + 0.7,
                    startAngle: a + 0.04,
                    endAngle: a + Math.PI * 0.2 - 0.04,
                  })}
                  fill={on ? themeColor(t) : '#3a3757'}
                  opacity={on ? 1 : 0.35}
                />
              ))}
              <line
                x1={Math.sin(a + 0.31) * 46}
                y1={-Math.cos(a + 0.31) * 46}
                x2={Math.sin(a + 0.31) * 50}
                y2={-Math.cos(a + 0.31) * 50}
                stroke={on ? themeColor(t) : '#4b4566'}
                strokeWidth=".7"
              />
            </g>
          );
        })}
        <text
          textAnchor="middle"
          y="3"
          fill={film.themes.length ? '#f2eee8' : '#7f7b91'}
          fontSize="8"
        >
          {film.year}
        </text>
        {film.life_stages.map((s, i) => (
          <circle
            key={s.life_stage}
            cx={(i - (film.life_stages.length - 1) / 2) * 5}
            cy="13"
            r="1.4"
            fill="#f0b96b"
          />
        ))}
      </g>
    </svg>
  );
}
function StoryTree({ films, match, setSelected }) {
  const [open, setOpen] = useState('Childhood');
  const stages = ['Childhood', 'Adolescence', 'Adulthood', 'Later Life'];
  const root = d3.hierarchy({
    name: 'Story Life',
    children: stages.map((s) => ({
      name: s,
      children: films
        .filter((f) => match(f) && f.life_stages.some((a) => a.life_stage === s))
        .map((f) => ({ name: f.title, id: f.id })),
    })),
  });
  d3.tree().size([Math.PI * 2, 235])(root);
  const link = d3
    .linkRadial()
    .angle((d) => d.x)
    .radius((d) => d.y);
  return (
    <div className="tree-layout">
      <svg viewBox="0 0 650 580" aria-label="Radial tree of films by documented life stages">
        <g transform="translate(325,290)">
          {root.links().map((l, i) => (
            <path
              key={i}
              d={link(l)}
              fill="none"
              stroke={l.target.parent.data.name === open ? '#d62c9b' : '#645286'}
              strokeWidth=".8"
            />
          ))}
          {root.descendants().map((n, i) => (
            <g key={i} transform={`rotate(${(n.x * 180) / Math.PI - 90}) translate(${n.y},0)`}>
              <circle r={n.depth === 1 ? 5 : 3} fill={n.depth === 1 ? '#d62c9b' : '#a495ed'} />
              <text
                transform={`rotate(${90 - (n.x * 180) / Math.PI})`}
                x="8"
                y="-8"
                fontSize={n.depth === 2 ? '10' : '12'}
                fill="#dcd3ef"
                onClick={() => (n.data.id ? setSelected(n.data.id) : setOpen(n.data.name))}
              >
                {n.data.name}
              </text>
            </g>
          ))}
        </g>
      </svg>
      <div>
        {stages.map((s) => (
          <div className="branch" key={s}>
            <button aria-expanded={open === s} onClick={() => setOpen(open === s ? '' : s)}>
              {s}
              <span>{open === s ? '−' : '+'}</span>
            </button>
            {open === s &&
              films
                .filter((f) => match(f) && f.life_stages.some((a) => a.life_stage === s))
                .map((f) => (
                  <div key={f.id}>
                    <button onClick={() => setSelected(f.id)}>{f.title} ↗</button>
                    {f.relationships.map((r, i) => (
                      <p key={i}>
                        {r.source_character} → {r.target_character}
                        <small>
                          {r.relationship} · <a href={r.source_url}>evidence ↗</a>
                        </small>
                      </p>
                    ))}
                  </div>
                ))}
          </div>
        ))}
      </div>
    </div>
  );
}
function Universe({ films, selected, setSelected, setTheme }) {
  const ref = useRef();
  useEffect(() => {
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();
    const g = svg.append('g');
    svg.call(
      d3
        .zoom()
        .scaleExtent([0.5, 5])
        .on('zoom', (e) => g.attr('transform', e.transform)),
    );
    const ts = [...new Set(films.flatMap((f) => f.themes.map((t) => t.theme)))];
    const nodes = [
      ...ts.map((t) => ({ id: t, theme: true })),
      ...films.map((f) => ({ id: f.id, title: f.title })),
    ];
    const links = films.flatMap((f) => f.themes.map((t) => ({ source: f.id, target: t.theme })));
    const sim = d3
      .forceSimulation(nodes)
      .randomSource(d3.randomLcg(0.42))
      .force(
        'link',
        d3
          .forceLink(links)
          .id((d) => d.id)
          .distance(100),
      )
      .force('charge', d3.forceManyBody().strength(-220))
      .force('center', d3.forceCenter(500, 260))
      .force('collide', d3.forceCollide(27))
      .stop();
    sim.tick(240);
    const edges = g
      .append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', (d) => themeColor(d.target.id))
      .attr('opacity', 0.25)
      .attr('stroke-width', 0.7);
    const dot = g
      .append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('tabindex', 0)
      .attr('role', 'button')
      .attr('aria-label', (d) => d.title || d.id)
      .on('click', (_, d) => {
        if (d.title) setSelected(d.id);
        else setTheme(d.id);
      })
      .on('keydown', (e, d) => {
        if (e.key === 'Enter') {
          if (d.title) setSelected(d.id);
          else setTheme(d.id);
        }
      });
    dot
      .append('circle')
      .attr('r', (d) => (d.theme ? 8 : 4))
      .attr('fill', (d) =>
        d.theme ? themeColor(d.id) : d.id === selected ? '#f0b96b' : '#a495ed',
      );
    dot
      .append('text')
      .text((d) => d.title || d.id.toUpperCase())
      .attr('x', 12)
      .attr('y', 4)
      .attr('fill', '#dad0ed')
      .attr('font-size', (d) => (d.theme ? 11 : 10));
    function tick() {
      edges
        .attr('x1', (d) => d.source.x)
        .attr('y1', (d) => d.source.y)
        .attr('x2', (d) => d.target.x)
        .attr('y2', (d) => d.target.y);
      dot.attr('transform', (d) => `translate(${d.x},${d.y})`);
    }
    tick();
    dot.call(
      d3
        .drag()
        .on('start', () => sim.on('tick', tick).alphaTarget(0.15).restart())
        .on('drag', (e, d) => {
          d.fx = e.x;
          d.fy = e.y;
        })
        .on('end', () => sim.alphaTarget(0)),
    );
    return () => {
      sim.stop();
      svg.on('.zoom', null);
    };
  }, [films.map((f) => f.id).join('|'), selected]);
  return (
    <svg
      className="universe"
      ref={ref}
      viewBox="0 0 1000 520"
      aria-label="Network of films linked to documented themes"
    />
  );
}
function Ratings({ films, setSelected }) {
  const rated = films.filter((f) => f.rating),
    x = d3.scaleLinear().domain([1937, 2026]).range([70, 930]),
    y = d3.scaleLinear().domain([5.5, 9]).range([300, 40]);
  return (
    <svg
      viewBox="0 0 1000 370"
      className="ratings"
      aria-label="IMDb historical ratings against release year"
    >
      {d3.range(6, 9.1, 0.5).map((v) => (
        <g key={v}>
          <line x1="70" x2="930" y1={y(v)} y2={y(v)} stroke="#a495ed" opacity=".15" />
          <text x="35" y={y(v) + 4} className="axis-label">
            {v.toFixed(1)}
          </text>
        </g>
      ))}
      {d3.range(1940, 2030, 10).map((v) => (
        <text key={v} x={x(v)} y="335" textAnchor="middle" className="axis-label">
          {v}
        </text>
      ))}
      {rated.map((f) => (
        <g
          key={f.id}
          transform={`translate(${x(f.year)},${y(+f.rating.averageRating)})`}
          tabIndex="0"
          role="button"
          aria-label={`${f.title}, rating ${f.rating.averageRating}`}
          onClick={() => setSelected(f.id)}
          onKeyDown={(e) => e.key === 'Enter' && setSelected(f.id)}
        >
          <circle
            r={3 + Math.sqrt(+f.rating.numVotes) / 230}
            fill="#a495ed"
            fillOpacity=".4"
            stroke="#d86caf"
            strokeWidth=".7"
          />
          <title>
            {f.title} · {f.rating.averageRating}/10 · {Number(f.rating.numVotes).toLocaleString()}{' '}
            votes · historical secondary snapshot
          </title>
        </g>
      ))}
      <text x="70" y="365" className="axis-label">
        RELEASE YEAR →
      </text>
      <text x="700" y="365" className="axis-label">
        CIRCLE RADIUS = 3 + √VOTES / 230
      </text>
    </svg>
  );
}
fetch(`${import.meta.env.BASE_URL}atlas.json`)
  .then((r) => {
    if (!r.ok) throw Error('Dataset unavailable');
    return r.json();
  })
  .then((data) => createRoot(document.getElementById('root')).render(<Atlas data={data} />))
  .catch((error) => {
    document.getElementById('root').textContent =
      `Unable to load atlas: ${error.message}. Run npm run data and refresh.`;
  });
