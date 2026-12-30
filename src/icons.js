/* ============================================================
   AXIOM | icons.js — sistem ikon SVG monokrom & diagram orb optik
   ============================================================ */

const SVG_BASE = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

export const ICONS = {
  menu: '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="15" y2="12"/><line x1="4" y1="17" x2="18" y2="17"/>',
  lang: '<path d="M4 5h8M8 3v2M10.5 5c-.8 4-3 7-6.5 9M5.5 9c1.3 2.6 3.5 4.6 6.5 5.8"/><path d="M13 21l4-9 4 9M14.4 18h5.2"/>',
  axiom: '<g stroke="none"><path fill="currentColor" d="M12.02 2.52L14.16 6.18L8.37 16.21L18.58 13.02L5.66 21.48L1 21.48ZM18.72 14.07L23 21.48L14.07 21.48L12.21 18.3L16.92 18.3L15.63 15.97Z"/><path style="fill:var(--logo,#00E5FF)" d="M14.73 7.18L17.73 12.36L14.21 13.45L12.59 10.69Z"/></g>', // logo; bentuk yang sama di #splash dan ikon tab (index.html)
  fullscreen: '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
  arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="11 18 5 12 11 6"/>',
  arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/>',
  chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
  chevronRight: '<polyline points="9 18 15 12 9 6"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/>',
  bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  palette: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="21"/><line x1="3" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="21" y2="12"/>',
  chart: '<line x1="4" y1="20" x2="20" y2="20"/><line x1="4" y1="4" x2="4" y2="20"/><polyline points="7 15 11 10 15 13 20 6"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="16" y2="15"/><line x1="8" y1="19" x2="10" y2="19"/><line x1="14" y1="19" x2="16" y2="19"/>',
  ai: '<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6l2.1 2.1m0-12.8l-2.1 2.1m-8.6 8.6l-2.1 2.1"/><circle cx="12" cy="12" r="3"/>',
  history: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 12"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="10" x2="9" y2="20"/>',
  ray: '<line x1="3" y1="6" x2="12" y2="12"/><line x1="12" y1="12" x2="21" y2="6"/><line x1="12" y1="12" x2="20" y2="20"/><line x1="3" y1="12" x2="21" y2="12" stroke-dasharray="2 2"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><polyline points="21 16 15.5 10.5 5 20"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  replay: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  skipBack: '<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/>',
  skipForward: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>',
  record: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none"/>',
  volumeOn: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  volumeOff: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
  expand: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',
  close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><line x1="12" y1="18" x2="12" y2="22"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6m4-6v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  compass: '<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  flask: '<path d="M9 3h6m-5 0v5l-4.5 8.5A2 2 0 0 0 7.2 19h9.6a2 2 0 0 0 1.7-2.5L14 8V3"/><line x1="7" y1="14" x2="17" y2="14"/>',
  keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="6" y1="10" x2="6.01" y2="10"/><line x1="10" y1="10" x2="10.01" y2="10"/><line x1="14" y1="10" x2="14.01" y2="10"/><line x1="18" y1="10" x2="18.01" y2="10"/><line x1="7" y1="15" x2="17" y2="15"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/>',
  wa: '<path d="M3 21l1.6-5A9 9 0 1 1 8 19.4z"/><path d="M9 8.5c-.6 3.2 3.3 7 6.5 6.5l.6-1.7-2-1-1 .9a5 5 0 0 1-2.3-2.3l.9-1-1-2z"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="2" x2="9" y2="5"/><line x1="15" y1="2" x2="15" y2="5"/><line x1="9" y1="19" x2="9" y2="22"/><line x1="15" y1="19" x2="15" y2="22"/><line x1="2" y1="9" x2="5" y2="9"/><line x1="2" y1="15" x2="5" y2="15"/><line x1="19" y1="9" x2="22" y2="9"/><line x1="19" y1="15" x2="22" y2="15"/>',
  mirrorFlat: '<line x1="14" y1="3" x2="14" y2="21"/><polyline points="5 6 14 12 5 18"/><line x1="14" y1="12" x2="7" y2="12" stroke-dasharray="2 2"/>',
  mirrorConcave: '<path d="M16 4c-4 4.5-4 11.5 0 16"/><line x1="4" y1="12" x2="18" y2="12" stroke-dasharray="2 2"/><circle cx="10" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  mirrorConvex: '<path d="M13 4c4.5 4 4.5 11.5 0 16"/><line x1="4" y1="12" x2="20" y2="12" stroke-dasharray="2 2"/><circle cx="18" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  refract: '<polygon points="12 4 3 19 21 19"/><line x1="2" y1="13" x2="8.5" y2="13"/><line x1="15.5" y1="13" x2="22" y2="16"/>',
  diffract: '<line x1="6" y1="4" x2="6" y2="9"/><line x1="6" y1="15" x2="6" y2="20"/><path d="M10 8a5 5 0 0 1 0 8"/><path d="M14 5a9 9 0 0 1 0 14"/>',
  microscope: '<path d="M5 21h14"/><path d="M8 18h8"/><path d="M12 18v3"/><path d="M10 3h4v8h-4z"/><path d="M12 11v3"/><path d="M15 8a6 6 0 0 1 0 10"/>',
  camera: '<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.2"/><path d="M8 7l1.5-2.5h5L16 7"/>',
  telescope: '<path d="M3 13l14-6 2 4.5-14 6z"/><path d="M17 7l2.5-1 2 4.5-2.5 1"/><path d="M9 15l-3 6"/><path d="M11 14l3 7"/>',
  magnifier: '<circle cx="10" cy="10" r="6"/><path d="M7.5 9a3 3 0 0 1 2-2"/><line x1="14.5" y1="14.5" x2="20" y2="20"/>',
  interfere: '<circle cx="8" cy="12" r="3"/><circle cx="8" cy="12" r="6"/><circle cx="16" cy="12" r="3"/><circle cx="16" cy="12" r="6"/>',
  presetFree: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M4.9 4.9l2.1 2.1m10 10l2.1 2.1M2 12h3m14 0h3M4.9 19.1l2.1-2.1m10-10l2.1-2.1"/>',
  presetFlashlight: '<path d="M4 9h6l5-3v12l-5-3H4z"/><line x1="18" y1="8" x2="21" y2="6"/><line x1="18" y1="12" x2="21" y2="12"/><line x1="18" y1="16" x2="21" y2="18"/>',
  presetTelescope: '<polygon points="3 14 19 8 21 12 5 17 3 14"/><line x1="11" y1="14" x2="8" y2="21"/><line x1="13" y1="13.5" x2="16" y2="21"/>',
  presetCar: '<rect x="3" y="7" width="14" height="10" rx="4"/><path d="M17 12h4v3"/>'
};

