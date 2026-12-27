// Hand-built SVG product renders. Every view is generated from a colourway palette,
// so there are no image downloads and each image costs only a few KB of markup.

let uid = 0;
const nextId = () => `a${(uid++).toString(36)}`;

/* ---------- colour helpers ---------- */
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) {
  const A = hexToRgb(a); const B = hexToRgb(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}
const lighten = (c, t) => mix(c, '#ffffff', t);
const darken = (c, t) => mix(c, '#000000', t);

export const COLORWAYS = {
  onyx: { name: 'Onyx', shell: '#2a2a2d', band: '#1c1c1e', cushion: '#3a3a3e', metal: '#9a9aa0', bg: '#e8e5df', sun: '#d9d3c8', swatch: '#2a2a2d' },
  sandstone: { name: 'Sandstone', shell: '#d8c8b0', band: '#bfae94', cushion: '#cbb99f', metal: '#b3a690', bg: '#efe7da', sun: '#e6d6bd', swatch: '#d8c8b0' },
  sage: { name: 'Sage', shell: '#9cab95', band: '#7f8d79', cushion: '#8f9c89', metal: '#cfc9bc', bg: '#e4e8de', sun: '#ccd6c4', swatch: '#9cab95' },
  midnight: { name: 'Midnight', shell: '#2b3752', band: '#1d2538', cushion: '#333f5c', metal: '#a5aec2', bg: '#e2e4ea', sun: '#c9cfdc', swatch: '#2b3752' },
  clay: { name: 'Clay', shell: '#b5674b', band: '#97503a', cushion: '#a65d43', metal: '#d8c3b3', bg: '#f0e2d8', sun: '#e6c6b2', swatch: '#b5674b' },
};

function defs(p, c) {
  return `<defs>
    <radialGradient id="${p}bg" cx=".5" cy=".38" r=".8"><stop offset="0" stop-color="${lighten(c.bg, 0.45)}"/><stop offset="1" stop-color="${c.bg}"/></radialGradient>
    <linearGradient id="${p}sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lighten(c.shell, 0.22)}"/><stop offset=".5" stop-color="${c.shell}"/><stop offset="1" stop-color="${darken(c.shell, 0.28)}"/></linearGradient>
    <linearGradient id="${p}shv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lighten(c.shell, 0.18)}"/><stop offset="1" stop-color="${darken(c.shell, 0.22)}"/></linearGradient>
    <linearGradient id="${p}cu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${darken(c.cushion, 0.25)}"/><stop offset=".5" stop-color="${c.cushion}"/><stop offset="1" stop-color="${darken(c.cushion, 0.3)}"/></linearGradient>
    <linearGradient id="${p}me" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${darken(c.metal, 0.25)}"/><stop offset=".45" stop-color="${lighten(c.metal, 0.5)}"/><stop offset="1" stop-color="${darken(c.metal, 0.2)}"/></linearGradient>
    <radialGradient id="${p}sd"><stop offset="0" stop-color="#1a140c" stop-opacity=".32"/><stop offset="1" stop-color="#1a140c" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}gl" cx=".3" cy=".25" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>`;
}

const svg = (body, label, vb = '0 0 800 800') =>
  `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

/* Front view of the headphones, drawn in an 800×800 box (feet at ~y=710). */
function frontGroup(p, c) {
  const half = `
    <rect x="207" y="430" width="22" height="86" rx="6" fill="url(#${p}me)"/>
    <rect x="248" y="512" width="54" height="186" rx="24" fill="url(#${p}cu)"/>
    <rect x="150" y="494" width="128" height="222" rx="60" fill="url(#${p}sh)"/>
    <rect x="150" y="494" width="128" height="222" rx="60" fill="url(#${p}gl)"/>
    <path d="M168 560 C170 530 186 508 210 500" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>
    <rect x="196" y="484" width="40" height="26" rx="9" fill="${darken(c.shell, 0.18)}"/>
    <circle cx="164" cy="640" r="3.2" fill="${darken(c.shell, 0.4)}"/>`;
  return `
    <ellipse cx="400" cy="716" rx="300" ry="30" fill="url(#${p}sd)"/>
    <path d="M218 470 C210 250 296 142 400 142 C504 142 590 250 582 470" fill="none" stroke="${c.band}" stroke-width="34" stroke-linecap="round"/>
    <path d="M232 360 C240 236 312 162 400 160" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="7" stroke-linecap="round"/>
    <path d="M250 420 C252 268 318 188 400 188 C482 188 548 268 550 420" fill="none" stroke="url(#${p}cu)" stroke-width="18" stroke-linecap="round"/>
    <g>${half}</g>
    <g transform="translate(800 0) scale(-1 1)">${half}</g>`;
}

export function frontView(c, label) {
  const p = nextId();
  return svg(`${defs(p, c)}<rect width="800" height="800" fill="url(#${p}bg)"/>${frontGroup(p, c)}`, label);
}

export function sideView(c, label) {
  const p = nextId();
  return svg(`${defs(p, c)}
    <rect width="800" height="800" fill="url(#${p}bg)"/>
    <ellipse cx="400" cy="722" rx="230" ry="26" fill="url(#${p}sd)"/>
    <path d="M400 300 C400 170 394 60 372 -40" fill="none" stroke="${c.band}" stroke-width="40" stroke-linecap="round"/>
    <path d="M388 250 C388 160 384 70 366 -30" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="6" stroke-linecap="round"/>
    <rect x="388" y="250" width="24" height="96" rx="7" fill="url(#${p}me)"/>
    <path d="M246 520 C246 370 316 330 400 330 C484 330 554 370 554 520" fill="none" stroke="url(#${p}me)" stroke-width="14" stroke-linecap="round"/>
    <rect x="236" y="354" width="328" height="350" rx="164" fill="${darken(c.cushion, 0.2)}"/>
    <rect x="252" y="342" width="296" height="350" rx="148" fill="url(#${p}sh)"/>
    <rect x="284" y="374" width="232" height="286" rx="116" fill="none" stroke="${darken(c.shell, 0.3)}" stroke-opacity=".55" stroke-width="3"/>
    <rect x="252" y="342" width="296" height="350" rx="148" fill="url(#${p}gl)"/>
    <path d="M374 492 L400 548 L426 492" fill="none" stroke="url(#${p}me)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="${darken(c.shell, 0.35)}"><circle cx="330" cy="610" r="3"/><circle cx="342" cy="620" r="3"/><circle cx="354" cy="628" r="3"/></g>`, label);
}

