import React, { useState } from 'react';
import posterData from './posters-data.json';
export const posters = posterData;
export function Poster({ filmId, className = '', credit = false }) {
  const [failed, setFailed] = useState(false);
  const p = posters[filmId];
  if (!p) return null;
  return (
    <figure className={`film-poster ${className}`}>
      {!failed ? (
        <img
          key={p.src}
          src={p.src}
          alt={`${p.title} (${p.year}) ${p.caption}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="poster-fallback">
          {p.title}
          <small>Poster unavailable</small>
        </div>
      )}
      {credit && (
        <figcaption>
          <a href={p.source} target="_blank" rel="noreferrer">
            Poster source ↗
          </a>
          <span>© {p.credit}</span>
          {p.version === 'poster_version_pending_review' && <span>Poster edition to confirm</span>}
          <a href={p.file_source} target="_blank" rel="noreferrer">
            Artwork details ↗
          </a>
        </figcaption>
      )}
    </figure>
  );
}
