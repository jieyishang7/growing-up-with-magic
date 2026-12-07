// Ornamental line-art motifs (NOT data). Drawn in each island's ink colour via currentColor,
// anchored at their base (0,0) so they stand on the land.
export const MOTIFS = `
<g id="m-tree"><path d="M0,0V-6" stroke="currentColor" stroke-width="1.1"/><circle cy="-11" r="6" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width=".9"/><path d="M-2.5,-12.5a3,3 0 0 1 3,-2.5" stroke="#FFF8E7" stroke-opacity=".55" stroke-width=".8" fill="none"/></g>
<g id="m-cottage"><rect x="-6" y="-9" width="12" height="9" fill="#FFF3DC" stroke="currentColor" stroke-width=".9"/><path d="M-8,-8.5L0,-16L8,-8.5Z" fill="currentColor" fill-opacity=".72" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"/><rect x="-2.2" y="-6.4" width="4.4" height="3.4" fill="#FFD166"/><rect x="3.2" y="-15" width="1.8" height="4" fill="currentColor"/></g>
<g id="m-lantern"><circle cy="-17" r="6.5" fill="#FFD166" fill-opacity=".18"/><path d="M-3,-20L3,-20L2.2,-13.5L-2.2,-13.5Z" fill="#FFD98A" stroke="#C98A2E" stroke-width=".6"/><path d="M-1.4,-13.5h2.8" stroke="#C98A2E" stroke-width=".8"/></g>
<g id="m-tallTree"><path d="M0,0V-21" stroke="currentColor" stroke-width="1"/><ellipse cy="-22" rx="7.5" ry="2.6" fill="currentColor" fill-opacity=".42" stroke="currentColor" stroke-width=".7"/><ellipse cy="-15.5" rx="5" ry="1.8" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width=".6"/><path d="M0,-9l-3,-3" stroke="currentColor" stroke-width=".6"/></g>
<g id="m-crystal"><path d="M-4,0L-5,-8L-2,-13L0,-8L-1,0Z" fill="#F1EEFF" fill-opacity=".85" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M0,0L1,-10L4,-15L6.5,-9L5,0Z" fill="#D9D0FF" fill-opacity=".9" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M4,-15L3.6,-1" stroke="#fff" stroke-opacity=".7" stroke-width=".5"/></g>
<g id="m-carousel"><rect x="-7.5" y="-2.2" width="15" height="2.2" fill="#FFF3DC" stroke="currentColor" stroke-width=".8"/><path d="M-5,-2.2V-10M0,-2.2V-10M5,-2.2V-10" stroke="currentColor" stroke-width=".7"/><path d="M-8.5,-10Q0,-19.5 8.5,-10Z" fill="#F287B2" fill-opacity=".85" stroke="currentColor" stroke-width=".8"/><path d="M-3,-10Q0,-18 0,-18M3,-10Q0,-18 0,-18" stroke="#FFF8E7" stroke-width=".9" fill="none"/><path d="M0,-18V-22L3,-21L0,-20" fill="#FFD166" stroke="currentColor" stroke-width=".5"/></g>
<g id="m-balloon"><ellipse cy="-17" rx="5.2" ry="6.2" fill="#A9D3F0" stroke="currentColor" stroke-width=".8"/><path d="M0,-23.2Q-2.6,-17 0,-10.8M0,-23.2Q2.6,-17 0,-10.8" stroke="#F287B2" stroke-width=".9" fill="none"/><path d="M-3,-12.5L-1.4,-8.4M3,-12.5L1.4,-8.4" stroke="currentColor" stroke-width=".5"/><rect x="-1.6" y="-8.4" width="3.2" height="2.4" fill="#C98A2E"/></g>
<g id="m-tower"><rect x="-3.2" y="-14" width="6.4" height="14" fill="#FFF3DC" stroke="currentColor" stroke-width=".8"/><path d="M-4.6,-14L0,-23L4.6,-14Z" fill="currentColor" fill-opacity=".75" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M0,-23V-27L3.2,-26L0,-25" fill="#F287B2" stroke="currentColor" stroke-width=".5"/><rect x="-1.1" y="-10" width="2.2" height="3" fill="#FFD166"/></g>
<g id="m-rose"><path d="M0,0Q1.5,-4 0,-8" stroke="currentColor" stroke-width=".9" fill="none"/><path d="M0.5,-4Q4,-6 4.5,-3.5Q2,-2.5 0.5,-4Z" fill="currentColor" fill-opacity=".55"/><circle cy="-10.5" r="3.8" fill="#C2335F" stroke="currentColor" stroke-width=".7"/><path d="M-1.5,-10.5a1.6,1.6 0 1 1 2.2,1.2M-2.6,-9.4a3,3 0 0 0 4.6,0.4" stroke="#FBD3DF" stroke-width=".6" fill="none"/></g>
<g id="m-bridge"><path d="M-10,0Q0,-10 10,0" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M-10,-2.5Q0,-12.5 10,-2.5" stroke="currentColor" stroke-width=".6" fill="none"/><path d="M-6,-3.6V-6.3M-2,-5.6V-8.6M2,-5.6V-8.6M6,-3.6V-6.3" stroke="currentColor" stroke-width=".6"/></g>
<g id="m-mountain"><path d="M-11,0L-2.5,-16L2.5,-8.5L6,-12.5L12,0Z" fill="currentColor" fill-opacity=".32" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"/><path d="M-5,-11.3L-2.5,-16L0.2,-11.9L-1.4,-12.8Z" fill="#FFF8E7"/><path d="M-1,-6L-4,0M2,-5L0,0M7,-7L5.5,0" stroke="currentColor" stroke-opacity=".5" stroke-width=".6"/></g>
<g id="m-palm"><path d="M0,0Q2.5,-7 1.2,-15" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M1.2,-15Q-4,-17 -7,-13M1.2,-15Q6,-18 8,-13.5M1.2,-15Q-1.5,-20 -4.5,-19.5M1.2,-15Q4,-21 6.5,-20" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>
<g id="m-observatory"><rect x="-6.5" y="-6" width="13" height="6" fill="#FFF3DC" stroke="currentColor" stroke-width=".8"/><path d="M-6.5,-6A6.5,6.5 0 0 1 6.5,-6Z" fill="currentColor" fill-opacity=".6" stroke="currentColor" stroke-width=".8"/><path d="M1,-9.5L7.5,-16" stroke="#FFD166" stroke-width="1.6" stroke-linecap="round"/><rect x="-1.2" y="-4.5" width="2.4" height="3" fill="#FFD166"/></g>
<g id="m-star"><path d="M0,-6V-1M0,-6" stroke="currentColor" stroke-width=".6" stroke-opacity=".5"/><path d="M0,-14L.9,-10.9L4,-10L.9,-9.1L0,-6L-.9,-9.1L-4,-10L-.9,-10.9Z" fill="#F4F1FF" stroke="currentColor" stroke-width=".5"/></g>
<g id="m-stairs"><path d="M-9,0h4v-4h4v-4h4v-4h4v-4h3" stroke="currentColor" stroke-width="1" fill="none" stroke-linejoin="round"/><path d="M10,-21.5L10.8,-18.8L13.5,-18L10.8,-17.2L10,-14.5L9.2,-17.2L6.5,-18L9.2,-18.8Z" fill="#F4F1FF" stroke="currentColor" stroke-width=".4"/></g>
<g id="m-dome"><rect x="-7" y="-6" width="14" height="6" fill="#FFF3DC" stroke="currentColor" stroke-width=".8"/><path d="M-7,-6A7,7 0 0 1 -2.3,-12.6L0,-6Z" fill="#F287B2"/><path d="M-2.3,-12.6A7,7 0 0 1 2.3,-12.6L0,-6Z" fill="#FFC93C"/><path d="M2.3,-12.6A7,7 0 0 1 7,-6L0,-6Z" fill="#22B39C"/><path d="M-7,-6A7,7 0 0 1 7,-6" stroke="currentColor" stroke-width=".8" fill="none"/><path d="M0,-13V-16" stroke="currentColor" stroke-width=".8"/></g>
<g id="m-flags"><path d="M-9,0V-13M9,0V-13" stroke="currentColor" stroke-width=".9"/><path d="M-9,-12Q0,-6.5 9,-12" stroke="currentColor" stroke-width=".5" fill="none"/><path d="M-6.5,-10.6l1.6,3.4l1.6,-3" fill="#F08A3C"/><path d="M-2.4,-9.4l1.6,3.4l1.6,-3.2" fill="#FFC93C"/><path d="M1.6,-9.3l1.6,3.3l1.6,-3.5" fill="#22B39C"/><path d="M5.4,-10.5l1.5,3.2l1.5,-3.5" fill="#8D6CE6"/></g>
`;