export function detailView(c, label) {
  const p = nextId();
  const ink = '#3b362f';
  return svg(`${defs(p, c)}
    <rect width="800" height="800" fill="url(#${p}bg)"/>
    <circle cx="640" cy="420" r="392" fill="${darken(c.cushion, 0.15)}"/>
    <circle cx="676" cy="420" r="372" fill="url(#${p}sh)"/>
    <circle cx="676" cy="420" r="300" fill="none" stroke="${darken(c.shell, 0.3)}" stroke-opacity=".5" stroke-width="3"/>
    <circle cx="676" cy="420" r="372" fill="url(#${p}gl)"/>
    <rect x="312" y="318" width="20" height="64" rx="10" fill="url(#${p}me)"/>
    <rect x="304" y="404" width="20" height="64" rx="10" fill="url(#${p}me)"/>
    <circle cx="324" cy="508" r="7" fill="#5ad19a"/><circle cx="324" cy="508" r="14" fill="#5ad19a" opacity=".22"/>
    <rect x="320" y="566" width="26" height="54" rx="9" fill="${darken(c.shell, 0.55)}"/>
    <g stroke="${ink}" stroke-width="1.5" fill="none" opacity=".75">
      <path d="M300 350 H190 V300 H90"/><path d="M296 436 H90"/><path d="M310 508 H150 V560 H90"/><path d="M316 594 H200 V680 H90"/>
    </g>
    <g fill="${ink}" font-family="ui-sans-serif, system-ui, sans-serif" font-size="19" letter-spacing=".5">
      <text x="90" y="290">Volume</text><text x="90" y="426">Play / ANC</text><text x="90" y="550">Status light</text><text x="90" y="670">USB-C · 10 min = 5 h</text>
    </g>`, label);
}