export function icon(name, size = 16) {
  const inner = ICONS[name] || ICONS.axiom;
  return `<svg class="ico" width="${size}" height="${size}" ${SVG_BASE}>${inner}</svg>`;
}

export const ORB_DIAGRAMS = {
  reflection: `<svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <line x1="22" y1="100" x2="178" y2="100" stroke="#FFFFFF" stroke-width="2" stroke-opacity=".45" stroke-dasharray="5 5"/>
    <path d="M148 38 C122 72, 122 128, 148 162" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M156 44 C132 76, 132 124, 156 156" stroke="#FFFFFF" stroke-width="2" stroke-opacity=".35" stroke-linecap="round"/>
    <polyline points="34,58 134,76 62,122" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <polyline points="34,142 134,124 62,78" stroke="#FFFFFF" stroke-width="3.2" stroke-opacity=".85" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="96" cy="100" r="10" fill="#FFFFFF" fill-opacity=".2"/>
    <circle cx="96" cy="100" r="5" fill="#FFFFFF"/>
  </svg>`,
  refraction: `<svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <polygon points="100,36 42,148 158,148" fill="#FFFFFF" fill-opacity=".09" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/>
    <line x1="20" y1="104" x2="70" y2="104" stroke="#FFFFFF" stroke-width="3.8" stroke-linecap="round"/>
    <line x1="70" y1="104" x2="134" y2="112" stroke="#FFFFFF" stroke-width="3.4"/>
    <line x1="134" y1="112" x2="180" y2="132" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>
    <line x1="134" y1="112" x2="176" y2="148" stroke="#FFFFFF" stroke-width="2.8" stroke-opacity=".8" stroke-linecap="round"/>
    <circle cx="70" cy="104" r="4.5" fill="#FFFFFF"/>
    <circle cx="134" cy="112" r="4.5" fill="#FFFFFF"/>
  </svg>`,
  diffraction: `<svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <line x1="64" y1="36" x2="64" y2="78" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
    <line x1="64" y1="92" x2="64" y2="108" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
    <line x1="64" y1="122" x2="64" y2="164" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
    <line x1="24" y1="85" x2="58" y2="85" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>
    <line x1="24" y1="115" x2="58" y2="115" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M76 68 A38 38 0 0 1 76 132" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M90 50 A60 60 0 0 1 90 150" stroke="#FFFFFF" stroke-width="3.2" stroke-opacity=".85" stroke-linecap="round"/>
    <path d="M106 36 A80 80 0 0 1 106 164" stroke="#FFFFFF" stroke-width="2.6" stroke-opacity=".65" stroke-linecap="round"/>
  </svg>`,
  interference: `<svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <line x1="56" y1="38" x2="56" y2="72" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
    <line x1="56" y1="88" x2="56" y2="112" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
    <line x1="56" y1="128" x2="56" y2="162" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
    <circle cx="56" cy="80" r="4.5" fill="#FFFFFF"/>
    <circle cx="56" cy="120" r="4.5" fill="#FFFFFF"/>
    <path d="M62 56 A26 26 0 0 1 62 104" stroke="#FFFFFF" stroke-width="3"/>
    <path d="M62 36 A48 48 0 0 1 62 124" stroke="#FFFFFF" stroke-width="2.6" stroke-opacity=".8"/>
    <path d="M62 96 A26 26 0 0 1 62 144" stroke="#FFFFFF" stroke-width="3"/>
    <path d="M62 76 A48 48 0 0 1 62 164" stroke="#FFFFFF" stroke-width="2.6" stroke-opacity=".8"/>
    <line x1="154" y1="40" x2="154" y2="160" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
    <line x1="164" y1="88" x2="164" y2="112" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
    <line x1="164" y1="62" x2="164" y2="76" stroke="#FFFFFF" stroke-width="4" stroke-opacity=".8" stroke-linecap="round"/>
    <line x1="164" y1="124" x2="164" y2="138" stroke="#FFFFFF" stroke-width="4" stroke-opacity=".8" stroke-linecap="round"/>
  </svg>`
};

export function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach(el => {
    const name = el.dataset.icon;
    const size = +(el.dataset.iconSize || 16);
    el.innerHTML = icon(name, size);
  });
}