// Signature landmarks, one per island (ornament, NOT data). Ground line at y=0, ~80×80 units.
const star = (x, y, r, fill = '#F4F1FF') =>
  `<path d="M${x},${y - r}L${x + r * 0.28},${y - r * 0.28}L${x + r},${y}L${x + r * 0.28},${y + r * 0.28}L${x},${y + r}L${x - r * 0.28},${y + r * 0.28}L${x - r},${y}L${x - r * 0.28},${y - r * 0.28}Z" fill="${fill}" stroke="currentColor" stroke-width=".5"/>`;
const lantern = (x, y, s = 1) =>
  `<g transform="translate(${x},${y}) scale(${s})"><circle r="6" fill="#FFD166" fill-opacity=".16"/><path d="M-2.6,-3.4L2.6,-3.4L1.9,2.6L-1.9,2.6Z" fill="#FFDB8E" stroke="#B8822B" stroke-width=".5"/></g>`;
const ground = (rx = 40) =>
  `<ellipse cy="1" rx="${rx}" ry="${rx * 0.16}" fill="currentColor" fill-opacity=".16"/>`;

export const LANDMARKS = `
<g id="L-family">${ground(42)}
  <use href="#m-cottage" transform="translate(-30,2) scale(1.25)"/><use href="#m-cottage" transform="translate(31,3) scale(1.1,1.1)"/>
  <path d="M-6,0C-4,-12 -5,-19 -13,-27L-9,-30C-3,-24 -1.5,-22 0,-31C1.5,-22 3,-24 9,-30L13,-27C5,-19 4,-12 6,0Z" fill="#9A6440" stroke="currentColor" stroke-width="1"/>
  <g stroke="currentColor" stroke-width="1">
    <circle cx="-17" cy="-39" r="14" fill="#D9A45A"/><circle cx="17" cy="-39" r="14" fill="#D9A45A"/>
    <circle cx="0" cy="-49" r="20" fill="#E8B96A"/><circle cx="-10" cy="-61" r="12" fill="#EDC57A"/><circle cx="11" cy="-60" r="12" fill="#EDC57A"/>
  </g>
  <path d="M-12,-52a8,8 0 0 1 9,-6M6,-64a6,6 0 0 1 8,-2M-24,-41a6,6 0 0 1 5,-6" stroke="#FFF3D0" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  ${lantern(-14, -31)}${lantern(15, -30)}${lantern(2, -40)}${lantern(-7, -55, 0.9)}${lantern(10, -50, 0.9)}${lantern(-22, -44, 0.8)}${lantern(22, -45, 0.8)}
</g>
<g id="L-identity">${ground(40)}
  <ellipse cy="-5" rx="35" ry="10" fill="#E3E9FF" stroke="currentColor" stroke-width="1"/>
  <path d="M-26,-6h16M-4,-3h20M-18,-1h12" stroke="#A9B6E8" stroke-width=".9" stroke-linecap="round"/>
  <path d="M16,-4L14,1L19,5L23,1L21,-4Z" fill="#CFC2FF" fill-opacity=".45"/>
  <use href="#m-tallTree" transform="translate(-30,-3) scale(1.6)"/><use href="#m-tallTree" transform="translate(-21,-2) scale(1.25)"/>
  <g stroke="currentColor" stroke-width=".9" stroke-linejoin="round">
    <path d="M10,-6L8,-28L15,-44L22,-28L20,-6Z" fill="#F1EEFF"/><path d="M19,-6L22,-24L28,-34L33,-22L29,-6Z" fill="#D2C6FF"/><path d="M4,-6L3,-18L7,-25L11,-18L10,-6Z" fill="#E4DCFF"/>
  </g>
  <path d="M15,-44L14,-8M28,-34L27,-8" stroke="#fff" stroke-opacity=".8" stroke-width=".7"/>
  <circle cx="-4" cy="-5" r="3.2" fill="#fff" fill-opacity=".85"/>
</g>
<g id="L-childhood">${ground(40)}
  <path d="M6,0L17,-29L28,0" stroke="currentColor" stroke-width="1.4" fill="none"/>
  <circle cx="17" cy="-29" r="20" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="17" cy="-29" r="16" fill="none" stroke="currentColor" stroke-width=".5"/>
  <path d="M17,-49V-9M-3,-29H37M3,-43L31,-15M31,-43L3,-15" stroke="currentColor" stroke-width=".6"/>
  <g stroke="currentColor" stroke-width=".6"><circle cx="17" cy="-49" r="3" fill="#F287B2"/><circle cx="37" cy="-29" r="3" fill="#A9D3F0"/><circle cx="17" cy="-9" r="3" fill="#FFD166"/><circle cx="-3" cy="-29" r="3" fill="#B8E3C6"/><circle cx="31" cy="-43" r="3" fill="#FFD166"/><circle cx="3" cy="-15" r="3" fill="#F287B2"/><circle cx="31" cy="-15" r="3" fill="#C9B8EC"/><circle cx="3" cy="-43" r="3" fill="#A9D3F0"/></g>
  <circle cx="17" cy="-29" r="2.4" fill="#FFF3DC" stroke="currentColor" stroke-width=".7"/>
  <use href="#m-carousel" transform="translate(-20,1) scale(1.75)"/>
  <use href="#m-balloon" transform="translate(-30,-36) scale(.95)"/>
</g>
<g id="L-love">${ground(42)}
  <ellipse cx="6" cy="-5" rx="32" ry="10" fill="#353A82" stroke="currentColor" stroke-width="1"/>
  <ellipse cx="12" cy="-5" rx="6" ry="2.2" fill="#FFF3C8" fill-opacity=".9"/><path d="M-12,-7h10M18,-3h12" stroke="#8C93D9" stroke-width=".8" stroke-linecap="round"/>
  <path d="M-38,0V-20A10,10 0 0 1 -18,-20V0" stroke="currentColor" stroke-width="1.5" fill="none"/>
  <g fill="#C2335F" stroke="currentColor" stroke-width=".5"><circle cx="-38" cy="-12" r="2.6"/><circle cx="-36" cy="-25" r="2.6"/><circle cx="-28" cy="-30" r="2.8"/><circle cx="-20" cy="-25" r="2.6"/><circle cx="-18" cy="-12" r="2.6"/><circle cx="-38" cy="-4" r="2.2"/></g>
  <path d="M-36,-18q2,-2 4,0M-21,-17q2,-2 4,0" stroke="#3F7A4F" stroke-width="1" fill="none"/>
  <use href="#m-rose" transform="translate(34,1) scale(1.1)"/><use href="#m-rose" transform="translate(40,2) scale(.9)"/>
  ${lantern(0, -22, 1.2)}${lantern(13, -32, 1.1)}${lantern(24, -20, 1)}${lantern(5, -44, 0.9)}${lantern(-8, -35, 0.8)}
</g>
<g id="L-friendship">${ground(42)}
  <path d="M-40,-4Q0,-16 40,-4Q0,6 -40,-4Z" fill="#6FC9C0" stroke="currentColor" stroke-width=".9"/>
  <path d="M-26,-5h8M6,-6h10M20,-3h7" stroke="#E6FFF8" stroke-width=".8" stroke-linecap="round"/>
  <use href="#m-bridge" transform="translate(-12,-3) scale(1.45)"/><use href="#m-bridge" transform="translate(15,-4) scale(1.2)"/>
  <g stroke="currentColor" stroke-width=".8" stroke-linejoin="round">
    <rect x="-38" y="-24" width="9" height="12" fill="#F4E38E"/><path d="M-39.5,-24L-33.5,-31L-27.5,-24Z" fill="#E9805B"/>
    <rect x="-28" y="-27" width="8" height="15" fill="#FFF3DC"/><path d="M-29.5,-27L-24,-34L-18.5,-27Z" fill="#2BB59E"/>
    <rect x="22" y="-27" width="8" height="15" fill="#E9A18B"/><path d="M20.5,-27L26,-34L31.5,-27Z" fill="#79D5C7"/>
    <rect x="31" y="-23" width="9" height="11" fill="#FFF3DC"/><path d="M29.5,-23L35.5,-30L41.5,-23Z" fill="#E9805B"/>
  </g>
  <g fill="#FFD166"><rect x="-35" y="-21" width="2.6" height="2.6"/><rect x="-25.3" y="-24" width="2.6" height="2.6"/><rect x="24.7" y="-24" width="2.6" height="2.6"/><rect x="34.2" y="-20" width="2.6" height="2.6"/></g>
  <path d="M-2,-1L5,-1L3.5,1.6L-0.5,1.6Z M1.5,-1V-8L5.5,-2.5Z" fill="#FFF3DC" stroke="currentColor" stroke-width=".6"/>
</g>
<g id="L-courage">${ground(44)}
  <path d="M-44,0L-26,-34L-16,-20L-2,-56L12,-30L22,-40L44,0Z" fill="currentColor" fill-opacity=".34" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>
  <path d="M-30,-26L-26,-34L-22,-27L-25,-28.5Z M-8,-42L-2,-56L4,-44L0,-46.5Z M18,-34L22,-40L26,-34L22,-35.5Z" fill="#FFF8E7"/>
  <path d="M-20,-14L-26,0M-12,-24L-18,0M6,-24L12,0M16,-18L22,0M30,-18L34,0" stroke="currentColor" stroke-opacity=".45" stroke-width=".7"/>
  <path d="M-3,-33Q-5,-16 -6,0L6,0Q5,-16 3,-33Z" fill="#D8F3FF" stroke="#6FB6D6" stroke-width=".8"/>
  <path d="M-1,-30V-2M1.6,-26V-4" stroke="#9FD4EC" stroke-width=".6"/>
  <ellipse cy="1" rx="11" ry="3" fill="#8FD3F0" stroke="#6FB6D6" stroke-width=".6"/>
  <use href="#m-palm" transform="translate(-36,2) scale(1.2)"/><use href="#m-palm" transform="translate(36,2) scale(-1.1,1.1)"/>
</g>
<g id="L-dreams">${ground(42)}
  <path d="M-42,0Q0,-24 42,0Z" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width=".9"/>
  <path d="M-36,-2h6v-5h6v-5h6v-5h6" stroke="#FFF3DC" stroke-width="1.1" fill="none"/>
  <rect x="-12" y="-28" width="24" height="16" fill="#FFF3DC" stroke="currentColor" stroke-width="1"/>
  <path d="M-12,-28A12,12 0 0 1 12,-28Z" fill="currentColor" fill-opacity=".65" stroke="currentColor" stroke-width="1"/>
  <path d="M2,-33L19,-49" stroke="#FFD166" stroke-width="3" stroke-linecap="round"/>
  <rect x="-3" y="-23" width="6" height="9" fill="#FFD166"/><path d="M-12,-20h24" stroke="currentColor" stroke-width=".5"/>
  <path d="M-38,-56L-22,-68L-6,-62L10,-76L30,-66" stroke="#F4F1FF" stroke-width=".7" stroke-dasharray="2 2" fill="none"/>
  ${star(-38, -56, 3.4)}${star(-22, -68, 4.6)}${star(-6, -62, 3)}${star(10, -76, 5.2)}${star(30, -66, 3.6)}
</g>
<g id="L-acceptance">${ground(42)}
  <ellipse cy="-1" rx="38" ry="7" fill="#F6EBD8" stroke="currentColor" stroke-width=".8"/>
  <path d="M-30,-1H30M-16,-6L-22,4M16,-6L22,4M0,-8V6" stroke="currentColor" stroke-opacity=".35" stroke-width=".6"/>
  <rect x="-16" y="-42" width="32" height="38" fill="#FFF3DC" stroke="currentColor" stroke-width="1"/>
  <path d="M-19,-42L0,-60L19,-42Z" fill="currentColor" fill-opacity=".6" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>
  <g transform="translate(0,-28)" stroke="currentColor" stroke-width=".5">
    <path d="M0,0L0,-9A9,9 0 0 1 7.8,-4.5Z" fill="#F08A3C"/><path d="M0,0L7.8,-4.5A9,9 0 0 1 7.8,4.5Z" fill="#FFC93C"/><path d="M0,0L7.8,4.5A9,9 0 0 1 0,9Z" fill="#22B39C"/>
    <path d="M0,0L0,9A9,9 0 0 1 -7.8,4.5Z" fill="#2F7FD6"/><path d="M0,0L-7.8,4.5A9,9 0 0 1 -7.8,-4.5Z" fill="#8D6CE6"/><path d="M0,0L-7.8,-4.5A9,9 0 0 1 0,-9Z" fill="#F287B2"/>
    <circle r="9" fill="none" stroke-width="1"/><circle r="2.2" fill="#FFF8E7"/>
  </g>
  <path d="M-4,-4V-12A4,4 0 0 1 4,-12V-4Z" fill="currentColor" fill-opacity=".7"/>
  <use href="#m-dome" transform="translate(-28,-2) scale(1.25)"/><use href="#m-tower" transform="translate(28,-2) scale(1.15)"/><use href="#m-flags" transform="translate(0,4) scale(1.6,1)"/>
</g>
<g id="m-ship"><path d="M-16,0L16,0L11,7L-11,7Z" fill="#8A5A3A" stroke="#3A2414" stroke-width=".8"/><path d="M-3,0V-30M8,0V-22" stroke="#3A2414" stroke-width=".9"/><path d="M-3,-28Q-14,-17 -3,-4Z" fill="#FFF3DC" stroke="#3A2414" stroke-width=".6"/><path d="M-1,-27Q10,-16 -1,-4Z" fill="#FFF8E7" stroke="#3A2414" stroke-width=".6"/><path d="M8,-20Q16,-12 8,-3Z" fill="#FFF3DC" stroke="#3A2414" stroke-width=".6"/><path d="M-3,-30L4,-32L-3,-34Z" fill="#E9805B"/><path d="M-20,9q5,-3 10,0t10,0t10,0t10,0" stroke="#FFF8E7" stroke-opacity=".5" fill="none" stroke-width=".8"/></g>
<g id="m-wavebank"><path d="M0,0q6,-5 12,0t12,0t12,0" /><path d="M6,6q6,-5 12,0t12,0" /><path d="M-4,12q5,-4 10,0t10,0" /></g>
`;