export function caseView(c, label, { withPhones = true } = {}) {
  const p = nextId();
  const body = darken(c.shell, 0.12);
  return svg(`${defs(p, c)}
    <rect width="800" height="800" fill="url(#${p}bg)"/>
    <ellipse cx="400" cy="660" rx="290" ry="34" fill="url(#${p}sd)"/>
    <path d="M370 196 C370 150 430 150 430 196" fill="none" stroke="${darken(c.band, 0.1)}" stroke-width="16" stroke-linecap="round"/>
    <rect x="150" y="196" width="500" height="456" rx="210" fill="${body}"/>
    <rect x="150" y="196" width="500" height="456" rx="210" fill="url(#${p}gl)"/>
    <rect x="176" y="222" width="448" height="404" rx="186" fill="none" stroke="${lighten(body, 0.25)}" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>
    <rect x="610" y="404" width="40" height="22" rx="8" fill="url(#${p}me)"/>
    ${withPhones ? `<g opacity=".18" fill="none" stroke="#000" stroke-width="10" stroke-linecap="round"><path d="M290 470 C290 340 330 300 400 300 C470 300 510 340 510 470"/></g>` : ''}
    <text x="400" y="560" text-anchor="middle" font-family="Georgia, serif" font-size="26" letter-spacing="9" fill="${lighten(body, 0.35)}">VELMORA</text>`, label);
}

export function lifestyleView(c, label) {
  const p = nextId();
  const plinth = lighten(c.bg, 0.25);
  return svg(`${defs(p, c)}
    <linearGradient id="${p}wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lighten(c.bg, 0.15)}"/><stop offset="1" stop-color="${darken(c.bg, 0.06)}"/></linearGradient>
    <linearGradient id="${p}pl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${darken(plinth, 0.08)}"/><stop offset=".6" stop-color="${plinth}"/><stop offset="1" stop-color="${darken(plinth, 0.12)}"/></linearGradient>
    <rect width="800" height="800" fill="url(#${p}wall)"/>
    <circle cx="560" cy="270" r="190" fill="${c.sun}"/>
    <path d="M0 640 H800 V800 H0Z" fill="${darken(c.bg, 0.1)}"/>
    <rect x="196" y="598" width="408" height="202" fill="url(#${p}pl)"/>
    <ellipse cx="400" cy="598" rx="204" ry="36" fill="${lighten(plinth, 0.35)}"/>
    <g transform="translate(120 96) scale(.7)">${frontGroup(p, c)}</g>`, label);
}

/* ---------- accessories for the "You may also like" rail ---------- */
export function budsView(c, label) {
  const p = nextId();
  return svg(`${defs(p, c)}
    <rect width="800" height="800" fill="url(#${p}bg)"/>
    <ellipse cx="400" cy="640" rx="260" ry="26" fill="url(#${p}sd)"/>
    <rect x="232" y="420" width="336" height="216" rx="108" fill="url(#${p}shv)"/>
    <path d="M232 520 H568" stroke="${darken(c.shell, 0.3)}" stroke-width="3"/>
    <rect x="232" y="420" width="336" height="216" rx="108" fill="url(#${p}gl)"/>
    <circle cx="400" cy="570" r="5" fill="#5ad19a"/>
    <g transform="rotate(-18 320 300)"><ellipse cx="320" cy="300" rx="64" ry="78" fill="url(#${p}sh)"/><rect x="304" y="350" width="34" height="96" rx="17" fill="url(#${p}sh)"/><ellipse cx="300" cy="278" rx="30" ry="36" fill="${darken(c.cushion, 0.3)}"/></g>
    <g transform="rotate(18 488 300)"><ellipse cx="488" cy="300" rx="64" ry="78" fill="url(#${p}sh)"/><rect x="470" y="350" width="34" height="96" rx="17" fill="url(#${p}sh)"/><ellipse cx="508" cy="278" rx="30" ry="36" fill="${darken(c.cushion, 0.3)}"/></g>`, label);
}

export function standView(c, label) {
  const p = nextId();
  return svg(`${defs(p, c)}
    <rect width="800" height="800" fill="url(#${p}bg)"/>
    <ellipse cx="400" cy="690" rx="220" ry="26" fill="url(#${p}sd)"/>
    <ellipse cx="400" cy="660" rx="170" ry="34" fill="${darken(c.metal, 0.2)}"/>
    <ellipse cx="400" cy="650" rx="170" ry="34" fill="url(#${p}me)"/>
    <rect x="386" y="250" width="28" height="402" rx="10" fill="url(#${p}me)"/>
    <path d="M286 270 C286 196 340 170 400 170 C460 170 514 196 514 270" fill="none" stroke="url(#${p}me)" stroke-width="30" stroke-linecap="round"/>`, label);
}

export function cableView(c, label) {
  const p = nextId();
  const rings = [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${400 + i * 6}" cy="${400 + i * 4}" rx="${200 - i * 18}" ry="${150 - i * 14}" fill="none" stroke="${i % 2 ? c.band : lighten(c.band, 0.15)}" stroke-width="14"/>`).join('');
  return svg(`${defs(p, c)}
    <rect width="800" height="800" fill="url(#${p}bg)"/>
    <ellipse cx="400" cy="600" rx="260" ry="28" fill="url(#${p}sd)"/>
    ${rings}
    <path d="M590 430 C640 470 650 540 610 580" fill="none" stroke="${c.band}" stroke-width="14" stroke-linecap="round"/>
    <rect x="586" y="572" width="44" height="74" rx="10" fill="url(#${p}me)"/>
    <rect x="598" y="640" width="20" height="26" rx="4" fill="${darken(c.metal, 0.35)}"/>`, label);
}

export function speakerView(c, label) {
  const p = nextId();
  let dots = '';
  for (let y = 330; y <= 560; y += 22) for (let x = 250; x <= 550; x += 22) {
    if (((x - 400) ** 2) / 160 ** 2 + ((y - 445) ** 2) / 125 ** 2 < 1) dots += `<circle cx="${x}" cy="${y}" r="4"/>`;
  }
  return svg(`${defs(p, c)}
    <rect width="800" height="800" fill="url(#${p}bg)"/>
    <ellipse cx="400" cy="660" rx="280" ry="28" fill="url(#${p}sd)"/>
    <rect x="190" y="250" width="420" height="400" rx="150" fill="url(#${p}shv)"/>
    <rect x="190" y="250" width="420" height="400" rx="150" fill="url(#${p}gl)"/>
    <g fill="${darken(c.shell, 0.35)}">${dots}</g>
    <rect x="370" y="596" width="60" height="8" rx="4" fill="url(#${p}me)"/>`, label);
}

/** Gallery views for the main product in a given colourway. */
export function galleryFor(colorKey) {
  const c = COLORWAYS[colorKey];
  const n = c.name;
  return [
    { alt: `Arc One headphones in ${n}, front view`, render: () => frontView(c, `Arc One headphones in ${n}, front view`) },
    { alt: `Arc One in ${n}, side profile showing the ear cup`, render: () => sideView(c, `Arc One in ${n}, side profile showing the ear cup`) },
    { alt: `Close-up of the ${n} ear cup controls and USB-C port`, render: () => detailView(c, `Close-up of the ${n} ear cup controls and USB-C port`) },
    { alt: `Arc One on a plinth, ${n} colourway`, render: () => lifestyleView(c, `Arc One on a plinth, ${n} colourway`) },
    { alt: `Velmora travel case in ${n}`, render: () => caseView(c, `Velmora travel case in ${n}`) },
  ];
}
