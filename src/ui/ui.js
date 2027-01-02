(function () {
'use strict';
/* Zeus — interface. Fala com o processo principal através de window.zeus. */
const Z = window.zeus;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isMac = Z.platform === 'darwin';
document.documentElement.classList.add(isMac ? 'is-mac' : (Z.platform === 'win32' ? 'is-win' : 'is-linux'));
const KEY = isMac ? '⌥' : 'Alt';
const KEYNAME = isMac ? 'Option (⌥)' : 'Alt';
const NEWTAB = 'zeus://nova';
const fold = t => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const ICON = {
  apolo: '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
  wa: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 12a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1-4.4A8.5 8.5 0 1 1 20.5 12z"/><path d="M9 9.5c.3 2.4 2.2 4.4 4.6 4.9" stroke-linecap="round"/></svg>',
  mail: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6" stroke-linecap="round"/></svg>',
  pmail: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l9 6 9-6" stroke-linecap="round"/><rect x="3" y="5" width="18" height="14" rx="3"/><rect x="14.5" y="13.5" width="6" height="5" rx="1.2" fill="currentColor" stroke="none"/></svg>',
  notion: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h5"/></svg>',
  radar: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12 18.4 5.6"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/></svg>',
  zoom: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7.2"/><path d="M14.1 14.1 19.6 19.6"/></svg>',
  notas: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h9.5L19 9v10.5H5z"/><path d="M14.5 4.5V9H19"/><path d="M8.5 13h7M8.5 16.2h4.5"/></svg>',
  orfeu: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.3v7.4l6-3.7z" fill="currentColor"/></svg>',
  tarefas: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="7" height="7" rx="2"/><path d="m5.6 7.6 1.3 1.3 2.2-2.4"/><path d="M14 6h6.5M14 9h4"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><path d="M14 15.5h6.5M14 18.5h4"/></svg>',
  eco: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 9v6M7.5 6.5v11M11 9.5v5"/><path d="M14.5 8.2a5 5 0 0 1 0 7.6M17.3 5.6a8.6 8.6 0 0 1 0 12.8"/></svg>',
  hermes: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8a2 2 0 0 1 2-2h3.5l2 2h7.5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M14 4.5c1.5-1.2 3.6-1.5 5.5-.8M15.2 6.4c1-.6 2.3-.7 3.4-.3"/></svg>',
  pluto: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-20 12 12)"/></svg>',
  work: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18" stroke-linecap="round"/></svg>',
  globe: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg>',
  star: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  mic: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  music: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
  play: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/></svg>',
  // catálogo alargado (0.22): apps e grupos
  news: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 13h10M7 16h8"/></svg>',
  podcast: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="11" r="2.5"/><path d="M8 16a6 6 0 1 1 8 0M5 19a10 10 0 1 1 14 0"/></svg>',
  headph: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/></svg>',
  tv: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  film: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4"/></svg>',
  camera: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13" r="3.5"/></svg>',
  image: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  note: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h10l4 4v12H5z"/><path d="M8 12h8M8 16h5"/></svg>',
  book: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6v16"/></svg>',
  folder: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  check: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12l3 3 5-6"/></svg>',
  chart: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  money: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  cart: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2l2.5 11h11l2-8H6"/></svg>',
  bag: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  home: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9H3z"/><path d="M10 20v-6h4v6"/></svg>',
  plane: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 14l20-8-6 15-4-6z"/></svg>',
  map: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4l6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg>',
  pin: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  users: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M22 20a7 7 0 0 0-4-6.3"/></svg>',
  chatb: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"/></svg>',
  bell: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg>',
  bolt: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  spark: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>',
  code: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/></svg>',
  nuvem: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 10.5 3.8 3.8 0 0 0 7 18z"/></svg>',
  lock: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  heart: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/></svg>',
  ball: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 4.5h-5L8 10z"/></svg>',
  game: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M16 12h.01M18 14h.01"/></svg>',
  coffee: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2M8 2v3M12 2v3"/></svg>',
  wrench: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0 5 5L13 18l-3 3-4-4 3-3 6.7-6.7z"/></svg>',
  grid: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  lupa: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/></svg>',
  plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  gear: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
  x: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  full: '<svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5"/></svg>',
  snd: '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/></svg>',
  moon: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>`,
  drop: '<svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5s-7 7.6-7 12.5a7 7 0 0 0 14 0c0-4.9-7-12.5-7-12.5z"/></svg>',
  link: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18"/></svg>',
  search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  sun: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
  part: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="3"/><path d="M9 2.5v1.5M2.5 9H4M4.4 4.4l1 1M13.6 4.4l-1 1"/><path d="M9 19a3.5 3.5 0 0 1 .4-7 4.5 4.5 0 0 1 8.6 1.3A2.9 2.9 0 0 1 18 19z"/></svg>`,
  cloud: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M7 17a4 4 0 0 1 .5-8 5 5 0 0 1 9.6 1.5A3.3 3.3 0 0 1 17 17z"/></svg>`,
  fog: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 9h16M3 13h18M5 17h14"/></svg>`,
  rain: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.6 1.5A3.3 3.3 0 0 1 17 15z"/><path d="M9 18l-1 2M13 18l-1 2M17 18l-1 2"/></svg>`,
  snow: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 14a4 4 0 0 1 .5-8 5 5 0 0 1 9.6 1.5A3.3 3.3 0 0 1 17 14z"/><path d="M9 18h.01M13 18h.01M11 21h.01M15 21h.01"/></svg>`,
  storm: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.6 1.5A3.3 3.3 0 0 1 17 15z"/><path d="M12 15l-2 4h3l-2 3"/></svg>`
};

let S = null;               // estado vindo do processo principal
let sw = null, swTimer = null;
let ck = null, allOpen = false, ctxSeeding = false;   // layout simples: caixa de procurar, «Todas», contextos   // janelas recentes (⌃Tab), ver no fim do ficheiro
const simpleLay = () => !!(S && S.settings && S.settings.layout === 'simple');
const ov = { open: false, hold: false, sel: null, bg: '', thumbs: {}, addingSpace: false, renaming: null };
let modal = null;           // nome da janela aberta
let addrOpen = false;

const tabById = id => S && S.tabs.find(t => t.id === id);
const curTab = () => S && tabById(S.currentId);
const appById = id => S && S.apps.find(a => a.id === id);
const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const favHTML = (t, size) => t.favicon ? `<img src="${esc(t.favicon)}" alt="" width="${size || 14}" height="${size || 14}" data-fav>` : esc((t.title || hostOf(t.url) || '·').trim().charAt(0).toUpperCase());

document.addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.hasAttribute('data-fav')) t.remove(); }, true);

/* ------------------------------------------------------------------ */
/* Disposição: a interface diz ao processo principal onde pôr as páginas */
/* ------------------------------------------------------------------ */
function rectOf(el) {
  if (!el) return null;
  for (let n = el; n; n = n.parentElement) if (n.hidden) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? { x: r.left, y: r.top, width: r.width, height: r.height } : null;
}
let lastLayout = '';
function sendLayout() {
  const lay = { page: rectOf($('#pageSlot')), panel: rectOf($('#panelSlot')), claude: rectOf($('#claudeSlot')), overlay: ov.open || !!modal, cover: !!sendLayout.cover };
  const k = JSON.stringify(lay);
  if (k === lastLayout) return;
  lastLayout = k;
  Z.invoke('layout', lay);
}
const ro = new ResizeObserver(() => sendLayout());
['#pageSlot', '#panelSlot', '#claudeSlot'].forEach(s => ro.observe($(s)));
window.addEventListener('resize', sendLayout);

/* ------------------------------------------------------------------ */
/* Relógio                                                              */
/* ------------------------------------------------------------------ */
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const DABR = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const hm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
function tick() {
  const d = new Date();
  document.querySelectorAll('[data-clock]').forEach(e => { e.textContent = hm(d); });
  document.querySelectorAll('[data-dshort]').forEach(e => { e.textContent = DABR[d.getDay()] + ', ' + d.getDate() + ' ' + MESES[d.getMonth()].slice(0, 3); });
  document.querySelectorAll('[data-dlong]').forEach(e => { e.textContent = DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()]; });
  document.querySelectorAll('[data-dnum]').forEach(e => { e.textContent = d.getDate(); });
  document.querySelectorAll('[data-dday]').forEach(e => { e.textContent = DABR[d.getDay()].toUpperCase(); });
}
setInterval(tick, 5000);

/* ------------------------------------------------------------------ */
/* Avisos                                                               */
/* ------------------------------------------------------------------ */
let toastT = null;
// aviso com ação ao clicar (ex.: mostrar o ficheiro guardado); fica mais tempo à vista
function showToast(t, onClick) {
  const el = $('#toast'); el.textContent = t; el.hidden = false; el.classList.toggle('act', !!onClick);
  el.onclick = onClick ? () => { el.hidden = true; onClick(); } : null;
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; el.onclick = null; el.classList.remove('act'); }, onClick ? 7000 : 3600);
}
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 3200); }
Z.on('toast', toast);

/* ------------------------------------------------------------------ */
/* Tema                                                                 */
/* ------------------------------------------------------------------ */
const mq = window.matchMedia('(prefers-color-scheme: dark)');
/* Skin Olimpo: as cores dos espaços do Olimpo (três luzes de fundo e a cor de destaque). */
const SKIN_CORES = {
  oceano:   ['Oceano',   [[32, 128, 170], [88, 82, 170], [40, 140, 110]],  [124, 200, 245]],
  lavanda:  ['Lavanda',  [[110, 80, 190], [170, 90, 180], [70, 100, 190]],  [185, 163, 247]],
  aurora:   ['Aurora',   [[30, 150, 120], [30, 110, 150], [110, 180, 80]],  [127, 224, 181]],
  floresta: ['Floresta', [[40, 110, 60], [90, 120, 40], [30, 100, 100]],    [159, 213, 138]],
  poente:   ['Poente',   [[200, 90, 60], [170, 60, 120], [220, 150, 60]],   [245, 169, 124]],
  rubi:     ['Rubi',     [[170, 40, 70], [120, 40, 140], [200, 90, 60]],    [245, 138, 160]],
  areia:    ['Areia',    [[170, 130, 70], [140, 100, 60], [110, 120, 90]],  [230, 201, 138]],
  grafite:  ['Grafite',  [[90, 100, 115], [70, 75, 90], [110, 110, 120]],   [201, 210, 222]]
};
// layout simples: cada contexto pode ter a sua cor (põe o estilo Olimpo com essa cor, como os espaços do Olimpo)
const ctxSkinOf = k => { const c = S && S.settings && S.settings.layout === 'simple' && S.ctxs && S.ctxs[k] && S.ctxs[k].skin; return c && SKIN_CORES[c] ? c : null; };
const ctxSkinNow = () => ctxSkinOf((S && S.ctx) || 'obs');
const skinCorAtual = () => { const c = ctxSkinNow() || (S && S.settings.skinCor) || 'olimpo'; return SKIN_CORES[c] ? c : (S && SKIN_CORES[S.olimpoCor] ? S.olimpoCor : 'oceano'); };
function applyTheme() {
  const t = S ? S.settings.theme : 'dark';
  const olimpo = !!(S && (S.settings.skin === 'olimpo' || ctxSkinNow()));
  const root = document.documentElement;
  root.setAttribute('data-zeus', olimpo ? 'dark' : t === 'system' ? (mq.matches ? 'dark' : 'light') : t);
  if (olimpo) {
    root.setAttribute('data-skin', 'olimpo');
    const [, [a, b, c], ac] = SKIN_CORES[skinCorAtual()];
    root.style.setProperty('--luz1', `rgba(${a},.5)`);
    root.style.setProperty('--luz1b', `rgba(${a.map(v => Math.round(v * 0.62))},.2)`);
    root.style.setProperty('--luz2', `rgba(${b},.4)`);
    root.style.setProperty('--luz3', `rgba(${c},.3)`);
    root.style.setProperty('--acento', `rgb(${ac})`);
    root.style.setProperty('--acento-rgb', ac.join(','));
  } else root.removeAttribute('data-skin');
  applyBarColor();
}
/* Cor das barras (cima, apps, separadores à direita, resultados). Cada cor tem uma versão para o tema claro e outra para o escuro. */
const BAR_COLORS = [
  ['neutro', 'Neutro', null, null],
  ['cinza', 'Cinzento', '#e8e8eb', '#1c1c1f'],
  ['ardosia', 'Ardósia', '#e1e6ee', '#1a2029'],
  ['salva', 'Verde-salva', '#e1ebe3', '#182219'],
  ['areia', 'Areia', '#eee7dc', '#231f19'],
  ['noite', 'Azul-noite', '#dfe4f4', '#161a2c'],
  ['vinho', 'Vinho', '#f0e2e5', '#26161b']
];
const curTheme = () => document.documentElement.getAttribute('data-zeus') === 'light' ? 'light' : 'dark';
function barColorFor(theme) {
  const st = S ? S.settings : {};
  if (st.barColor === 'custom') return (st.barCustom || {})[theme] || null;
  const p = BAR_COLORS.find(x => x[0] === st.barColor);
  return p ? (theme === 'light' ? p[2] : p[3]) : null;
}
function applyBarColor() {
  let el = document.getElementById('barColorCSS');
  if (!el) { el = document.createElement('style'); el.id = 'barColorCSS'; document.head.append(el); }
  const theme = curTheme(), c = S && S.settings.skin === 'olimpo' ? null : barColorFor(theme);   // a skin Olimpo tem as suas cores
  if (!c) { el.textContent = ''; return; }
  const light = theme === 'light';
  const mix = light ? 'white 65%' : 'white 9%', on = light ? 'white 85%' : 'white 14%';
  // seletor mais forte do que :root[data-zeus="light"] do ui.css (senão, no tema claro, só a barra da direita mudava)
  el.textContent = `html:root[data-zeus]{--chrome:${c};--rail:${c}}
.right{background:${c}}
.app-btn{background:color-mix(in srgb, ${c}, ${mix});border-color:color-mix(in srgb, ${c}, ${light ? 'black 10%' : 'white 16%'})}
.rt.on{background:color-mix(in srgb, ${c}, ${on})}
.rt:hover{background:color-mix(in srgb, ${c}, ${mix})}
.top, .rail, .right, .scorebar, .sc-ball{border-color:color-mix(in srgb, ${c}, ${light ? 'black 9%' : 'white 10%'})}`;
}
mq.addEventListener('change', applyTheme);

/* ------------------------------------------------------------------ */
/* Desenho                                                              */
/* ------------------------------------------------------------------ */
Z.on('state', st => {
  S = st;
  ctxInfoSync();
  applyTheme();
  document.body.classList.toggle('lay-simple', simpleLay());
  renderCtxSeg();
  document.body.classList.toggle('focus-mode', !!S.focus);
  if (simpleLay() && !S.ctxs && !ctxSeeding) { ctxSeeding = true; Z.invoke('ctx:seed').finally(() => { ctxSeeding = false; }); }
  renderRail(); renderTop(); renderPanels(); renderPage(); renderRight(); renderBallOn(); renderZoomBtn(); renderVidBtn();
  if (ov.open) renderZones();
  if (modal === 'settings') refreshSettingsApps();
  requestAnimationFrame(sendLayout);
});

/* ---------- grupos de apps ---------- */
const GCOL = { azul: '#3b6fe0', verde: '#2f9e6b', laranja: '#e8833a', vermelho: '#d9473d', roxo: '#7c5ce0', rosa: '#d6589b', amarelo: '#d4a52a', petroleo: '#1f8a8a', castanho: '#9a6b45', grafite: '#55565c' };
const GNAME = { azul: 'Azul', verde: 'Verde', laranja: 'Laranja', vermelho: 'Vermelho', roxo: 'Roxo', rosa: 'Rosa', amarelo: 'Amarelo', petroleo: 'Petróleo', castanho: 'Castanho', grafite: 'Grafite' };
const groupById = id => ((S && S.groups) || []).find(g => g.id === id);
const inGroup = a => !!(a.group && groupById(a.group));
const groupApps = id => S.apps.filter(a => a.group === id && !a.hidden);
function railSeq() {
  const seq = S.apps.filter(a => !a.hidden && !inGroup(a)).map(a => 'a:' + a.id);
  (S.groups || []).slice().sort((x, y) => (x.pos || 0) - (y.pos || 0)).forEach(g => seq.splice(Math.max(1, Math.min(seq.length, g.pos == null ? seq.length : g.pos)), 0, 'g:' + g.id));
  return seq;
}
// ícone de uma app (o mesmo da barra), para o alternador
function appIconInner(a) {
  if (a.icon === 'cal') return '<span class="cal"><small data-dday></small><b data-dnum></b></span>';
  return a.icon === 'site' && a.favicon ? `<img class="favi" src="${esc(a.favicon)}" alt="">`
    : (a.icon !== 'cal' && ICON[a.icon] && typeof ICON[a.icon] === 'string' ? ICON[a.icon] : `<span class="letter">${esc((a.name || '?').charAt(0).toUpperCase())}</span>`);
}
function appItemHTML(a) {
    const on = S.openPanel === a.id || S.fullApp === a.id;
    let inner = a.icon === 'cal' ? '<span class="cal"><small data-dday></small><b data-dnum></b></span>'
      : a.icon === 'site' && a.favicon ? `<img class="favi" src="${esc(a.favicon)}" alt="">`
      : (ICON[a.icon] && typeof ICON[a.icon] === 'string' ? ICON[a.icon] : `<span class="letter">${esc((a.name || '?').charAt(0).toUpperCase())}</span>`);
    const tag = '';
    const label = `${a.name}${a.id === 'notas' && S.notasStatus === 'rec' ? ', a gravar' : a.id === 'notas' && S.notasStatus === 'busy' ? ', a transcrever' : ''}${a.badge ? ', ' + a.badge + ' por ler' : ''}${a.mode === 'full' ? ', abre em página inteira' : ''}`;
    const nst = a.id === 'notas' ? (S.notasStatus === 'rec' ? 'st-rec' : S.notasStatus === 'busy' ? 'st-busy' : '') : '';
    return `<div class="app-item ${a.id === 'apolo' ? 'apolo' : ''} ${on ? 'on' : ''} ${nst}" data-appid="${esc(a.id)}"><button class="app-btn" type="button" data-app="${esc(a.id)}" aria-label="${esc(label)}" title="${esc(a.name)} — clique direito para opções">${inner}${tag}</button>${a.badge ? `<span class="badge">${a.badge > 99 ? '99+' : a.badge}</span>` : ''}<span class="lbl">${esc(a.name)}</span></div>`;
}
function groupItemHTML(g) {
  const apps = groupApps(g.id);
  const open = grpOpen === g.id, inside = apps.some(a => S.openPanel === a.id || S.fullApp === a.id);
  const badge = apps.reduce((n, a) => n + (+a.badge || 0), 0);
  const ic = ICON[g.icon] && typeof ICON[g.icon] === 'string' ? ICON[g.icon] : ICON.grid;
  const nst = apps.some(a => a.id === 'notas') ? (S.notasStatus === 'rec' ? 'st-rec' : S.notasStatus === 'busy' ? 'st-busy' : '') : '';   // as Notas a gravar/transcrever veem-se também no grupo
  return `<div class="app-item grp ${open ? 'open' : ''} ${inside ? 'inside' : ''} ${nst}" data-groupid="${esc(g.id)}" style="--g:${GCOL[g.color] || GCOL.azul}"><button class="app-btn" type="button" data-group="${esc(g.id)}" aria-label="${esc('Grupo ' + g.name + ', ' + apps.length + ' apps')}" title="${esc(g.name)} — ${apps.map(a => esc(a.name)).join(', ') || 'vazio'}">${ic}<i class="gcnt">${apps.length}</i>${badge ? `<span class="badge">${badge > 99 ? '99+' : badge}</span>` : ''}</button><span class="lbl">${esc(g.name)}</span></div>`;
}
let railKey = '';
function renderRail() {
  // a arrastar uma app: não redesenha a meio (senão a app arrastada e a marca de onde vai ficar desaparecem); redesenha ao largar
  if (railDrag && railDrag.active) { railKey = ''; return; }
  const key = JSON.stringify([S.apps, S.groups, S.openPanel, S.fullApp, S.notasStatus, grpOpen, simpleLay() && [ctxId(), S.ctx, S.ctxs, S.spaces]]);
  if (key === railKey) return;
  railKey = key;
  if (simpleLay()) { renderRailSimple(); return; }
  // em cima: hora e data (fixas); no meio: as apps e os grupos (fazem scroll); em baixo: definições
  let h = `<div class="rail-head"><div class="clock" aria-label="Hora"><b data-clock></b><span data-dshort></span></div></div>`;
  h += '<div class="rail-apps" id="railApps">';
  railSeq().forEach((tok, i) => {
    const id = tok.slice(2);
    if (tok[0] === 'g') { const g = groupById(id); if (g) h += groupItemHTML(g); }
    else { const a = appById(id); if (a) h += appItemHTML(a); }
    if (i === 0) h += '<span class="rail-sep" aria-hidden="true"></span>';
  });
  h += `<div class="app-item"><button class="app-btn add" type="button" data-add-app aria-label="Juntar site como app ou extensão" title="Juntar">${ICON.plus}</button><span class="lbl">Juntar</span></div>`;
  h += '</div><div class="rail-foot">';
  h += `<button class="icon-btn" type="button" data-settings aria-label="Definições" title="Definições (⌘,)">${ICON.gear}</button></div>`;
  const keepScroll = $('#railApps') ? $('#railApps').scrollTop : 0;
  $('#rail').innerHTML = h;
  $('#railApps').scrollTop = keepScroll;
  tick();
}
$('#rail').addEventListener('click', e => {
  if (simpleLay()) {
    const cm = e.target.closest('[data-ctxmenu]'); if (cm) { ctxMenu(cm); return; }
    if (e.target.closest('[data-ctxhome]')) { Z.invoke('ctx:home', ctxK()); return; }
    if (e.target.closest('[data-allapps]')) { allOpen ? closeAll() : openAll(); return; }
  }
  const gb = e.target.closest('[data-group]');
  if (gb) { clearTimeout(grpHoverT); grpHoverT = null; if (grpOpen === gb.dataset.group) { if (grpHover) grpHover = false; else closeGroup(); } else { openGroup(gb.dataset.group); grpHover = false; } return; }
  const b = e.target.closest('[data-app],[data-add-app],[data-settings]');
  if (!b) return;
  closeGroup();
  if (b.dataset.app) {
    const a = appById(b.dataset.app);
    if (a && !a.url) { if (ov.open) closeMosaic(); openSetupApp(a.id); return; }
    if (ov.open) {
      // no mosaico: fecha-o e mostra logo a app (se já estava aberta, fica aberta)
      closeMosaic();
      if (S.fullApp === b.dataset.app || S.openPanel === b.dataset.app) return;
    }
    Z.invoke('app:open', b.dataset.app);
  } else if (b.hasAttribute('data-add-app')) openAddApp();
  else openSettings();
});
/* Arrastar os ícones para mudar a ordem (com o rato, sem depender do arrastar do sistema).
   Uma app largada no meio de um grupo entra nesse grupo. */
var railDrag = null, suppressClick = false;   // var: o renderRail (mais acima) consulta-o logo no arranque
const clearDrop = () => document.querySelectorAll('.app-item.drop-before,.app-item.drop-after,.app-item.dragging,.app-item.drop-in').forEach(x => x.classList.remove('drop-before', 'drop-after', 'dragging', 'drop-in'));
const tokOf = it => it.dataset.groupid ? 'g:' + it.dataset.groupid : 'a:' + it.dataset.appid;
function railTarget(y, dragTok) {
  const items = [...document.querySelectorAll('#railApps .app-item[data-appid]:not(.tool), #railApps .app-item[data-groupid]')];
  for (const it of items) {
    const r = it.getBoundingClientRect();
    // por cima do meio de um grupo: entra no grupo (só apps)
    if (dragTok && dragTok[0] === 'a' && it.dataset.groupid && y > r.top + r.height * 0.22 && y < r.bottom - r.height * 0.22) return { it, into: true };
    if (y < r.top + r.height / 2) return { it, after: false };
  }
  return items.length ? { it: items[items.length - 1], after: true } : null;
}
$('#rail').addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  const it = e.target.closest('.app-item[data-appid], .app-item[data-groupid]'); if (!it || it.classList.contains('tool')) return;
  railDrag = { tok: tokOf(it), el: it, y0: e.clientY, active: false, pid: e.pointerId };
});
window.addEventListener('pointermove', e => {
  if (!railDrag) return;
  if (!railDrag.active) {
    if (Math.abs(e.clientY - railDrag.y0) < 6) return;
    // se a lateral foi redesenhada entre o clique e o arrastar, apanha o ícone novo
    if (!railDrag.el.isConnected) { const [k, id] = [railDrag.tok[0], railDrag.tok.slice(2)]; const n = document.querySelector(k === 'g' ? `#railApps .app-item[data-groupid="${CSS.escape(id)}"]` : `#railApps .app-item[data-appid="${CSS.escape(id)}"]`); if (n) railDrag.el = n; }
    railDrag.active = true; railDrag.el.classList.add('dragging'); closeGroup();
    try { $('#rail').setPointerCapture(railDrag.pid); } catch (_) { /* ok */ }
  }
  // perto do topo ou do fundo da lista, a lista anda sozinha
  const box = $('#railApps');
  if (box) { const r = box.getBoundingClientRect(); if (e.clientY < r.top + 28) box.scrollTop -= 10; else if (e.clientY > r.bottom - 28) box.scrollTop += 10; }
  const t = railTarget(e.clientY, railDrag.tok);
  document.querySelectorAll('.app-item.drop-before,.app-item.drop-after,.app-item.drop-in').forEach(x => x.classList.remove('drop-before', 'drop-after', 'drop-in'));
  if (t && t.it !== railDrag.el) t.it.classList.add(t.into ? 'drop-in' : t.after ? 'drop-after' : 'drop-before');
});
window.addEventListener('pointerup', e => {
  if (!railDrag) return;
  const d = railDrag; railDrag = null;
  if (!d.active) return;
  suppressClick = true; setTimeout(() => { suppressClick = false; }, 50);
  const t = railTarget(e.clientY, d.tok);
  clearDrop();
  if (!t || t.it === d.el || (t.it.dataset.appid && t.it.dataset.appid === d.el.dataset.appid)) { renderRail(); return; }
  // mostra logo a nova ordem (sem esperar pela resposta do Zeus)
  if (!t.into && t.it.parentNode && d.el.isConnected) t.it.parentNode.insertBefore(d.el, t.after ? t.it.nextSibling : t.it);
  if (simpleLay()) {   // layout simples: a ordem é a das apps deste contexto
    const id = d.tok.slice(2), seq = (ctxObj().apps || []).filter(x => x !== id);
    let i = seq.indexOf(t.it.dataset.appid);
    if (i < 0) i = seq.length; else if (t.after) i += 1;
    seq.splice(i, 0, id);
    Z.invoke('ctx:order', ctxK(), seq); return;
  }
  if (t.into) { const g = groupById(t.it.dataset.groupid), a = appById(d.tok.slice(2)); Z.invoke('app:setGroup', d.tok.slice(2), t.it.dataset.groupid); if (g && a) toast(`${a.name} passou para o grupo ${g.name}`); return; }
  const seq = railSeq().filter(x => x !== d.tok);
  let i = seq.indexOf(tokOf(t.it));
  if (i < 0) i = seq.length; else if (t.after) i += 1;
  seq.splice(Math.max(1, i), 0, d.tok);   // o Apolo fica sempre em primeiro
  Z.invoke('rail:reorder', seq);
});
$('#rail').addEventListener('click', e => { if (suppressClick) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
$('#rail').addEventListener('dragstart', e => e.preventDefault());
$('#rail').addEventListener('contextmenu', e => {
  const gb = e.target.closest('[data-group]');
  if (gb) { e.preventDefault(); closeGroup(); Z.invoke('group:menu', gb.dataset.group); return; }
  const b = e.target.closest('[data-app]');
  if (b) { e.preventDefault(); Z.invoke('app:menu', b.dataset.app); }
});

function renderTop() {
  const t = curTab();
  const full = S.fullApp && appById(S.fullApp);
  const onWeb = full ? true : (t && t.url !== NEWTAB && !t.error);
  $('#btnBack').disabled = !onWeb || !S.canGoBack;
  $('#btnFwd').disabled = !onWeb || !S.canGoForward;
  $('#btnReload').disabled = !(onWeb || (t && t.error));
  const away = full && S.fullAppURL && hostOf(S.fullAppURL) && hostOf(S.fullAppURL) !== hostOf(full.url) ? hostOf(S.fullAppURL) : '';
  $('#fullHome').hidden = !full || !away;
  $('#pipBtn').hidden = !!full || !(t && t.media);
  // fechar o separador atual sem ir aos Espaços (numa app em página inteira, o × da app faz esse papel)
  $('#closeTabBtn').hidden = !!full || !t;
  $('#recPageBtn').hidden = !!PR.rec || !!full || !(t && /^https?:/.test(t.url || ''));
  $('#shareBtn').disabled = full ? !/^https?:/.test(S.fullAppURL || '') : !(t && /^https?:/.test(t.url || ''));
  $('#fullBtns').hidden = !full;
  $('#claudeBtn').classList.toggle('on', S.claudeOpen);
  $('#mosaicBtn').classList.toggle('on', ov.open);
  $('#btnSpaces').classList.toggle('on', ov.open);
  $('#progress').hidden = !(t && t.loading && !full && t.url !== NEWTAB);
  const mode = S.settings.tabMode;
  const tb = $('#titleBtn');
  if (full) tb.innerHTML = `<span class="t">${esc(full.name)}</span><span class="dom">${away ? esc(away) : 'app'}</span>`;
  else if (t) tb.innerHTML = `${t.url !== NEWTAB && t.favicon ? `<img src="${esc(t.favicon)}" alt="" data-fav>` : ''}<span class="t">${esc(t.url === NEWTAB ? 'Página nova' : t.title)}</span><span class="dom">${t.url === NEWTAB ? '' : esc(hostOf(t.url))}${t.sessionLabel ? ' · sessão ' + esc(t.sessionLabel) : ''}</span>`;
  tb.hidden = addrOpen || mode === 'top';
  $('#topTabs').hidden = addrOpen || mode !== 'top';
  if (mode === 'top' && !addrOpen) renderTopTabs();
  document.title = full ? full.name + ' — Zeus' : (t && t.url !== NEWTAB ? t.title + ' — Zeus' : 'Zeus');
}

let topKey = '';
function renderTopTabs() {
  const t = curTab(); if (!t) return;
  const list = S.tabs.filter(x => x.space === t.space);
  const key = JSON.stringify([list.map(x => [x.id, x.title, x.favicon]), S.currentId]);
  if (key === topKey) return; topKey = key;
  $('#topTabs').innerHTML = list.map(x => `<div class="top-tab ${x.id === S.currentId ? 'on' : ''}" role="button" tabindex="0" data-open="${x.id}" title="${esc(x.title)}"><span class="fav">${favHTML(x)}</span><span>${esc(x.url === NEWTAB ? 'Página nova' : x.title)}</span><button class="x" type="button" data-close="${x.id}" aria-label="Fechar ${esc(x.title)}">${ICON.x}</button></div>`).join('')
    + `<button class="top-tab" type="button" data-newtab aria-label="Separador novo" style="min-width:0">${ICON.plus}</button>`;
}

let rightKey = '';
/* separadores em blocos grandes (com a imagem da página) */
const RTH = new Map(); let rtThT = null;
const rtBlocks = () => S.settings.tabMode === 'right' && !!S.settings.rightWide && !!S.settings.rightBlocks;
const rtViewBtn = () => `<button type="button" class="rt-view" data-rtblocks title="${rtBlocks() ? 'Ver em lista' : 'Ver em blocos grandes'}" aria-label="${rtBlocks() ? 'Ver em lista' : 'Ver em blocos grandes'}"><span class="${rtBlocks() ? '' : 'on'}">${ICON_LIST}</span><span class="${rtBlocks() ? 'on' : ''}">${ICON_BLOCKS}</span></button>`;
const ICON_LIST = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 4h10M3 8h10M3 12h10"/></svg>';
const ICON_BLOCKS = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2.5" y="2" width="11" height="5" rx="1.5"/><rect x="2.5" y="9" width="11" height="5" rx="1.5"/></svg>';
function rtBlock(t, extra) {
  const title = t.url === NEWTAB ? 'Página nova' : t.title, th = RTH.get(String(t.id));
  return `<div class="rt rtb${t.id === S.currentId ? ' on' : ''}" role="button" tabindex="0" data-open="${t.id}" ${extra || ''} title="${esc(title)}"><div class="rtb-img">${th ? `<img src="${th}" alt="" data-th>` : `<span class="rtb-fb">${favHTML(t, 26)}</span>`}</div><div class="rtb-t"><span class="fav">${favHTML(t)}</span><span class="t">${esc(title)}</span></div>${TOP_BTN}<button class="nb ren" type="button" data-rename title="Mudar o nome" aria-label="Mudar o nome">${ICON_PEN}</button><button class="nb x" type="button" data-close="${t.id}" aria-label="Fechar">${ICON.x}</button></div>`;
}
const ICON_TOP = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 2.5h9M8 13.5V5.5M4.8 8.7 8 5.5l3.2 3.2"/></svg>';
const ICON_BOT = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 13.5h9M8 2.5v8M4.8 7.3 8 10.5l3.2-3.2"/></svg>';
const TOP_BTN = '<button class="nb totop" type="button" data-totop title="Passar para o topo" aria-label="Passar para o topo">' + ICON_TOP + '</button>' + '<button class="nb tobot" type="button" data-tobot title="Passar para o fundo" aria-label="Passar para o fundo">' + ICON_BOT + '</button>';
const ICON_PEN = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 2.5l3 3L6 13H3v-3z"/></svg>';
// vai buscar as imagens e troca-as no sítio (sem redesenhar a barra)
function rtThumbs(soon) {
  clearTimeout(rtThT);
  if (!rtBlocks()) return;
  rtThT = setTimeout(async () => {
    let m = {}; try { m = await Z.invoke('tabs:thumbs') || {}; } catch (e) { return; }
    for (const [id, v] of Object.entries(m)) {
      if (RTH.get(id) === v) continue; RTH.set(id, v);
      const box = document.querySelector(`#right .rtb[data-open="${CSS.escape(id)}"] .rtb-img`); if (!box) continue;
      const im = box.querySelector('img[data-th]'); if (im) im.src = v; else box.innerHTML = `<img src="${v}" alt="" data-th>`;
    }
    rtThumbs(false);
  }, soon ? 700 : 9000);
}
let rtDrag = null, rtDragged = false;   // arrastar separadores entre espaços (barra da direita)
let rtCloseArm = false, rtCloseT = null;
function renderRight() {
  const r = $('#right');
  r.hidden = S.settings.tabMode !== 'right';
  if (r.hidden) return;
  if (rtDrag && rtDrag.live) { rightKey = ''; return; }   // a meio de um arrasto: redesenha no fim
  if (rtEditing) { rightKey = ''; return; }   // a meio de mudar um nome: redesenha no fim
  const wide = !!S.settings.rightWide;
  const dragging = !!(rtDrag && rtDrag.on);
  const key = JSON.stringify([S.tabs.map(x => [x.id, x.title, x.favicon, x.space]), S.currentId, S.spaces, wide, S.pickSpace, dragging, simpleLay(), simpleLay() && S.ctx, rtCloseArm, rtBlocks()]);
  if (key === rightKey) return; rightKey = key;
  r.classList.toggle('compact', !wide);
  const blocks = rtBlocks(); r.classList.toggle('blocks', blocks); if (blocks) rtThumbs(true);
  r.classList.toggle('rt-dragging', dragging);
  const toggle0 = `<button class="rt rt-toggle" type="button" data-rtoggle title="${wide ? 'Só ícones (a página fica mais larga)' : 'Mostrar os títulos'}" aria-label="${wide ? 'Mostrar só os ícones' : 'Mostrar os títulos'}">${wide ? '<span class="arr">›</span><span class="t">Só ícones</span>' : '<span class="arr">‹</span>'}</button>`;
  const toggle = wide ? `<div class="rt-toprow">${toggle0}${rtViewBtn()}${rtBlocks() ? rtStripBtn() : ''}${rtFindBtn()}</div>${rtStripRow()}` : toggle0;
  r.dataset.strip = S.settings.rtbStrip || 'ardosia';
  const dragCls = () => '';
  if (simpleLay()) {
    // layout simples: sem espaços — só a lista de todos os separadores abertos neste contexto
    const ids = new Set(rtSpaces().map(x => x.id));
    const list = S.tabs.filter(t => ids.has(t.space));
    const closeAllBtn = list.length > 1 ? `<button type="button" class="rt-closeall ${rtCloseArm ? 'arm' : ''}" data-closeall title="Fechar todos os separadores de ${esc(CTX_INFO[ctxK()].name)} (podes reabri-los com ⇧⌘T)">${rtCloseArm ? (wide ? 'Fechar ' + list.length + '?' : '✓') : (wide ? 'Fechar todos' : ICON.x)}</button>` : '';
    const head0 = wide ? `<div class="rt-flat-h" title="Todos os separadores abertos neste contexto"><span>Abertos <b>${list.length}</b></span>${closeAllBtn}</div>` : closeAllBtn;
    const head = wide ? `<div class="rt-stick">${`<button class="rt rt-newtop" type="button" data-newtab>${ICON.plus}<span class="t">Separador novo</span><kbd>⌘T</kbd></button>`}${rtFind.open ? `<div class="rt-findrow">${rtFindBox()}</div>` : ''}${head0}</div>` : head0;
    r.innerHTML = toggle + head + `<div class="rt-flat" data-rtzone="*" style="display:flex;flex-direction:column;gap:${blocks ? 8 : 2}px">` + list.map(t => blocks ? rtBlock(t, `data-rt="${t.id}"`) : wide
      ? `<div class="rt${t.id === S.currentId ? ' on' : ''}" role="button" tabindex="0" data-open="${t.id}" data-rt="${t.id}" title="${esc(t.url === NEWTAB ? 'Página nova' : t.title)}"><span class="fav">${favHTML(t)}</span><span class="t">${esc(t.url === NEWTAB ? 'Página nova' : t.title)}</span>${TOP_BTN}<button class="nb x" type="button" data-close="${t.id}" aria-label="Fechar">${ICON.x}</button></div>`
      : `<div class="rt${t.id === S.currentId ? ' on' : ''}" role="button" tabindex="0" data-open="${t.id}" data-rt="${t.id}" title="${esc(t.url === NEWTAB ? 'Página nova' : t.title)}"><span class="fav">${favHTML(t, 16)}</span></div>`).join('') + `</div>`
      + (wide ? '' : `<button class="rt" type="button" data-newtab title="Separador novo" aria-label="Separador novo">${ICON.plus}</button>`);
    rtFindApply(); return;
  }
  if (!wide) {
    // compacta: só o ícone de cada site; o nome aparece ao passar o rato
    r.innerHTML = toggle + rtSpaces().map(s => {
      const list = S.tabs.filter(t => t.space === s.id);
      if (!list.length && !dragging) return '';
      return `<div class="rt-sp" data-rtzone="${esc(s.id)}" title="${esc(s.name)}"><button type="button" class="rt-sp-l" data-pick="${esc(s.id)}" title="Página nova no espaço ${esc(s.name)}">${esc(s.name.charAt(0).toUpperCase())}</button>${list.map(t => `<div class="rt${t.id === S.currentId ? ' on' : ''}${dragCls(t)}" role="button" tabindex="0" data-open="${t.id}" data-rt="${t.id}" title="${esc(t.url === NEWTAB ? 'Página nova' : t.title)}"><span class="fav">${favHTML(t, 16)}</span></div>`).join('')}${!list.length ? '<div class="rt-empty"></div>' : ''}</div>`;
    }).join('') + `<button class="rt" type="button" data-newtab title="Separador novo" aria-label="Separador novo">${ICON.plus}</button>`;
    return;
  }
  r.innerHTML = toggle + `<div class="rt-stick">${`<button class="rt rt-newtop" type="button" data-newtab>${ICON.plus}<span class="t">Separador novo</span><kbd>⌘T</kbd></button>`}${rtFind.open ? `<div class="rt-findrow">${rtFindBox()}</div>` : ''}</div>` + rtSpaces().map(s => {
    const list = S.tabs.filter(t => t.space === s.id);
    if (!list.length && !dragging) return '';
    return `<div class="rt-zone" data-rtzone="${esc(s.id)}" style="display:flex;flex-direction:column;gap:${blocks ? 8 : 2}px"><button type="button" class="rt-head" data-pick="${esc(s.id)}" title="Abrir uma página nova neste espaço">${esc(s.name)}<i>+ página nova</i></button>${list.map(t => blocks ? rtBlock(t, `data-rt="${t.id}"`) : `<div class="rt${t.id === S.currentId ? ' on' : ''}${dragCls(t)}" role="button" tabindex="0" data-open="${t.id}" data-rt="${t.id}"><span class="fav">${favHTML(t)}</span><span class="t">${esc(t.url === NEWTAB ? 'Página nova' : t.title)}</span>${TOP_BTN}<button class="nb x" type="button" data-close="${t.id}" aria-label="Fechar">${ICON.x}</button></div>`).join('')}${!list.length ? '<div class="rt-empty">Largar aqui</div>' : ''}</div>`;
  }).join('');
  rtFindApply();
}
/* ---------- Gravar o som de uma página (só o som do separador, sem microfone) ---------- */
const PR = { rec: null };
const fmtT = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
async function pageRecStart() {
  if (PR.rec) return;
  const t = curTab(); if (!t) return;
  const src = await Z.invoke('pagerec:source', t.id);
  if (!src || !src.ok) return showToast((src && src.error) || 'Não consegui gravar esta página.');
  let stream;
  try {
    const all = await navigator.mediaDevices.getDisplayMedia({ audio: true, video: true });
    all.getVideoTracks().forEach(v => v.stop());   // só interessa o som
    if (!all.getAudioTracks().length) throw new Error('sem som');
    stream = new MediaStream(all.getAudioTracks());
  } catch (e) { return showToast('Não consegui ligar ao som da página (' + (e.message || e.name) + ').'); }
  const mime = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  const st = await Z.invoke('pagerec:start', t.id, mime, src.title || t.title);
  if (!st || !st.ok) { stream.getTracks().forEach(x => x.stop()); return showToast((st && st.error) || 'Não consegui começar a gravar.'); }
  const mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 160000 } : { audioBitsPerSecond: 160000 });
  let pend = Promise.resolve();
  mr.ondataavailable = e => { if (e.data && e.data.size) pend = pend.then(async () => Z.invoke('pagerec:chunk', await e.data.arrayBuffer())); };
  PR.rec = { tabId: t.id, stream, mr, started: Date.now(), paused: 0, pauseAt: 0, flush: () => pend };
  stream.getAudioTracks().forEach(tr => tr.addEventListener('ended', () => pageRecStop(true)));
  mr.start(2000);
  PR.rec.timer = setInterval(pageRecTick, 500); pageRecTick();
  $('#recPagePill').hidden = false; $('#recPagePause').classList.remove('on'); $('#recPagePill').classList.remove('paused');
  renderTop(); rightKey = ''; renderRight();
  showToast('A gravar o som desta página. Podes mudar de separador: a gravação continua.');
}
function pageRecTick() {
  const r = PR.rec; if (!r) return;
  const ms = (r.pauseAt || Date.now()) - r.started - r.paused;
  $('#recPageTime').textContent = fmtT(Math.max(0, ms));
}
async function pageRecStop(keep) {
  const r = PR.rec; if (!r) return;
  PR.rec = null; clearInterval(r.timer);
  await new Promise(res => { if (r.mr.state === 'inactive') return res(); r.mr.onstop = res; try { r.mr.stop(); } catch (e) { res(); } setTimeout(res, 2500); });
  await r.flush();
  r.stream.getTracks().forEach(x => x.stop());
  $('#recPagePill').hidden = true; renderTop(); rightKey = ''; renderRight();
  if (keep) showToast('A guardar a gravação…');
  const res = await Z.invoke('pagerec:stop', !!keep);
  if (!keep) return showToast('Gravação cancelada.');
  if (!res || !res.ok) return showToast((res && res.error) || 'Não consegui guardar a gravação.');
  PR.last = res.path;
  showToast('Guardada em Música › Gravações do Zeus: ' + res.name + ' — clica para ver.', () => Z.invoke('pagerec:reveal', res.path));
}
$('#recPageBtn').addEventListener('click', () => pageRecStart());
$('#recPageStop').addEventListener('click', () => pageRecStop(true));
$('#recPageCancel').addEventListener('click', () => { if (confirmCancelRec()) pageRecStop(false); });
function confirmCancelRec() { const r = PR.rec; if (!r) return false; const ms = Date.now() - r.started; return ms < 20000 || window.confirm('Cancelar a gravação? O som gravado até agora não é guardado.'); }
$('#recPagePause').addEventListener('click', () => {
  const r = PR.rec; if (!r) return;
  if (r.mr.state === 'recording') { r.mr.pause(); r.pauseAt = Date.now(); $('#recPagePause').classList.add('on'); $('#recPagePause').title = 'Continuar'; $('#recPagePill').classList.add('paused'); }
  else if (r.mr.state === 'paused') { r.mr.resume(); r.paused += Date.now() - r.pauseAt; r.pauseAt = 0; $('#recPagePause').classList.remove('on'); $('#recPagePause').title = 'Pausar'; $('#recPagePill').classList.remove('paused'); }
  pageRecTick();
});
$('#recPageGo').addEventListener('click', () => { if (PR.rec) Z.invoke('tab:open', PR.rec.tabId); });
/* Cor da faixa do nome nos blocos (escolhe-se na paleta do topo da barra) */
const RT_STRIPS = [['ardosia', 'Ardósia'], ['azul', 'Azul'], ['grafite', 'Grafite'], ['petroleo', 'Petróleo'], ['ameixa', 'Ameixa'], ['vinho', 'Vinho'], ['areia', 'Areia'], ['claro', 'Claro']];
let rtStripOpen = false;
function rtStripBtn() { return `<button type="button" class="rt-findbtn rt-stripbtn${rtStripOpen ? ' on' : ''}" data-rtstrip title="Cor da faixa dos títulos" aria-label="Cor da faixa dos títulos"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="11" cy="7" r="1.2" fill="currentColor"/><circle cx="16" cy="8.5" r="1.2" fill="currentColor"/></svg></button>`; }
function rtStripRow() {
  if (!rtStripOpen || !rtBlocks()) return '';
  const cur = S.settings.rtbStrip || 'ardosia';
  return `<div class="rt-striprow" role="radiogroup" aria-label="Cor da faixa dos títulos">${RT_STRIPS.map(([k, n]) => `<button type="button" class="rt-sw sw-${k}${k === cur ? ' on' : ''}" data-rtsw="${k}" role="radio" aria-checked="${k === cur}" title="${n}" aria-label="${n}"></button>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-rtstrip],[data-rtsw]'); if (!t) return;
  e.stopPropagation();
  if (t.dataset.rtsw) { S.settings.rtbStrip = t.dataset.rtsw; Z.invoke('settings:set', { rtbStrip: t.dataset.rtsw }); }
  else rtStripOpen = !rtStripOpen;
  rightKey = ''; renderRight();
}, true);
/* Procurar nos separadores abertos (barra da direita): filtra pelo título ou pelo endereço */
const rtFind = { open: false, q: '' };
const rtNorm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function rtFindBtn() { return `<button type="button" class="rt-findbtn${rtFind.open ? ' on' : ''}" data-rtfind title="Procurar nos separadores abertos (⌥⌘F)" aria-label="Procurar nos separadores abertos"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>`; }
function rtFindBox() { return rtFind.open ? `<div class="rt-find"><input id="rtFindIn" type="search" placeholder="Procurar um site…" autocomplete="off" spellcheck="false" value="${esc(rtFind.q)}"><span class="rt-findn" id="rtFindN"></span><button type="button" class="rt-findx" id="rtFindX" title="Limpar a pesquisa" aria-label="Limpar a pesquisa"${rtFind.q ? '' : ' hidden'}>✕</button></div>` : ''; }
function rtFindApply() {
  const r = $('#right'), inp = $('#rtFindIn');
  const words = rtNorm(rtFind.q).split(/\s+/).filter(Boolean);
  let shown = 0, first = null;
  r.querySelectorAll('[data-rt]').forEach(el => {
    const t = S.tabs.find(x => x.id === +el.dataset.rt);
    const hay = t ? rtNorm((t.url === NEWTAB ? 'Página nova' : t.title) + ' ' + t.url) : '';
    const ok = !words.length || words.every(w => hay.includes(w));
    el.classList.toggle('rt-hide', !ok);
    el.classList.toggle('rt-recording', !!(PR.rec && PR.rec.tabId === +el.dataset.rt));
    if (ok) { shown++; if (!first) first = el; }
  });
  r.querySelectorAll('.rt-zone, .rt-sp').forEach(z => z.classList.toggle('rt-hide', !!words.length && !z.querySelector('[data-rt]:not(.rt-hide)')));
  r.classList.toggle('rt-finding', !!words.length);
  r.querySelectorAll('.rt-first').forEach(x => x.classList.remove('rt-first'));
  if (words.length && first) first.classList.add('rt-first');
  const n = $('#rtFindN'); if (n) n.textContent = words.length ? (shown ? String(shown) : 'nenhum') : '';
  const x = $('#rtFindX'); if (x) x.hidden = !rtFind.q;
  if (inp && rtFind.focus) { inp.focus(); const L = inp.value.length; inp.setSelectionRange(L, L); }
}
function rtFindToggle(on) {
  rtFind.open = on == null ? !rtFind.open : on;
  if (!rtFind.open) rtFind.q = '';
  rtFind.focus = rtFind.open;
  rightKey = ''; renderRight();
}
document.addEventListener('input', e => { if (e.target.id === 'rtFindIn') { rtFind.q = e.target.value; rtFindApply(); } });
document.addEventListener('focusout', e => { if (e.target.id === 'rtFindIn') rtFind.focus = false; });
document.addEventListener('focusin', e => { if (e.target.id === 'rtFindIn') rtFind.focus = true; });
document.addEventListener('keydown', e => {
  if (e.target.id === 'rtFindIn') {
    if (e.key === 'Escape') { e.preventDefault(); if (rtFind.q) { rtFind.q = ''; e.target.value = ''; rtFindApply(); } else rtFindToggle(false); }
    else if (e.key === 'Enter') { e.preventDefault(); const f = $('#right .rt-first') || $('#right [data-rt]:not(.rt-hide)'); if (f) { Z.invoke('tab:open', +f.dataset.rt); rtFind.focus = false; e.target.blur(); } }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const vis = [...document.querySelectorAll('#right [data-rt]:not(.rt-hide)')]; if (!vis.length) return;
      let i = vis.findIndex(x => x.classList.contains('rt-first')); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + vis.length) % vis.length;
      vis.forEach(x => x.classList.remove('rt-first')); vis[i].classList.add('rt-first'); vis[i].scrollIntoView({ block: 'nearest' });
    }
  } else if (e.altKey && e.metaKey && (e.code === 'KeyF') && S.settings.tabMode === 'right') {
    e.preventDefault(); if (!S.settings.rightWide) { Z.invoke('settings:set', { rightWide: true }); }
    rtFind.open = true; rtFind.focus = true; rightKey = ''; renderRight();
  }
});
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-rtfind]')) { e.stopPropagation(); rtFindToggle(); } }, true);
document.addEventListener('mousedown', e => { if (e.target.closest && e.target.closest('#rtFindX')) e.preventDefault(); }, true);
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#rtFindX')) { e.stopPropagation(); rtFind.q = ''; const i = $('#rtFindIn'); if (i) { i.value = ''; i.focus(); } rtFind.focus = true; rtFindApply(); } }, true);
/* Arrastar: o separador "sai" da lista e segue o rato; os outros afastam-se para abrir o lugar onde vai ficar */
const RT = $('#right');
// posição de cada linha antes de mexer, para animar a deslocação (FLIP)
// posição de "layout" (sem as animações a meio), relativa ao ecrã
function rtLayoutTop(el) { let t = 0, e = el; while (e) { t += e.offsetTop; e = e.offsetParent; } return t; }
function rtSnap() { const m = new Map(); RT.querySelectorAll('[data-rt], .rt-head, .rt-sp-l, .rt-empty, .rt-ph').forEach(el => m.set(el, el.getBoundingClientRect().top)); return m; }
function rtAnimate(before) {
  // primeiro pára as animações antigas, para medir onde cada linha fica mesmo
  before.forEach((top, el) => { if (el.isConnected && el.getAnimations) el.getAnimations().forEach(a => a.cancel()); });
  before.forEach((top, el) => {
    if (!el.isConnected || el === rtDrag.el) return;
    const dy = top - el.getBoundingClientRect().top;
    if (Math.abs(dy) > 0.5) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 190, easing: 'cubic-bezier(.2,.9,.25,1)' });
  });
}
// onde fica o lugar vazio: espaço por baixo do ponteiro e antes de que separador
function rtSpot(x, y) {
  const el = document.elementFromPoint(Math.min(Math.max(x, RT.getBoundingClientRect().left + 4), RT.getBoundingClientRect().right - 4), y);
  const z = el && el.closest('[data-rtzone]'); if (!z) return null;
  const rows = [...z.querySelectorAll('[data-rt]')].filter(c => c !== rtDrag.el);
  let before = null;
  // compara com o sítio final de cada linha (não com onde ela está a meio da animação), para o lugar não saltitar
  const zr = z.getBoundingClientRect(), zt = rtLayoutTop(z);
  for (const c of rows) { const top = zr.top + rtLayoutTop(c) - zt; if (y < top + c.offsetHeight / 2) { before = c; break; } }
  return { z, before };
}
function rtPlace(spot) {
  const d = rtDrag, ph = d.ph;
  if (!spot) return;
  const ref = spot.before || spot.z.querySelector('.rt-empty') || null;
  const same = ph.parentNode === spot.z && ((ref && ph.nextSibling === ref) || (!ref && ph === spot.z.lastElementChild));
  if (same) return;
  const snap = rtSnap();
  if (ref) spot.z.insertBefore(ph, ref); else spot.z.appendChild(ph);
  RT.querySelectorAll('[data-rtzone]').forEach(z => z.classList.toggle('has-ph', z.contains(ph)));
  rtAnimate(snap);
}
function rtStart(e) {
  const d = rtDrag;
  // mostra também os espaços vazios (para se poder largar neles), sem saltar a lista
  const st = RT.scrollTop; d.on = true; rightKey = ''; renderRight(); RT.scrollTop = st;
  d.live = true;
  d.el = RT.querySelector(`[data-rt="${d.id}"]`); if (!d.el) { rtDrag = null; return; }
  const r = d.el.getBoundingClientRect();
  d.ox = d.x - r.left; d.oy = d.y - r.top; d.gx = r.left; d.gh = r.height;
  // "fantasma" que segue o rato
  const g = d.el.cloneNode(true); g.classList.add('rt-ghost'); g.classList.remove('on');
  Object.assign(g.style, { width: r.width + 'px', height: r.height + 'px', transform: `translate3d(${r.left}px, ${r.top}px, 0) scale(var(--s, 1))` });
  document.body.appendChild(g); d.ghost = g;
  requestAnimationFrame(() => g.classList.add('lift'));
  // lugar vazio onde o separador estava
  const ph = document.createElement('div'); ph.className = 'rt-ph'; ph.style.height = r.height + 'px'; if (RT.classList.contains('compact')) ph.style.width = r.width + 'px';
  d.el.after(ph); d.ph = ph; d.el.classList.add('rt-hidden');
  d.ph.closest('[data-rtzone]').classList.add('has-ph');
  document.body.classList.add('dragging-card'); RT.classList.add('rt-dragging');
}
function rtFrame() {
  const d = rtDrag; if (!d || !d.live) return;
  d.raf = 0;
  // na coluna, o separador só anda para cima e para baixo (fica alinhado com a lista)
  const b = RT.getBoundingClientRect();
  d.ghost.style.transform = `translate3d(${d.gx}px, ${Math.max(b.top - 10, Math.min(b.bottom - d.gh + 10, d.cy - d.oy))}px, 0) scale(var(--s, 1))`;
  rtPlace(rtSpot(d.cx, d.cy));
}
function rtEnd(cancel) {
  const d = rtDrag; rtDrag = null;
  if (!d) return;
  cancelAnimationFrame(d.scroll); cancelAnimationFrame(d.raf);
  if (!d.live) return;
  rtDragged = true; setTimeout(() => { rtDragged = false; }, 60);
  document.body.classList.remove('dragging-card');
  const z = d.ph.closest('[data-rtzone]');
  const space = z && z.dataset.rtzone;
  let nx = d.ph.nextElementSibling; while (nx && !nx.dataset.rt) nx = nx.nextElementSibling;
  const before = nx && nx !== d.el ? +nx.dataset.rt : null;
  let pv = d.ph.previousElementSibling; while (pv && (!pv.dataset.rt || pv === d.el)) pv = pv.previousElementSibling;
  const after = pv ? +pv.dataset.rt : null;
  const from = (tabById(d.id) || {}).space;
  const target = cancel ? d.el : d.ph;
  const r = (cancel ? (d.el.classList.remove('rt-hidden'), d.ph.remove(), d.el) : target).getBoundingClientRect();
  d.ghost.classList.remove('lift'); d.ghost.classList.add('land');
  d.ghost.style.transform = `translate3d(${r.left}px, ${r.top}px, 0) scale(var(--s, 1))`;
  const finish = () => {
    d.ghost.remove();
    if (!cancel) { d.ph.replaceWith(d.el); d.el.classList.remove('rt-hidden'); }
    RT.classList.remove('rt-dragging');
    RT.querySelectorAll('.has-ph').forEach(x => x.classList.remove('has-ph'));
    // mostra já o resultado; o estado do Zeus chega logo a seguir
    const st = RT.scrollTop; rightKey = ''; renderRight(); RT.scrollTop = st;
  };
  setTimeout(finish, 150);
  if (cancel || !space) return;
  Z.invoke('tab:move', d.id, space, before, after);
  if (space === '*') return;
  if (from !== space) { const sp = S.spaces.find(x => x.id === space); if (sp) toast('Movido para ' + sp.name); }
}
RT.addEventListener('pointerdown', e => {
  if (e.button !== 0 || e.target.closest('[data-close],[data-totop],[data-tobot],[data-rename]')) return;
  const c = e.target.closest('[data-rt]'); if (!c) return;
  rtDrag = { id: +c.dataset.rt, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, on: false, live: false };
});
window.addEventListener('pointermove', e => {
  const d = rtDrag; if (!d) return;
  d.cx = e.clientX; d.cy = e.clientY;
  if (!d.live) {
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    rtStart(e); if (!rtDrag) return;
    // perto do fundo ou do topo, a barra anda sozinha
    const step = () => {
      const dd = rtDrag; if (!dd || !dd.live) return;
      const b = RT.getBoundingClientRect(), edge = 56;
      const v = dd.cy > b.bottom - edge ? Math.min(16, (dd.cy - (b.bottom - edge)) / 3) : dd.cy < b.top + edge ? -Math.min(16, ((b.top + edge) - dd.cy) / 3) : 0;
      if (v) { const before = RT.scrollTop; RT.scrollTop += v; if (RT.scrollTop !== before) rtPlace(rtSpot(dd.cx, dd.cy)); }
      dd.scroll = requestAnimationFrame(step);
    };
    d.scroll = requestAnimationFrame(step);
  }
  if (!d.raf) d.raf = requestAnimationFrame(rtFrame);
});
window.addEventListener('pointerup', () => { if (rtDrag) rtEnd(false); });
window.addEventListener('blur', () => { if (rtDrag) rtEnd(true); });
window.addEventListener('keydown', e => { if (e.key === 'Escape' && rtDrag) { e.preventDefault(); rtEnd(true); } });

// mudar o nome de um separador na barra da direita (lápis, ou duplo clique no título)
let rtEditing = false;
function rtRename(row) {
  const id = +row.dataset.open, t = S.tabs.find(x => x.id === id); if (!t) return;
  const span = row.querySelector('.t'); if (!span) return;
  rtEditing = true; row.classList.add('editing');
  const inp = document.createElement('input');
  inp.className = 'rt-ren'; inp.value = t.label || t.title || ''; inp.placeholder = t.pageTitle || 'Nome do site';
  inp.title = 'Enter para guardar · Esc para cancelar · apagar tudo volta ao título da página';
  span.replaceWith(inp); inp.focus(); inp.select();
  let done = false;
  const end = save => {
    if (done) return; done = true; rtEditing = false;
    if (save) Z.invoke('tab:rename', id, inp.value.trim() === (t.pageTitle || '') ? '' : inp.value);
    rightKey = ''; renderRight();
  };
  inp.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); end(true); } else if (ev.key === 'Escape') { ev.preventDefault(); end(false); } });
  inp.addEventListener('blur', () => end(true));
  ['pointerdown', 'click', 'dblclick'].forEach(k => inp.addEventListener(k, ev => ev.stopPropagation()));
}
$('#right').addEventListener('dblclick', e => {
  const row = e.target.closest('#right [data-open]'); if (!row || !e.target.closest('.t') || !S.settings.rightWide) return;
  e.preventDefault(); rtRename(row);
});
// botão ↑: passa o separador para o topo da sua lista, sem arrastar
function rtToTop(row) {
  if (!row) return;
  const id = +row.dataset.rt, zone = row.closest('[data-rtzone]');
  const first = (zone || RT).querySelector('[data-rt]');
  if (!first || first === row) return;
  const space = zone ? zone.dataset.rtzone : '*';
  first.before(row); RT.scrollTop = Math.min(RT.scrollTop, Math.max(0, row.offsetTop - 40));
  Z.invoke('tab:move', id, space, +first.dataset.rt, null);
  rightKey = '';
}
// botão ↓: passa o separador para o fim da sua lista
function rtToBottom(row) {
  if (!row) return;
  const id = +row.dataset.rt, zone = row.closest('[data-rtzone]');
  const rows = [...(zone || RT).querySelectorAll('[data-rt]')], last = rows[rows.length - 1];
  if (!last || last === row) return;
  const space = zone ? zone.dataset.rtzone : '*';
  last.after(row);
  Z.invoke('tab:move', id, space, null, +last.dataset.rt);
  rightKey = '';
}
function onTabListClick(e) {
  if (rtDragged) return;   // acabou de arrastar: não abre o separador
  const tp = e.target.closest('[data-totop]');
  if (tp) { e.stopPropagation(); rtToTop(tp.closest('[data-rt]')); return; }
  const bt = e.target.closest('[data-tobot]');
  if (bt) { e.stopPropagation(); rtToBottom(bt.closest('[data-rt]')); return; }
  const rn = e.target.closest('[data-rename]');
  if (rn) { e.stopPropagation(); const row = rn.closest('[data-open]'); if (row) rtRename(row); return; }
  if (e.target.closest('.rt-ren')) return;
  const x = e.target.closest('[data-close]');
  if (x) { e.stopPropagation(); Z.invoke('tab:close', +x.dataset.close); return; }
  const o = e.target.closest('[data-open]');
  if (o) { Z.invoke('tab:open', +o.dataset.open); return; }
  if (e.target.closest('[data-newtab]')) Z.invoke('tab:new', {});
  const pk = e.target.closest('[data-pick]');
  if (pk) { Z.invoke('space:home', pk.dataset.pick); return; }
  if (e.target.closest('[data-rtblocks]')) { Z.invoke('settings:set', { rightBlocks: !S.settings.rightBlocks }); return; }
  if (e.target.closest('[data-rtoggle]')) Z.invoke('settings:set', { rightWide: !S.settings.rightWide });
}
$('#topTabs').addEventListener('click', onTabListClick);
$('#right').addEventListener('click', onTabListClick);

function renderPanels() {
  const a = S.openPanel && appById(S.openPanel);
  const p = $('#panel');
  if (a) {
    p.hidden = false; $('#panelTitle').textContent = a.name;
    const html = a.error ? appErrorHTML(a) : (a.loaded ? '' : '<div class="slot-wait">A abrir…</div>');
    if ($('#panelSlot').dataset.k !== html) { $('#panelSlot').innerHTML = html; $('#panelSlot').dataset.k = html; }
  }
  else p.hidden = true;
  $('#claude').hidden = !S.claudeOpen;
  if (!resizing) {
    $('#panel').style.width = (S.settings.panelWidth || 420) + 'px';
    $('#claude').style.width = (S.settings.claudeWidth || 420) + 'px';
  }
}

/* Arrastar a margem dos painéis para mudar a largura */
let resizing = false;
function makeResizer(handle, panel, side, key) {
  handle.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    resizing = true; handle.classList.add('drag'); document.body.classList.add('resizing');
    const startX = e.clientX, startW = panel.getBoundingClientRect().width;
    const move = ev => {
      let w = side === 'right' ? startW + (ev.clientX - startX) : startW - (ev.clientX - startX);
      const max = Math.max(320, window.innerWidth - 74 - 380);
      w = Math.max(300, Math.min(max, w));
      panel.style.width = Math.round(w) + 'px';
      sendLayout();
    };
    const up = ev => {
      try { handle.releasePointerCapture(ev.pointerId); } catch (_) { /* ok */ }
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      resizing = false; handle.classList.remove('drag'); document.body.classList.remove('resizing');
      Z.invoke('settings:set', { [key]: Math.round(panel.getBoundingClientRect().width) });
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  });
  handle.addEventListener('dblclick', () => { panel.style.width = '420px'; sendLayout(); Z.invoke('settings:set', { [key]: 420 }); });
}
makeResizer($('#panelResizer'), $('#panel'), 'right', 'panelWidth');
makeResizer($('#claudeResizer'), $('#claude'), 'left', 'claudeWidth');

/* ------------------------------------------------------------------ */
/* Página: página nova, erro                                            */
/* ------------------------------------------------------------------ */
let pageKey = '';
function renderPage() {
  const t = curTab();
  const slot = $('#pageSlot');
  let key;
  const fa = S.fullApp && appById(S.fullApp);
  if (fa && fa.error) key = 'apperr:' + fa.id + ':' + fa.error.code;
  else if (S.fullApp) key = 'app';
  else if (!t) key = 'none';
  else if (t.url === NEWTAB) key = 'newtab:' + t.id + (simpleLay() ? ':s:' + ctxK() + ':' + (ctxSkinNow() || '') : '');
  else if (t.error) key = 'error:' + t.id + ':' + t.error.code + ':' + t.error.url;
  else key = 'web';
  if (key !== pageKey) {
    pageKey = key;
    if (key.startsWith('newtab')) { slot.innerHTML = simpleLay() ? newtabSimpleHTML() : newtabHTML(); mountNewtab(); }
    else if (key.startsWith('error')) slot.innerHTML = errorHTML(t);
    else if (key.startsWith('apperr')) slot.innerHTML = appErrorHTML(fa);
    else slot.innerHTML = '';
  } else if (key.startsWith('newtab')) fillNewtabLists();
}

function errorHTML(t) {
  const e = t.error; const c = e.code;
  let title = 'Não foi possível abrir esta página';
  let why = e.desc || '';
  if (c === 'crash') { title = 'Esta página deixou de responder'; why = 'Recarrega para tentar de novo.'; }
  else if (c === -105 || c === -137) why = 'O endereço não existe ou não há ligação à internet.';
  else if (c === -106) why = 'O computador está sem ligação à internet.';
  else if (c === -102 || c === -118 || c === -7) why = 'O site não respondeu. Pode estar em baixo.';
  else if (c <= -200 && c > -300) { title = 'Ligação bloqueada'; why = 'O certificado de segurança deste site não é válido, por isso o Zeus bloqueou a ligação para te proteger.'; }
  return `<div class="state-page"><h1>${esc(title)}</h1><p>${esc(why)}</p><p><code>${esc(e.url || t.url)}</code></p><div class="row-btns"><button class="btn" type="button" data-nav="retry">Tentar de novo</button><button class="btn ghost" type="button" data-nav="back">Voltar</button></div></div>`;
}

function appErrorHTML(a) {
  const off = a.error.code === -106 || a.error.code === -105;
  return `<div class="state-page" style="padding-top:64px"><h1>Não foi possível abrir ${esc(a.name)}</h1><p>${off ? 'Verifica a ligação à internet.' : esc(a.error.desc || 'O site não respondeu.')}</p><div class="row-btns"><button class="btn" type="button" data-appretry="${esc(a.id)}">Tentar de novo</button><button class="btn ghost" type="button" data-appedit="${esc(a.id)}">Mudar o endereço</button></div></div>`;
}
document.addEventListener('click', e => {
  const r = e.target.closest('[data-appretry]'); if (r) { Z.invoke('app:reload', r.dataset.appretry); return; }
  const ed = e.target.closest('[data-appedit]'); if (ed) openEditApp(ed.dataset.appedit);
});
const DEFAULT_SITES = [
  { url: 'https://observador.pt/', title: 'Observador' },
  { url: 'https://www.youtube.com/', title: 'YouTube' },
  { url: 'https://elevenlabs.io/', title: 'ElevenLabs' },
  { url: 'https://app.netlify.com/', title: 'Netlify' },
  { url: 'https://github.com/', title: 'GitHub' },
  { url: 'https://drive.proton.me/', title: 'Proton Drive' }
];
function newtabHTML() {
  return `<div class="nt">
    <div class="nt-head"><div><div class="nt-time" data-clock></div><div class="nt-date" data-dlong></div></div><div class="wx" id="wxNow"></div></div>
    <div id="wxFc"></div>
    <form class="ask" id="askForm" autocomplete="off">
      <div class="seg" id="askSeg"><button type="button" class="on" data-mode="web">Web</button><button type="button" data-mode="claude">Claude</button></div>
      <input id="askInput" type="text" placeholder="Pesquisar na web ou escrever um endereço" aria-label="Pesquisa ou endereço" spellcheck="false">
      <button class="go" type="submit" aria-label="Ir">${ICON.arrow}</button>
      <div class="sugg" id="askSugg" role="listbox" aria-label="Sugestões" hidden></div>
    </form>
    <div class="today" id="today"></div>
    <div class="section"><span class="lbl-mono">Atalhos</span><div class="shorts" id="shorts"></div></div>
    <div class="section" id="contSec"><span class="lbl-mono">Continuar onde ficaste</span><div class="cont" id="cont"></div></div>
  </div>`;
}
function mountNewtab() {
  tick();
  fillNewtabLists();
  loadWeather();
  loadToday();
  const input = $('#askInput') || $('#hsIn');
  if (input && !ov.open && !modal) setTimeout(() => input.focus(), 30);
}
let ntKey = '';
function fillNewtabLists() {
  if ($('#ctxPages')) { fillSimpleHome(); return; }
  const shorts = $('#shorts'); if (!shorts) return;
  const key = JSON.stringify([S.topSites, S.later.slice(0, 6), S.closed.slice(0, 4)]);
  if (key === ntKey && shorts.childElementCount) return; ntKey = key;
  const seen = new Set(); const list = [];
  [...(S.topSites || []), ...DEFAULT_SITES].forEach(s => { const h = hostOf(s.url); if (h && !seen.has(h) && list.length < 6) { seen.add(h); list.push(s); } });
  shorts.innerHTML = list.map(s => `<button class="short" type="button" data-go="${esc(s.url)}" title="${esc(s.url)}"><span>${esc((s.title || hostOf(s.url)).charAt(0).toUpperCase())}</span><em>${esc(s.title || hostOf(s.url))}</em></button>`).join('');
  const items = [...S.later.slice(0, 6).map((x, i) => ({ x, i, list: 'later' })), ...S.closed.slice(0, 4).map((x, i) => ({ x, i, list: 'closed' }))];
  $('#contSec').hidden = !items.length;
  $('#cont').innerHTML = items.map(it => `<button class="chip" type="button" data-restore="${it.list}:${it.i}" title="${esc(it.x.url)}">${it.list === 'later' ? '' : '↺ '}${esc(it.x.title || hostOf(it.x.url))}</button>`).join('');
}
$('#pageSlot').addEventListener('click', e => {
  const nav = e.target.closest('[data-nav]'); if (nav) { Z.invoke('nav', nav.dataset.nav); return; }
  const go = e.target.closest('[data-go]'); if (go) { Z.invoke('navigate', go.dataset.go); return; }
  const r = e.target.closest('[data-restore]'); if (r) { const [l, i] = r.dataset.restore.split(':'); Z.invoke('tab:restore', l, +i); return; }
  const seg = e.target.closest('#askSeg button');
  if (seg) {
    $('#askSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b === seg));
    $('#askInput').placeholder = seg.dataset.mode === 'claude' ? 'Pergunta ao Claude' : 'Pesquisar na web ou escrever um endereço';
    $('#askInput').focus(); return;
  }
  if (e.target.closest('[data-city]')) openCity();
});
// roda do rato na barra hora a hora: desliza na horizontal
$('#pageSlot').addEventListener('wheel', e => {
  const h = e.target.closest('.hourly'); if (!h || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault(); h.scrollLeft += e.deltaY;
}, { passive: false });
$('#pageSlot').addEventListener('input', e => { if (e.target.id === 'askInput') suggInput(e, e.target, $('#askSugg')); });
$('#pageSlot').addEventListener('keydown', e => { if (e.target.id === 'askInput' && suggKey(e, e.target)) e.stopPropagation(); }, true);
$('#pageSlot').addEventListener('focusout', e => { if (e.target.id === 'askInput' && sug.input === e.target) closeSugg(); });
$('#pageSlot').addEventListener('submit', e => {
  if (e.target.id !== 'askForm') return;
  e.preventDefault();
  if (sug.open) { pickSugg(sug.sel); return; }
  const v = $('#askInput').value.trim(); if (!v) return;
  const claude = $('#askSeg .on') && $('#askSeg .on').dataset.mode === 'claude';
  if (claude) { Z.invoke('claude:ask', v); $('#askInput').value = ''; }
  else Z.invoke('navigate', v);
});

/* Agenda e tarefas do dia (contas Google ligadas em Definições › Página principal) */
let todayData = null, todayBusy = false;
const hhmm = iso => { const d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
async function loadToday(force) {
  const box = $('#today'); if (!box) return;
  if (!(S.settings.homeFeeds || []).length) {
    // sem contas Google: mostra só as tarefas do MacGyver (se houver)
    let mg = null; try { mg = await Z.invoke('home:today', true); } catch (e) { /* ok */ }
    if (mg && mg.tasks && mg.tasks.length) { todayData = mg; renderToday(true); return; }
    box.innerHTML = `<div class="today-empty"><div><b>Agenda e tarefas de hoje</b><span>Liga as tuas contas Google para veres aqui os compromissos e as tarefas do dia.</span></div><button class="btn ghost" type="button" data-todaysetup>Ligar contas</button></div>`;
    return;
  }
  if (todayData && !force) renderToday();
  else box.innerHTML = `<div class="today-grid"><section><span class="lbl-mono">Agenda de hoje</span><p class="hint">A carregar…</p></section></div>`;
  if (todayBusy) return; todayBusy = true;
  try { todayData = await Z.invoke('home:today', !!force); } catch (e) { todayData = { events: [], tasks: [], errors: [{ label: 'Zeus', error: e.message }] }; }
  todayBusy = false;
  renderToday();
}
function renderToday(noFeeds) {
  const box = $('#today'); if (!box || !todayData) return;
  if (noFeeds === undefined) noFeeds = !(S.settings.homeFeeds || []).length;
  let multi = (S.settings.homeFeeds || []).length > 1;
  const full = todayData, inCtx = simpleLay() && $('#ctxPages');
  let ctxMiss = false;
  if (inCtx) {
    // layout simples: só a conta Google deste contexto, e as tarefas do Zeus dos temas deste contexto
    const k = ctxK(), cf = ctxFeedFor(k);
    ctxMiss = !noFeeds && !cf;
    todayData = Object.assign({}, full, { events: full.events.filter(e => e.feed === cf), tasks: full.tasks.filter(t => t.feed === 'mg' || t.mg ? taskCtx(t) === k : t.feed === cf) });
    multi = false;
  }
  try { renderTodayIn(box, noFeeds, multi, ctxMiss); } finally { todayData = full; }
}
// conta Google de cada contexto: a escolhida nas Definições; senão, a do Gmail pessoal (gmail.com) vai para Pessoal e a outra (a do trabalho) para Observador
function ctxFeedFor(k) {
  if (k !== 'obs' && k !== 'pes') { const set0 = ((S.ctxs || {})[k] || {}).feed; if (!(set0 && (S.settings.homeFeeds || []).some(f => f.id === set0))) k = ctxBaseUI(k); }
  const fs = S.settings.homeFeeds || [], set = ((S.ctxs || {})[k] || {}).feed;
  if (set && fs.some(f => f.id === set)) return set;
  const taken = new Set(['obs', 'pes'].filter(x => x !== k).map(x => ((S.ctxs || {})[x] || {}).feed).filter(Boolean));
  const free = fs.filter(f => !taken.has(f.id));
  const gm = f => /@(gmail|googlemail)\.com$/i.test(f.account || '');
  const hit = k === 'pes' ? free.find(gm) : free.find(f => f.account && !gm(f));
  return hit ? hit.id : null;
}
// tema das Tarefas → contexto: o escolhido nas Definições; senão, temas com "pessoal", "casa" ou "família" no nome vão para Pessoal, os outros para Observador
function taskCtx(t) {
  const m = S.settings.ctxThemes || {};
  if (t.area && m[t.area]) return m[t.area];
  return /pessoa|casa|fam[ií]lia/i.test(t.areaName || '') ? 'pes' : 'obs';
}
function renderTodayIn(box, noFeeds, multi, ctxMiss) {
  const now = Date.now();
  const tag = x => multi && x.label ? `<em class="acc">${esc(x.label)}</em>` : '';
  const ev = todayData.events.map(e => {
    const st = new Date(e.start).getTime(), en = new Date(e.end).getTime();
    const state = e.allDay ? '' : en < now ? 'past' : st <= now ? 'now' : '';
    return `<li class="ev ${state}"><span class="when">${e.allDay ? 'Todo o dia' : hhmm(e.start) + '<small>' + hhmm(e.end) + '</small>'}</span><span class="dot" style="background:${esc(e.color || 'var(--fg)')}"></span><span class="what"><b>${esc(e.title)}</b>${e.location ? `<small>${esc(e.location)}</small>` : ''}${tag(e)}</span>${e.meet ? `<button class="tbtn" type="button" data-go="${esc(e.meet)}">Meet</button>` : ''}</li>`;
  }).join('');
  const errs = (todayData.errors || []).map(e => `<p class="err">${esc(e.label)}: ${esc(e.error)}</p>`).join('');
  box.innerHTML = `<div class="today-grid">
    <section><span class="lbl-mono">Agenda de hoje ${noFeeds ? '' : '<button class="linkbtn" type="button" data-todayreload title="Atualizar">↻</button>'}</span>${noFeeds ? '<p class="hint">Liga as contas Google para ver a agenda. <button class="linkbtn" type="button" data-todaysetup>Ligar contas</button></p>' : ctxMiss ? `<p class="hint">Ainda não há uma conta Google ligada a ${esc(CTX_INFO[ctxK()].name)}. <button class="linkbtn" type="button" data-todaysetup>Ligar a conta</button> ou escolhe-a nas Definições, em Contextos.</p>` : ev ? `<ul class="today-list">${ev}</ul>` : '<p class="hint">Nada marcado para hoje.</p>'}</section>
  </div>${errs}`;
}
$('#pageSlot').addEventListener('click', async e => {
  if (e.target.closest('[data-todaysetup]')) { openHomeSetup(); return; }
  if (e.target.closest('[data-todayreload]')) { loadToday(true); return; }
  const d = e.target.closest('[data-taskdone]'); if (!d) return;
  const [feed, list, task] = d.dataset.taskdone.split('|');
  const li = d.closest('li'); li.classList.add('done'); d.disabled = true;
  const r = await Z.invoke('home:taskDone', feed, list, task);
  if (r && r.ok) { todayData.tasks = todayData.tasks.filter(t => !(t.id === task && t.list === list)); setTimeout(renderToday, 500); toast('Tarefa feita'); }
  else { li.classList.remove('done'); d.disabled = false; toast((r && r.error) || 'Não foi possível marcar a tarefa.'); }
});
// atualiza sozinha a cada 5 minutos enquanto a página principal estiver aberta
setInterval(() => { if ($('#today') && !document.hidden) loadToday(); }, 5 * 60 * 1000);

/* Ligar uma conta Google à página principal (assistente) */
/* Site que pede nome de utilizador e palavra-passe (autenticação do browser) */
function openAuth(c) {
  openModal('auth', `${modalHead(c.proxy ? 'O proxy pede autenticação' : 'Iniciar sessão')}
    <form class="section" id="authForm" autocomplete="on">
      <p class="hint"><b>${esc(c.host)}</b> pede nome de utilizador e palavra-passe${c.realm ? ' (' + esc(c.realm) + ')' : ''}.${c.retry ? ' Os dados anteriores não foram aceites.' : ''}</p>
      <div class="field"><label for="auU">Nome de utilizador</label><input class="inp" id="auU" type="text" autocomplete="username" spellcheck="false"></div>
      <div class="field"><label for="auP">Palavra-passe</label><input class="inp" id="auP" type="password" autocomplete="current-password"></div>
      <p class="hint">Fica lembrado só enquanto o Zeus estiver aberto.</p>
      <div class="row-btns"><button class="btn" type="submit">Entrar</button><button class="btn ghost" type="button" id="auNo">Cancelar</button></div>
    </form>`);
  let answered = false;
  const reply = (u, p) => { if (answered) return; answered = true; Z.invoke('auth:reply', c.id, u, p); };
  setTimeout(() => $('#auU') && $('#auU').focus(), 30);
  $('#authForm').addEventListener('submit', e => { e.preventDefault(); reply($('#auU').value, $('#auP').value); closeModal(); });
  $('#auNo').addEventListener('click', () => { reply(null); closeModal(); });
  // fechar a janela de outra forma conta como cancelar
  const obs = new MutationObserver(() => { if ($('#modalWrap').hidden) { obs.disconnect(); reply(null); } });
  obs.observe($('#modalWrap'), { attributes: true, attributeFilter: ['hidden'] });
}

function openHomeSetup() {
  const gapps = S.apps.filter(a => a.url && /(^|\.)google\.com$/.test(hostOf(a.url)));
  const feeds = S.settings.homeFeeds || [];
  openModal('home-setup', `${modalHead('Agenda e tarefas na página principal')}
    <div class="section">
      ${feeds.length ? `<div class="list">${feeds.map(f => `<div class="li"><div class="grow"><span>${esc(f.label)}</span><small>${esc(f.account || 'conta ligada')}</small></div><button class="linkbtn" type="button" data-feedrm="${esc(f.id)}">Desligar</button></div>`).join('')}</div>` : ''}
      <p class="hint">Se as duas contas estão na mesma app (por exemplo, o Email com a conta pessoal e a do Observador), escolhe essa app para as duas. Cada conta liga-se uma vez, com um pequeno programa teu no Google Apps Script (corre na tua conta, só lê a agenda e as tarefas e só responde ao Zeus, com uma chave secreta).</p>
      <div class="field"><label for="hsApp">App onde tens a conta com sessão iniciada</label>
        <select class="inp" id="hsApp">${gapps.map(a => `<option value="${esc(a.id)}">${esc(a.name)}${a.isolated ? ' (sessão própria)' : ' (sessão partilhada)'}</option>`).join('') || '<option value="">Junta primeiro o Gmail como app da barra</option>'}</select></div>
      <ol class="steps">
        <li>Abre o Apps Script na conta que queres ligar (o código fica copiado):<div class="row-btns" id="hsAccts" style="margin-top:8px"><button class="btn ghost" type="button" data-hsopen="">Abrir o Apps Script</button></div></li>
        <li>No editor, apaga o que lá estiver e <b>cola</b> (⌘V). Dá um nome ao projeto, por exemplo “Zeus Hoje”.</li>
        <li>Em <b>Serviços</b> (+, à esquerda), escolhe <b>Google Tasks API</b> › Adicionar.</li>
        <li><b>Implementar</b> › Nova implementação › tipo <b>Aplicação Web</b> · Executar como: <b>Eu</b> · Quem tem acesso: <b>Qualquer pessoa</b> › Implementar › autoriza. <span class="hint">O código tem uma chave secreta que só este Zeus conhece: sem ela, o endereço não mostra nada. Se já tinhas implementado, usa Implementar › Gerir implementações › lápis › Versão: <b>Nova versão</b>, com acesso Qualquer pessoa (o URL não muda).</span></li>
        <li>Copia o <b>URL da aplicação Web</b> e cola-o aqui:</li>
      </ol>
      <div class="field"><input class="inp" id="hsUrl" type="text" placeholder="https://script.google.com/macros/s/…/exec" spellcheck="false"></div>
      <p class="err" id="hsErr" hidden></p>
      <div class="row-btns"><button class="btn" type="button" id="hsSave">Testar e ligar</button><button class="btn ghost" type="button" id="hsCopy">Copiar o código outra vez</button></div>
    </div>`, 'wide');
  // um botão por conta com sessão iniciada nessa app
  const loadAccts = async () => {
    const id = $('#hsApp').value; const box = $('#hsAccts'); if (!id || !box) return;
    const list = await Z.invoke('home:accounts', id);
    if (list && list.length) box.innerHTML = list.map(x => `<button class="btn ghost" type="button" data-hsopen="${x.n}">Abrir em ${esc(x.email)}</button>`).join('');
    else box.innerHTML = `<button class="btn ghost" type="button" data-hsopen="">Abrir o Apps Script</button><span class="hint">Se abrir na conta errada, muda de conta na fotografia, no canto superior direito.</span>`;
  };
  loadAccts();
  $('#hsApp').addEventListener('change', loadAccts);
  $('#hsAccts').addEventListener('click', e => {
    const b = e.target.closest('[data-hsopen]'); if (!b) return;
    const id = $('#hsApp').value; if (!id) return;
    Z.invoke('home:setupOpen', id, b.dataset.hsopen === '' ? null : +b.dataset.hsopen);
    toast('Código copiado — cola-o no editor do Apps Script');
  });
  $('#hsCopy').addEventListener('click', async () => { await Z.invoke('home:code'); toast('Código copiado'); });
  $('#hsSave').addEventListener('click', async e => {
    const b = e.currentTarget; const er = $('#hsErr'); er.hidden = true;
    b.disabled = true; b.textContent = 'A testar…';
    const r = await Z.invoke('home:feedAdd', { appId: $('#hsApp').value, url: $('#hsUrl').value });
    b.disabled = false; b.textContent = 'Testar e ligar';
    if (!r.ok) { er.textContent = r.error; er.hidden = false; return; }
    toast(`Ligada: ${r.account || 'conta'} · ${r.events} compromissos${r.tasksError ? '' : ', ' + r.tasks + ' tarefas'} hoje`);
    todayData = null; openHomeSetup(); loadToday(true);
    if (r.tasksError) { const e2 = $('#hsErr'); if (e2) { e2.textContent = 'A agenda ficou ligada. ' + r.tasksError; e2.hidden = false; } }
  });
  $('#modal').querySelectorAll('[data-feedrm]').forEach(b => b.addEventListener('click', async () => { await Z.invoke('home:feedRemove', b.dataset.feedrm); todayData = null; openHomeSetup(); loadToday(true); }));
}

/* Meteorologia (Open-Meteo, sem chave nem registo) */
const WX = c => {
  if (c === 0) return ['Céu limpo', 'sun'];
  if (c === 1 || c === 2) return ['Pouco nublado', 'part'];
  if (c === 3) return ['Nublado', 'cloud'];
  if (c === 45 || c === 48) return ['Nevoeiro', 'fog'];
  if (c >= 51 && c <= 57) return ['Chuvisco', 'rain'];
  if (c >= 61 && c <= 67) return ['Chuva', 'rain'];
  if (c >= 71 && c <= 77) return ['Neve', 'snow'];
  if (c >= 80 && c <= 82) return ['Aguaceiros', 'rain'];
  if (c === 85 || c === 86) return ['Aguaceiros de neve', 'snow'];
  if (c >= 95) return ['Trovoada', 'storm'];
  return ['—', 'cloud'];
};
async function loadWeather() {
  const city = S.settings.city || { name: 'Lisboa', lat: 38.7223, lon: -9.1393 };
  const ck = 'wx2:' + city.lat + ',' + city.lon;
  let data = null;
  try { const c = JSON.parse(localStorage.getItem(ck) || 'null'); if (c && Date.now() - c.t < 30 * 60 * 1000) data = c.d; } catch (e) { /* sem cache */ }
  if (!data) {
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code,is_day`
        + `&hourly=temperature_2m,weather_code,precipitation_probability,is_day`
        + `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=6`;
      const r = await fetch(u); if (!r.ok) throw new Error(r.status);
      data = await r.json();
      try { localStorage.setItem(ck, JSON.stringify({ t: Date.now(), d: data })); } catch (e) { /* ok */ }
    } catch (e) { data = null; }
  }
  const now = $('#wxNow'), fc = $('#wxFc'); if (!now || !fc) return;
  if (!data || !data.current) {
    now.innerHTML = `<div><span>Meteorologia indisponível · <button class="wx-city" type="button" data-city>${esc(city.name)}</button></span></div>`;
    fc.innerHTML = ''; return;
  }
  const icFor = (code, day) => { const [, ic] = WX(code); return ic === 'sun' && day === 0 ? 'moon' : ic; };
  const [desc] = WX(data.current.weather_code);
  const d = data.daily;
  const rainToday = d.precipitation_probability_max ? d.precipitation_probability_max[0] : null;
  const today = d.temperature_2m_max ? `<span class="wx-today">Hoje: máx. ${Math.round(d.temperature_2m_max[0])}° · mín. ${Math.round(d.temperature_2m_min[0])}°${rainToday != null ? ` · chuva ${rainToday}%` : ''}</span>` : '';
  now.innerHTML = `${ICON[icFor(data.current.weather_code, data.current.is_day)](40)}<div><b>${Math.round(data.current.temperature_2m)}°</b><span><button class="wx-city" type="button" data-city title="Mudar de cidade">${esc(city.name)}</button> · ${esc(desc)}</span>${today}</div>`;
  let h = '<div class="fc">';
  // hoje em destaque (primeira coluna), seguido dos 5 dias seguintes
  for (let i = 0; i <= 5 && i < d.time.length; i++) {
    const day = new Date(d.time[i] + 'T12:00:00');
    const lab = i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : DABR[day.getDay()].charAt(0).toUpperCase() + DABR[day.getDay()].slice(1);
    const [, ic2] = WX(d.weather_code[i]);
    h += `<div><span>${lab}</span>${ICON[ic2](20)}<span>${Math.round(d.temperature_2m_max[i])}° <em>${Math.round(d.temperature_2m_min[i])}°</em></span></div>`;
  }
  h += '</div>';
  // hora a hora: do momento atual até ao fim do dia (pelo menos 8 horas)
  const H = data.hourly;
  if (H && H.time) {
    const nowIso = (data.current.time || '').slice(0, 13);
    let start = H.time.findIndex(t => t.slice(0, 13) === nowIso); if (start < 0) start = 0;
    const todayDate = H.time[start].slice(0, 10);
    let end = start; while (end < H.time.length && H.time[end].slice(0, 10) === todayDate) end++;
    end = Math.min(H.time.length, Math.max(end, start + 8));
    let row = '';
    for (let i = start; i < end; i++) {
      const p = H.precipitation_probability ? H.precipitation_probability[i] : null;
      const hour = H.time[i].slice(11, 13) + 'h';
      row += `<div class="${i === start ? 'now' : ''}" title="${hour}: ${Math.round(H.temperature_2m[i])}°, ${esc(WX(H.weather_code[i])[0])}${p != null ? ', ' + p + '% de probabilidade de chuva' : ''}"><span class="h">${i === start ? 'Agora' : hour}</span>${ICON[icFor(H.weather_code[i], H.is_day ? H.is_day[i] : 1)](20)}<span>${Math.round(H.temperature_2m[i])}°</span>${p != null ? `<span class="p ${p >= 40 ? 'wet' : ''}">${ICON.drop}${p}%</span><span class="bar"><i style="width:${p}%"></i></span>` : ''}</div>`;
    }
    h += `<div class="hourly" aria-label="Previsão hora a hora">${row}</div>`;
  }
  fc.innerHTML = h;
}

/* ------------------------------------------------------------------ */
/* Faixa de cima: navegação, endereço, procurar                         */
/* ------------------------------------------------------------------ */
$('#btnBack').addEventListener('click', () => Z.invoke('nav', 'back'));
$('#fullHome').addEventListener('click', () => Z.invoke('nav', 'apphome'));
$('#btnHome').addEventListener('click', () => { goHomeUI(); Z.invoke('nav', 'home'); });
// casa: fecha o que estiver por cima (mosaico/espaços, menus, janelas) e mostra a página principal
function goHomeUI() {
  if (ov.open) closeMosaic();
  if (shareOpen) closeShare();
  if (addrOpen) closeAddr();
  if (modal) closeModal();
  setTimeout(() => { const i = $('#askInput'); if (i) { i.focus(); i.select(); } }, 80);
}
$('#pipBtn').addEventListener('click', () => Z.invoke('pip:toggle'));
const SPK = muted => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke-width="1.5"/>${muted ? '<path d="m16 9 5 6M21 9l-5 6"/>' : '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'}</svg>`;
function setPipSound(p) {
  const b = $('#pipSound'); b.hidden = !(p && p.on); if (b.hidden) return;
  b.innerHTML = SPK(p.muted); b.classList.toggle('on', !p.muted);
  b.title = p.muted ? 'Ligar o som do vídeo a flutuar' : 'Tirar o som do vídeo a flutuar';
}
Z.on('pip', setPipSound);
/* ---------- Futebol em direto: barra de resultados em baixo ---------- */
let scoreList = [], scoreGoalSeen = new Map();
// jogos fechados com o ✕ (lembrados mesmo depois de fechar o Zeus, até ao dia seguinte)
const scoreHidden = new Set((() => { try { const j = JSON.parse(localStorage.getItem('zeus.scoreHidden') || '{}'); return j.day === new Date().toDateString() ? j.ids : []; } catch (e) { return []; } })());
const saveHidden = () => { try { localStorage.setItem('zeus.scoreHidden', JSON.stringify({ day: new Date().toDateString(), ids: [...scoreHidden] })); } catch (e) { /* ok */ } };
function renderScores(list) {
  if (list) scoreList = list;
  const bar = $('#scorebar');
  // um golo novo faz a barra voltar a aparecer, mesmo que tenha sido fechada
  scoreList.forEach(m => { if (m.goalAt && scoreGoalSeen.get(m.id) !== m.goalAt) { scoreGoalSeen.set(m.id, m.goalAt); scoreHidden.delete(m.id); } });
  const show = scoreList.filter(m => !scoreHidden.has(m.id));   // os jogos de hoje (marcados, a decorrer e acabados), em qualquer layout
  const was = !bar.hidden;
  bar.hidden = !show.length;
  if (show.length) {
    const fresh = m => m.goalAt && Date.now() - m.goalAt < 60e3;
    const side = (t, sideName, m) => `<span class="sc-team ${t.mine ? 'mine' : ''} ${fresh(m) && m.goalSide === sideName ? 'goal' : ''}"><img src="${esc(t.logo)}" alt="" referrerpolicy="no-referrer" loading="lazy">${esc(t.name)}</span>`;
    const track = $('#scTrack'), keep = track.scrollLeft;
    track.innerHTML = show.map((m, i) => `${m.big && (i === 0 || !show[i - 1].big) ? '<span class="sc-sep" title="Jogos grandes das principais ligas europeias">Ligas europeias</span>' : ''}<div class="sc ${m.state} ${m.big ? 'big' : ''} ${fresh(m) ? 'flash' : ''}">
      <button class="sc-main" type="button" data-scopen="${m.id}" title="${esc(m.comp)} — abrir o jogo no Sofascore">
        <span class="sc-st">${m.state === 'live' ? '<i class="sc-dot"></i>' : ''}${esc(m.label)}</span>
        ${side(m.home, 'home', m)}
        <b class="sc-score">${m.state === 'pre' ? '–' : `${m.home.score ?? 0}<span>–</span>${m.away.score ?? 0}`}</b>
        ${side(m.away, 'away', m)}
        ${m.pens ? `<small>pen. ${esc(m.pens)}</small>` : ''}
        <small class="sc-comp">${esc(m.comp)}</small>
      </button>
      <button class="sc-x" type="button" data-schide="${m.id}" aria-label="Esconder este jogo" title="Esconder este jogo">${ICON.x}</button></div>`).join('');
    track.scrollLeft = keep;
  } else $('#scTrack').innerHTML = '';
  if (was !== !bar.hidden) sendLayout();
  requestAnimationFrame(scNav);
}
// setas: só aparecem quando os jogos não cabem todos; cada clique anda quase uma barra inteira
function scNav() {
  const t = $('#scTrack'), over = t.scrollWidth > t.clientWidth + 2;
  $('#scorebar').classList.toggle('overflow', over);
  $('#scPrev').disabled = !over || t.scrollLeft <= 2;
  $('#scNext').disabled = !over || t.scrollLeft + t.clientWidth >= t.scrollWidth - 2;
}
$('#scTrack').addEventListener('scroll', scNav, { passive: true });
$('#scTrack').addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); $('#scTrack').scrollLeft += e.deltaY; } }, { passive: false });
$('#scPrev').addEventListener('click', () => { const t = $('#scTrack'); t.scrollBy({ left: -t.clientWidth * 0.85, behavior: 'smooth' }); });
$('#scNext').addEventListener('click', () => { const t = $('#scTrack'); t.scrollBy({ left: t.clientWidth * 0.85, behavior: 'smooth' }); });
new ResizeObserver(() => scNav()).observe($('#scTrack'));
Z.on('scores', renderScores);
// emblemas que não carregam ficam invisíveis (em vez do ícone de imagem partida)
document.addEventListener('error', e => { const t = e.target; if (t && t.matches && t.matches('.tm-logo, .sc-team img, .fb-team img')) t.style.visibility = 'hidden'; }, true);
Z.invoke('scores:get').then(l => renderScores(l || []));
setInterval(() => { if (scoreList.some(m => m.goalAt && Date.now() - m.goalAt < 70e3)) renderScores(); }, 15e3);
$('#scorebar').addEventListener('click', e => {
  const h = e.target.closest('[data-schide]'); if (h) { scoreHidden.add(+h.dataset.schide); saveHidden(); renderScores(); return; }
  const o = e.target.closest('[data-scopen]'); if (o) Z.invoke('scores:open', +o.dataset.scopen);
});
/* ---------- Futebol: a bola abre a página "Futebol hoje" (página própria do Zeus, como o Radar) ---------- */
$('#scBall').addEventListener('click', () => Z.invoke('app:open', 'futebol'));
$('#scSofa').addEventListener('click', () => Z.invoke('tab:new', { url: 'https://www.sofascore.com/pt/futebol' }));
const renderBallOn = () => $('#scBall').classList.toggle('on', S && S.fullApp === 'futebol');

function openTeams() {
  const draw = () => {
    const teams = S.settings.teams || [];
    $('#tmList').innerHTML = teams.length ? teams.map(t => `<div class="li"><img class="tm-logo" src="https://img.sofascore.com/api/v1/team/${+t.id}/image" alt="" referrerpolicy="no-referrer"><div class="grow"><span>${esc(t.name)}</span>${t.country ? `<small>${esc(t.country)}</small>` : ''}</div><button class="nb" type="button" data-tmrm="${+t.id}" aria-label="Deixar de seguir ${esc(t.name)}">${ICON.x}</button></div>`).join('') : '<p class="hint">Ainda não segues nenhuma equipa.</p>';
  };
  openModal('teams', `${modalHead('Equipas que segues')}
    <div class="list" id="tmList"></div>
    <form id="tmForm" class="section" autocomplete="off" style="margin-top:14px">
      <div class="field"><label for="tmQ">Procurar equipa</label>
        <div style="display:flex;gap:8px"><input class="inp" id="tmQ" style="flex:1" type="text" placeholder="Ex.: Benfica, Sporting, Liverpool, Portugal" spellcheck="false"><button class="btn" type="submit">Procurar</button></div></div>
      <div class="list" id="tmRes"></div>
    </form>`);
  draw();
  const save = async list => { const clean = await Z.invoke('scores:teams', list); S.settings.teams = clean; draw(); };
  $('#tmList').addEventListener('click', e => { const b = e.target.closest('[data-tmrm]'); if (b) save((S.settings.teams || []).filter(t => t.id !== +b.dataset.tmrm)); });
  let found = [];
  $('#tmForm').addEventListener('submit', async e => {
    e.preventDefault();
    const q = $('#tmQ').value.trim(); if (!q) return;
    $('#tmRes').innerHTML = '<p class="hint">A procurar…</p>';
    found = await Z.invoke('scores:search', q).catch(() => []) || [];
    const have = new Set((S.settings.teams || []).map(t => t.id));
    $('#tmRes').innerHTML = found.length ? found.map((t, i) => `<div class="li"><img class="tm-logo" src="${esc(t.logo)}" alt="" referrerpolicy="no-referrer"><div class="grow"><span>${esc(t.name)}${t.women && !/\(W\)/.test(t.name) ? ' (feminino)' : ''}</span><small>${esc(t.country)}</small></div>${have.has(t.id) ? '<small>A seguir</small>' : `<button class="btn ghost" type="button" data-tmadd="${i}">Seguir</button>`}</div>`).join('')
      : '<p class="hint">Não encontrei nenhuma equipa com esse nome. Se nada aparecer para equipas conhecidas, o Sofascore pode estar a recusar o pedido — tenta daqui a um bocado.</p>';
  });
  $('#tmRes').addEventListener('click', async e => {
    const b = e.target.closest('[data-tmadd]'); if (!b) return;
    const t = found[+b.dataset.tmadd];
    await save([...(S.settings.teams || []), { id: t.id, name: t.name, country: t.country }]);
    b.replaceWith(Object.assign(document.createElement('small'), { textContent: 'A seguir' }));
  });
}
/* ---------- Zoom: guardar a página aberta ---------- */
function renderZoomBtn() {
  const b = $('#zoomBtn'), full = S.fullApp && appById(S.fullApp);
  const t = S.tabs.find(x => x.id === S.currentId);
  const url = full ? (S.fullAppURL || '') : (t && t.url) || '';
  b.disabled = !/^https?:/.test(url) || !!(full && full.internal);
  b.classList.toggle('on', !!S.zoomSaved);
  b.title = S.zoomSaved ? 'Guardado no Zoom — carregar para editar (⌘D)' : 'Guardar no Zoom (⌘D)';
}
async function openZoomSave() {
  const it = (await Z.invoke('zoom:current')) || (await Z.invoke('zoom:saveCurrent'));
  if (!it) return;
  const cols = await Z.invoke('zoom:cols');
  openModal('zoomsave', `${modalHead('Guardado no Zoom')}
    <div class="zs-head">${it.image ? `<img src="${esc(it.image)}" alt="" referrerpolicy="no-referrer">` : ''}<div><b>${esc(it.title)}</b><small>${esc(it.site)}</small></div></div>
    <div class="field"><label for="zsCol">Coleção</label><div style="display:flex;gap:8px"><select class="inp" id="zsCol" style="flex:1"><option value="">Sem coleção</option>${cols.map(c => `<option value="${esc(c.id)}" ${it.col === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="__new">+ Nova coleção…</option></select></div></div>
    <div class="field" id="zsNewWrap" hidden><label for="zsNew">Nome da coleção nova</label><input class="inp" id="zsNew" placeholder="Ex.: Ucrânia, Podcasts, Ideias"></div>
    <div class="field"><label for="zsTags">Etiquetas</label><input class="inp" id="zsTags" placeholder="separadas por vírgulas" value="${esc((it.tags || []).join(', '))}"></div>
    <div class="field"><label for="zsNote">Nota</label><textarea class="inp" id="zsNote" rows="3" style="height:auto;padding:8px 12px" placeholder="Opcional">${esc(it.note || '')}</textarea></div>
    <p class="hint">Para destacar uma passagem, seleciona o texto na página e escolhe uma cor.${it.highlights && it.highlights.length ? ` Esta página tem ${it.highlights.length} destaque${it.highlights.length > 1 ? 's' : ''}.` : ''}</p>
    <div class="row-btns"><button class="btn" type="button" id="zsDone">Concluído</button><button class="btn ghost" type="button" id="zsOpen">Abrir o Zoom</button><button class="btn danger" type="button" id="zsRemove">Tirar do Zoom</button></div>`);
  $('#zsCol').addEventListener('change', e => { $('#zsNewWrap').hidden = e.target.value !== '__new'; if (!$('#zsNewWrap').hidden) $('#zsNew').focus(); });
  const save = async () => {
    let col = $('#zsCol').value;
    if (col === '__new') { const n = $('#zsNew').value.trim(); const c = n ? await Z.invoke('zoom:addCol', n) : null; col = c ? c.id : ''; }
    await Z.invoke('zoom:update', it.id, { col, tags: $('#zsTags').value.split(',').map(x => x.trim()).filter(Boolean), note: $('#zsNote').value });
  };
  $('#zsDone').addEventListener('click', async () => { await save(); closeModal(); toast('Guardado no Zoom'); });
  $('#zsOpen').addEventListener('click', async () => { await save(); closeModal(); Z.invoke('app:open', 'zoom'); });
  $('#zsRemove').addEventListener('click', async e => {
    const b = e.currentTarget;
    if (!b.dataset.confirm) { b.dataset.confirm = '1'; b.textContent = 'Confirmar: tirar do Zoom'; return; }
    await Z.invoke('zoom:remove', it.id); closeModal(); toast('Tirado do Zoom');
  });
  $('#zsNew').addEventListener('keydown', e => { if (e.key === 'Enter') $('#zsDone').click(); });
}
$('#zoomBtn').addEventListener('click', openZoomSave);

/* ---------- Descarregar o vídeo da página (pergunta sempre a qualidade) ---------- */
function renderVidBtn() {
  const b = $('#vidBtn'); if (!b) return;
  b.hidden = !S.videoHere;
}
const fmtDur = s => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
let vdSeq = 0;
async function openVideoDL() {
  const my = ++vdSeq;
  openModal('video', `${modalHead('Descarregar vídeo')}<div class="vd-load"><i></i>A ver que vídeo é e que qualidades há…</div>`);
  const info = await Z.invoke('video:probe').catch(e => ({ error: e.message }));
  if (modal !== 'video' || my !== vdSeq) return;
  if (!info || info.error) { $('#modal').innerHTML = `${modalHead('Descarregar vídeo')}<div class="vd-err">${esc((info && info.error) || 'Não foi possível ler o vídeo.')}</div><div class="row-btns"><button class="btn" type="button" data-mclose>Fechar</button></div>`; return; }
  const sz = n => n ? '≈ ' + fmtBytes(n) : '';
  const opts = [];
  if (!info.audioOnly) {
    const top = info.top || 0;
    const lbl = h => h >= 2160 ? '4K' : h >= 1440 ? '1440p' : h + 'p';
    opts.push({ kind: 'mp4', height: 0, t: 'Melhor qualidade', s: `MP4${top ? ' · ' + lbl(top) : ''}`, size: info.sizes[top] });
    (top ? [1080, 720, 480].filter(h => h < top) : []).forEach(h => opts.push({ kind: 'mp4', height: h, t: lbl(h), s: h === 720 ? 'MP4 · mais leve, bom para partilhar' : h === 480 ? 'MP4 · o mais leve' : 'MP4 · Full HD', size: info.sizes[h] }));
  }
  const aud = [{ kind: 'mp3', t: 'Só o áudio — MP3', s: 'Abre em todo o lado', size: info.audioSize }, { kind: 'm4a', t: 'Só o áudio — M4A', s: 'Melhor qualidade, mais pequeno', size: info.audioSize }];
  const row = (o, i, on) => `<label class="vd-opt ${on ? 'on' : ''}"><input type="radio" name="vdq" value="${i}" ${on ? 'checked' : ''}><span><b>${esc(o.t)}</b><small>${esc(o.s)}</small></span><em>${esc(sz(o.size))}</em></label>`;
  const all = [...opts, ...aud];
  $('#modal').innerHTML = `${modalHead('Descarregar vídeo')}
    <div class="vd-head"><div class="th" style="${info.thumb ? `background-image:url('${esc(info.thumb).replace(/'/g, '%27')}')` : ''}">${info.duration ? `<i>${fmtDur(info.duration)}</i>` : ''}</div><div><b>${esc(info.title)}</b><small>${esc([info.uploader, info.site].filter(Boolean).join(' · '))}</small></div></div>
    <div class="vd-opts">${opts.length ? '<p class="vd-sec">Vídeo</p>' : ''}${opts.map((o, i) => row(o, i, i === 0)).join('')}<p class="vd-sec">Áudio</p>${aud.map((o, i) => row(o, opts.length + i, !opts.length && i === 0)).join('')}</div>
    ${info.subs && info.subs.length ? `<label class="vd-check"><input type="checkbox" id="vdSubs"> Descarregar também as legendas (${esc(info.subs.map(x => x.split('-')[0]).filter((x, i, a) => a.indexOf(x) === i).join(', '))}${info.subsAuto ? ', automáticas' : ''})</label>` : ''}
    <p class="hint">Vai para a pasta Transferências e aparece na lista de transferências do Zeus. Usa a tua sessão do Zeus, por isso também funciona com vídeos que pedem login.</p>
    <div class="row-btns"><button class="btn" type="button" id="vdGo">Descarregar</button><button class="btn ghost" type="button" data-mclose>Cancelar</button></div>`;
  $('#modal').querySelectorAll('input[name=vdq]').forEach(r => r.addEventListener('change', () => $('#modal').querySelectorAll('.vd-opt').forEach(l => l.classList.toggle('on', l.querySelector('input').checked))));
  $('#vdGo').addEventListener('click', async () => {
    const i = +($('#modal').querySelector('input[name=vdq]:checked') || {}).value || 0, o = all[i];
    const r = await Z.invoke('video:download', info.url, { kind: o.kind, height: o.height || 0, subs: !!($('#vdSubs') && $('#vdSubs').checked), title: info.title });
    closeModal();
    toast(r && r.error ? r.error : 'A descarregar — acompanha nas Transferências');
  });
}
$('#vidBtn').addEventListener('click', openVideoDL);

/* ---------- Transferências ---------- */
let DL = [], dlFilter = '';
const fmtBytes = n => { if (!n && n !== 0) return ''; const u = ['B', 'KB', 'MB', 'GB']; let i = 0; while (n >= 1024 && i < 3) { n /= 1024; i++; } return (i ? n.toFixed(n < 10 ? 1 : 0) : n) + ' ' + u[i]; };
const extOf = n => ((/\.([a-z0-9]{1,5})$/i.exec(n || '') || [])[1] || '').toUpperCase();
function dlWhen(ms) {
  const d = new Date(ms), now = new Date(), y = new Date(); y.setDate(y.getDate() - 1);
  const hm = d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === now.toDateString()) return 'hoje, ' + hm;
  if (d.toDateString() === y.toDateString()) return 'ontem, ' + hm;
  return d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' }).replace('.', '');
}
function dlState(d) {
  if (d.video && d.state === 'progressing') return (d.note || 'A descarregar') + (d.total ? ` · ${fmtBytes(d.received)} de ${fmtBytes(d.total)}` : '');
  if (d.video && d.state === 'interrupted' && d.note) return d.note;
  if (d.state === 'progressing') return d.paused ? `Em pausa · ${fmtBytes(d.received)}${d.total ? ' de ' + fmtBytes(d.total) : ''}` : `${fmtBytes(d.received)}${d.total ? ' de ' + fmtBytes(d.total) : ''}`;
  if (d.state === 'cancelled') return 'Cancelada';
  if (d.state === 'interrupted') return 'Interrompida';
  if (d.missing) return 'O ficheiro foi apagado ou mudado de sítio';
  return fmtBytes(d.total || d.received);
}
function renderDlButton() {
  const act = DL.filter(d => d.state === 'progressing');
  const ring = $('#dlRing');
  ring.hidden = !act.length;
  if (act.length) {
    const tot = act.reduce((a, d) => a + (d.total || 0), 0), rec = act.reduce((a, d) => a + d.received, 0);
    ring.style.setProperty('--p', tot ? Math.round(rec / tot * 100) : 30);
    ring.classList.toggle('busy', !tot);
  }
  $('#dlBtn').classList.toggle('active', !!act.length);
}
function renderDlList() {
  const box = $('#dlList'); if (!box) return;
  const q = dlFilter.toLowerCase();
  const list = DL.filter(d => !q || (d.name + ' ' + hostOf(d.url) + ' ' + hostOf(d.page || '')).toLowerCase().includes(q));
  $('#dlCount').textContent = DL.length ? `${DL.length} ${DL.length === 1 ? 'ficheiro' : 'ficheiros'}` : '';
  if (!list.length) { box.innerHTML = `<p class="hint" style="padding:18px 2px">${DL.length ? 'Nenhuma transferência com esse nome.' : 'Ainda não transferiste nada no Zeus. Os ficheiros vão para a pasta Transferências do Mac.'}</p>`; return; }
  const ICO = { folder: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>' };
  box.innerHTML = list.map(d => {
    const live = d.state === 'progressing', ok = d.state === 'completed' && !d.missing;
    const pct = live && d.total ? Math.round(d.received / d.total * 100) : 0;
    return `<div class="dl ${d.state} ${d.missing ? 'missing' : ''}" data-dl="${esc(d.id)}">
      <button class="dl-ico ${ok && dlThumbCache.get(d.id) ? 'has-thumb' : ''}" type="button" data-dla="preview" title="${ok ? 'Pré-visualizar' : ''}" ${ok ? '' : 'disabled'}>${ok && dlThumbCache.get(d.id) ? `<span class="dl-th"><img src="${dlThumbCache.get(d.id)}" alt=""><span>${esc(extOf(d.name) || '—')}</span></span>` : `<span>${esc(extOf(d.name) || '—')}</span>`}</button>
      <div class="dl-main">
        <button class="dl-name" type="button" data-dla="open" title="${esc(d.name)}" ${ok ? '' : 'disabled'}>${esc(d.name)}</button>
        <small>${esc(dlState(d))} · ${esc(hostOf(d.url) || '')} · ${esc(dlWhen(d.startedAt))}</small>
        ${live ? `<div class="dl-bar ${d.total ? '' : 'busy'}"><i style="width:${d.total ? pct : 30}%"></i></div>` : ''}
      </div>
      <div class="dl-acts">
        ${live && !d.video ? `<button class="btn ghost sm" type="button" data-dla="pause">${d.paused ? 'Retomar' : 'Pausa'}</button><button class="btn ghost sm" type="button" data-dla="cancel">Cancelar</button>` : ''}${live && d.video ? `<button class="btn ghost sm" type="button" data-dla="cancel">Cancelar</button>` : ''}
        ${d.state === 'interrupted' || d.state === 'cancelled' ? `<button class="btn ghost sm" type="button" data-dla="retry">Tentar de novo</button>` : ''}
        ${ok ? `<button class="btn sm" type="button" data-dla="show" title="Mostrar o ficheiro no Finder">${ICO.folder}Mostrar no Finder</button>` : ''}
        <button class="nb" type="button" data-dla="remove" title="Tirar da lista (o ficheiro não é apagado)" aria-label="Tirar da lista">${ICON.x}</button>
      </div></div>`;
  }).join('');
  // pede as miniaturas que faltam (uma de cada vez, só para os ficheiros visíveis na lista)
  list.filter(d => d.state === 'completed' && !d.missing && !dlThumbCache.has(d.id)).slice(0, 60).forEach(d => {
    dlThumbCache.set(d.id, null);
    Z.invoke('downloads:thumb', d.id).then(u => {
      if (!u) return;
      dlThumbCache.set(d.id, u);
      const b = document.querySelector(`.dl[data-dl="${CSS.escape(d.id)}"] .dl-ico`);
      if (b && !b.querySelector('img')) { b.classList.add('has-thumb'); b.innerHTML = `<span class="dl-th"><img src="${u}" alt=""><span>${esc(extOf(d.name) || '—')}</span></span>`; }
    }).catch(() => {});
  });
}
const dlThumbCache = new Map();
// pré-visualização grande ao passar o rato pela miniatura
let dlPeekT = null;
document.addEventListener('mouseover', e => {
  const b = e.target.closest && e.target.closest('.dl-ico.has-thumb');
  const peek = $('#dlPeek');
  if (!b) { clearTimeout(dlPeekT); if (peek) peek.hidden = true; return; }
  clearTimeout(dlPeekT);
  dlPeekT = setTimeout(() => {
    const img = b.querySelector('img'); if (!img || !$('#dlPeek')) return;
    const p = $('#dlPeek'), r = b.getBoundingClientRect(), m = $('#modal').getBoundingClientRect();
    p.innerHTML = `<img src="${img.src}" alt="">`;
    p.hidden = false;
    p.style.left = Math.round(r.right - m.left + 10) + 'px';
    p.style.top = Math.round(Math.max(8, Math.min(r.top - m.top - 60, m.height - p.offsetHeight - 8))) + 'px';
  }, 250);
});
function openDownloads() {
  dlFilter = '';
  openModal('downloads', `${modalHead('Transferências')}
    <div class="dl-top"><input class="inp" id="dlQ" type="search" placeholder="Procurar pelo nome do ficheiro ou do site" autocomplete="off" spellcheck="false"><small id="dlCount"></small></div>
    <div class="dl-list" id="dlList"></div>
    <div class="dl-peek" id="dlPeek" hidden></div>
    <div class="row-btns" style="margin-top:14px"><button class="btn ghost" type="button" id="dlFolder">Abrir a pasta Transferências</button><button class="btn ghost" type="button" id="dlClear">Limpar a lista</button></div>
    <p class="hint">Limpar a lista não apaga os ficheiros do computador.</p>`, 'wide');
  Z.invoke('downloads:list').then(l => { DL = l || []; renderDlList(); renderDlButton(); });
  renderDlList();
  $('#dlQ').addEventListener('input', e => { dlFilter = e.target.value.trim(); renderDlList(); });
  $('#dlFolder').addEventListener('click', () => Z.invoke('downloads:do', 'folder'));
  $('#dlClear').addEventListener('click', e => {
    const b = e.currentTarget;
    if (!b.dataset.confirm) { b.dataset.confirm = '1'; b.textContent = 'Confirmar: limpar a lista'; return; }
    Z.invoke('downloads:do', 'clear'); b.textContent = 'Limpar a lista'; delete b.dataset.confirm;
  });
  $('#dlList').addEventListener('click', async e => {
    const b = e.target.closest('[data-dla]'); if (!b || b.disabled) return;
    const id = b.closest('[data-dl]').dataset.dl, act = b.dataset.dla;
    const r = await Z.invoke('downloads:do', act, id);
    if (r === 'missing') { toast('O ficheiro já não está onde foi guardado.'); const l = await Z.invoke('downloads:list'); DL = l || []; renderDlList(); }
    else if (act === 'show' || act === 'open') closeModal();
    else if (act === 'preview' && r === true) { const p = $('#dlPeek'); if (p) p.hidden = true; }
  });
}
Z.on('downloads', m => {
  DL = m.list || [];
  renderDlButton();
  if (modal === 'downloads') renderDlList();
  if (m.started) toast(`A transferir “${m.started}”`);
  if (m.done) toast(`Transferido: “${m.done}” — está na pasta Transferências`);
});
Z.invoke('downloads:list').then(l => { DL = l || []; renderDlButton(); });
$('#dlBtn').addEventListener('click', () => (modal === 'downloads' ? closeModal() : openDownloads()));

$('#pipSound').addEventListener('click', async () => { const st = await Z.invoke('pip:sound'); setPipSound({ on: !!st, muted: st === 'muted' }); });
$('#closeTabBtn').addEventListener('click', () => { const t = curTab(); if (t) Z.invoke('tab:close', t.id); });
$('#shareBtn').addEventListener('click', () => { shareOpen ? closeShare() : openShare(); });
$('#btnFwd').addEventListener('click', () => Z.invoke('nav', 'forward'));
$('#btnReload').addEventListener('click', () => { const t = curTab(); Z.invoke('nav', t && t.error ? 'retry' : 'reload'); });
$('#titleBtn').addEventListener('click', () => (simpleLay() ? openCmdk() : openAddr()));
$('#claudeBtn').addEventListener('click', () => Z.invoke('claude:toggle'));
$('#mosaicBtn').addEventListener('click', () => { ov.open ? closeMosaic() : openMosaic(false); });
$('#btnSpaces').addEventListener('click', () => { ov.open ? closeMosaic() : openMosaic(false); });
$('#fullSide').addEventListener('click', () => S.fullApp && Z.invoke('app:mode', S.fullApp, 'side'));
$('#fullClose').addEventListener('click', () => S.fullApp && Z.invoke('app:open', S.fullApp));
$('#panelFull').addEventListener('click', () => { if (S.openPanel) { Z.invoke('app:mode', S.openPanel, 'full'); toast('Esta app passa a abrir em página inteira'); } });
$('#panelReload').addEventListener('click', () => S.openPanel && Z.invoke('app:reload', S.openPanel));
$('#panelClose').addEventListener('click', () => S.openPanel && Z.invoke('app:open', S.openPanel));
$('#claudeSend').addEventListener('click', () => Z.invoke('claude:sendPage'));
$('#claudeNew').addEventListener('click', () => Z.invoke('claude:new'));
$('#claudeClose').addEventListener('click', () => Z.invoke('claude:toggle', false));

function openAddr() {
  const t = curTab();
  if (!S.fullApp && t && t.url === NEWTAB && $('#askInput')) { $('#askInput').focus(); return; }
  addrOpen = true;
  const a = $('#addr');
  a.value = S.fullApp ? (S.fullAppURL || '') : (t && t.url !== NEWTAB ? t.url : '');
  renderTop(); a.hidden = false; a.focus(); a.select();
  // imagem da página por baixo das sugestões (as páginas web ficam sempre por cima da interface)
  coverShot = null;
  Z.invoke('page:snapshot').then(img => { coverShot = img || ''; if (sug.open) showCover(true); });
}
function closeAddr() { addrOpen = false; $('#addr').hidden = true; closeSugg(); coverShot = null; showCover(false); renderTop(); }
$('#addr').addEventListener('keydown', e => {
  if (suggKey(e, $('#addr'))) return;
  if (e.key === 'Enter') { const v = e.target.value.trim(); closeAddr(); if (v) Z.invoke('navigate', v); }
  if (e.key === 'Escape') { closeAddr(); Z.invoke('ui:focusPage'); }
});
$('#addr').addEventListener('blur', () => { if (addrOpen) closeAddr(); });
$('#addr').addEventListener('input', e => suggInput(e, $('#addr'), $('#addrSugg')));

/* Partilhar: menu próprio com as apps da barra (Gmail, Proton Mail, WhatsApp…) e outras opções */
let shareOpen = false;
const SHARE_IC = {
  zoom: () => ICON.zoom, mail: () => ICON.mail, pmail: () => ICON.pmail, wa: () => ICON.wa,
  claude: () => '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M5.6 18.4l3.2-3.2M15.2 8.8l3.2-3.2"/></svg>',
  send: () => '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 3 10.5l7 2.5 2.5 7z"/><path d="m10 13 4.5-4.5" stroke-linecap="round"/></svg>',
  in: () => '<span class="lt">in</span>', x2: () => '<span class="lt">X</span>', sky: () => '<span class="lt">B</span>', fb: () => '<span class="lt">f</span>'
};
async function openShare() {
  if (shareOpen) return;
  const info = await Z.invoke('share:info');
  if (!info) { toast('Abre uma página para a partilhares.'); return; }
  if (addrOpen) closeAddr();
  shareOpen = true;
  const pop = $('#sharePop');
  pop.innerHTML = `<div class="sp-head"><b>${esc(info.title)}</b><span>${esc(info.url.replace(/^https?:\/\/(www\.)?/, ''))}</span></div>
    <div class="sp-grid">${info.targets.map(t => `<button type="button" data-share="${esc(t.id)}" title="${esc(t.label)} · ${esc(t.sub)}"><span class="sp-ic">${(SHARE_IC[t.icon] || SHARE_IC.send)()}</span><span class="sp-l">${esc(t.label)}</span></button>`).join('')}</div>
    <div class="sp-list">
      <button type="button" data-share="copy">${ICON.link}<span>Copiar endereço</span></button>
      <button type="button" data-share="copyboth">${ICON.link}<span>Copiar título e endereço</span></button>
      ${info.mac ? `<button type="button" data-share="native">${ICON.plus}<span>Mais opções do Mac (AirDrop, Mensagens, Notas…)</span></button>` : ''}
      <button type="button" data-share="browser">${ICON.search}<span>Abrir no browser do sistema</span></button>
    </div>`;
  pop.hidden = false;
  // à direita, alinhado com o botão, sem passar por cima do painel do Claude
  const b = $('#shareBtn').getBoundingClientRect(), page = $('#pageSlot').getBoundingClientRect();
  const w = pop.offsetWidth;
  let left = Math.min(b.right, page.right - 8) - w; left = Math.max(page.left + 8, left);
  pop.style.left = left + 'px';
  coverShot = null;
  showCover(true);
  Z.invoke('page:snapshot').then(img => { coverShot = img || ''; if (shareOpen) showCover(true); });
}
function closeShare() {
  if (!shareOpen) return;
  shareOpen = false; $('#sharePop').hidden = true; $('#sharePop').innerHTML = '';
  coverShot = null; showCover(false);
}
$('#sharePop').addEventListener('click', e => {
  const b = e.target.closest('[data-share]'); if (!b) return;
  const id = b.dataset.share;
  const r = $('#shareBtn').getBoundingClientRect();
  closeShare();
  if (id === 'zoom') { openZoomSave(); return; }   // guardar no Zoom (o mesmo que o botão do Zoom)
  Z.invoke('share:do', id, { x: r.left, y: r.bottom + 4 });
});
document.addEventListener('mousedown', e => { if (shareOpen && !e.target.closest('#sharePop') && !e.target.closest('#shareBtn')) closeShare(); });
document.addEventListener('keydown', e => { if (shareOpen && e.key === 'Escape') { e.preventDefault(); closeShare(); Z.invoke('ui:focusPage'); } });

/* Sugestões de endereços já visitados (campo de endereço e pesquisa da página nova) */
const sug = { open: false, list: [], sel: -1, input: null, box: null, typed: '', seq: 0 };
let coverShot = null;
function showCover(on) {
  // a imagem da página só serve por baixo do campo de endereço de cima e do menu de partilha
  // (nunca na pesquisa da página principal, que é a própria interface)
  const cover = (shareOpen || CM.open || !!grpOpen || !!(sw && sw.shown) || !!ck || allOpen || (on && sug.input === $('#addr'))) && coverShot !== null;
  const slot = $('#pageSlot'); let img = $('#coverImg');
  if (cover && coverShot) {
    if (!img) { img = document.createElement('img'); img.id = 'coverImg'; img.className = 'cover'; img.alt = ''; slot.appendChild(img); }
    img.src = coverShot;
  } else if (img) img.remove();
  if (cover !== !!sendLayout.cover) { sendLayout.cover = cover; lastLayout = ''; sendLayout(); }
}
function closeSugg() {
  sug.open = false; sug.list = []; sug.sel = -1;
  if (sug.box) { sug.box.hidden = true; sug.box.innerHTML = ''; }
  showCover(false);
}
async function suggInput(e, input, box) {
  sug.input = input; sug.box = box;
  const v = input.value;
  const typed = input.selectionStart === v.length ? v : v.slice(0, input.selectionStart);
  sug.typed = typed;
  const q = typed.trim();
  if (!q || (input.id === 'askInput' && $('#askSeg .on') && $('#askSeg .on').dataset.mode === 'claude')) { closeSugg(); return; }
  const seq = ++sug.seq;
  const list = await Z.invoke('history:suggest', q);
  if (seq !== sug.seq || document.activeElement !== input) return;
  sug.list = list || []; sug.sel = -1;
  // Enter sem escolher nada no menu faz sempre a pesquisa (Google) com o que se escreveu — ou abre o endereço, se for um endereço;
  // os sites visitados só se abrem escolhendo-os com as setas ou o rato
  renderSugg();
}
function renderSugg() {
  const box = sug.box; if (!box) return;
  if (!sug.list.length) { closeSugg(); return; }
  const q = sug.typed.trim();
  const looksURL = /^[^\s]+\.[a-z]{2,}/i.test(q) || /^https?:/i.test(q);
  const head = `<button type="button" data-sg="-1" class="${sug.sel === -1 ? 'sel' : ''}"><span class="ic">${looksURL ? ICON.link : ICON.search}</span><span class="u">${esc(q)}</span><span class="ti">${looksURL ? 'abrir este endereço' : 'pesquisar na web'}</span></button>`;
  box.innerHTML = head + sug.list.map((x, i) => `<button type="button" data-sg="${i}" class="${i === sug.sel ? 'sel' : ''}" title="${esc(x.url)}"><span class="ic">${ICON.link}</span><span class="u">${esc(x.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</span><span class="ti">${esc(x.title || '')}</span></button>`).join('');
  box.hidden = false; sug.open = true;
  showCover(true);
}
function pickSugg(i) {
  const input = sug.input; const x = sug.list[i];
  const v = x ? x.url : sug.typed.trim();
  closeSugg();
  if (input === $('#addr')) { closeAddr(); if (v) Z.invoke('navigate', v); }
  else if (v) Z.invoke('navigate', v);
}
// devolve true se a tecla foi tratada pelas sugestões
function suggKey(e, input) {
  if (!sug.open || sug.input !== input) return false;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const n = sug.list.length;
    sug.sel = e.key === 'ArrowDown' ? Math.min(n - 1, sug.sel + 1) : Math.max(-1, sug.sel - 1);
    const x = sug.list[sug.sel];
    input.value = x ? x.url : sug.typed;
    renderSugg(); return true;
  }
  if (e.key === 'Enter') { e.preventDefault(); pickSugg(sug.sel); return true; }
  if (e.key === 'Escape') { e.preventDefault(); input.value = sug.typed; closeSugg(); return true; }
  return false;
}
document.addEventListener('mousedown', e => {
  const b = e.target.closest('[data-sg]');
  if (b) { e.preventDefault(); pickSugg(+b.dataset.sg); }
}, true);

async function openFind() {
  $('#findbox').hidden = false; const i = $('#findInput');
  await Z.invoke('ui:focusSelf');   // sem isto o teclado ficava na página e não se conseguia escrever
  i.focus(); i.select();
  if (i.value) Z.invoke('find', i.value, { findNext: true });
}
function findStep(fwd) { const q = $('#findInput').value; if ($('#findbox').hidden || !q) { openFind(); return; } Z.invoke('find', q, { findNext: false, forward: fwd }); }
function closeFind() { $('#findbox').hidden = true; $('#findCount').textContent = ''; Z.invoke('find', ''); Z.invoke('ui:focusPage'); }
$('#findInput').addEventListener('input', e => { const q = e.target.value; if (q) Z.invoke('find', q, { findNext: true }); else { Z.invoke('find', ''); $('#findCount').textContent = ''; } });
$('#findInput').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.value) Z.invoke('find', e.target.value, { findNext: false, forward: !e.shiftKey });
  if (e.key === 'Escape') closeFind();
});
$('#findClose').addEventListener('click', closeFind);
Z.on('find-result', r => { $('#findCount').textContent = r.total ? `${r.active}/${r.total}` : '0'; });

Z.on('ui-command', c => {
  if (c.cmd === 'auth') openAuth(c);
  if (c.cmd === 'settings') openSettings();
  if (c.cmd === 'address') { if (simpleLay()) openCmdk(); else openAddr(); }
  if (c.cmd === 'more') moreCmd(c.what);
  if (c.cmd === 'find') openFind();
  if (c.cmd === 'find-next') findStep(true);
  if (c.cmd === 'find-prev') findStep(false);
  if (c.cmd === 'mosaic') ov.open ? closeMosaic() : openMosaic(false);
  if (c.cmd === 'edit-app') openEditApp(c.id);
  if (c.cmd === 'edit-group') openGroupEditor(c.id || '', c.app || '');
  if (c.cmd === 'mosaic-close') closeMosaic();
  if (c.cmd === 'new-space-with') { if (!ov.open) openMosaic(false); ov.addingSpace = true; ov.moveAfterAdd = c.id; renderZones(); }
  if (c.cmd === 'share') { shareOpen ? closeShare() : openShare(); }
  if (c.cmd === 'zoom-save') openZoomSave();
  if (c.cmd === 'downloads') modal === 'downloads' ? closeModal() : openDownloads();
  if (c.cmd === 'focus-ask' || c.cmd === 'home') goHomeUI();
  if (c.cmd === 'today-refresh') { if ($('#today')) loadToday(true); }
  if (c.cmd === 'today-setup') openHomeSetup();
});

/* ------------------------------------------------------------------ */
/* Mosaico de separadores                                               */
/* ------------------------------------------------------------------ */
async function openMosaic(hold) {
  if (ov.open || modal || !S) return;
  ov.open = true; ov.hold = hold; ov.addingSpace = false; ov.renaming = null;
  ov.sel = S.mru.find(x => x !== S.currentId && tabById(x)) || S.currentId;
  $('#mfilter').value = ''; $('#msugg').hidden = true; $('#msugg').innerHTML = ''; msug.list = [];
  let prep = { bg: '', thumbs: {} };
  try { prep = await Z.invoke('mosaic:prepare'); } catch (e) { /* sem miniaturas */ }
  if (!ov.open) return;
  ov.bg = prep.bg; ov.thumbs = prep.thumbs || {};
  const bg = $('#mosaicBg');
  if (ov.bg) bg.src = ov.bg; else bg.removeAttribute('src');
  $('#mosaic').hidden = false;
  $('#pageSlot').style.visibility = 'hidden';
  $('#mosaicBtn').classList.add('on'); $('#btnSpaces').classList.add('on');
  renderZones(); renderKeys();
  sendLayout();
  if (hold) $('.m-inner').focus(); else $('#mfilter').focus();
}
$('.m-inner').tabIndex = -1;
function closeMosaic() {
  if (!ov.open) return;
  ov.open = false; ov.hold = false;
  $('#mosaic').hidden = true;
  $('#pageSlot').style.visibility = '';
  $('#mosaicBtn').classList.remove('on'); $('#btnSpaces').classList.remove('on');
  sendLayout();
}
async function openSel(id) {
  ov.open = false; ov.hold = false;
  $('#mosaic').hidden = true; $('#pageSlot').style.visibility = ''; $('#mosaicBtn').classList.remove('on'); $('#btnSpaces').classList.remove('on');
  await Z.invoke('tab:open', id);
  sendLayout();
}
const filterText = () => $('#mfilter').value.trim().toLowerCase();
const matches = (t, f) => !f || (t.title || '').toLowerCase().includes(f) || (t.url || '').toLowerCase().includes(f);
function visible() {
  const f = filterText(); const out = [];
  S.spaces.forEach(s => S.tabs.forEach(t => { if (t.space === s.id && matches(t, f)) out.push(t); }));
  return out;
}
function thumbHTML(t) {
  if (t.url === NEWTAB) return '<div class="ph newt" data-clock></div>';
  const img = ov.thumbs[t.id];
  if (img) return `<img class="shot" src="${img}" alt="">`;
  return `<div class="ph"><span>${t.favicon ? `<img src="${esc(t.favicon)}" alt="" data-fav>` : esc((t.title || hostOf(t.url) || '·').charAt(0).toUpperCase())}</span></div>`;
}
function renderZones() {
  const f = filterText();
  const vis = visible();
  if (!vis.find(t => t.id === ov.sel)) ov.sel = vis[0] && vis[0].id;
  let n = 0;
  let html = S.spaces.map(s => {
    const list = S.tabs.filter(t => t.space === s.id && matches(t, f));
    if (!list.length && f) return '';
    const basis = Math.max(1, list.length + (f ? 0 : 1));
    const cards = list.map(t => {
      n++;
      const isCur = t.id === S.currentId;
      return `<div class="card ${isCur ? 'cur' : ''} ${t.id === ov.sel ? 'sel' : ''}" role="button" tabindex="-1" data-card="${t.id}" title="${esc(t.url === NEWTAB ? 'Página nova' : t.url)}">
        <div class="thumb">${thumbHTML(t)}${isCur ? '<span class="num"><span class="now">Atual</span></span>' : ''}${t.audible ? `<span class="snd">${ICON.snd}a tocar</span>` : ''}<button class="cx" type="button" data-cx="${t.id}" aria-label="Fechar">${ICON.x}</button></div>
        <div class="cap"><span class="fav">${favHTML(t)}</span><span class="ttl">${esc(t.url === NEWTAB ? 'Página nova' : t.title)}</span>${t.sessionLabel ? `<span class="sess" title="Sessão de ${esc(t.sessionLabel)}">${esc(t.sessionLabel)}</span>` : ''}</div></div>`;
    }).join('');
    const head = ov.renaming === s.id
      ? `<input id="renameInput" value="${esc(s.name)}" aria-label="Nome do espaço">`
      : `<span data-rename="${s.id}" title="Duplo clique para mudar o nome">${esc(s.name)}</span><em>· ${list.length}</em>${S.spaces.length < 2 ? '' : ov.confirmRm && ov.confirmRm.id === s.id
        ? (ov.confirmRm.step === 1
          ? `<span class="zconf">Apagar este espaço?<button type="button" class="danger" data-rmspace-step="${s.id}">Apagar</button><button type="button" data-rmspace-no>Cancelar</button></span>`
          : `<span class="zconf">Tens a certeza?${(() => { const n = S.tabs.filter(t => t.space === s.id).length; return n ? ' ' + n + (n === 1 ? ' separador passa' : ' separadores passam') + ' para “' + esc((S.spaces.find(x => x.id !== s.id) || {}).name || '') + '”.' : ''; })()}<button type="button" class="danger" data-rmspace-ok="${s.id}">Sim, apagar</button><button type="button" data-rmspace-no>Cancelar</button></span>`)
        : `<button class="zx" type="button" data-rmspace="${s.id}" aria-label="Apagar o espaço ${esc(s.name)}" title="Apagar o espaço">${ICON.x}</button>`}`;
    const isCurZone = curTab() && curTab().space === s.id;
    return `<section class="zone ${isCurZone ? 'cur' : ''}" data-zone="${s.id}"><div class="zone-h"><i></i>${head}</div><div class="grid">${cards}${f ? '' : `<button class="card newc" type="button" data-newin="${s.id}">${ICON.plus}Separador neste espaço</button>`}</div></section>`;
  }).join('');
  if (ov.addingSpace) html += `<section class="zone"><div class="zone-h"><i></i><input id="spaceInput" placeholder="Nome do espaço" aria-label="Nome do espaço novo"></div></section>`;
  // coluna "+" logo a seguir ao último espaço, para criar um espaço novo
  else if (!f) html += `<section class="zone zone-add"><button type="button" class="zone-add-btn" data-addspace aria-label="Criar um espaço novo">${ICON.plus}<span>Espaço novo</span></button></section>`;
  // colunas iguais: tantas quantos os espaços mostrados, até 5
  const shown = (html.match(/<section class="zone/g) || []).length;
  $('#zones').style.setProperty('--cols', Math.max(1, Math.min(5, shown)));
  $('#zones').innerHTML = html || `<div class="empty">Nenhum separador com “${esc($('#mfilter').value.trim())}”. Carrega em Enter para o abrir como endereço ou pesquisa.</div>`;
  $('#mcount').textContent = S.tabs.length + (S.tabs.length === 1 ? ' aberto' : ' abertos');
  $('#shelf').innerHTML = `<div><span class="lbl-mono">Mais tarde</span>${S.later.length ? S.later.slice(0, 8).map((t, i) => `<button class="chip" type="button" data-restore="later:${i}" title="${esc(t.url)}">${esc(t.title || hostOf(t.url))}</button>`).join('') : '<span class="hint">Vazio</span>'}</div><div><span class="lbl-mono">Fechados há pouco</span>${S.closed.length ? S.closed.slice(0, 5).map((t, i) => `<button class="chip" type="button" data-restore="closed:${i}" title="${esc(t.url)}">${esc(t.title || hostOf(t.url))}</button>`).join('') : '<span class="hint">Nada</span>'}</div>${outrosHTML()}`;
  tick();
  const ri = $('#renameInput'); if (ri) { ri.focus(); ri.select(); }
  const si = $('#spaceInput'); if (si) si.focus();
}
function renderKeys() {
  $('#keys').innerHTML = ov.hold
    ? `<span><b>${KEY}</b>largar para abrir</span><span><b>← → ↑ ↓</b>escolher</span><span><b>Esc</b>cancelar</span>`
    : `<span><b>Enter</b>abrir</span><span><b>Esc</b>fechar</span><span><b>← → ↑ ↓</b>navegar</span><span><b>${isMac ? 'delete' : 'Backspace'}</b>fechar separador</span><span><b>${KEY} L</b>mais tarde</span><span>arrastar para reordenar</span>`;
}
function moveZone(d) {
  const v = visible(); if (!v.length) return;
  const cur = tabById(ov.sel) || v[0];
  const spaces = S.spaces.filter(sp => v.some(t => t.space === sp.id));
  let zi = spaces.findIndex(sp => sp.id === cur.space);
  const inZone = id => v.filter(t => t.space === id);
  const row = inZone(cur.space).findIndex(t => t.id === cur.id);
  zi = Math.max(0, Math.min(spaces.length - 1, zi + d));
  const list = inZone(spaces[zi].id);
  ov.sel = list[Math.min(row, list.length - 1)].id; renderZones();
  const el = document.querySelector('.card.sel'); if (el) el.scrollIntoView({ block: 'nearest' });
}
function moveSel(d) {
  const v = visible(); if (!v.length) return;
  let i = v.findIndex(t => t.id === ov.sel);
  i = i < 0 ? 0 : Math.max(0, Math.min(v.length - 1, i + d));
  ov.sel = v[i].id; renderZones();
  const el = document.querySelector('.card.sel'); if (el) el.scrollIntoView({ block: 'nearest' });
}
function selNeighbor(id) {
  const v = visible(); const i = v.findIndex(t => t.id === id);
  const n = v[i + 1] || v[i - 1]; ov.sel = n ? n.id : null;
}
$('#mfilter').addEventListener('input', () => { renderZones(); mosaicSugg(); });
/* Sites visitados que correspondem ao que se escreve na caixa do mosaico */
let msug = { list: [], seq: 0 };
async function mosaicSugg() {
  const q = $('#mfilter').value.trim(); const box = $('#msugg');
  if (!q) { msug.list = []; box.hidden = true; box.innerHTML = ''; return; }
  const seq = ++msug.seq;
  const list = await Z.invoke('history:suggest', q);
  if (seq !== msug.seq) return;
  msug.list = (list || []).slice(0, 5);
  if (!msug.list.length) { box.hidden = true; box.innerHTML = ''; return; }
  const short = u => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  box.innerHTML = `<span class="lbl-mono">Sites visitados</span>` + msug.list.map((x, i) => `<button type="button" data-msug="${i}" class="${i === 0 && !visible().length ? 'sel' : ''}" title="${esc(x.url)}"><span>${esc(short(x.url))}</span>${x.title && x.title !== hostOf(x.url) ? `<em>${esc(x.title)}</em>` : ''}</button>`).join('');
  box.hidden = false;
}
$('#msugg').addEventListener('click', e => {
  const b = e.target.closest('[data-msug]'); if (!b) return;
  const x = msug.list[+b.dataset.msug]; if (!x) return;
  closeMosaic(); Z.invoke('tab:new', { url: x.url });
});
$('#mNew').addEventListener('click', () => { closeMosaic(); Z.invoke('tab:new', {}); });
$('#mSpace').addEventListener('click', () => { ov.addingSpace = true; renderZones(); });
$('#zones').addEventListener('click', e => {
  const cx = e.target.closest('[data-cx]');
  if (cx) { e.stopPropagation(); const id = +cx.dataset.cx; selNeighbor(id); Z.invoke('tab:close', id); return; }
  const c = e.target.closest('[data-card]'); if (c) { openSel(+c.dataset.card); return; }
  const nw = e.target.closest('[data-newin]'); if (nw) { closeMosaic(); Z.invoke('tab:new', { space: nw.dataset.newin }); return; }
  const rm = e.target.closest('[data-rmspace]');
  if (rm) {
    const id = rm.dataset.rmspace;
    // apagar um espaço pede sempre duas confirmações
    ov.confirmRm = { id, step: 1 }; renderZones();
    return;
  }
  const st = e.target.closest('[data-rmspace-step]'); if (st) { ov.confirmRm = { id: st.dataset.rmspaceStep, step: 2 }; renderZones(); return; }
  if (e.target.closest('[data-addspace]')) { ov.addingSpace = true; renderZones(); return; }
  const ok = e.target.closest('[data-rmspace-ok]'); if (ok) { ov.confirmRm = null; Z.invoke('space:remove', ok.dataset.rmspaceOk); return; }
  if (e.target.closest('[data-rmspace-no]')) { ov.confirmRm = null; renderZones(); }
});
$('#zones').addEventListener('contextmenu', e => {
  const c = e.target.closest('[data-card]'); if (!c) return;
  e.preventDefault(); Z.invoke('tab:menu', +c.dataset.card);
});
$('#zones').addEventListener('dblclick', e => { const r = e.target.closest('[data-rename]'); if (r) { ov.renaming = r.dataset.rename; renderZones(); } });
$('#zones').addEventListener('keydown', e => {
  if (e.target.id === 'renameInput') {
    e.stopPropagation();
    if (e.key === 'Enter') { const id = ov.renaming; ov.renaming = null; Z.invoke('space:rename', id, e.target.value); renderZones(); }
    if (e.key === 'Escape') { ov.renaming = null; renderZones(); }
  }
  if (e.target.id === 'spaceInput') {
    e.stopPropagation();
    if (e.key === 'Enter') {
      ov.addingSpace = false; const mv = ov.moveAfterAdd; ov.moveAfterAdd = null;
      Z.invoke('space:add', e.target.value).then(sid => { if (mv && sid) Z.invoke('tab:move', mv, sid, null); });
      renderZones();
    }
    if (e.key === 'Escape') { ov.addingSpace = false; ov.moveAfterAdd = null; renderZones(); }
  }
}, true);
// separadores abertos nos outros computadores com o Zeus (só a lista; abrem aqui num separador novo)
function outrosHTML() {
  const q = $('#mfilter').value.trim().toLowerCase();
  return (S.outros || []).map(o => {
    const l = o.tabs.filter(t => !q || (t.title + ' ' + t.url).toLowerCase().includes(q));
    return l.length ? `<div class="outros"><span class="lbl-mono">${esc(o.name)}</span>${l.map(t => `<button class="chip" type="button" data-outro="${esc(t.url)}" title="${esc(t.url)}">${esc(t.title || hostOf(t.url))}</button>`).join('')}</div>` : '';
  }).join('');
}
$('#shelf').addEventListener('click', e => {
  const o = e.target.closest('[data-outro]'); if (o) { closeMosaic(); Z.invoke('tab:new', { url: o.dataset.outro }); return; }
  const r = e.target.closest('[data-restore]'); if (!r) return;
  const [l, i] = r.dataset.restore.split(':'); closeMosaic(); Z.invoke('tab:restore', l, +i);
});
/* Arrastar cartões: mudar a ordem dentro do espaço ou passar para outro espaço (com o rato, sem o arrastar do sistema) */
let cardDrag = null, cardDragged = false;
const clearCardDrop = () => document.querySelectorAll('.card.drop-before,.card.drop-after,.zone.drop').forEach(x => x.classList.remove('drop-before', 'drop-after', 'drop'));
function cardTarget(x, y, dragId) {
  const el = document.elementFromPoint(x, y);
  const z = el && el.closest('[data-zone]'); if (!z) return null;
  const cards = [...z.querySelectorAll('[data-card]')].filter(c => +c.dataset.card !== dragId);
  // o cartão mais próximo do ponteiro, e se fica por cima ou por baixo dele (lista de cima para baixo)
  let best = null, bd = Infinity;
  for (const c of cards) {
    const r = c.getBoundingClientRect();
    const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
    const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
    const d = dx * dx * 4 + dy * dy;
    if (d < bd) { bd = d; best = { c, after: y > r.top + r.height / 2 }; }
  }
  return { zone: z.dataset.zone, z, card: best && best.c, after: best && best.after };
}
$('#zones').addEventListener('pointerdown', e => {
  if (e.button !== 0 || e.target.closest('[data-cx]')) return;
  const c = e.target.closest('[data-card]'); if (!c) return;
  cardDrag = { id: +c.dataset.card, el: c, x: e.clientX, y: e.clientY, on: false };
  cardDragged = false;
});
window.addEventListener('pointermove', e => {
  if (!cardDrag) return;
  if (!cardDrag.on) {
    if (Math.hypot(e.clientX - cardDrag.x, e.clientY - cardDrag.y) < 6) return;
    cardDrag.on = true; cardDrag.el.classList.add('drag'); document.body.classList.add('dragging-card');
  }
  clearCardDrop();
  const t = cardTarget(e.clientX, e.clientY, cardDrag.id); if (!t) return;
  t.z.classList.add('drop');
  if (t.card) t.card.classList.add(t.after ? 'drop-after' : 'drop-before');
});
window.addEventListener('pointerup', e => {
  if (!cardDrag) return;
  const d = cardDrag; cardDrag = null;
  if (!d.on) return;
  cardDragged = true; setTimeout(() => { cardDragged = false; }, 50);
  d.el.classList.remove('drag'); document.body.classList.remove('dragging-card');
  const t = cardTarget(e.clientX, e.clientY, d.id);
  clearCardDrop();
  if (!t) return;
  // posição: antes de um cartão, ou depois dele (= antes do seguinte nesse espaço)
  let before = null;
  if (t.card) {
    if (!t.after) before = +t.card.dataset.card;
    else {
      const list = S.tabs.filter(x => x.space === t.zone && x.id !== d.id);
      const i = list.findIndex(x => x.id === +t.card.dataset.card);
      before = list[i + 1] ? list[i + 1].id : null;
    }
  }
  const from = (tabById(d.id) || {}).space;
  Z.invoke('tab:move', d.id, t.zone, before);
  if (from !== t.zone) { const sp = S.spaces.find(s => s.id === t.zone); if (sp) toast('Movido para ' + sp.name); }
});
/* Arrastar o título de um espaço muda a ordem dos espaços */
let zoneDrag = null, zoneDragged = false;
const clearZoneDrop = () => document.querySelectorAll('.zone.zdrop-before,.zone.zdrop-after,.zone.zdragging').forEach(z => z.classList.remove('zdrop-before', 'zdrop-after', 'zdragging'));
function zoneTarget(x, y, id) {
  let best = null, bd = Infinity;
  document.querySelectorAll('[data-zone]').forEach(z => {
    if (z.dataset.zone === id) return;
    const r = z.getBoundingClientRect();
    const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
    const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
    const d = dx * dx + dy * dy;
    if (d < bd) { bd = d; best = { z, after: x > r.left + r.width / 2 }; }
  });
  return best;
}
$('#zones').addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  const h = e.target.closest('.zone-h'); if (!h || e.target.closest('button, input')) return;
  const z = h.closest('[data-zone]'); if (!z) return;
  zoneDrag = { id: z.dataset.zone, el: z, x: e.clientX, y: e.clientY, on: false };
});
window.addEventListener('pointermove', e => {
  if (!zoneDrag) return;
  if (!zoneDrag.on) {
    if (Math.hypot(e.clientX - zoneDrag.x, e.clientY - zoneDrag.y) < 6) return;
    zoneDrag.on = true; zoneDrag.el.classList.add('zdragging'); document.body.classList.add('dragging-card');
  }
  document.querySelectorAll('.zone.zdrop-before,.zone.zdrop-after').forEach(z => z.classList.remove('zdrop-before', 'zdrop-after'));
  const t = zoneTarget(e.clientX, e.clientY, zoneDrag.id);
  if (t) t.z.classList.add(t.after ? 'zdrop-after' : 'zdrop-before');
});
window.addEventListener('pointerup', e => {
  if (!zoneDrag) return;
  const d = zoneDrag; zoneDrag = null;
  if (!d.on) return;
  zoneDragged = true; setTimeout(() => { zoneDragged = false; }, 50);
  document.body.classList.remove('dragging-card');
  const t = zoneTarget(e.clientX, e.clientY, d.id);
  clearZoneDrop();
  if (!t) return;
  const ids = S.spaces.map(s => s.id).filter(id => id !== d.id);
  let i = ids.indexOf(t.z.dataset.zone); if (t.after) i += 1;
  ids.splice(i, 0, d.id);
  Z.invoke('space:reorder', ids);
});
$('#zones').addEventListener('click', e => { if (zoneDragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
// sem o arrastar nativo das imagens (cancelaria o arrasto dos cartões)
$('#zones').addEventListener('dragstart', e => e.preventDefault());
window.addEventListener('pointercancel', () => { if (cardDrag) { cardDrag.el.classList.remove('drag'); document.body.classList.remove('dragging-card'); cardDrag = null; clearCardDrop(); } });
// o clique que termina um arrasto não abre o separador
$('#zones').addEventListener('click', e => { if (cardDragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);

/* ------------------------------------------------------------------ */
/* Teclado: Option/Alt e atalhos do mosaico                             */
/* ------------------------------------------------------------------ */
// Option premido sozinho abre o mosaico; Option + outra tecla (ex.: @ no teclado português) não.
// Se o mosaico chegar a abrir e a seguir vier um carácter (quem segura o Option mais tempo antes
// de carregar no 2), o mosaico fecha e o carácter é escrito na página, para nunca se perder o @.
let altTimer = null, altAt = 0, altChord = false, ignoreUp = false, altFromWeb = false;
const HOLD_MS = 400;
function editingInUI() {
  const el = document.activeElement;
  if (!el || el.id === 'mfilter') return false;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable;
}
function altDown(fromWeb) {
  if (modal || !S) return;
  if (ov.open) { if (!ov.hold) { ignoreUp = true; closeMosaic(); } return; }
  // a escrever num campo do próprio Zeus (endereço, pesquisa…): o Option é só para escrever
  if (!fromWeb && editingInUI()) { altChord = true; return; }
  altFromWeb = !!fromWeb;
  altChord = false; altAt = Date.now();
  clearTimeout(altTimer);
  altTimer = setTimeout(() => { altTimer = null; if (!altChord) openMosaic(true); }, HOLD_MS);
}
function altUp() {
  if (ignoreUp) { ignoreUp = false; return; }
  if (altTimer) {
    clearTimeout(altTimer); altTimer = null;
    if (!altChord && Date.now() - altAt < HOLD_MS) openMosaic(false);
    return;
  }
  if (ov.open && ov.hold) {
    ov.hold = false;
    if (ov.sel) openSel(ov.sel); else closeMosaic();
  }
}
function altChordFn() { altChord = true; if (altTimer) { clearTimeout(altTimer); altTimer = null; } }
// estava a escrever: fecha o mosaico e devolve o carácter à página
function giveBackKey(ch) {
  const fromWeb = altFromWeb;
  ov.hold = false; ignoreUp = true;
  closeMosaic();
  if (ch && fromWeb) Z.invoke('page:insertText', ch);
}
function onBlur() {
  if (altTimer) { clearTimeout(altTimer); altTimer = null; }
  if (ov.open && ov.hold) { ov.hold = false; renderKeys(); $('#mfilter').focus(); }
}
Z.on('alt', ev => { if (S.settings && S.settings.altMosaic === false && ev !== 'blur') return; if (ev === 'down') altDown(true); else if (ev === 'up') altUp(); else if (ev === 'chord') altChordFn(); else if (ev === 'blur') onBlur(); });
window.addEventListener('blur', onBlur);

window.addEventListener('keydown', e => {
  const altOn = !(S.settings && S.settings.altMosaic === false);
  if (e.key === 'Alt') { if (!altOn) return; if (!e.repeat) altDown(false); if (ov.open) e.preventDefault(); return; }
  if (e.altKey && !ov.open && altOn) altChordFn();
  if (modal) { if (e.key === 'Escape') { e.preventDefault(); closeModal(); } return; }
  if (!ov.open) return;
  const f = $('#mfilter'); const empty = !f.value;
  const inField = e.target && (e.target.id === 'renameInput' || e.target.id === 'spaceInput');
  if (inField) return;
  if (e.key === 'Escape') { e.preventDefault(); if (ov.hold) giveBackKey(''); else closeMosaic(); return; }
  // cada espaço é uma lista: ↑ ↓ dentro do espaço, ← → para o espaço ao lado
  if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(1); return; }
  if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); return; }
  if (e.key === 'ArrowRight') { e.preventDefault(); moveZone(1); return; }
  if (e.key === 'ArrowLeft') { e.preventDefault(); moveZone(-1); return; }
  if (ov.hold) {
    // com o Option ainda premido, qualquer outra tecla quer dizer que se estava a escrever
    if (e.key === 'Enter') { e.preventDefault(); ov.hold = false; ignoreUp = true; if (ov.sel) openSel(ov.sel); return; }
    if (e.key.length === 1 || e.key === 'Dead' || e.key === 'Backspace') { e.preventDefault(); giveBackKey(e.key.length === 1 ? e.key : ''); }
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    const v = visible(); const val = f.value.trim();
    if (val && !v.length) { const x = msug.list[0]; closeMosaic(); Z.invoke('tab:new', { url: x ? x.url : val }); }
    else if (ov.sel) openSel(ov.sel);
    return;
  }
  const dm = /^Digit([1-9])$/.exec(e.code);
  if (dm && empty && !e.altKey) { e.preventDefault(); const t = visible()[+dm[1] - 1]; if (t) openSel(t.id); return; }
  if (e.key === 'Backspace' && empty) { e.preventDefault(); if (ov.sel) { const id = ov.sel; selNeighbor(id); Z.invoke('tab:close', id); } return; }
  if (e.code === 'KeyL' && e.altKey && !e.metaKey) { e.preventDefault(); if (ov.sel) { const id = ov.sel; selNeighbor(id); Z.invoke('tab:later', id); toast('Guardado em “Mais tarde”'); } return; }
});
window.addEventListener('keyup', e => { if (e.key === 'Alt' && !(S.settings && S.settings.altMosaic === false)) { if (ov.open) e.preventDefault(); altUp(); } });

/* ------------------------------------------------------------------ */
/* Janelas: definições, juntar app, editar app                          */
/* ------------------------------------------------------------------ */
function openModal(name, html, cls) {
  if (ov.open) closeMosaic();
  modal = name;
  const m = $('#modal');
  m.className = 'modal ' + (cls || '');
  m.innerHTML = html;
  $('#modalWrap').hidden = false;
  sendLayout();
  const first = m.querySelector('input,button.btn'); if (first) setTimeout(() => first.focus(), 20);
}
function closeModal() {
  modal = null;
  $('#modalWrap').hidden = true;
  $('#modal').innerHTML = '';
  sendLayout();
}
$('#modalWrap').addEventListener('mousedown', e => { if (e.target.id === 'modalWrap') closeModal(); });
const modalHead = t => `<div class="m-head"><h2>${esc(t)}</h2><button class="nb" type="button" data-mclose aria-label="Fechar">${ICON.x}</button></div>`;
$('#modal').addEventListener('click', e => { if (e.target.closest('[data-mclose]')) closeModal(); });

/* ---------- o quadrado de um grupo (abre à direita da barra) ---------- */
let grpOpen = null;
const grpPop = document.createElement('div'); grpPop.id = 'grpPop'; grpPop.className = 'grppop'; grpPop.hidden = true; grpPop.setAttribute('role', 'dialog'); document.body.appendChild(grpPop);
function renderGroupPop() {
  const g = groupById(grpOpen); if (!g) { closeGroup(); return; }
  const apps = groupApps(g.id);
  grpPop.style.setProperty('--g', GCOL[g.color] || GCOL.azul);
  grpPop.innerHTML = `<i class="garrow"></i><div class="gp-h"><span class="gp-i">${ICON[g.icon] || ICON.grid}</span><b>${esc(g.name)}</b><span class="sp"></span><button class="gp-e" type="button" data-gedit title="Editar o grupo" aria-label="Editar o grupo"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button></div>
    <div class="gp-g">${apps.map(a => appItemHTML(a)).join('')}<div class="app-item"><button class="app-btn add" type="button" data-gadd title="Juntar uma app nova ou uma que já tens">${ICON.plus}</button><span class="lbl">Juntar</span></div></div>
    ${apps.length ? '<p class="gp-hint">Arrasta as apps para mudar a ordem, ou para fora para as tirar do grupo</p>' : '<p class="gp-hint">Grupo vazio: carrega em Juntar, ou arrasta apps da barra para cima do grupo.</p>'}`;
  placeGroupPop();
}
function placeGroupPop() {
  const btn = document.querySelector(`#rail [data-group="${CSS.escape(grpOpen)}"]`); if (!btn) return;
  const b = btn.getBoundingClientRect(), rail = $('#rail').getBoundingClientRect();
  const h = grpPop.offsetHeight, top = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height / 2 - 34));
  grpPop.style.left = (rail.right + 10) + 'px'; grpPop.style.top = top + 'px';
  grpPop.querySelector('.garrow').style.top = Math.max(14, Math.min(h - 28, b.top + b.height / 2 - top - 7)) + 'px';
}
function openGroup(id) {
  if (ov.open) closeMosaic();
  if (shareOpen) closeShare();
  grpOpen = id; railKey = ''; renderRail();
  grpPop.hidden = false; renderGroupPop();
  coverShot = null; showCover(true);
  Z.invoke('page:snapshot').then(img => { if (grpOpen) { coverShot = img || ''; showCover(true); } });
}
// abrir o grupo ao passar o rato (sem carregar); fecha sozinho quando o rato sai do grupo e do quadrado
// (se for aberto com um clique, fica aberto até clicar fora, Esc ou outro grupo)
let grpHover = false, grpHoverT = null, grpHoverId = null, grpLeaveT = null;
document.addEventListener('mousemove', e => {
  const t = e.target instanceof Element ? e.target : null;
  if ((railDrag && railDrag.active) || (gpDrag && gpDrag.on) || modal) { clearTimeout(grpHoverT); grpHoverT = null; clearTimeout(grpLeaveT); grpLeaveT = null; return; }
  const gb = t && t.closest('#rail [data-group]'), inPop = t && t.closest('#grpPop');
  if (gb) {
    clearTimeout(grpLeaveT); grpLeaveT = null;
    const id = gb.dataset.group;
    if (grpOpen === id) return;
    if (grpHoverT && grpHoverId === id) return;
    clearTimeout(grpHoverT); grpHoverId = id;
    grpHoverT = setTimeout(() => { grpHoverT = null; if (modal || (railDrag && railDrag.active)) return; openGroup(id); grpHover = true; }, grpOpen ? 120 : 220);
    return;
  }
  clearTimeout(grpHoverT); grpHoverT = null;
  if (inPop) { clearTimeout(grpLeaveT); grpLeaveT = null; return; }
  if (grpOpen && grpHover && !grpLeaveT) grpLeaveT = setTimeout(() => { grpLeaveT = null; if (grpHover && !(gpDrag && gpDrag.on)) closeGroup(); }, 380);
});
document.documentElement.addEventListener('mouseleave', () => { clearTimeout(grpHoverT); grpHoverT = null; if (grpOpen && grpHover && !grpLeaveT) grpLeaveT = setTimeout(() => { grpLeaveT = null; if (grpHover) closeGroup(); }, 380); });
function closeGroup() {
  grpHover = false; clearTimeout(grpLeaveT); grpLeaveT = null;
  if (!grpOpen) return;
  grpOpen = null; grpPop.hidden = true; grpPop.innerHTML = '';
  railKey = ''; if (S) renderRail();
  coverShot = null; showCover(false);
}
grpPop.addEventListener('click', e => {
  if (gpDragged) return;
  const id = grpOpen;
  if (e.target.closest('[data-gedit]')) { closeGroup(); openGroupEditor(id); return; }
  if (e.target.closest('[data-gadd]')) { closeGroup(); openAddApp(id); return; }
  const b = e.target.closest('[data-app]'); if (!b) return;
  closeGroup();
  const a = appById(b.dataset.app);
  if (a && !a.url) { openSetupApp(a.id); return; }
  Z.invoke('app:open', b.dataset.app);
});
grpPop.addEventListener('contextmenu', e => { const b = e.target.closest('[data-app]'); if (b) { e.preventDefault(); Z.invoke('app:menu', b.dataset.app); } });
document.addEventListener('mousedown', e => { if (grpOpen && !e.target.closest('#grpPop') && !e.target.closest('[data-group]')) closeGroup(); });
document.addEventListener('keydown', e => { if (grpOpen && e.key === 'Escape') { e.preventDefault(); closeGroup(); } });
window.addEventListener('resize', () => { if (grpOpen) placeGroupPop(); });
// tirar uma app do grupo: arrastá-la para fora do quadrado (se for largada na barra, fica nesse sítio)
let gpDrag = null, gpDragged = false;
grpPop.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  const it = e.target.closest('.app-item[data-appid]'); if (!it) return;
  gpDrag = { id: it.dataset.appid, el: it, x0: e.clientX, y0: e.clientY, on: false, ghost: null };
});
window.addEventListener('pointermove', e => {
  if (!gpDrag) return;
  if (!gpDrag.on) {
    if (Math.hypot(e.clientX - gpDrag.x0, e.clientY - gpDrag.y0) < 7) return;
    gpDrag.on = true; gpDrag.el.classList.add('dragging'); grpPop.classList.add('sorting');
    const gh = gpDrag.el.querySelector('.app-btn').cloneNode(true); gh.className = 'app-btn gp-ghost'; document.body.appendChild(gh); gpDrag.ghost = gh;
  }
  gpDrag.ghost.style.left = (e.clientX - 25) + 'px'; gpDrag.ghost.style.top = (e.clientY - 25) + 'px';
  const out = !document.elementFromPoint(e.clientX, e.clientY)?.closest('#grpPop');
  grpPop.classList.toggle('dropping-out', out);
  if (!out) gpReorderAt(e.clientX, e.clientY);
});
// mudar a ordem dentro do quadrado: o lugar da app arrastada abre-se onde está o rato e as outras deslizam
function gpReorderAt(x, y) {
  const grid = grpPop.querySelector('.gp-g'), me = gpDrag.el;
  const items = [...grid.querySelectorAll('.app-item[data-appid]')];
  if (items.length < 2) return;
  // lugares pela posição de layout (offsetLeft/Top não contam as animações em curso), para não "tremer" a meio das animações
  const op = me.offsetParent || grid, gr = op.getBoundingClientRect(), px = x - gr.left - op.clientLeft + op.scrollLeft, py = y - gr.top - op.clientTop + op.scrollTop;
  const hit = items.find(el => px >= el.offsetLeft && px < el.offsetLeft + el.offsetWidth && py >= el.offsetTop && py < el.offsetTop + el.offsetHeight);
  if (!hit || hit === me) return;
  const from = items.indexOf(me), to = items.indexOf(hit);
  const all = [...grid.querySelectorAll('.app-item')];
  const before = new Map(all.map(el => [el, el.getBoundingClientRect()]));   // onde se veem agora (com as animações)
  all.forEach(el => el.getAnimations().forEach(an => an.cancel()));
  grid.insertBefore(me, to > from ? hit.nextElementSibling : hit);
  all.forEach(el => {
    if (el === me) return;
    const a = before.get(el), b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (Math.abs(dx) > .5 || Math.abs(dy) > .5) el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
  gpDrag.moved = true;
}
window.addEventListener('pointerup', e => {
  if (!gpDrag) return;
  const d = gpDrag; gpDrag = null;
  if (!d.on) return;
  gpDragged = true; setTimeout(() => { gpDragged = false; }, 60);
  if (d.ghost) d.ghost.remove();
  d.el.classList.remove('dragging'); grpPop.classList.remove('dropping-out', 'sorting');
  const over = document.elementFromPoint(e.clientX, e.clientY);
  if (over && over.closest('#grpPop')) {
    if (d.moved) {
      const order = [...grpPop.querySelectorAll('.gp-g .app-item[data-appid]')].map(el => 'a:' + el.dataset.appid);
      const ids = order.map(t => t.slice(2));
      // ordem local já, para o quadrado não saltar enquanto o estado não chega
      const moved = ids.map(id => appById(id)).filter(Boolean);
      S.apps = S.apps.filter(a => !ids.includes(a.id)).concat(moved);
      Z.invoke('rail:reorder', railSeq().concat(order));
    }
    return;
  }
  const a = appById(d.id), g = groupById(a && a.group);
  closeGroup();
  Z.invoke('app:setGroup', d.id, '').then(() => {
    // largada na barra: fica nesse lugar
    const rr = $('#rail').getBoundingClientRect();
    if (e.clientX >= rr.left && e.clientX <= rr.right) {
      setTimeout(() => {
        const t = railTarget(e.clientY, ''); if (!t) return;
        const seq = railSeq().filter(x => x !== 'a:' + d.id);
        let i = seq.indexOf(tokOf(t.it)); if (i < 0) i = seq.length; else if (t.after) i += 1;
        seq.splice(Math.max(1, i), 0, 'a:' + d.id); Z.invoke('rail:reorder', seq);
      }, 80);
    }
  });
  if (a && g) toast(`${a.name} saiu do grupo ${g.name}`);
});

/* ---------- criar / editar um grupo ---------- */
function openGroupEditor(id, withApp, from) {
  const g = id ? groupById(id) : null;
  const color = g ? g.color : Object.keys(GCOL)[(S.groups || []).length % 10];
  const icon = g ? g.icon : 'grid';
  const chosen = new Set(g ? groupApps(g.id).map(a => a.id) : (withApp ? [withApp] : []));
  const apps = S.apps.filter(a => !a.hidden && a.id !== 'apolo');
  openModal('group', `${modalHead(g ? 'Editar o grupo' : 'Grupo novo')}
    ${from === 'add' ? `<div class="seg addkind" id="aaKind"><button type="button" data-k="app">${ICON.globe}<span>App ou site</span></button><button type="button" class="on" data-k="group">${ICON.grid}<span>Grupo de apps</span></button></div>` : ''}
    ${from === 'settings' ? '<button class="linkbtn back" type="button" id="grBack">‹ Voltar às definições</button>' : ''}
    <form id="grpForm" class="section" autocomplete="off">
      <div class="field"><label for="grName">Nome</label><input class="inp" id="grName" type="text" maxlength="30" value="${esc(g ? g.name : '')}" placeholder="Por exemplo: Notícias, Produção, Pessoal"></div>
      <div class="field"><span class="lab">Cor</span><div class="gcols" id="grCols">${Object.keys(GCOL).map(k => `<button type="button" class="gc ${k === color ? 'on' : ''}" data-gc="${k}" title="${GNAME[k]}" aria-label="${GNAME[k]}" style="background:${GCOL[k]}"></button>`).join('')}</div></div>
      ${iconPickerHTML(icon, '', true)}
      <div class="field"><span class="lab">Apps</span><div class="gapps" id="grApps">${apps.map(a => { const other = a.group && a.group !== (g && g.id) && groupById(a.group); return `<button type="button" class="gchip ${chosen.has(a.id) ? 'on' : ''}" data-ga="${esc(a.id)}" title="${other ? 'Agora no grupo ' + esc(other.name) + ' — passa para este' : ''}">${chosen.has(a.id) ? '✓ ' : ''}${esc(a.name)}${other ? ` <small>· ${esc(other.name)}</small>` : ''}</button>`; }).join('')}</div>
        <p class="hint">Cada app só está num grupo; escolher aqui uma app de outro grupo passa-a para este. Também podes arrastar apps da barra para cima do grupo, ou para fora do quadrado.</p></div>
      <p class="err" id="grErr" hidden></p>
      <div class="row-btns">${g ? '<button class="btn ghost danger" type="button" id="grDel">Desfazer o grupo</button><span style="flex:1"></span>' : ''}<button class="btn" type="submit">${g ? 'Guardar' : 'Criar grupo'}</button></div>
    </form>`, 'wide');
  const paint = () => { const c = GCOL[$('#grCols .on').dataset.gc]; $('#grpForm').style.setProperty('--g', c); };
  $('#grCols').addEventListener('click', e => { const b = e.target.closest('[data-gc]'); if (!b) return; $('#grCols').querySelectorAll('.gc').forEach(x => x.classList.toggle('on', x === b)); paint(); });
  $('#grApps').addEventListener('click', e => { const b = e.target.closest('[data-ga]'); if (!b) return; b.classList.toggle('on'); const a = appById(b.dataset.ga); b.firstChild.textContent = (b.classList.contains('on') ? '✓ ' : '') + a.name; });
  wireIconPicker(); paint();
  const back = () => { if (from === 'settings') openSettings().then(() => { const el = $('#setGroups'); if (el) el.closest('.set-sec').scrollIntoView({ block: 'start' }); }); else closeModal(); };
  if ($('#aaKind')) $('#aaKind').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && b.dataset.k === 'app') openAddApp(); });
  if ($('#grBack')) $('#grBack').addEventListener('click', back);
  if (g) $('#grDel').addEventListener('click', async () => { const b = $('#grDel'); if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Desfazer mesmo? (as apps voltam à barra)'; return; } await Z.invoke('group:remove', g.id); back(); toast(`Grupo ${g.name} desfeito`); });
  $('#grpForm').addEventListener('submit', async e => {
    e.preventDefault();
    const r = await Z.invoke('group:save', g ? g.id : '', { name: $('#grName').value, color: $('#grCols .on').dataset.gc, icon: pickedIcon() || 'grid', apps: [...document.querySelectorAll('#grApps .gchip.on')].map(b => b.dataset.ga) });
    if (!r || !r.ok) { const er = $('#grErr'); er.textContent = (r && r.error) || 'Não consegui guardar o grupo.'; er.hidden = false; return; }
    back(); toast(g ? 'Grupo atualizado' : 'Grupo criado');
  });
}

const ICON_CHOICES = [['site', 'Ícone do site'], ['', 'Letra'], ['mail', 'Email'], ['pmail', 'Email seguro'], ['wa', 'Conversa'], ['cal', 'Calendário'], ['notion', 'Documento'], ['work', 'Trabalho'], ['globe', 'Web'], ['star', 'Favorito'], ['mic', 'Áudio'], ['play', 'Vídeo'], ['music', 'Música'], ['pluto', 'Planeta'], ['apolo', 'Sol'], ['radar', 'Radar'], ['zoom', 'Zoom'],
  ['news', 'Notícias'], ['podcast', 'Podcast'], ['headph', 'Auscultadores'], ['tv', 'Televisão'], ['film', 'Filme'], ['camera', 'Câmara'], ['image', 'Imagem'], ['note', 'Nota'], ['book', 'Livro'], ['folder', 'Pasta'], ['check', 'Tarefas'],
  ['chart', 'Gráfico'], ['money', 'Dinheiro'], ['cart', 'Compras'], ['bag', 'Loja'], ['home', 'Casa'], ['plane', 'Viagem'], ['map', 'Mapa'], ['pin', 'Local'], ['users', 'Pessoas'], ['chatb', 'Mensagens'], ['bell', 'Avisos'],
  ['bolt', 'Raio'], ['spark', 'IA'], ['code', 'Código'], ['nuvem', 'Nuvem'], ['lock', 'Cadeado'], ['heart', 'Coração'], ['ball', 'Futebol'], ['game', 'Jogos'], ['coffee', 'Café'], ['wrench', 'Ferramentas'], ['grid', 'Grupo'], ['lupa', 'Procurar']];
// ícone do site: a imagem vem do processo principal (app:favicon) e fica em pickFav até se gravar
let pickFav = null, iconTouched = false;
const siteBtnInner = () => pickFav ? `<img class="favi" src="${esc(pickFav)}" alt="">` : `<span class="sitefav">${ICON.globe}<small>site</small></span>`;
function setPickFav(f, auto) {
  pickFav = f || null;
  const b = document.querySelector('#iconPick [data-icon="site"]'); if (!b) return;
  b.innerHTML = siteBtnInner(); b.classList.toggle('none', !pickFav);
  b.title = pickFav ? 'Ícone do site' : 'Ícone do site (não encontrei nenhum)';
  if (auto && !iconTouched) selectIcon(pickFav ? 'site' : (pickedIcon() === 'site' ? '' : pickedIcon()));
}
function selectIcon(k) { const box = $('#iconPick'); if (!box) return; box.querySelectorAll('[data-icon]').forEach(x => { const on = x.dataset.icon === k; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); }
let favReq = 0;
function lookFav(url, auto) {
  const n = ++favReq; url = String(url || '').trim();
  if (!/\./.test(url)) { setPickFav(null, auto); return; }
  const b = document.querySelector('#iconPick [data-icon="site"]'); if (b) b.classList.add('busy');
  Z.invoke('app:favicon', url).then(f => { if (n !== favReq) return; if (b) b.classList.remove('busy'); setPickFav(f, auto); }).catch(() => { if (b) b.classList.remove('busy'); });
}
function iconPickerHTML(cur, name, noLetter, fav) {
  if (!noLetter) { pickFav = fav || null; iconTouched = false; }
  return `<div class="field"><span class="lab">Ícone</span><div class="icon-pick" id="iconPick" role="radiogroup" aria-label="Ícone">${ICON_CHOICES.filter(([k]) => !(noLetter && (k === '' || k === 'cal' || k === 'site'))).map(([k, l]) => `<button type="button" role="radio" aria-checked="${cur === k}" class="${cur === k ? 'on' : ''}${k === 'site' && !pickFav ? ' none' : ''}" data-icon="${k}" title="${l}" aria-label="${l}">${k === 'site' ? siteBtnInner() : k === '' ? `<span class="letter">${esc((name || 'A').charAt(0).toUpperCase())}</span>` : k === 'cal' ? '<span class="cal"><small data-dday></small><b data-dnum></b></span>' : ICON[k]}</button>`).join('')}</div></div>`;
}
function wireIconPicker() {
  const box = $('#iconPick'); if (!box) return;
  box.addEventListener('click', e => { const b = e.target.closest('[data-icon]'); if (!b) return; iconTouched = true; box.querySelectorAll('[data-icon]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); });
  tick();
}
const pickedIcon = () => { const b = $('#iconPick .on'); return b ? b.dataset.icon : ''; };
function sessionFieldHTML(isolated, editing) {
  return `<div class="field"><span class="lab">Sessão</span><div class="seg" id="sessSeg"><button type="button" data-s="1" class="${isolated ? 'on' : ''}">Separada</button><button type="button" data-s="0" class="${isolated ? '' : 'on'}">Partilhada</button></div>
    <p class="hint">Separada: a app tem contas e cookies só seus, como se estivesse noutro browser. Serve, por exemplo, para teres o Gmail pessoal e o do Observador lado a lado.${editing ? ' Se mudares, vais ter de voltar a entrar na conta dentro desta app.' : ''}</p></div>`;
}
function wireSessionSeg() {
  const seg = $('#sessSeg'); if (!seg) return;
  seg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
}
const pickedIsolated = () => { const b = $('#sessSeg .on'); return b ? b.dataset.s === '1' : true; };

function openAddApp(gid) {
  const grp = gid && groupById(gid);
  openModal('add', `${modalHead(grp ? 'Juntar ao grupo ' + grp.name : 'Juntar ao Zeus')}
    ${grp ? `<div class="seg addkind" id="aaKind"><button type="button" class="on" data-k="app">${ICON.globe}<span>App ou site nova</span></button><button type="button" data-k="have">${ICON.grid}<span>Apps que já tens</span></button></div>`
      : `<div class="seg addkind" id="aaKind"><button type="button" class="on" data-k="app">${ICON.globe}<span>App ou site</span></button><button type="button" data-k="group">${ICON.grid}<span>Grupo de apps</span></button></div>`}
    <form id="addAppForm" class="section" autocomplete="off">
      <span class="lbl-mono">Site como app</span>
      <div class="field"><label for="aaUrl">Endereço</label><input class="inp" id="aaUrl" type="text" placeholder="drive.proton.me" required spellcheck="false"></div>
      <div class="field"><label for="aaName">Nome na barra</label><input class="inp" id="aaName" type="text" placeholder="Proton Drive"></div>
      <div class="field"><span class="lab">Abrir</span><div class="seg" id="aaMode"><button type="button" class="on" data-m="full">Página inteira</button><button type="button" data-m="side">Ao lado</button></div></div>
      ${sessionFieldHTML(true, false)}
      ${iconPickerHTML('', 'A')}
      <p class="err" id="aaErr" hidden></p>
      <div class="row-btns"><button class="btn" type="submit">${grp ? 'Juntar ao grupo' : 'Juntar à barra'}</button></div>
    </form>
    ${grp ? '' : `<div class="set-sec"><h3>Extensões do Chrome</h3>
      <p class="hint">Instala-as diretamente da Chrome Web Store, com o botão “Adicionar ao Chrome”. Nem todas funcionam no Zeus; as mais comuns costumam funcionar.</p>
      <div class="row-btns"><button class="btn ghost" type="button" id="aaStore">Abrir a Chrome Web Store</button><button class="btn ghost" type="button" id="aaLoadExt">Carregar de uma pasta ou .zip…</button></div>
    </div>`}`);
  $('#aaMode').addEventListener('click', e => { const b = e.target.closest('button'); if (b) $('#aaMode').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#aaKind').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; if (b.dataset.k === 'group') openGroupEditor('', '', 'add'); if (b.dataset.k === 'have') openGroupEditor(gid); });
  if (!grp) { $('#aaStore').addEventListener('click', () => { closeModal(); Z.invoke('ext:store'); }); $('#aaLoadExt').addEventListener('click', loadExtFromFolder); }
  wireSessionSeg(); wireIconPicker();
  $('#aaName').addEventListener('input', e => { const l = document.querySelector('#iconPick [data-icon=""] .letter'); if (l) l.textContent = (e.target.value.trim() || 'A').charAt(0).toUpperCase(); });
  let favT = null; $('#aaUrl').addEventListener('input', e => { clearTimeout(favT); favT = setTimeout(() => lookFav(e.target.value, true), 650); });
  $('#aaUrl').addEventListener('change', e => { clearTimeout(favT); lookFav(e.target.value, true); });
  $('#addAppForm').addEventListener('submit', async e => {
    e.preventDefault();
    const r = await Z.invoke('app:add', { url: $('#aaUrl').value, name: $('#aaName').value.trim(), mode: $('#aaMode .on').dataset.m, isolated: pickedIsolated(), icon: pickedIcon(), favicon: pickedIcon() === 'site' ? pickFav : null });
    if (!r.ok) { const er = $('#aaErr'); er.textContent = r.error; er.hidden = false; return; }
    if (grp) { const nm = $('#aaName').value.trim() || 'a app'; await Z.invoke('app:setGroup', r.id, gid); closeModal(); toast(`Juntaste ${nm} ao grupo ${grp.name}`); Z.invoke('app:open', r.id); return; }
    closeModal(); toast('Juntaste uma app à barra'); Z.invoke('app:open', r.id);
  });
}

function openSetupApp(id) {
  const a = appById(id); if (!a) return;
  const ex = id === 'apolo' ? 'o endereço onde tens o Apolo alojado, por exemplo na Netlify' : 'o endereço da app';
  openModal('setup', `${modalHead('Onde está o ' + a.name + '?')}
    <form id="setupForm" class="section" autocomplete="off">
      <p class="hint">Escreve ${esc(ex)}. Só precisas de fazer isto uma vez.</p>
      <div class="field"><label for="suUrl">Endereço</label><input class="inp" id="suUrl" type="text" placeholder="exemplo.netlify.app" required spellcheck="false"></div>
      <p class="err" id="suErr" hidden></p>
      <div class="row-btns"><button class="btn" type="submit">Guardar e abrir</button></div>
    </form>`);
  $('#setupForm').addEventListener('submit', async e => {
    e.preventDefault();
    const r = await Z.invoke('app:update', id, { url: $('#suUrl').value });
    if (!r.ok) { const er = $('#suErr'); er.textContent = r.error; er.hidden = false; return; }
    closeModal(); Z.invoke('app:open', id);
  });
}

function openEditApp(id) {
  const a = appById(id); if (!a) return;
  openModal('edit', `${modalHead('Editar app')}
    <form id="editForm" class="section" autocomplete="off">
      <div class="field"><label for="edName">Nome</label><input class="inp" id="edName" type="text" value="${esc(a.name)}"></div>
      <div class="field"><label for="edUrl">Endereço</label><input class="inp" id="edUrl" type="text" value="${esc(a.url)}" spellcheck="false"></div>
      ${sessionFieldHTML(!!a.isolated, true)}
      ${iconPickerHTML(a.icon || '', a.name, false, a.favicon || null)}
      <p class="err" id="edErr" hidden></p>
      <div class="row-btns"><button class="btn" type="submit">Guardar</button></div>
    </form>`);
  wireSessionSeg(); wireIconPicker();
  if (!a.favicon) lookFav(a.url, false);
  $('#edUrl').addEventListener('change', e => lookFav(e.target.value, false));
  $('#editForm').addEventListener('submit', async e => {
    e.preventDefault();
    const r = await Z.invoke('app:update', id, { name: $('#edName').value.trim(), url: $('#edUrl').value, icon: pickedIcon(), isolated: pickedIsolated(), favicon: pickedIcon() === 'site' ? pickFav : null });
    if (!r.ok) { const er = $('#edErr'); er.textContent = r.error; er.hidden = false; return; }
    closeModal(); toast('App atualizada');
  });
}

function openCity() {
  openModal('city', `${modalHead('Cidade da meteorologia')}
    <form id="cityForm" class="section" autocomplete="off">
      <div class="field"><label for="ctName">Cidade</label><input class="inp" id="ctName" type="text" value="${esc((S.settings.city || {}).name || '')}"></div>
      <p class="err" id="ctErr" hidden></p>
      <div class="row-btns"><button class="btn" type="submit">Guardar</button></div>
    </form>`);
  $('#cityForm').addEventListener('submit', async e => {
    e.preventDefault();
    const q = $('#ctName').value.trim(); if (!q) return;
    try {
      const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=pt&name=' + encodeURIComponent(q));
      const j = await r.json();
      const g = j.results && j.results[0];
      if (!g) throw new Error('none');
      await Z.invoke('settings:set', { city: { name: g.name, lat: g.latitude, lon: g.longitude } });
      closeModal(); pageKey = ''; renderPage();
    } catch (err) { const er = $('#ctErr'); er.textContent = 'Não encontrei essa cidade. Experimenta só o nome, por exemplo “Leiria”.'; er.hidden = false; }
  });
}

const segHTML = (key, cur, opts) => `<div class="seg" data-setting="${key}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${cur === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
/* 0.34.5 — Definições: secções em cartões, blocos que se expandem e atalhos no topo */
const SET_FOLDS = new Set();
const foldO = (id, label, val) => `<details class="set-fold" data-fold="${id}"${SET_FOLDS.has(id) ? ' open' : ''}><summary><span class="set-fold-l">${label}</span><span class="set-fold-v">${val || ''}</span><svg class="set-fold-c" viewBox="0 0 16 16" width="14" height="14"><path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></summary><div class="set-fold-b">`;
const foldC = () => '</div></details>';
document.addEventListener('toggle', e => { const d = e.target; if (d && d.classList && d.classList.contains('set-fold')) { if (d.open) SET_FOLDS.add(d.dataset.fold); else SET_FOLDS.delete(d.dataset.fold); } }, true);
function setFoldVals() { document.querySelectorAll('#modal .set-fold').forEach(d => { const on = d.querySelector('.barpick button.on, .seg button.on'); const v = d.querySelector('.set-fold-v'); if (on && v && d.querySelector('.barpick')) v.textContent = on.textContent.trim(); }); }
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#modal .set-fold .barpick button')) setTimeout(setFoldVals, 0); });
async function fillCtxThemes() {
  const box = $('#setCtxThemes'); if (!box) return;
  let ar = []; try { ar = await Z.invoke('ctx:themes'); } catch (e) {}
  if (!ar.length) { box.innerHTML = '<p class="hint">Ainda não há temas nas Tarefas.</p>'; return; }
  box.innerHTML = ar.map(a => { const cur = taskCtx({ area: a.id, areaName: a.name }); return `<div class="set-row"><span>${esc(a.name)}</span><div class="seg">${['obs', 'pes'].map(k => `<button type="button" data-ctxtheme="${esc(a.id)}:${k}" class="${cur === k ? 'on' : ''}">${CTX_INFO[k].name}</button>`).join('')}</div></div>`; }).join('');
  const d = box.closest('.set-fold'); const v = d && d.querySelector('.set-fold-v'); if (v) v.textContent = ar.length + ' temas';
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-ctxtheme]'); if (!b) return;
  const [id, k] = b.dataset.ctxtheme.split(':');
  b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  const m = Object.assign({}, S.settings.ctxThemes || {}, { [id]: k });
  S.settings.ctxThemes = m; Z.invoke('settings:set', { ctxThemes: m }); renderToday();
});
function setNav() {
  const m = $('#modal'); const secs = [...m.querySelectorAll('.set-sec')]; if (!secs.length || m.querySelector('.set-nav')) return;
  const nav = document.createElement('nav'); nav.className = 'set-nav';
  secs.forEach((sec, i) => { const h = sec.querySelector('h3'); if (!h) return; sec.id = sec.id || 'setS' + i; const b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; b.onclick = () => sec.scrollIntoView({ block: 'start', behavior: 'smooth' }); nav.appendChild(b); });
  secs[0].before(nav);
}

async function openSettings() {
  const st = S.settings;
  openModal('settings', `${modalHead('Definições')}
    <div class="set-sec"><h3>Aspeto</h3>
      <div class="set-row"><span>Separadores</span>${segHTML('tabMode', st.tabMode, [['mosaic', 'Mosaico'], ['top', 'Em cima'], ['right', 'À direita']])}</div>
      <div class="set-row"><span>Estilo</span>${segHTML('skin', st.skin || 'classico', [['classico', 'Clássico (preto e branco)'], ['olimpo', 'Olimpo (vidro e cor)']])}</div>
      <div id="skinRow" ${st.skin === 'olimpo' ? '' : 'hidden'}>${foldO('olimpo', 'Cor do Olimpo')}<div class="barpick skinpick" id="skinPick">${[['olimpo', 'Do espaço', null]].concat(Object.entries(SKIN_CORES).map(([id, [n, l, ac]]) => [id, n, [l, ac]])).map(([id, n, p]) => `<button type="button" data-skincor="${id}" class="${(st.skinCor || 'olimpo') === id ? 'on' : ''}" title="${id === 'olimpo' ? 'Segue a cor do espaço atual do Olimpo' : esc(n)}"><span style="background:${p ? `radial-gradient(circle at 30% 30%, rgb(${p[0][0]}) 0, transparent 70%), radial-gradient(circle at 75% 75%, rgb(${p[0][1]}) 0, transparent 70%), #04060a` : 'conic-gradient(from 0deg, #7cc8f5, #b9a3f7, #f5a97c, #7fe0b5, #7cc8f5)'}">${p ? `<b style="background:rgb(${p[1]})"></b>` : ''}</span>${esc(n)}</button>`).join('')}</div>${foldC()}</div>
      <div class="set-row" id="themeRow" ${st.skin === 'olimpo' ? 'hidden' : ''}><span>Tema</span>${segHTML('theme', st.theme, [['dark', 'Escuro'], ['light', 'Claro'], ['system', 'Sistema']])}</div>
      <div class="set-row"><span>Notas</span>${segHTML('notasTema', st.notasTema || 'zeus', [['zeus', 'Como o Zeus'], ['claro', 'Claro'], ['escuro', 'Escuro']])}</div>
      ${foldO('barras', 'Cor das barras')}<div class="barpick" id="barPick">${BAR_COLORS.map(([id, n, l, d]) => `<button type="button" data-bar="${id}" class="${(st.barColor || 'neutro') === id ? 'on' : ''}" title="${esc(n)}"><span><i style="background:${l || '#ffffff'}"></i><i style="background:${d || '#0b0b0c'}"></i></span>${esc(n)}</button>`).join('')}</div>
      <div class="set-row"><span>Ou uma cor à tua escolha <small class="hint" style="margin:0">(para o tema ${curTheme() === 'light' ? 'claro' : 'escuro'})</small></span><label class="barcustom ${st.barColor === 'custom' ? 'on' : ''}"><span id="barSw" style="background:${esc((st.barCustom || {})[curTheme()] || (curTheme() === 'light' ? '#e8e8eb' : '#1c1c1f'))}"></span><span class="linkbtn">Escolher cor…</span><input type="color" id="barCustom" value="${esc((st.barCustom || {})[curTheme()] || (curTheme() === 'light' ? '#e8e8eb' : '#1c1c1f'))}"></label></div>${foldC()}
    </div>
    <div class="set-sec"><h3>Comportamento</h3>
      <div class="set-row"><span>Com os títulos à direita</span>${segHTML('rightZoom', String(st.rightZoom !== false), [['true', 'Manter aspeto de computador'], ['false', 'Zoom normal']])}</div>
      <div class="set-row"><span>Vídeo ao mudar de separador</span>${segHTML('autoPip', String(st.autoPip !== false), [['true', 'Fica a flutuar'], ['false', 'Não']])}</div>
      <div class="set-row"><span>Layout <small class="hint" style="margin:0">(Simples: contextos, lateral curta, caixa de procurar, Foco)</small></span>${segHTML('layout', st.layout === 'simple' ? 'simple' : 'classic', [['classic', 'Clássico'], ['simple', 'Simples']])}</div>
      <div class="set-row"><span>Janelas recentes com ⌃Tab <small class="hint" style="margin:0">(os últimos 10 sites e apps)</small></span>${segHTML('switcher', String(st.switcher !== false), [['true', 'Ligado'], ['false', 'Desligado']])}</div>
      <div class="set-row"><span>Atalho ${esc(KEYNAME)} para os separadores</span>${segHTML('altMosaic', String(st.altMosaic !== false), [['true', 'Ligado'], ['false', 'Desligado']])}</div>
      <div class="set-row"><span>Ao abrir o Zeus</span>${segHTML('restoreTabs', String(st.restoreTabs !== false), [['true', 'Retomar separadores'], ['false', 'Página nova']])}</div>
      <p class="hint">${st.altMosaic === false ? `O atalho ${esc(KEYNAME)} está desligado (útil se outro programa, como o Olimpo, usar a mesma tecla): os separadores abrem com ⌘E, com o botão Separadores ou com o planeta.` : `Mosaico: mantém ${esc(KEYNAME)} premido para ver os separadores e larga para abrir o escolhido. Um toque rápido deixa-o aberto. Também abre com ⌘E.`}</p>
    </div>
    ${simpleLay() ? `<div class="set-sec" id="setCtx"><h3>Contextos</h3><p class="hint">No layout simples há dois contextos — Observador e Pessoal — que se trocam no topo, à esquerda (⌘1 e ⌘2). Cada um tem as suas apps na lateral, as suas páginas principais e a agenda e as tarefas de uma conta Google.</p>
      ${['obs', 'pes'].map(k => { const fs = S.settings.homeFeeds || [], cur = ((S.ctxs || {})[k] || {}).feed || ''; return `<div class="set-row"><span><i class="dot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${CTX_INFO[k].color};margin-right:6px"></i>Conta Google de ${CTX_INFO[k].name}</span>${fs.length ? `<select class="inp" data-ctxfeed="${k}" style="max-width:260px"><option value="">Automática (pelo endereço)</option>${fs.map(f => `<option value="${esc(f.id)}" ${f.id === cur ? 'selected' : ''}>${esc(f.account || f.label)}</option>`).join('')}</select>` : '<button class="btn ghost" type="button" data-todaysetup>Ligar contas</button>'}</div>`; }).join('')}
      ${['obs', 'pes'].map(k => { const cur = ((S.ctxs || {})[k] || {}).skin || ''; return `${foldO('ctxcor' + k, 'Cor de ' + CTX_INFO[k].name)}<div class="barpick skinpick">${[['', 'Sem cor', null]].concat(Object.entries(SKIN_CORES).map(([id, [n, l, ac]]) => [id, n, [l, ac]])).map(([id, n, p]) => `<button type="button" data-ctxskin="${k}:${id}" class="${cur === id ? 'on' : ''}" title="${id ? esc(n) + ' — o estilo Olimpo com esta cor, só em ' + CTX_INFO[k].name : 'Usa o estilo geral do Zeus'}"><span style="background:${p ? `radial-gradient(circle at 30% 30%, rgb(${p[0][0]}) 0, transparent 70%), radial-gradient(circle at 75% 75%, rgb(${p[0][1]}) 0, transparent 70%), #04060a` : 'var(--surface2)'}">${p ? `<b style="background:rgb(${p[1]})"></b>` : ''}</span>${esc(n)}</button>`).join('')}</div>${foldC()}`; }).join('')}
      ${foldO('spkind', 'A que contexto pertence cada espaço', S.spaces.length + ' espaços')}
      ${S.spaces.map(sp => `<div class="set-row"><span>${esc(sp.name)}</span><div class="seg wrap">${ctxKeys().map(k => `<button type="button" data-spkind="${esc(sp.id)}:${k}" class="${spKindUI(sp) === k ? 'on' : ''}">${CTX_INFO[k].name}</button>`).join('')}</div></div>`).join('')}${foldC()}
      ${foldO('ctxthemes', 'A que contexto pertence cada tema das Tarefas')}<p class="hint" style="margin:0">As tarefas de hoje do Zeus aparecem no contexto do seu tema.</p><div id="setCtxThemes"><p class="hint">A carregar…</p></div>${foldC()}
    </div>` : ''}
    <div class="set-sec"><h3>Pesquisa</h3>
      <div class="set-row"><span>Motor de pesquisa</span>${segHTML('search', st.search, [['google', 'Google'], ['duckduckgo', 'DuckDuckGo'], ['startpage', 'Startpage'], ['brave', 'Brave']])}</div>
      <div class="set-row"><span>Meteorologia: ${esc((st.city || {}).name || '—')}</span><button class="linkbtn" type="button" id="setCity">Mudar de cidade</button></div>
    </div>
    <div class="set-sec"><h3>Barra lateral</h3>${foldO('grupos', 'Grupos de apps')}<p class="hint">Cada grupo ocupa um lugar na barra e abre um quadrado com as suas apps. Muda aqui as apps de grupo, ou arrasta-as na barra.</p><div class="list" id="setGroups"></div>
      <div class="row-btns"><button class="btn ghost" type="button" id="setAddGroup">Grupo novo</button></div>${foldC()}</div>
    <div class="set-sec fold" id="setAppsSec"><button type="button" class="fold-h" id="setAppsFold" aria-expanded="false"><h3>Apps na barra</h3><span class="fold-n" id="setAppsN"></span><span class="fold-t">Mostrar todas</span><svg class="fold-c" viewBox="0 0 16 16" width="14" height="14"><path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><input class="inp fold-q" id="setAppsQ" type="search" placeholder="Procurar uma app…" autocomplete="off"><div class="list" id="setApps"></div>
      <div class="row-btns"><button class="btn ghost" type="button" id="setAddApp">Juntar app</button><button class="btn ghost" type="button" id="setSiteIcons" title="As apps de sites passam a usar o ícone do próprio site (as apps do Zeus, como as Notas, ficam iguais)">Usar o ícone de cada site</button></div><p class="hint" id="setSiteIconsMsg" hidden></p></div>
    <div class="set-sec"><h3>Extensões e permissões</h3>${foldO('ext', 'Extensões do Chrome')}<div class="list" id="setExt"><p class="hint">A carregar…</p></div>
      <div class="row-btns"><button class="btn ghost" type="button" id="setStore">Abrir a Chrome Web Store</button><button class="btn ghost" type="button" id="setLoadExt">Carregar de uma pasta ou .zip…</button></div>
      <p class="hint">Para extensões tuas que não estão na loja (como as que usas no modo de programador do Chrome ou do Vivaldi). Ficam ativas nos separadores e em todas as apps da barra.</p>${foldC()}${foldO('perm', 'Permissões dadas a sites')}<div class="list" id="setPerm"><p class="hint">A carregar…</p></div>${foldC()}</div>
    <div class="set-sec"><h3>Página principal</h3>
      <div class="set-row"><span>Agenda e tarefas de hoje: ${(st.homeFeeds || []).length ? esc((st.homeFeeds || []).map(f => f.label).join(', ')) : 'nenhuma conta ligada'}</span><button class="linkbtn" type="button" id="setHome">${(st.homeFeeds || []).length ? 'Gerir contas' : 'Ligar contas'}</button></div></div>
    <div class="set-sec"><h3>Futebol em direto</h3>
      <div class="set-row"><span>Equipas: ${(st.teams || []).length ? esc(st.teams.map(t => t.name).join(', ')) : 'nenhuma ainda'}</span><button class="linkbtn" type="button" id="setTeams">Escolher equipas</button></div>
      <div class="set-row"><span>Jogos grandes das ligas europeias</span>${segHTML('bigGames', String(st.bigGames !== false), [['true', 'Mostrar'], ['false', 'Não']])}</div>
      <div class="set-row"><span>Aviso quando há golo</span>${segHTML('goalAlerts', String(st.goalAlerts !== false), [['true', 'Notificação'], ['false', 'Não']])}</div>
      <div class="set-row"><span id="scStatus" class="hint" style="margin:0">A ver o estado da ligação ao Sofascore…</span><button class="linkbtn" type="button" id="scRefresh">Atualizar agora</button></div>
      ${foldO('futinfo', 'Como funciona')}<p class="hint">Jogos grandes: os dois clubes entre os maiores da Premier League, LaLiga, Serie A, Bundesliga, Ligue 1, Liga Portugal, Liga dos Campeões e Liga Europa (ex.: Real Madrid–Barcelona, Arsenal–Chelsea, Benfica–Porto). Aparecem depois das tuas equipas, sem notificações.</p>
      <p class="hint">Quando uma destas equipas joga, aparece uma barra em baixo com o resultado em direto (dados do Sofascore), durante todo o dia do jogo: a hora prevista antes, o resultado em direto, e o resultado final até à meia-noite (ou até o fechares).</p>${foldC()}</div>
    <div class="set-sec"><h3>Histórico</h3>
      <p class="hint" id="histLine">Ao escrever um endereço, o Zeus sugere os sites que já visitaste e os que mais visitas.</p>
      <div class="row-btns" id="histImport"></div></div>
    <div class="set-sec"><h3>Privacidade</h3>
      <p class="hint">Apagar todos os dados termina as sessões em todos os sites e apps (WhatsApp, Email, etc.).</p>
      <div class="row-btns"><button class="btn ghost" type="button" id="clrHist">Apagar o histórico</button><button class="btn ghost" type="button" id="clrCache">Limpar a cache</button><button class="btn danger" type="button" id="clrAll">Apagar todos os dados</button></div></div>
    <div class="set-sec"><h3>Sincronização entre aparelhos</h3><div id="syncBox"><p class="hint">A carregar…</p></div></div>
    <div class="set-sec"><h3>Apolo — tarefas e notas</h3><div id="apoloBox"><p class="hint">A carregar…</p></div></div>
    <div class="set-sec" id="setNotif"><h3>Notificações</h3>
      <p class="hint">As notificações do WhatsApp, do Email e dos golos aparecem no Mac em nome do Zeus. Se não estão a chegar, testa aqui onde está o problema.</p>
      <div class="row-btns"><button class="btn ghost" type="button" data-notif="test">Enviar notificação de teste</button><button class="btn ghost" type="button" data-notif="wa">Testar o WhatsApp</button><button class="btn ghost" type="button" data-notif="mac">Abrir as definições do Mac</button></div>
      <div id="notifBox"></div></div>
    <div class="set-sec" id="setDisk"><h3>Espaço em disco</h3><div id="diskBox"><p class="hint">A calcular o espaço…</p></div></div>
    <div class="set-sec"><h3>Atualizações</h3>
      <div class="set-row"><span>Versão instalada: ${esc(S.versions.zeus)}</span>${segHTML('autoUpdate', String(st.autoUpdate !== false), [['true', 'Automáticas'], ['false', 'Desligadas']])}</div>
      <p class="hint" id="updLine"></p>
      ${foldO('repo', 'Avançado', 'repositório das versões')}<form class="field" id="repoForm" autocomplete="off"><label for="repoInput">Repositório das versões (GitHub)</label>
        <div style="display:flex;gap:8px"><input class="inp" id="repoInput" style="flex:1" placeholder="utilizador/zeus" value="${esc(st.updateRepo || '')}" spellcheck="false"><button class="btn ghost" type="submit">Guardar</button></div></form>${foldC()}
      <div class="row-btns"><button class="btn ghost" type="button" id="updCheck">Procurar agora</button><button class="btn" type="button" id="updInstall" hidden>Reiniciar e instalar</button></div>
    </div>
    <div class="set-sec"><h3>Acerca</h3><p class="hint">Zeus ${esc(S.versions.zeus)} · Electron ${esc(S.versions.electron)} · Chromium ${esc(S.versions.chrome)}</p></div>`, 'wide');
  setNav(); setFoldVals(); fillCtxThemes(); renderDisk();
  refreshSettingsApps();
  $('#modal').querySelectorAll('[data-setting]').forEach(seg => seg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    const v = b.dataset.v === 'true' ? true : b.dataset.v === 'false' ? false : b.dataset.v;
    Z.invoke('settings:set', { [seg.dataset.setting]: v });
    if (seg.dataset.setting === 'skin') {
      $('#skinRow').hidden = v !== 'olimpo'; $('#themeRow').hidden = v === 'olimpo';
      // a cor das barras não se aplica à skin Olimpo
      const bp = $('#barPick'); if (bp) bp.closest('.set-fold').hidden = v === 'olimpo';
    }
  }));
  $('#skinPick').addEventListener('click', e => {
    const b = e.target.closest('[data-skincor]'); if (!b) return;
    $('#skinPick').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    S.settings.skinCor = b.dataset.skincor; applyTheme();
    Z.invoke('settings:set', { skinCor: b.dataset.skincor });
  });
  if (st.skin === 'olimpo') $('#barPick').closest('.set-fold').hidden = true;
  $('#setCity').addEventListener('click', openCity);
  $('#barPick').addEventListener('click', e => {
    const b = e.target.closest('[data-bar]'); if (!b) return;
    $('#barPick').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    $('.barcustom').classList.remove('on');
    S.settings.barColor = b.dataset.bar; applyBarColor();
    Z.invoke('settings:set', { barColor: b.dataset.bar });
  });
  $('#barCustom').addEventListener('input', e => {
    const v = e.target.value, t = curTheme();
    $('#barSw').style.background = v;
    $('#barPick').querySelectorAll('button').forEach(x => x.classList.remove('on'));
    $('.barcustom').classList.add('on');
    S.settings.barColor = 'custom'; S.settings.barCustom = { ...(S.settings.barCustom || {}), [t]: v }; applyBarColor();
  });
  $('#barCustom').addEventListener('change', e => { Z.invoke('settings:set', { barColor: 'custom', barCustom: { [curTheme()]: e.target.value } }); });
  $('#setHome').addEventListener('click', openHomeSetup);
  $('#setTeams').addEventListener('click', openTeams);
  const scStat = st => {
    const el = $('#scStatus'); if (!el || !st) return;
    const hm = t => new Date(t).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    const parts = [];
    parts.push(st.okAt ? `Sofascore: último contacto às ${hm(st.okAt)} (${st.via})` : 'Sofascore: ainda sem resposta');
    if (st.big) parts.push(st.bigErr ? st.bigErr : st.bigAt ? `${st.bigTotal} jogos hoje nas ligas principais (${st.bigLeagues || 0} de 8 lidas); grandes: ${st.bigFound.length ? st.bigFound.join(', ') : 'nenhum'}` : 'jogos de hoje ainda por ler');
    if (st.err && st.errAt > st.okAt) parts.push('Último erro: ' + st.err);
    el.textContent = parts.join(' · ');
  };
  Z.invoke('scores:status').then(scStat);
  $('#scRefresh').addEventListener('click', async e => { const b = e.currentTarget; b.textContent = 'A atualizar…'; scStat(await Z.invoke('scores:refresh')); b.textContent = 'Atualizar agora'; });
  Z.invoke('sync:status').then(renderSync);
  Z.invoke('apolo:status').then(renderApolo);
  renderUpdate();
  $('#updCheck').addEventListener('click', async () => { U = await Z.invoke('update:check'); renderUpdate(); });
  $('#updInstall').addEventListener('click', installUpdate);
  $('#repoForm').addEventListener('submit', e => { e.preventDefault(); Z.invoke('settings:set', { updateRepo: $('#repoInput').value }); toast('Repositório guardado'); });
  $('#setAddApp').addEventListener('click', () => openAddApp());
  $('#setAppsFold').addEventListener('click', () => { setAppsFold(!appsOpen); if (appsOpen) setTimeout(() => { const q = $('#setAppsQ'); if (q && $('#setApps').children.length > 8) q.focus({ preventScroll: true }); }, 0); });
  $('#setAppsQ').addEventListener('input', refreshSettingsApps);
  $('#setSiteIcons').addEventListener('click', async e => {
    const b = e.currentTarget, msg = $('#setSiteIconsMsg');
    b.disabled = true; b.textContent = 'A procurar os ícones…';
    const r = await Z.invoke('apps:siteIcons', true).catch(() => null);
    b.disabled = false; b.textContent = 'Usar o ícone de cada site';
    msg.hidden = false;
    msg.textContent = !r ? 'Não consegui procurar os ícones.' : r.changed ? `${r.changed} ${r.changed === 1 ? 'app passou' : 'apps passaram'} a ter o ícone do site${r.tried > r.changed ? ` (${r.tried - r.changed} sem ícone, ficam como estavam)` : ''}.` : r.tried ? 'Não encontrei ícones nos sites que faltavam.' : 'Todas as apps de sites já usam o ícone do site.';
  });
  $('#setAddGroup').addEventListener('click', () => openGroupEditor('', '', 'settings'));
  $('#setStore').addEventListener('click', () => { closeModal(); Z.invoke('ext:store'); });
  $('#setLoadExt').addEventListener('click', loadExtFromFolder);
  $('#clrHist').addEventListener('click', async () => { await Z.invoke('data:clear', 'history'); toast('Histórico apagado'); });
  $('#clrCache').addEventListener('click', async () => { await Z.invoke('data:clear', 'cache'); toast('Cache limpa'); });
  $('#clrAll').addEventListener('click', async e => {
    const b = e.currentTarget;
    if (!b.dataset.confirm) { b.dataset.confirm = '1'; b.textContent = 'Confirmar: apagar tudo'; return; }
    await Z.invoke('data:clear', 'all'); b.textContent = 'Dados apagados'; b.disabled = true;
  });
  renderHistSection();
  renderExtList(await Z.invoke('ext:list'));
  renderPermList(await Z.invoke('permissions:list'));
}
function refreshSettingsGroups() {
  const box = $('#setGroups'); if (!box) return;
  const gs = (S.groups || []).slice().sort((x, y) => railSeq().indexOf('g:' + x.id) - railSeq().indexOf('g:' + y.id));
  const opts = cur => `<option value="">Sem grupo (na barra)</option>${gs.map(g => `<option value="${esc(g.id)}" ${cur === g.id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}`;
  box.innerHTML = gs.length ? gs.map((g, i) => {
    const apps = groupApps(g.id);
    return `<div class="sgrp" style="--g:${GCOL[g.color] || GCOL.azul}">
      <div class="sg-h"><span class="sg-i">${ICON[g.icon] || ICON.grid}</span><b>${esc(g.name)}</b><small>${apps.length} app${apps.length === 1 ? '' : 's'}</small><span class="sp"></span>
        <button class="ib" type="button" data-gmove="${esc(g.id)}|-1" title="Subir na barra" ${i === 0 ? 'disabled' : ''}>↑</button><button class="ib" type="button" data-gmove="${esc(g.id)}|1" title="Descer na barra" ${i === gs.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="linkbtn" type="button" data-gedit2="${esc(g.id)}">Editar</button><button class="linkbtn" type="button" data-gdel="${esc(g.id)}">Desfazer</button></div>
      <div class="sg-apps">${apps.map(a => `<div class="sg-app"><span>${esc(a.name)}</span><select data-gset="${esc(a.id)}" aria-label="Grupo de ${esc(a.name)}">${opts(g.id)}</select></div>`).join('') || '<p class="hint">Sem apps.</p>'}
        <select class="sg-add" data-gaddto="${esc(g.id)}" aria-label="Juntar uma app a ${esc(g.name)}"><option value="">+ Juntar uma app…</option>${S.apps.filter(a => !a.hidden && a.id !== 'apolo' && a.group !== g.id).map(a => `<option value="${esc(a.id)}">${esc(a.name)}${inGroup(a) ? ' (de ' + esc(groupById(a.group).name) + ')' : ''}</option>`).join('')}</select></div>
    </div>`;
  }).join('') : '<p class="hint">Ainda não há grupos.</p>';
}
$('#modal').addEventListener('change', e => {
  const sg = e.target.closest('[data-gset]'); if (sg) { Z.invoke('app:setGroup', sg.dataset.gset, sg.value); return; }
  const ga = e.target.closest('[data-gaddto]'); if (ga && ga.value) { Z.invoke('app:setGroup', ga.value, ga.dataset.gaddto); }
});
$('#modal').addEventListener('click', async e => {
  const gm = e.target.closest('[data-gmove]');
  if (gm) {
    const [id, d] = gm.dataset.gmove.split('|');
    // troca de lugar com o grupo anterior/seguinte na barra
    const seq = railSeq(), gtoks = seq.filter(t => t[0] === 'g'), k = gtoks.indexOf('g:' + id), other = gtoks[k + +d];
    if (!other) return;
    const i = seq.indexOf('g:' + id), j = seq.indexOf(other);
    seq[i] = other; seq[j] = 'g:' + id;
    Z.invoke('rail:reorder', seq); return;
  }
  const ge = e.target.closest('[data-gedit2]'); if (ge) { openGroupEditor(ge.dataset.gedit2, '', 'settings'); return; }
  const gd = e.target.closest('[data-gdel]');
  if (gd) { if (!gd.dataset.sure) { gd.dataset.sure = '1'; gd.textContent = 'Desfazer mesmo?'; setTimeout(() => { if (gd.isConnected) { delete gd.dataset.sure; gd.textContent = 'Desfazer'; } }, 4000); return; } Z.invoke('group:remove', gd.dataset.gdel); }
});
// "Apps na barra" fecha-se (por defeito fechada; a escolha fica lembrada) e tem pesquisa quando aberta
let appsOpen = false;
try { appsOpen = localStorage.getItem('zeus.setAppsOpen') === '1'; } catch (e) { /* ok */ }
function setAppsFold(open) {
  appsOpen = !!open; try { localStorage.setItem('zeus.setAppsOpen', appsOpen ? '1' : ''); } catch (e) { /* ok */ }
  const sec = $('#setAppsSec'); if (!sec) return;
  sec.classList.toggle('open', appsOpen);
  $('#setAppsFold').setAttribute('aria-expanded', appsOpen);
  $('#setAppsFold .fold-t').textContent = appsOpen ? 'Esconder' : 'Mostrar todas';
  if (!appsOpen) { $('#setAppsQ').value = ''; refreshSettingsApps(); }
}
function refreshSettingsApps() {
  refreshSettingsGroups();
  const box = $('#setApps'); if (!box) return;
  const all = S.apps.filter(a => !a.hidden), q = (($('#setAppsQ') || {}).value || '').trim().toLowerCase();
  const n = $('#setAppsN'); if (n) n.textContent = all.length + (all.length === 1 ? ' app' : ' apps');
  const sec = $('#setAppsSec'); if (sec) { sec.classList.toggle('open', appsOpen); const t = sec.querySelector('.fold-t'); if (t) t.textContent = appsOpen ? 'Esconder' : 'Mostrar todas'; }
  const shown = q ? all.filter(a => (a.name + ' ' + (a.url || '')).toLowerCase().includes(q)) : all;
  if (q && !shown.length) { box.innerHTML = '<p class="hint" style="padding:10px 0">Nenhuma app com esse nome.</p>'; return; }
  box.innerHTML = shown.map(a => `<div class="li"><div class="grow"><span>${esc(a.name)}${inGroup(a) ? ` <i class="gtag" style="--g:${GCOL[groupById(a.group).color] || GCOL.azul}">${esc(groupById(a.group).name)}</i>` : ''}</span><small>${esc(a.url || 'Endereço por definir')}${a.isolated ? ' · sessão separada' : ''}</small></div>
    <div class="seg" data-appmode="${esc(a.id)}"><button type="button" data-v="side" class="${a.mode === 'side' ? 'on' : ''}">Ao lado</button><button type="button" data-v="full" class="${a.mode === 'full' ? 'on' : ''}">Inteira</button></div>
    <button class="linkbtn" type="button" data-editapp="${esc(a.id)}">Editar</button><button class="linkbtn" type="button" data-rmapp="${esc(a.id)}">Remover</button></div>`).join('');
}
$('#modal').addEventListener('click', e => {
  const m = e.target.closest('[data-appmode] button'); if (m) { Z.invoke('app:mode', m.parentElement.dataset.appmode, m.dataset.v); return; }
  const ed = e.target.closest('[data-editapp]'); if (ed) { openEditApp(ed.dataset.editapp); return; }
  const iso = e.target.closest('[data-isoapp]'); if (iso) { const a = appById(iso.dataset.isoapp); if (a) Z.invoke('app:update', a.id, { isolated: !a.isolated }); return; }
  const rm = e.target.closest('[data-rmapp]'); if (rm) { Z.invoke('app:remove', rm.dataset.rmapp); return; }
  const rx = e.target.closest('[data-rmext]'); if (rx) { Z.invoke('ext:remove', rx.dataset.rmext); return; }
  const fp = e.target.closest('[data-forget]'); if (fp) { Z.invoke('permissions:forget', fp.dataset.forget); fp.closest('.li').remove(); }
});
async function renderHistSection() {
  const n = await Z.invoke('history:count');
  const line = $('#histLine'); if (!line) return;
  line.textContent = `Ao escrever um endereço (em cima, na página principal ou no mosaico), o Zeus sugere os sites que já visitaste e os que mais visitas. Tem ${n.toLocaleString('pt-PT')} endereços guardados.`;
  const list = await Z.invoke('history:browsers');
  const box = $('#histImport'); if (!box) return;
  box.innerHTML = list.length
    ? list.map(b => `<button class="btn ghost" type="button" data-histimp="${esc(b.id)}">Importar do ${esc(b.name)}</button>`).join('')
    : '<span class="hint">Não encontrei outros browsers (Vivaldi, Chrome, Brave, Edge, Arc) neste computador para importar o histórico.</span>';
  box.querySelectorAll('[data-histimp]').forEach(btn => btn.addEventListener('click', async () => {
    btn.disabled = true; btn.textContent = 'A importar…';
    const r = await Z.invoke('history:import', btn.dataset.histimp);
    if (r && r.ok) { btn.textContent = `Importado do ${r.name}`; toast(`${r.added.toLocaleString('pt-PT')} endereços novos do ${r.name}`); renderHistSection(); }
    else { btn.disabled = false; btn.textContent = 'Tentar de novo'; toast((r && r.error) || 'Não foi possível importar.'); }
  }));
}
async function loadExtFromFolder() {
  const r = await Z.invoke('ext:load');
  if (r && r.ok) { toast(`Extensão “${r.name}” carregada`); renderExtList(await Z.invoke('ext:list')); }
  else if (r && r.error) toast(r.error);
}
function renderExtList(list) {
  const box = $('#setExt'); if (!box) return;
  box.innerHTML = list && list.length ? list.map(x => `<div class="li"><div class="grow"><span>${esc(x.name)}</span><small>Versão ${esc(x.version)}${x.unpacked ? ' · da pasta' : ''}</small></div><button class="linkbtn" type="button" data-rmext="${esc(x.id)}">Remover</button></div>`).join('') : '<p class="hint">Nenhuma extensão instalada.</p>';
}
Z.on('extensions', list => renderExtList(list));
const PERM = { media: 'Câmara/microfone', geolocation: 'Localização', 'display-capture': 'Gravar o ecrã', 'clipboard-read': 'Ler a área de transferência', 'storage-access': 'Cookies noutros sites', 'top-level-storage-access': 'Cookies noutros sites', midi: 'MIDI', midiSysex: 'MIDI', 'idle-detection': 'Inatividade', 'window-management': 'Janelas', 'local-fonts': 'Tipos de letra', keyboardLock: 'Teclado', 'screen-wake-lock': 'Ecrã ligado' };
function renderPermList(list) {
  const box = $('#setPerm'); if (!box) return;
  box.innerHTML = list && list.length ? list.map(p => `<div class="li"><div class="grow"><span>${esc(hostOf(p.origin) || p.origin)}</span><small>${esc(PERM[p.permission] || p.permission)} · ${p.allowed ? 'permitido' : 'bloqueado'}</small></div><button class="linkbtn" type="button" data-forget="${esc(p.origin + '|' + p.permission)}">Esquecer</button></div>`).join('') : '<p class="hint">Ainda não deste nem recusaste permissões.</p>';
}

/* ------------------------------------------------------------------ */
/* Atualizações                                                         */
/* ------------------------------------------------------------------ */
let U = null;
function updText(u) {
  if (!u) return '';
  switch (u.state) {
    case 'checking': return 'A procurar atualizações…';
    case 'downloading': return `A descarregar a versão ${u.version}${u.progress ? ' (' + u.progress + '%)' : ''}…`;
    case 'ready': return u.message || `A versão ${u.version} está pronta. Instala-se quando reiniciares ou fechares o Zeus.`;
    case 'uptodate': return 'Tens a versão mais recente.';
    case 'error': return 'Não foi possível atualizar: ' + (u.message || 'erro desconhecido');
    case 'norepo': case 'unsupported': return u.message || '';
    default: return 'As atualizações são verificadas ao abrir o Zeus e de 4 em 4 horas.';
  }
}
function renderUpdate() {
  const b = $('#updBtn');
  if (U && U.state === 'ready') { b.hidden = false; b.textContent = `Atualização ${U.version} · Reiniciar`; }
  else b.hidden = true;
  const line = $('#updLine'); if (line) line.textContent = updText(U);
  const inst = $('#updInstall'); if (inst) inst.hidden = !(U && U.state === 'ready');
}
let readyShown = '';
Z.on('update', st => {
  U = st; renderUpdate();
  if (st.state === 'ready' && readyShown !== st.version) { readyShown = st.version; toast(`A versão ${st.version} do Zeus está pronta. Reinicia quando quiseres.`); }
});
/* ---------- sincronização com a Drive (Zoom ⇄ tablet) ---------- */
let SY = null, syncEditing = false, syncManual = false;
function renderSync(st) {
  if (st) SY = st;
  const box = $('#syncBox'); if (!box || !SY) return;
  const hm = t => new Date(t).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  if (!SY.configured || syncEditing) {
    const what = `O Zoom, as Notas e as Tarefas ficam iguais no Zeus dos teus aparelhos, através de uma pasta escondida da tua Drive (o Zeus só tem acesso a essa pasta).`;
    if (SY.win && !syncManual) {
      box.innerHTML = `<p class="hint">${what}</p><p class="hint">No Zeus do outro computador, abre Definições › Sincronização entre aparelhos e carrega em <b>Ligar outro computador</b>. Fica um código copiado: envia-o a ti próprio e cola-o aqui.</p>
        <form class="field" id="pairForm" autocomplete="off"><label for="pairCode">Código</label><input class="inp" id="pairCode" placeholder="ZEUS-…" spellcheck="false">
          <div class="row-btns"><button class="btn" type="submit">Continuar</button><button class="linkbtn" type="button" id="pairMan">Tenho as credenciais do projeto Google</button></div><p class="err" id="pairErr" hidden></p></form>`;
      $('#pairMan').addEventListener('click', () => { syncManual = true; renderSync(); });
      $('#pairForm').addEventListener('submit', async e => {
        e.preventDefault();
        const r = await Z.invoke('sync:useCode', $('#pairCode').value);
        if (!r || !r.ok) { const er = $('#pairErr'); er.textContent = (r && r.error) || 'Não consegui usar este código.'; er.hidden = false; return; }
        syncEditing = false; renderSync(await Z.invoke('sync:status'));
      });
      return;
    }
    box.innerHTML = `<p class="hint">${what} Para começar, cola aqui as credenciais do projeto Google do Zeus (Google Cloud › APIs e serviços › Credenciais › cliente do tipo "App para computador").</p>
      <form class="field" id="syncForm" autocomplete="off">
        <label for="syncId">ID do cliente</label><input class="inp" id="syncId" placeholder="…apps.googleusercontent.com" spellcheck="false" value="${esc(SY.clientId || '')}">
        <label for="syncSecret">Segredo do cliente</label><input class="inp" id="syncSecret" type="password" placeholder="GOCSPX-…" spellcheck="false">
        <div class="row-btns"><button class="btn" type="submit">Guardar</button>${SY.configured ? '<button class="btn ghost" type="button" id="syncCancel">Cancelar</button>' : ''}</div>
        <p class="err" id="syncErr" hidden></p></form>`;
    $('#syncForm').addEventListener('submit', async e => {
      e.preventDefault();
      const r = await Z.invoke('sync:setClient', $('#syncId').value, $('#syncSecret').value);
      if (!r || !r.ok) { const er = $('#syncErr'); er.textContent = (r && r.error) || 'Não consegui guardar.'; er.hidden = false; return; }
      syncEditing = false; renderSync(await Z.invoke('sync:status'));
    });
    const c = $('#syncCancel'); if (c) c.addEventListener('click', () => { syncEditing = false; renderSync(); });
    return;
  }
  if (!SY.connected) {
    box.innerHTML = `<p class="hint">Falta entrar com a tua conta Google. Abre-se um separador com a página da Google; depois de aceitares, fecha-se sozinho.</p>
      ${SY.error ? `<p class="err">${esc(SY.error)}</p>` : ''}
      <div class="row-btns"><button class="btn" type="button" id="syncConnect">Entrar com o Google</button><button class="btn ghost" type="button" id="syncEdit">Mudar as credenciais</button></div>`;
    $('#syncConnect').addEventListener('click', async e => {
      const b = e.currentTarget; b.disabled = true; b.textContent = 'À espera da Google…';
      const r = await Z.invoke('sync:connect');
      if (r && r.ok) toast(`Zeus ligado à Drive de ${r.email || 'a tua conta'}`); else if (r) toast(r.error || 'Não foi possível entrar.');
      renderSync(await Z.invoke('sync:status'));
    });
    $('#syncEdit').addEventListener('click', () => { syncEditing = true; renderSync(); });
    return;
  }
  const line = SY.state === 'syncing' ? 'A sincronizar…' : SY.state === 'error' ? 'Erro: ' + SY.error : SY.lastOk ? `Última sincronização às ${hm(SY.lastOk)}` : 'Ainda não sincronizou.';
  box.innerHTML = `<div class="set-row"><span>Ligado à Drive de <b>${esc(SY.email || 'a tua conta')}</b></span><span class="hint" style="margin:0">${esc(line)}</span></div>
    <p class="hint">O Zoom, as Notas e as Tarefas sincronizam sozinhos de 2 em 2 minutos e logo a seguir a cada alteração. As gravações e as cópias em Word ficam só no computador onde foram feitas.</p>
    ${SY.win ? `<div class="set-row"><span>Apps, espaços, contextos, agenda e aspeto</span><div class="seg" id="syncFollow"><button type="button" data-v="1" class="${SY.seguirMac ? 'on' : ''}">Iguais aos do outro computador</button><button type="button" data-v="" class="${SY.seguirMac ? '' : 'on'}">Próprios deste</button></div></div>${SY.seguirMac && !SY.macReady && SY.lastOk ? '<p class="hint">À espera do Zeus do outro computador: precisa da versão 0.38 ou mais recente e de estar aberto uma vez.</p>' : ''}` : ''}
    <div class="row-btns"><button class="btn ghost" type="button" id="syncNow">Sincronizar agora</button>${SY.win ? '' : '<button class="btn ghost" type="button" id="syncPair">Ligar outro computador</button>'}<button class="btn ghost" type="button" id="syncOff">Desligar</button></div>`;
  $('#syncNow').addEventListener('click', () => Z.invoke('sync:now'));
  const pr = $('#syncPair'); if (pr) pr.addEventListener('click', async () => { toast(await Z.invoke('sync:code') ? 'Código copiado. Cola-o no Zeus do Windows, em Definições › Sincronização entre aparelhos.' : 'Não consegui ler as credenciais.'); });
  const fl = $('#syncFollow'); if (fl) fl.addEventListener('click', async e => { const b = e.target.closest('button'); if (b) renderSync(await Z.invoke('sync:follow', !!b.dataset.v)); });
  $('#syncOff').addEventListener('click', async e => {
    const b = e.currentTarget;
    if (!b.dataset.confirm) { b.dataset.confirm = '1'; b.textContent = 'Confirmar: desligar da Drive'; return; }
    await Z.invoke('sync:disconnect'); renderSync(await Z.invoke('sync:status'));
  });
}
Z.on('sync', renderSync);
/* ---------- tarefas ⇄ Diário do Apolo ---------- */
let AP = null;
/* ---------- espaço em disco ---------- */
const gb = n => n == null ? '—' : n >= 1e9 ? (n / 1e9).toLocaleString('pt-PT', { maximumFractionDigits: 1 }) + ' GB' : n >= 1e6 ? Math.round(n / 1e6).toLocaleString('pt-PT') + ' MB' : Math.max(0, Math.round(n / 1e3)) + ' KB';
async function renderDisk(busy) {
  const box = $('#diskBox'); if (!box) return;
  let u; try { u = await Z.invoke('storage:usage'); } catch (e) { box.innerHTML = '<p class="hint">Não foi possível calcular o espaço.</p>'; return; }
  if (!$('#diskBox')) return;
  const low = u.free != null && u.free < 2e9, pct = u.disk ? Math.min(100, Math.round((1 - u.free / u.disk) * 100)) : null;
  const row = (label, n, hint, btn) => `<div class="disk-row"><span class="dl">${label}<small>${hint}</small></span><b>${gb(n)}</b>${btn || '<span class="disk-sp"></span>'}</div>`;
  box.innerHTML = `
    <div class="disk-free ${low ? 'low' : ''}"><div><b>${gb(u.free)}</b> livres no Mac${u.disk ? ` de ${gb(u.disk)}` : ''}</div>${pct != null ? `<div class="disk-bar"><i style="width:${pct}%"></i></div>` : ''}
      ${low ? `<p>O Mac tem pouco espaço. As atualizações do Zeus precisam de cerca de 1 GB livre. Limpar a cache do Zeus ajuda, mas o que mais ocupa costuma estar fora dele: vê em Definições do Sistema › Geral › Armazenamento.</p>` : ''}</div>
    <div class="disk-list">
      ${row('Cache dos sites e das apps', u.cache, 'Cópias temporárias. Limpar não termina sessões; os sites voltam a descarregá-las.', `<button class="btn ghost sm" type="button" data-diskclr="cache" ${busy === 'cache' ? 'disabled' : ''}>${busy === 'cache' ? 'A limpar…' : 'Limpar'}</button>`)}
      ${row('Atualizações descarregadas', u.updates, u.pending ? `A versão ${esc(u.pending)} está pronta a instalar e fica.` : 'Versões descarregadas e ainda não instaladas.', u.updates > 1e6 ? `<button class="btn ghost sm" type="button" data-diskclr="updates">Apagar</button>` : '')}
      ${row('Gravações das reuniões', u.rec, 'O áudio das reuniões gravadas nas Notas.', u.rec > 0 ? `<button class="btn ghost sm" type="button" data-diskclr="show-rec">Mostrar</button>` : '')}
      ${row('Modelo de transcrição', u.whisper, 'Usado para transcrever as reuniões no Mac.', '')}
      ${u.videos ? row('Vídeos descarregados', u.videos, 'Vídeos guardados pelo Zeus.', '') : ''}
      ${row('Sessões e dados dos sites', u.other, 'Contas, definições e notas. Não se apaga daqui.', '')}
    </div>
    <div class="disk-tot"><span>Total ocupado pelo Zeus: <b>${gb(u.total)}</b></span><button class="btn ghost sm" type="button" data-diskclr="show-ud">Mostrar a pasta</button><button class="btn ghost sm" type="button" data-diskre>Recalcular</button></div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-diskclr]'); if (b && b.closest('#diskBox')) {
    const k = b.dataset.diskclr;
    if (k === 'cache') { await renderDisk('cache'); await Z.invoke('storage:clear', 'cache'); toast('Cache do Zeus limpa'); return renderDisk(); }
    await Z.invoke('storage:clear', k); if (k === 'updates') { toast('Atualizações descarregadas apagadas'); renderDisk(); } return;
  }
  if (e.target.closest('#diskBox [data-diskre]')) { $('#diskBox').innerHTML = '<p class="hint">A calcular o espaço…</p>'; renderDisk(); }
});
/* ---------- notificações: diagnóstico ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-notif]'); if (!b || !b.closest('#setNotif')) return;
  const box = $('#notifBox'), k = b.dataset.notif;
  const say = (cls, html) => { box.innerHTML = `<div class="notif-res ${cls}">${html}</div>`; };
  if (k === 'mac') return Z.invoke('notif:settings');
  if (k === 'test') {
    say('', 'A enviar…');
    const r = await Z.invoke('notif:test');
    if (r.ok === false) return say('bad', `O Mac recusou a notificação${r.why && r.why !== 'failed' ? ` (${esc(r.why)})` : ''}. Em <b>Definições do Sistema › Notificações › Zeus</b>, liga <b>Permitir notificações</b>.`);
    return say('', `Enviada. <b>Apareceu no canto do ecrã?</b> Se não apareceu, o Mac está a bloquear o Zeus: em <b>Definições do Sistema › Notificações › Zeus</b>, liga <b>Permitir notificações</b> e escolhe o estilo <b>Faixas</b> ou <b>Alertas</b>. Vê também se não tens um <b>Foco</b> (Não incomodar) ligado.`);
  }
  if (k === 'wa') {
    say('', 'A verificar o WhatsApp…');
    const r = await Z.invoke('notif:wa', true);
    if (!r.app) return say('bad', 'Não encontrei o WhatsApp nas apps da barra.');
    if (!r.loaded) return say('bad', 'O WhatsApp não está aberto por trás. Abre-o uma vez na barra da esquerda: a partir daí fica sempre carregado e as mensagens chegam.');
    if (r.err && !r.perm) return say('bad', `Não consegui ler o WhatsApp (${esc(r.err)}).`);
    if (!r.logged && r.qr) return say('bad', 'O WhatsApp está desligado (mostra o código QR). Abre-o e volta a ligar com o telemóvel.');
    if (r.perm !== 'granted') return say('bad', `O WhatsApp não tem autorização para notificações (estado: ${esc(r.perm)}). Abre o WhatsApp na barra e, se aparecer «Ativar notificações no computador», carrega aí.`);
    return say('', `O WhatsApp está ligado e autorizado${r.badge ? ` (${r.badge} por ler)` : ''}. Enviei uma notificação de teste em nome dele: <b>apareceu?</b> Se a do teste do Zeus aparece e esta não, nas definições do WhatsApp (⚙ › Notificações) vê se as notificações estão ligadas.`);
  }
});
function renderApolo(st) {
  if (st) AP = st;
  const box = $('#apoloBox'); if (!box || !AP) return;
  if (AP.soMac) { box.innerHTML = '<p class="hint">O Apolo sincroniza através do outro computador: as tarefas e as notas que mudares aqui passam para lá, e daí para o Apolo.</p>'; return; }
  if (AP.unavailable) { box.innerHTML = '<p class="hint">As Tarefas ainda estão a arrancar. Volta a abrir as Definições daqui a pouco.</p>'; return; }
  const hm = t => new Date(t).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  if (!AP.on) {
    box.innerHTML = `<p class="hint">As tarefas do Zeus passam para o Diário do Apolo e as do Apolo vêm para o Zeus — criar, concluir, mudar o título, a data ou o tema num lado aparece no outro. As tarefas sem data ficam no dia de hoje do Apolo; os temas são etiquetas do Apolo com o mesmo nome. Entra com a conta do Apolo (só é preciso uma vez; a palavra-passe não fica guardada).</p>
      <form class="field" id="apForm" autocomplete="on">
        <label for="apEmail">Email do Apolo</label><input class="inp" id="apEmail" type="email" autocomplete="username" value="${esc(AP.email || '')}">
        <label for="apPass">Palavra-passe</label><input class="inp" id="apPass" type="password" autocomplete="current-password">
        <div class="row-btns"><button class="btn" type="submit">Ligar ao Apolo</button></div>
        <p class="err" id="apErr" hidden></p></form>`;
    $('#apForm').addEventListener('submit', async e => {
      e.preventDefault();
      const b = e.target.querySelector('button'); b.disabled = true; b.textContent = 'A ligar…';
      const r = await Z.invoke('apolo:connect', $('#apEmail').value, $('#apPass').value);
      if (!r || !r.ok) { b.disabled = false; b.textContent = 'Ligar ao Apolo'; const er = $('#apErr'); er.textContent = (r && r.error) || 'Não consegui ligar.'; er.hidden = false; return; }
      toast('Tarefas ligadas ao Apolo'); renderApolo(await Z.invoke('apolo:status'));
    });
    return;
  }
  const line = AP.busy ? 'A sincronizar…' : AP.error ? 'Erro: ' + AP.error : AP.last ? `Última sincronização às ${hm(AP.last)}` : 'A preparar a primeira sincronização…';
  box.innerHTML = `<div class="set-row"><span>Ligado ao Apolo de <b>${esc(AP.email || '')}</b></span><span class="hint" style="margin:0">${esc(line)}</span></div>
    <p class="hint">Sincroniza de 2 em 2 minutos e logo a seguir a cada alteração no Zeus. No Apolo, as mudanças aparecem sozinhas (também no telemóvel).</p>
    <div class="row-btns"><button class="btn ghost" type="button" id="apNow">Sincronizar agora</button><button class="btn ghost" type="button" id="apOff">Desligar</button></div>`;
  $('#apNow').addEventListener('click', () => Z.invoke('apolo:now'));
  $('#apOff').addEventListener('click', async e => {
    const b = e.currentTarget;
    if (!b.dataset.confirm) { b.dataset.confirm = '1'; b.textContent = 'Confirmar: desligar do Apolo'; return; }
    await Z.invoke('apolo:disconnect'); renderApolo(await Z.invoke('apolo:status'));
  });
}
Z.on('apolo', renderApolo);
async function installUpdate() {
  const r = await Z.invoke('update:install');
  if (r && !r.ok && r.error) toast(r.error);
}
$('#updBtn').addEventListener('click', installUpdate);
Z.invoke('update:status').then(st => { if (st) { U = st; renderUpdate(); } });

/* ------------------------------------------------------------------ */
/* Arranque                                                             */
/* ------------------------------------------------------------------ */
$('#keyLbl').textContent = KEY;
$('#mosaicBtn').title = `Separadores — mantém ${KEYNAME} premido (ou ⌘E)`;
Z.invoke('ready');
/* Janelas recentes (⌃Tab): manter ⌃, Tab anda, largar abre; ⇧ volta atrás, Esc cancela */
function renderSw() {
  const box = $('#switcher'); if (!sw) { box.hidden = true; return; }
  box.innerHTML = `<div class="sw-panel"><div class="sw-row" style="--cols:${Math.min(5, sw.items.length)}">${sw.items.map((it, i) => {
    const a = it.app && appById(it.app);
    const ic = a ? `<span class="sw-ic app">${appIconInner(a)}</span>` : it.fav ? `<img class="sw-ic" src="${esc(it.fav)}" alt="" onerror="this.style.visibility='hidden'">` : `<span class="sw-ic">${esc((it.sub || it.title || '?').charAt(0).toUpperCase())}</span>`;
    const th = it.thumb ? `<img src="${esc(it.thumb)}" alt="">` : a ? `<span class="sw-big">${appIconInner(a)}</span>` : `<span class="sw-big">${esc((it.sub || '?').charAt(0).toUpperCase())}</span>`;
    return `<button type="button" class="sw-c ${i === sw.sel ? 'on' : ''}" data-sw="${i}"><span class="sw-th">${th}</span><span class="sw-t">${ic}<span class="sw-n">${esc(it.title)}</span></span><span class="sw-s">${esc(i === 0 ? 'Agora · ' + (it.sub || '') : it.sub || '')}</span></button>`;
  }).join('')}</div><div class="sw-hint">Mantém <kbd>⌃</kbd> e carrega em <kbd>Tab</kbd> para andar · <kbd>⇧</kbd> volta atrás · larga para abrir · <kbd>Esc</kbd> cancela</div></div>`;
  box.hidden = false;
}
function swShow() { if (!sw || sw.shown) return; sw.shown = true; clearTimeout(swTimer); showCover(true); renderSw(); }
function swDone(cancel) {
  if (!sw) return;
  const tok = cancel ? null : (sw.items[sw.sel] || {}).tok;
  sw = null; clearTimeout(swTimer); $('#switcher').hidden = true; $('#switcher').innerHTML = '';
  coverShot = null; showCover(false);
  Z.invoke('switcher:done', tok || null);
}
Z.on('switcher', m => {
  if (m.open) {
    if (modal) closeModal();
    sw = { items: m.items, sel: Math.max(0, Math.min(m.items.length - 1, m.sel)), shown: false, t0: Date.now() };
    coverShot = m.bg || '';
    swTimer = setTimeout(swShow, 140);   // um toque rápido salta logo para a anterior, sem mostrar a fila
    return;
  }
  if (!sw) return;
  if (m.step) { sw.sel = (sw.sel + m.step + sw.items.length) % sw.items.length; swShow(); renderSw(); }
  if (m.commit) swDone(false);
});
window.addEventListener('keyup', e => { if (sw && e.key === 'Control') swDone(false); }, true);
window.addEventListener('keydown', e => {
  if (!sw) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); swDone(true); return; }
  if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); swDone(false); return; }
  if (e.key === 'ArrowRight' || (e.key === 'Tab' && !e.shiftKey)) { e.preventDefault(); e.stopPropagation(); sw.sel = (sw.sel + 1) % sw.items.length; swShow(); renderSw(); return; }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); const n = sw.items.length, j = sw.sel + (e.key === 'ArrowDown' ? 5 : -5); if (j >= 0 && j < n) { sw.sel = j; swShow(); renderSw(); } return; }
  if (e.key === 'ArrowLeft' || (e.key === 'Tab' && e.shiftKey)) { e.preventDefault(); e.stopPropagation(); sw.sel = (sw.sel - 1 + sw.items.length) % sw.items.length; swShow(); renderSw(); return; }
  if (e.key !== 'Control' && e.key !== 'Shift' && !e.ctrlKey && Date.now() - sw.t0 > 250) swDone(false);
}, true);
// o ⌃ já foi largado sem o Zeus dar por isso (ex.: largado antes de a interface ter o teclado): o primeiro movimento sem ⌃ abre a escolhida
window.addEventListener('mousemove', e => { if (sw && sw.shown && !e.ctrlKey && Date.now() - sw.t0 > 400 && !e.target.closest('.sw-panel')) swDone(false); }, true);
$('#switcher').addEventListener('mouseover', e => { const c = e.target.closest('[data-sw]'); if (sw && c && +c.dataset.sw !== sw.sel) { sw.sel = +c.dataset.sw; renderSw(); } });
$('#switcher').addEventListener('click', e => { const c = e.target.closest('[data-sw]'); if (!sw) return; if (c) { sw.sel = +c.dataset.sw; swDone(false); } else swDone(true); });

/* ================================================================== */
/* Layout simples (opção): contextos, lateral curta, «Todas», caixa    */
/* de procurar (⌘L ou clicar no título), menu ⋯ e Foco                  */
/* ================================================================== */
const CTX_COL = ['#D85A30', '#7F77DD', '#1D9E75', '#378ADD', '#D4537E', '#BA7517', '#5F5E5A', '#0F6E56'];
function ctxId() { const t = curTab(); return (t && t.space) || ((S.spaces[0] || {}).id); }
const ctxSpace = () => S.spaces.find(x => x.id === ctxId()) || S.spaces[0];
const ctxColor = sp => sp && (sp.color || CTX_COL[Math.max(0, S.spaces.indexOf(sp)) % CTX_COL.length]);
// layout simples: dois contextos fixos (Observador e Pessoal); cada espaço pertence a um deles
const CTX_INFO = { obs: { name: 'Observador', color: '#D85A30', base: 'obs' }, pes: { name: 'Pessoal', color: '#1D9E75', base: 'pes' } };
// os contextos (Observador, Pessoal e os criados pelo João) chegam no estado
function ctxInfoSync() {
  if (!S || !Array.isArray(S.ctxList)) return;
  for (const k of Object.keys(CTX_INFO)) if (!S.ctxList.some(c => c.id === k)) delete CTX_INFO[k];
  S.ctxList.forEach(c => { CTX_INFO[c.id] = { name: c.name, color: c.color, base: c.base, custom: c.custom, n: c.n }; });
}
const ctxKeys = () => (S && Array.isArray(S.ctxList) && S.ctxList.length) ? S.ctxList.map(c => c.id) : ['obs', 'pes'];
const ctxBaseUI = k => (CTX_INFO[k] && CTX_INFO[k].base) || 'obs';
const spKindUI = sp => !sp ? 'obs' : (sp.kind && CTX_INFO[sp.kind]) ? sp.kind : /pessoal|casa|fam[ií]lia|personal|lazer|privad/i.test(sp.name || '') ? 'pes' : 'obs';
const ctxK = () => (S && S.ctx) || 'obs';
const ctxCol = k => { const c = ctxSkinOf(k); return c ? `rgb(${SKIN_CORES[c][2]})` : (CTX_INFO[k] || CTX_INFO.obs).color; };
const ctxObj = () => (S.ctxs && S.ctxs[ctxK()]) || { apps: [], pages: [], feed: null };
function rtSpaces() { return simpleLay() ? S.spaces.filter(x => spKindUI(x) === ctxK()) : S.spaces; }
function renderCtxSeg() {
  const box = $('#ctxSeg'); if (!box) return;
  const k = ctxK(), info = CTX_INFO[k] || CTX_INFO.obs, key = k + (simpleLay() ? 1 : 0) + ctxCol(k) + info.name;
  if (box.dataset.k !== key) {
    box.dataset.k = key;
    box.innerHTML = `<button type="button" class="ctx-pill on" data-ctxpick style="--c:${ctxCol(k)}" title="Mudar de contexto (⌘1, ⌘2…)" aria-haspopup="menu"><i></i><span>${esc(info.name)}</span><svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 4.5l3 3 3-3"/></svg></button>`;
  }
  document.body.style.setProperty('--ctx', ctxCol(k));
  if (CM.open && CM.view === 'list') ctxMenuRender();
}
$('#ctxSeg').addEventListener('click', e => { if (e.target.closest('[data-ctxpick]')) { CM.open ? ctxMenuClose() : ctxMenuOpen(); } });

/* ---------- menu de contextos: escolher, criar e gerir ---------- */
const CTX_SW = ['#D85A30', '#1D9E75', '#D4537E', '#7F77DD', '#378ADD', '#BA7517', '#639922', '#E24B4A', '#0F9AA8', '#888780'];
const CM = { open: false, view: 'list', draft: null, armDel: null };
function ctxMenuEl() { let p = $('#ctxPop'); if (!p) { p = document.createElement('div'); p.id = 'ctxPop'; p.className = 'ctxpop'; p.setAttribute('role', 'menu'); document.body.appendChild(p); } return p; }
function ctxMenuOpen(view) {
  CM.open = true; CM.view = view || 'list'; CM.armDel = null;
  if (typeof closeShare === 'function') closeShare();
  ctxMenuRender();
  coverShot = null; showCover(true);
  Z.invoke('page:snapshot').then(img => { coverShot = img || ''; if (CM.open) showCover(true); });
}
function ctxMenuClose() {
  if (!CM.open) return;
  CM.open = false; const p = $('#ctxPop'); if (p) { p.hidden = true; p.innerHTML = ''; }
  coverShot = null; showCover(false);
}
function ctxGroupHTML(base, label) {
  const ks = ctxKeys().filter(k => ctxBaseUI(k) === base); if (!ks.length) return '';
  const all = ctxKeys();
  return `<div class="cm-gh">${label}</div>` + ks.map(k => { const c = CTX_INFO[k], i = all.indexOf(k); return `<button type="button" class="cm-it ${k === ctxK() ? 'on' : ''}" data-ctxgo="${esc(k)}"><i class="cm-dot" style="background:${ctxCol(k)}"></i><span class="cm-n">${esc(c.name)}</span>${c.n ? `<span class="cm-c">${c.n}</span>` : ''}${i < 9 ? `<kbd>⌘${i + 1}</kbd>` : ''}</button>`; }).join('');
}
function ctxSwatches(cur, attr) { return `<div class="cm-sw">${CTX_SW.map(c => `<button type="button" ${attr}="${c}" class="${c.toLowerCase() === String(cur || '').toLowerCase() ? 'on' : ''}" style="background:${c}" aria-label="Cor"></button>`).join('')}</div>`; }
function ctxMenuRender() {
  const p = ctxMenuEl(); p.hidden = false;
  if (CM.view === 'list') {
    p.innerHTML = ctxGroupHTML('obs', 'Trabalho') + ctxGroupHTML('pes', 'Pessoal')
      + `<div class="cm-sep"></div><button type="button" class="cm-it" data-ctxnew>${ICON.plus}<span class="cm-n">Novo contexto</span></button><button type="button" class="cm-it" data-ctxmanage>${ICON.gear}<span class="cm-n">Gerir contextos…</span></button>`;
  } else if (CM.view === 'new') {
    const d = CM.draft || (CM.draft = { name: '', color: CTX_SW[(ctxKeys().length) % CTX_SW.length], base: ctxBaseUI(ctxK()), from: '' });
    p.innerHTML = `<div class="cm-h"><button type="button" class="cm-back" data-ctxback aria-label="Voltar">‹</button><b>Novo contexto</b></div>
      <label class="cm-f"><span>Nome</span><input id="cmName" maxlength="40" placeholder="Podcast Plus" value="${esc(d.name)}"></label>
      <div class="cm-f"><span>Cor</span>${ctxSwatches(d.color, 'data-cmcol')}</div>
      <div class="cm-f"><span>Conta Google</span><div class="seg cm-seg"><button type="button" data-cmbase="obs" class="${d.base === 'obs' ? 'on' : ''}">Trabalho</button><button type="button" data-cmbase="pes" class="${d.base === 'pes' ? 'on' : ''}">Pessoal</button></div></div>
      <label class="cm-f"><span>Começar com</span><select id="cmFrom"><option value="">Vazio (só Tarefas e Notas)</option>${ctxKeys().map(k => `<option value="${esc(k)}" ${d.from === k ? 'selected' : ''}>As apps e páginas de ${esc(CTX_INFO[k].name)}</option>`).join('')}</select></label>
      <div class="cm-act"><button type="button" class="btn ghost" data-ctxback>Cancelar</button><button type="button" class="btn" data-ctxcreate>Criar</button></div>`;
    setTimeout(() => { const i = $('#cmName'); if (i) i.focus(); }, 30);
  } else {
    p.innerHTML = `<div class="cm-h"><button type="button" class="cm-back" data-ctxback aria-label="Voltar">‹</button><b>Gerir contextos</b></div><div class="cm-man">`
      + ctxKeys().map((k, i, all) => { const c = CTX_INFO[k]; return `<div class="cm-row" data-cmk="${esc(k)}">
        <div class="cm-r1"><i class="cm-dot" style="background:${c.color}"></i><input class="cm-rn" data-cmrename="${esc(k)}" value="${esc(c.name)}" maxlength="40">
          <button type="button" class="cm-ib" data-cmup="${esc(k)}" ${i === 0 ? 'disabled' : ''} title="Subir">↑</button><button type="button" class="cm-ib" data-cmdown="${esc(k)}" ${i === all.length - 1 ? 'disabled' : ''} title="Descer">↓</button>
          ${c.custom ? `<button type="button" class="cm-ib del ${CM.armDel === k ? 'arm' : ''}" data-cmdel="${esc(k)}" title="Apagar este contexto (os separadores passam para ${esc(CTX_INFO[c.base].name)})">${CM.armDel === k ? 'Apagar?' : '✕'}</button>` : ''}</div>
        <div class="cm-r2">${ctxSwatches(c.color, 'data-cmcolk="' + esc(k) + '" data-cmc')}${c.custom ? `<div class="seg cm-seg sm"><button type="button" data-cmbasek="${esc(k)}:obs" class="${c.base === 'obs' ? 'on' : ''}">Trabalho</button><button type="button" data-cmbasek="${esc(k)}:pes" class="${c.base === 'pes' ? 'on' : ''}">Pessoal</button></div>` : ''}</div></div>`; }).join('')
      + `</div><div class="cm-note">A conta (Trabalho ou Pessoal) decide a agenda que aparece no Início.</div>`;
  }
  const b = $('#ctxSeg').getBoundingClientRect();
  p.style.left = Math.max(8, b.left) + 'px'; p.style.top = (b.bottom + 6) + 'px';
}
document.addEventListener('click', async e => {
  if (!CM.open) return;
  const p = $('#ctxPop');
  if (!p || !p.contains(e.target)) { if (!e.target.closest('#ctxSeg')) ctxMenuClose(); return; }
  const g = e.target.closest('[data-ctxgo]'); if (g) { ctxMenuClose(); Z.invoke('ctx:set', g.dataset.ctxgo); return; }
  if (e.target.closest('[data-ctxnew]')) { CM.draft = null; CM.view = 'new'; ctxMenuRender(); return; }
  if (e.target.closest('[data-ctxmanage]')) { CM.view = 'manage'; ctxMenuRender(); return; }
  if (e.target.closest('[data-ctxback]')) { CM.view = 'list'; ctxMenuRender(); return; }
  const d = CM.draft;
  const col = e.target.closest('[data-cmcol]'); if (col && d) { d.name = $('#cmName').value; d.color = col.dataset.cmcol; ctxMenuRender(); return; }
  const bs = e.target.closest('[data-cmbase]'); if (bs && d) { d.name = $('#cmName').value; d.base = bs.dataset.cmbase; ctxMenuRender(); return; }
  if (e.target.closest('[data-ctxcreate]') && d) { ctxCreate(); return; }
  const ck = e.target.closest('[data-cmcolk]'); if (ck) { await Z.invoke('ctx:edit', ck.dataset.cmcolk, { color: ck.dataset.cmc }); return; }
  const bk = e.target.closest('[data-cmbasek]'); if (bk) { const [k, b] = bk.dataset.cmbasek.split(':'); await Z.invoke('ctx:edit', k, { base: b }); return; }
  const mv = e.target.closest('[data-cmup],[data-cmdown]');
  if (mv) { const k = mv.dataset.cmup || mv.dataset.cmdown, ks = ctxKeys(), i = ks.indexOf(k), j = i + (mv.dataset.cmup ? -1 : 1); if (j < 0 || j >= ks.length) return; ks.splice(i, 1); ks.splice(j, 0, k); await Z.invoke('ctx:reorder', ks); return; }
  const del = e.target.closest('[data-cmdel]');
  if (del) { const k = del.dataset.cmdel; if (CM.armDel !== k) { CM.armDel = k; ctxMenuRender(); return; } CM.armDel = null; await Z.invoke('ctx:delete', k); toast('Contexto apagado. Os separadores passaram para ' + (CTX_INFO[ctxBaseUI(k)] || CTX_INFO.obs).name + '.'); return; }
}, true);
document.addEventListener('change', e => { const r = e.target.closest('[data-cmrename]'); if (r && r.value.trim()) Z.invoke('ctx:edit', r.dataset.cmrename, { name: r.value }); if (e.target.id === 'cmFrom' && CM.draft) CM.draft.from = e.target.value; });
document.addEventListener('keydown', e => {
  if (!CM.open) return;
  if (e.key === 'Escape') { e.preventDefault(); ctxMenuClose(); }
  else if (e.key === 'Enter' && e.target.id === 'cmName') { e.preventDefault(); ctxCreate(); }
  else if (e.key === 'Enter' && e.target.closest('[data-cmrename]')) { e.preventDefault(); e.target.blur(); }
}, true);
async function ctxCreate() {
  const d = CM.draft; if (!d) return;
  d.name = ($('#cmName') || {}).value || d.name; d.from = ($('#cmFrom') || {}).value || '';
  if (!d.name.trim()) { const i = $('#cmName'); if (i) { i.focus(); i.classList.add('bad'); } return; }
  const id = await Z.invoke('ctx:create', { name: d.name, color: d.color, base: d.base, from: d.from });
  ctxMenuClose();
  if (id) { Z.invoke('ctx:set', id); toast('Contexto “' + d.name.trim() + '” criado.'); }
}
function renderRailSimple() {
  // as ferramentas do Zeus estão sempre na lateral (nos dois contextos), por baixo das apps do contexto
  const ids = (ctxObj().apps || []).filter(id => { const a = appById(id); return a && !a.hidden && !TOOL_IDS.includes(id); });
  const tools = TOOL_IDS.map(appById).filter(a => a && !a.hidden);
  let h = '<div class="rail-apps" id="railApps">';
  const home = !S.fullApp && !S.openPanel && curTab() && curTab().url === NEWTAB;
  h += `<div class="app-item ${home ? 'on' : ''}"><button class="app-btn" type="button" data-ctxhome aria-label="Início" title="Início — ${esc(CTX_INFO[ctxK()].name)} (⇧⌘H)">${ICON.home}</button><span class="lbl">Início</span></div>`;
  ids.forEach(id => { h += appItemHTML(appById(id)); });
  if (tools.length) { h += '<span class="rail-sep" aria-hidden="true"></span>'; tools.forEach(a => { h += appItemHTML(a).replace('class="app-item ', 'class="app-item tool '); }); }
  h += '<span class="rail-sep" aria-hidden="true"></span>';
  h += `<div class="app-item ${allOpen ? 'on' : ''}"><button class="app-btn" type="button" data-allapps aria-label="Todas as apps" title="Todas as apps">${ICON.grid}</button><span class="lbl">Todas</span></div>`;
  h += `</div><div class="rail-foot"><button class="icon-btn" type="button" data-settings aria-label="Definições" title="Definições (⌘,)">${ICON.gear}</button></div>`;
  const keep = $('#railApps') ? $('#railApps').scrollTop : 0;
  $('#rail').innerHTML = h; $('#railApps').scrollTop = keep;
  tick();
}
function ctxMenu(btn) { const r = btn.getBoundingClientRect(); Z.invoke('ctx:menu', r.left, r.bottom + 4); }
$('#moreBtn').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); Z.invoke('more:menu', r.right - 240, r.bottom + 4); });
$('#focusBtn').addEventListener('click', () => Z.invoke('focus:set', !S.focus));
function moreCmd(what) {
  if (what === 'zoom') openZoomSave();
  else if (what === 'share') { shareOpen ? closeShare() : openShare(); }
  else if (what === 'downloads') { modal === 'downloads' ? closeModal() : openDownloads(); }
  else if (what === 'mosaic') { ov.open ? closeMosaic() : openMosaic(false); }
  else if (what === 'settings') openSettings();
  else if (what === 'allapps') openAll();
  else if (what === 'newctx') {
    openModal('newctx', `${modalHead('Novo contexto')}<form id="ncForm"><p class="hint">Um contexto junta as apps, os separadores e o Início de uma parte da tua vida (ex.: Observador, Podcasts, Pessoal).</p><label class="field"><span class="lab">Nome</span><input id="ncName" maxlength="30" placeholder="Ex.: Rádio" required></label><div class="row-btns"><button class="btn" type="submit">Criar e mudar para ele</button></div></form>`);
    $('#ncForm').addEventListener('submit', async ev => { ev.preventDefault(); const id = await Z.invoke('space:add', $('#ncName').value); closeModal(); if (id) { await Z.invoke('ctx:seed'); Z.invoke('ctx:set', id); } });
  }
}

/* ---------- «Todas as apps» ---------- */
const TOOL_IDS = ['radar', 'zoom', 'orfeu', 'hermes', 'eco', 'futebol'];
function openAll() {
  if (ck) closeCmdk(); closeGroup();
  allOpen = true; railKey = ''; renderRail(); renderAll();
  coverShot = null; showCover(true);
  Z.invoke('page:snapshot').then(img => { if (allOpen) { coverShot = img || ''; showCover(true); } });
  setTimeout(() => { const i = $('#allQ'); if (i) { Z.invoke('ui:focusSelf').then(() => i.focus()); } }, 30);
}
function closeAll() { if (!allOpen) return; allOpen = false; $('#allPop').hidden = true; $('#allPop').innerHTML = ''; coverShot = null; showCover(false); railKey = ''; renderRail(); }
function renderAll() {
  const box = $('#allPop'); if (!allOpen) { box.hidden = true; return; }
  const sp = CTX_INFO[ctxK()], pinned = new Set((ctxObj().apps || []).filter(id => !TOOL_IDS.includes(id)));
  const q = fold(($('#allQ') || {}).value || '');
  const apps = S.apps.filter(a => !a.hidden && (!q || fold(a.name).includes(q)));
  const item = a => TOOL_IDS.includes(a.id) ? `<div class="al-i pinned"><button type="button" class="app-btn" data-allopen="${esc(a.id)}" title="Abrir ${esc(a.name)}">${appIconInner(a)}</button><span class="lbl">${esc(a.name)}</span></div>` : `<div class="al-i ${pinned.has(a.id) ? 'pinned' : ''}"><button type="button" class="app-btn" data-allopen="${esc(a.id)}" title="Abrir ${esc(a.name)}">${appIconInner(a)}</button><span class="lbl">${esc(a.name)}</span><button type="button" class="al-pin" data-allpin="${esc(a.id)}" title="${pinned.has(a.id) ? 'Tirar da lateral de ' : 'Pôr na lateral de '}${esc(sp ? sp.name : '')}">${pinned.has(a.id) ? '−' : '+'}</button></div>`;
  const groups = [
    ['Neste contexto · ' + (sp ? sp.name : ''), apps.filter(a => pinned.has(a.id))],
    ['Outras apps', apps.filter(a => !pinned.has(a.id) && !TOOL_IDS.includes(a.id))],
    ['Ferramentas do Zeus · sempre na lateral', apps.filter(a => TOOL_IDS.includes(a.id))]
  ].filter(g => g[1].length);
  const had = $('#allQ'), val = had ? had.value : '';
  box.innerHTML = `<div class="al-panel"><label class="al-q">${ICON.search || ''}<input id="allQ" placeholder="Procurar uma app…" autocomplete="off" value="${esc(val)}"></label>${groups.map(g => `<div class="al-g">${esc(g[0])}</div><div class="al-grid">${g[1].map(item).join('')}</div>`).join('') || '<p class="hint">Nenhuma app com esse nome.</p>'}<div class="al-foot"><button type="button" class="linkbtn" data-alladd>+ Juntar um site ou app</button><span>O <b>+</b> põe a app na lateral deste contexto; o <b>−</b> tira-a.</span></div></div>`;
  box.hidden = false; tick();
  const i = $('#allQ'); if (had && document.activeElement !== i) { i.focus(); i.setSelectionRange(val.length, val.length); }
}
$('#allPop').addEventListener('input', e => { if (e.target.id === 'allQ') renderAll(); });
$('#allPop').addEventListener('click', async e => {
  const o = e.target.closest('[data-allopen]'), p = e.target.closest('[data-allpin]');
  if (p) { e.stopPropagation(); await Z.invoke('ctx:pin', ctxK(), p.dataset.allpin, !(ctxObj().apps || []).includes(p.dataset.allpin)); return; }
  if (o) { closeAll(); Z.invoke('app:open', o.dataset.allopen); return; }
  if (e.target.closest('[data-alladd]')) { closeAll(); openAddApp(); return; }
  if (!e.target.closest('.al-panel')) closeAll();
});
$('#allPop').addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeAll(); Z.invoke('ui:focusPage'); } if (e.key === 'Enter') { const b = $('#allPop [data-allopen]'); if (b) b.click(); } });

/* ---------- caixa de procurar (⌘L, ou clicar no título) ---------- */
const ACTIONS = () => [
  ...ctxKeys().map((k, i) => ({ t: 'Mudar para ' + CTX_INFO[k].name, k: i < 9 ? '⌘' + (i + 1) : '', ic: `<i class="dot" style="background:${CTX_INFO[k].color}"></i>`, run: () => Z.invoke('ctx:set', k), hide: k === ctxK() })),
  { t: 'Separador novo', k: '⌘T', ic: ICON.plus, run: () => Z.invoke('tab:new', {}) },
  { t: 'Nova tarefa', ic: '✓', run: () => Z.invoke('app:open', 'tarefas') },
  { t: 'Notas', ic: '¶', run: () => Z.invoke('app:open', 'notas') },
  { t: S.focus ? 'Sair do Foco' : 'Foco — só a página', k: '⌘.', ic: '◎', run: () => Z.invoke('focus:set', !S.focus) },
  { t: 'Ver todos os separadores', k: '⌘E', ic: ICON.grid, run: () => openMosaic(false) },
  { t: 'Todas as apps', ic: ICON.grid, run: () => openAll() },
  { t: 'Definições', k: '⌘,', ic: ICON.gear, run: () => openSettings() }
].filter(a => !a.hide);
const looksURL = q => /^(https?:\/\/)?[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(q) || /^localhost/.test(q);
// o endereço da página atual (separador ou app em página inteira)
function curURL() { if (S.fullApp) return S.fullAppURL || ''; const t = curTab(); return t && t.url !== NEWTAB && !/^zeus:/.test(t.url || '') ? t.url : ''; }
function openCmdk() {
  if (ck && ck.home) closeCmdk();
  if (ck) return;
  if (allOpen) closeAll(); closeGroup(); if (ov.open) closeMosaic();
  const url = curURL();
  ck = { q: url, url, items: [], sel: 0, seq: 0, ext: null };
  $('#cmdk').innerHTML = `<div class="ck-panel"><label class="ck-in">${ICON.search || ''}<input id="ckIn" placeholder="Procurar ou ir para… separadores, apps, notas, tarefas, sites" autocomplete="off" spellcheck="false" value="${esc(url)}">${url ? '<button type="button" class="ck-copy" data-ckcopy title="Copiar o endereço desta página (⌘C)">Copiar</button>' : ''}<kbd>Esc</kbd></label><div class="ck-list" id="ckList"></div><div class="ck-foot">↑↓ escolher · Enter abrir · Esc fechar${url ? ' · ⌘C copiar o endereço' : ''}</div></div>`;
  $('#cmdk').hidden = false;
  coverShot = null; showCover(true);
  Z.invoke('page:snapshot').then(img => { if (ck) { coverShot = img || ''; showCover(true); } });
  Z.invoke('ui:focusSelf').then(() => { const i = $('#ckIn'); if (i) { i.focus(); i.select(); } });
  ckRun();
}
function closeCmdk(stay) {
  if (!ck) return;
  if (ck.home) { ck = null; const l = $('#hsList'); if (l) { l.hidden = true; l.innerHTML = ''; } return; }
  ck = null;
  $('#cmdk').hidden = true; $('#cmdk').innerHTML = '';
  coverShot = null; showCover(false);
  if (!stay) Z.invoke('ui:focusPage');
}
function ckRun() {
  if (!ck) return;
  const q = (ck.url && ck.q === ck.url ? '' : ck.q).trim(), f = fold(q), hit = x => !f || fold(x).includes(f);
  const tabIc = t => t.favicon ? `<img src="${esc(t.favicon)}" alt="" onerror="this.style.visibility='hidden'">` : '·';
  const spName = id => (S.spaces.find(x => x.id === id) || {}).name || '';
  const it = [];
  const tabs = (q ? S.tabs.filter(t => t.url !== NEWTAB && hit(t.title + ' ' + t.url)) : S.mru.map(id => S.tabs.find(t => t.id === id)).filter(t => t && t.url !== NEWTAB && t.id !== S.currentId)).slice(0, q ? 6 : 5);
  tabs.forEach(t => it.push({ g: q ? 'Separadores' : 'Recentes', t: t.title, s: t.space !== ctxId() ? spName(t.space) : '', ic: tabIc(t), run: () => Z.invoke('tab:open', t.id) }));
  if (q) S.apps.filter(a => !a.hidden && hit(a.name)).slice(0, 5).forEach(a => it.push({ g: 'Apps', t: a.name, ic: `<span class="ck-app">${appIconInner(a)}</span>`, run: () => Z.invoke('app:open', a.id) }));
  if (ck.ext && ck.ext.q === q) {
    ck.ext.notes.forEach(n => it.push({ g: 'Notas', t: n.title, s: n.folder, ic: '¶', run: () => Z.invoke('cmdk:openNote', n.id) }));
    ck.ext.tasks.forEach(t => it.push({ g: 'Tarefas', t: t.title, s: t.due ? 'para ' + t.due.split('-').reverse().slice(0, 2).join('/') : '', ic: '✓', run: () => Z.invoke('cmdk:openTask', t.id) }));
    ck.ext.hist.filter(h => !tabs.some(t => t.url === h.url)).slice(0, 4).forEach(h => it.push({ g: 'Sites', t: h.title || h.url, s: (h.url || '').replace(/^https?:\/\/(www\.)?/, '').slice(0, 60), ic: '↗', run: () => Z.invoke('navigate', h.url) }));
  }
  ACTIONS().filter(a => hit(a.t)).slice(0, q ? 4 : 8).forEach(a => it.push({ g: 'Ações', t: a.t, k: a.k, ic: a.ic, run: a.run }));
  if (q) {
    // Enter sem escolher nada = pesquisa no motor de busca predefinido (ou abre o endereço, se for um endereço); o resto escolhe-se com as setas ou o rato
    it.unshift({ g: 'Pesquisar', t: 'Pesquisar na web: «' + q + '»', ic: ICON.search || '⌕', run: () => Z.invoke('navigate', q) });
    if (looksURL(q)) it.unshift({ g: 'Ir para', t: q, ic: '↗', run: () => Z.invoke('navigate', q) });
    it.push({ g: 'Mais', t: 'Perguntar ao Claude: «' + q + '»', ic: '✦', run: () => Z.invoke('claude:ask', q) });
  }
  ck.items = it; ck.sel = Math.min(ck.sel, Math.max(0, it.length - 1));
  let last = '', h = '';
  it.forEach((x, i) => { if (x.g !== last) { h += `<div class="ck-g">${esc(x.g)}</div>`; last = x.g; } h += `<button type="button" class="ck-r ${i === ck.sel ? 'on' : ''}" data-ck="${i}"><span class="ck-ic">${x.ic || ''}</span><span class="ck-t">${esc(x.t)}</span>${x.s ? `<span class="ck-s">${esc(x.s)}</span>` : ''}${x.k ? `<kbd>${esc(x.k)}</kbd>` : ''}</button>`; });
  const listEl = ck.home ? $('#hsList') : $('#ckList'); if (!listEl) { ck = null; return; }
  listEl.innerHTML = h || '<p class="hint" style="padding:10px 12px">Nada encontrado.</p>';
  if (ck.home) listEl.hidden = !q;
  const on = listEl.querySelector('.ck-r.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  if (q.length >= 2 && (!ck.ext || ck.ext.q !== q)) {
    const seq = ++ck.seq;
    Z.invoke('cmdk:search', q).then(r => { if (ck && ck.seq === seq && ck.q.trim() === q) { ck.ext = Object.assign({ q }, r); ckRun(); } });
  }
}
function ckGo(i) { if (!ck) return; const x = ck.items[i]; closeCmdk(true); if (x) x.run(); }
$('#cmdk').addEventListener('input', e => { if (e.target.id === 'ckIn' && ck) { ck.q = e.target.value; ck.sel = 0; ckRun(); } });
$('#cmdk').addEventListener('keydown', e => {
  if (!ck) return;
  if (e.key === 'Escape') { e.preventDefault(); closeCmdk(); return; }
  // ⌘C com o endereço ainda por mexer (ou sem nada selecionado): copia o endereço da página
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'c' && ck.url && ck.q === ck.url) { const i = e.target; if (i.selectionStart === i.selectionEnd || (i.selectionStart === 0 && i.selectionEnd === i.value.length)) { e.preventDefault(); Z.invoke('url:copy', ck.url).then(() => { toast('Endereço copiado'); closeCmdk(); }); return; } }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = ck.items.length; if (!n) return; ck.sel = (ck.sel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; ckRun(); return; }
  if (e.key === 'Enter' && ck.url && ck.q === ck.url) { e.preventDefault(); closeCmdk(); return; }
  if (e.key === 'Enter') { e.preventDefault(); ckGo(ck.sel); }
});
$('#cmdk').addEventListener('mousemove', e => { const r = e.target.closest('[data-ck]'); if (ck && r && +r.dataset.ck !== ck.sel) { ck.sel = +r.dataset.ck; $('#ckList').querySelectorAll('.ck-r').forEach((b, i) => b.classList.toggle('on', i === ck.sel)); } });
$('#cmdk').addEventListener('click', e => { if (e.target.closest('[data-ckcopy]')) { e.preventDefault(); const u = ck && ck.url; if (u) Z.invoke('url:copy', u).then(() => { toast('Endereço copiado'); closeCmdk(); }); return; } const r = e.target.closest('[data-ck]'); if (r) { ckGo(+r.dataset.ck); return; } if (!e.target.closest('.ck-panel')) closeCmdk(); });
/* ---------- Início do layout simples (por contexto) ---------- */
function greet() { const h = new Date().getHours(); return h < 6 ? 'Boa noite' : h < 13 ? 'Bom dia' : h < 20 ? 'Boa tarde' : 'Boa noite'; }
function newtabSimpleHTML() {
  const k = ctxK(), c = { name: CTX_INFO[k].name, color: ctxCol(k) };
  return `<div class="nt nts" style="--cc:${c.color}">
    <div class="nts-head"><div><div class="nts-hi">${greet()}, João</div><div class="nts-sub"><i class="dot" style="background:${c.color}"></i>${esc(c.name)} · <span data-dlong></span></div></div><div class="wx nts-wx" id="wxNow" title="Ver a previsão"></div></div>
    <div id="wxFc" class="nts-fc" hidden></div>
    <form class="nts-search" id="hsForm" autocomplete="off">${ICON.search || ''}<input id="hsIn" type="text" placeholder="Procurar tudo — separadores, apps, notas, tarefas, sites ou a web" aria-label="Procurar tudo" spellcheck="false"><kbd>⌘L</kbd><div class="hs-list ck-list" id="hsList" hidden></div></form>
    <div class="section"><div class="nts-sh"><span class="lbl-mono">Páginas principais</span><button class="linkbtn" type="button" data-pgedit>${ntsEdit ? 'Concluído' : 'Editar'}</button></div><div class="pages ${ntsEdit ? 'editing' : ''}" id="ctxPages"></div></div>
    <div class="today" id="today"></div>
    <div class="section"><div class="nts-sh"><span class="lbl-mono">Espaços</span></div><div class="spc" id="ctxSpaces"></div></div>
  </div>`;
}
let ntsEdit = false, ntsKey = '', spcKey = '', spcOpen = null, spcEditing = null;
function fillSimpleHome() {
  const box = $('#ctxPages'); if (!box) return;
  const pages = ctxObj().pages || [];
  const key = JSON.stringify([ctxK(), pages, ntsEdit]);
  if (key !== ntsKey || !box.childElementCount) {
    ntsKey = key;
    box.classList.toggle('editing', ntsEdit);
    box.innerHTML = pages.map((p, i) => `<div class="pg" draggable="${ntsEdit}" data-pgi="${i}"><button type="button" class="pg-b" data-go="${esc(p.url)}" title="${esc(p.url)}"><span class="pg-ic">${p.favicon ? `<img src="${esc(p.favicon)}" alt="">` : esc((p.title || '?').charAt(0).toUpperCase())}</span><em>${esc(p.title)}</em></button>${ntsEdit ? `<button type="button" class="pg-x" data-pgdel="${i}" title="Tirar">×</button>` : ''}</div>`).join('')
      + `<div class="pg add"><button type="button" class="pg-b" data-pgadd title="Juntar uma página"><span class="pg-ic">+</span><em>Juntar</em></button></div>`;
  }
  fillSpaces();
}
function ntsSave(pages) { return Z.invoke('ctx:pages', ctxK(), pages); }
function openPageAdd() {
  openModal('pgadd', `${modalHead('Juntar uma página — ' + esc(CTX_INFO[ctxK()].name))}<form id="pgForm"><label class="field"><span class="lab">Nome</span><input class="inp" id="pgName" maxlength="40" placeholder="Ex.: Sapo"></label><label class="field"><span class="lab">Endereço</span><input class="inp" id="pgUrl" placeholder="Ex.: sapo.pt" required spellcheck="false"></label><p class="hint">Aparece nas páginas principais do Início de ${esc(CTX_INFO[ctxK()].name)}. O ícone vem do próprio site.</p><div class="row-btns"><button class="btn" type="submit">Juntar</button></div></form>`);
  const t = curTab();
  setTimeout(() => { const u = $('#pgUrl'); if (u) { $('#pgName').focus(); } }, 30);
  $('#pgForm').addEventListener('submit', async ev => {
    ev.preventDefault();
    const url = $('#pgUrl').value.trim(); if (!url) return;
    const title = $('#pgName').value.trim() || url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
    await ntsSave([...(ctxObj().pages || []), { title, url }]); closeModal();
  });
}
$('#pageSlot').addEventListener('click', async e => {
  if (!$('#ctxPages')) return;
  if (e.target.closest('[data-pgedit]')) { ntsEdit = !ntsEdit; e.target.closest('[data-pgedit]').textContent = ntsEdit ? 'Concluído' : 'Editar'; fillSimpleHome(); return; }
  if (e.target.closest('[data-pgadd]')) { openPageAdd(); return; }
  const d = e.target.closest('[data-pgdel]'); if (d) { const pages = (ctxObj().pages || []).slice(); pages.splice(+d.dataset.pgdel, 1); ntsSave(pages); return; }
  const o = e.target.closest('[data-tabopen]'); if (o) { Z.invoke('tab:open', +o.dataset.tabopen); return; }
  if (e.target.closest('#wxNow') && !e.target.closest('[data-city]')) { const f = $('#wxFc'); if (f) f.hidden = !f.hidden; return; }
  const r = e.target.closest('#hsList [data-ck]'); if (r) { ckGo(+r.dataset.ck); return; }
}, true);
// arrastar para reordenar as páginas principais (em «Editar»)
let pgDrag = -1;
$('#pageSlot').addEventListener('dragstart', e => { const g = e.target.closest && e.target.closest('.pages.editing .pg[data-pgi]'); if (!g) return; pgDrag = +g.dataset.pgi; e.dataTransfer.effectAllowed = 'move'; });
$('#pageSlot').addEventListener('dragover', e => { if (pgDrag >= 0 && e.target.closest('.pages .pg')) e.preventDefault(); });
$('#pageSlot').addEventListener('drop', e => {
  const g = e.target.closest('.pages .pg'); if (pgDrag < 0 || !g) return; e.preventDefault();
  const pages = (ctxObj().pages || []).slice(); const to = g.dataset.pgi != null ? +g.dataset.pgi : pages.length - 1;
  const [m] = pages.splice(pgDrag, 1); pages.splice(to, 0, m); pgDrag = -1; ntsSave(pages);
});
$('#pageSlot').addEventListener('dragend', () => { pgDrag = -1; });
// a caixa grande: escreve-se e aparecem os resultados por baixo (os mesmos da caixa ⌘L)
$('#pageSlot').addEventListener('input', e => {
  if (e.target.id !== 'hsIn') return;
  if (!ck) ck = { q: '', items: [], sel: 0, seq: 0, ext: null, home: true };
  if (!ck.home) return;
  ck.q = e.target.value; ck.sel = 0;
  if (!ck.q.trim()) { closeCmdk(); return; }
  ckRun();
});
$('#pageSlot').addEventListener('keydown', e => {
  if (e.target.id !== 'hsIn') return;
  if (e.key === 'Escape') { e.preventDefault(); e.target.value = ''; closeCmdk(); return; }
  if (!ck || !ck.home) { if (e.key === 'Enter') { e.preventDefault(); const v = e.target.value.trim(); if (v) Z.invoke('navigate', v); } return; }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = ck.items.length; if (!n) return; ck.sel = (ck.sel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; ckRun(); return; }
  if (e.key === 'Enter') { e.preventDefault(); ckGo(ck.sel); }
});
$('#pageSlot').addEventListener('submit', e => { if (e.target.id === 'hsForm') e.preventDefault(); }, true);
$('#pageSlot').addEventListener('mousemove', e => { const r = e.target.closest('#hsList [data-ck]'); if (ck && ck.home && r && +r.dataset.ck !== ck.sel) { ck.sel = +r.dataset.ck; $('#hsList').querySelectorAll('.ck-r').forEach((b, i) => b.classList.toggle('on', i === ck.sel)); } });
$('#pageSlot').addEventListener('focusout', e => { if (e.target.id === 'hsIn') setTimeout(() => { if (ck && ck.home && document.activeElement !== $('#hsIn')) closeCmdk(); }, 150); });
document.addEventListener('change', e => { const f = e.target.closest && e.target.closest('[data-ctxfeed]'); if (f) { Z.invoke('ctx:feed', f.dataset.ctxfeed, f.value).then(() => setTimeout(renderToday, 200)); toast('Conta de ' + CTX_INFO[f.dataset.ctxfeed].name + ' guardada'); } });
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('#setCtx [data-todaysetup]')) { openHomeSetup(); return; }
  const sk = e.target.closest && e.target.closest('[data-ctxskin]');
  if (sk) {
    const [k, cor] = sk.dataset.ctxskin.split(':');
    sk.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === sk));
    if (S.ctxs && S.ctxs[k]) { S.ctxs[k].skin = cor || null; applyTheme(); renderCtxSeg(); }
    Z.invoke('ctx:skin', k, cor || null);
    return;
  }
  const b = e.target.closest && e.target.closest('[data-spkind]'); if (!b) return;
  const [id, k] = b.dataset.spkind.split(':');
  b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  Z.invoke('space:kind', id, k);
});
// os espaços deste contexto: um retângulo por espaço; ao carregar, abre a lista dos sites desse espaço
const spTabs = id => S.tabs.filter(t => t.space === id && t.url !== NEWTAB);
// os espaços que se veem no Início: os de todos os contextos da mesma conta (Trabalho ou Pessoal), menos os «contentores» dos contextos criados
const spShared = sp => !sp.holder && ctxBaseUI(spKindUI(sp)) === ctxBaseUI(ctxK());
function fillSpaces() {
  const box = $('#ctxSpaces'); if (!box) return;
  const sps = S.spaces.filter(spShared);
  if (spcOpen && !sps.some(sp => sp.id === spcOpen)) spcOpen = null;
  const openSet = new Set(S.tabs.filter(t => spKindUI(S.spaces.find(x => x.id === t.space)) === ctxK()).map(t => lkKey(t.url)));
  const key = JSON.stringify([sps.map(sp => [sp.id, sp.name, sp.links || []]), [...openSet], spcOpen, spDelArm]);
  if ((key === spcKey && box.childElementCount) || spcEditing || spDrag) return; spcKey = key;
  const ico = (l, cls) => l.favicon ? `<img src="${esc(l.favicon)}" alt="">` : `<span class="${cls}">${esc((l.title || hostOf(l.url) || '?').charAt(0).toUpperCase())}</span>`;
  box.innerHTML = sps.map(sp => {
    const links = sp.links || [], col = ctxColor(sp), nOpen = links.filter(l => openSet.has(lkKey(l.url))).length;
    const favs = links.slice(0, 7).map(l => ico(l, 'spc-l')).join('') + (links.length > 7 ? `<span class="spc-more">+${links.length - 7}</span>` : '');
    return `<div class="spc-w ${spcOpen === sp.id ? 'open' : ''}" data-spw="${esc(sp.id)}" draggable="true"><button type="button" class="spc-c" data-spopen="${esc(sp.id)}" style="--sc:${col}" title="Ver os links · arrastar para mudar a ordem"><span class="spc-top"><b><i style="background:${col}"></i><span class="spc-nm">${esc(sp.name)}</span><span class="spc-ren" data-sprename="${esc(sp.id)}" role="button" title="Mudar o nome"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></span>${sps.length > 1 ? `<span class="spc-ren spc-del ${spDelArm === sp.id ? 'arm' : ''}" data-spdel="${esc(sp.id)}" role="button" title="${spDelArm === sp.id ? 'Carrega outra vez para apagar' : 'Apagar o espaço'}">${spDelArm === sp.id ? 'Apagar?' : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>'}</span>` : ''}</b><span>${links.length} ${links.length === 1 ? 'link' : 'links'}${nOpen ? ` · ${nOpen} ${nOpen === 1 ? 'aberto' : 'abertos'}` : ''}</span></span><span class="spc-favs">${favs || '<em>sem links</em>'}</span></button></div>`;
  }).join('') + `<div class="spc-w"><button type="button" class="spc-c add" data-spadd><span class="spc-top"><b>+ Espaço novo</b></span><span class="spc-favs"><em>${ctxBaseUI(ctxK()) === 'pes' ? 'em Pessoal' : 'em Trabalho'}</em></span></button></div>`;
  // o menu do espaço aberto: um quadrado por link (abre-o; se já está aberto, vai para ele)
  const osp = spcOpen && sps.find(x => x.id === spcOpen);
  if (osp) {
    const links = osp.links || [];
    const pop = document.createElement('div');
    pop.className = 'spc-pop'; pop.setAttribute('role', 'menu');
    pop.innerHTML = `<div class="spc-ph"><b><i style="background:${ctxColor(osp)}"></i>${esc(osp.name)}</b><span>${links.length} ${links.length === 1 ? 'link' : 'links'} · carrega para abrir</span>${links.length ? `<button type="button" class="linkbtn" data-lkall="${esc(osp.id)}" style="margin-left:auto">Abrir todos</button>` : ''}</div><div class="spc-tiles">${links.map((l, i) => { const on = openSet.has(lkKey(l.url)); return `<div class="spc-tw" draggable="true" data-lki="${i}"><button type="button" class="spc-tile ${on ? 'on' : ''}" data-lkopen="${i}" title="${esc(l.title)}\n${esc(l.url)}"><span class="spc-ti">${ico(l, '')}</span><b>${esc(l.title)}</b><small>${on ? '<i class="spc-dot"></i>aberto' : esc(hostOf(l.url))}</small></button><button type="button" class="spc-x" data-lkdel="${i}" title="Tirar do espaço">×</button></div>`; }).join('')}<button type="button" class="spc-tile add" data-lkadd="${esc(osp.id)}" title="Juntar um link a este espaço"><span class="spc-ti">+</span><b>Juntar link</b><small>nome e endereço</small></button></div>`;
    box.appendChild(pop);
    const w = box.querySelector(`[data-spw="${CSS.escape(osp.id)}"]`);
    if (w) pop.style.top = (w.offsetTop + w.offsetHeight + 8) + 'px';
  }
}
let spDelArm = null, spDelT = null;
$('#pageSlot').addEventListener('click', async e => {
  const d = e.target.closest('#ctxSpaces [data-spdel]'); if (!d) return;
  e.stopPropagation(); e.preventDefault();
  const id = d.dataset.spdel;
  if (spDelArm !== id) { spDelArm = id; spcOpen = null; fillSpaces(); clearTimeout(spDelT); spDelT = setTimeout(() => { spDelArm = null; fillSpaces(); }, 3500); return; }
  spDelArm = null; clearTimeout(spDelT);
  const sp = S.spaces.find(x => x.id === id), n = spTabs(id).length;
  const ok = await Z.invoke('space:remove', id);
  if (ok === false) { toast('Cada contexto precisa de pelo menos um espaço'); fillSpaces(); return; }
  if (sp) toast(`Espaço «${sp.name}» apagado${n ? ` — os ${n} separadores abertos passaram para outro espaço` : ''}`);
}, true);
const lkKey = u => String(u || '').replace(/#.*$/, '').replace(/\/$/, '');
const spLinks = id => ((S.spaces.find(x => x.id === id) || {}).links || []).slice();
function openLinkAdd(spId) {
  const sp = S.spaces.find(x => x.id === spId); if (!sp) return;
  const have = new Set((sp.links || []).map(l => lkKey(l.url)));
  const ids = new Set(rtSpaces().map(x => x.id));
  const sugg = S.tabs.filter(t => ids.has(t.space) && /^https?:/.test(t.url || '') && !have.has(lkKey(t.url))).slice(0, 12);
  openModal('lkadd', `${modalHead('Juntar link — ' + esc(sp.name))}<form id="lkForm"><label class="field"><span class="lab">Nome</span><input class="inp" id="lkName" maxlength="80" placeholder="Ex.: Grelha da manhã"></label><label class="field"><span class="lab">Endereço</span><input class="inp" id="lkUrl" placeholder="Ex.: observador.pt/programas" required spellcheck="false"></label>${sugg.length ? `<p class="hint" style="margin-top:12px">Ou junta um dos separadores abertos:</p><div class="lk-sugg">${sugg.map(t => `<button type="button" class="chip" data-lksug="${t.id}" title="${esc(t.url)}">${t.favicon ? `<img src="${esc(t.favicon)}" alt="">` : ''}${esc(t.title || hostOf(t.url))}</button>`).join('')}</div>` : ''}<div class="row-btns"><button class="btn" type="submit">Juntar</button></div></form>`);
  setTimeout(() => { const n = $('#lkName'); if (n) n.focus(); }, 30);
  const add = async l => { await Z.invoke('space:links', spId, [...spLinks(spId), l]); };
  $('#lkForm').addEventListener('submit', async ev => {
    ev.preventDefault(); const url = $('#lkUrl').value.trim(); if (!url) return;
    await add({ title: $('#lkName').value.trim(), url }); closeModal();
  });
  $('#lkForm').addEventListener('click', async ev => {
    const b = ev.target.closest('[data-lksug]'); if (!b) return;
    const t = S.tabs.find(x => x.id === +b.dataset.lksug); if (!t) return;
    await add({ title: t.title, url: t.url, favicon: t.favicon }); b.remove(); toast('Juntado a ' + sp.name);
  });
}
$('#pageSlot').addEventListener('click', e => {
  if (!$('#ctxSpaces')) return;
  const sid = spcOpen;
  const o = e.target.closest('[data-lkopen]');
  if (o && sid) { e.stopPropagation(); const l = spLinks(sid)[+o.dataset.lkopen]; if (l) { spcOpen = null; Z.invoke('link:open', l.url, sid); } return; }
  const d = e.target.closest('[data-lkdel]');
  if (d && sid) { e.stopPropagation(); const ls = spLinks(sid); ls.splice(+d.dataset.lkdel, 1); Z.invoke('space:links', sid, ls); return; }
  const a = e.target.closest('[data-lkadd]');
  if (a) { e.stopPropagation(); openLinkAdd(a.dataset.lkadd); return; }
  const all = e.target.closest('[data-lkall]');
  if (all) { e.stopPropagation(); const ls = spLinks(all.dataset.lkall); spcOpen = null; ls.forEach(l => Z.invoke('link:open', l.url, all.dataset.lkall)); return; }
}, true);
// arrastar para mudar a ordem dos links dentro do menu do espaço
let lkDrag = -1;
$('#pageSlot').addEventListener('dragstart', e => { const t = e.target.closest && e.target.closest('.spc-pop [data-lki]'); if (!t) return; e.stopPropagation(); lkDrag = +t.dataset.lki; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'lk'); }, true);
$('#pageSlot').addEventListener('dragover', e => { if (lkDrag >= 0 && e.target.closest('.spc-pop [data-lki]')) { e.preventDefault(); e.stopPropagation(); } }, true);
$('#pageSlot').addEventListener('drop', e => {
  if (lkDrag < 0) return; const t = e.target.closest('.spc-pop [data-lki]'); e.preventDefault(); e.stopPropagation();
  const from = lkDrag; lkDrag = -1; if (!t || !spcOpen) return;
  const ls = spLinks(spcOpen); const [m] = ls.splice(from, 1); ls.splice(+t.dataset.lki, 0, m); Z.invoke('space:links', spcOpen, ls);
}, true);
$('#pageSlot').addEventListener('dragend', () => { lkDrag = -1; }, true);
$('#pageSlot').addEventListener('click', e => {
  if (!$('#ctxSpaces')) return;
  const o = e.target.closest('[data-spopen]');
  if (o) { spcOpen = spcOpen === o.dataset.spopen ? null : o.dataset.spopen; fillSpaces(); return; }
  const n = e.target.closest('[data-spnew]');
  if (n) { spcOpen = null; Z.invoke('tab:new', { space: n.dataset.spnew }); return; }
  if (e.target.closest('[data-spadd]')) {
    openModal('spadd', `${modalHead('Espaço novo — ' + esc(CTX_INFO[ctxK()].name))}<form id="spaForm"><label class="field"><span class="lab">Nome</span><input class="inp" id="spaName" maxlength="30" placeholder="Ex.: Podcasts" required></label><div class="row-btns"><button class="btn" type="submit">Criar</button></div></form>`);
    setTimeout(() => { const i = $('#spaName'); if (i) i.focus(); }, 30);
    $('#spaForm').addEventListener('submit', async ev => { ev.preventDefault(); await Z.invoke('space:add', $('#spaName').value); closeModal(); });
    return;
  }
  if (spcOpen && !e.target.closest('.spc-pop')) { spcOpen = null; fillSpaces(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && spcOpen && $('#ctxSpaces')) { spcOpen = null; fillSpaces(); } });
// «Fechar todos» na barra dos separadores (layout simples): primeiro clique arma, segundo fecha
RT.addEventListener('click', async e => {
  const b = e.target.closest('[data-closeall]'); if (!b) return;
  e.stopPropagation();
  if (!rtCloseArm) { rtCloseArm = true; renderRight(); clearTimeout(rtCloseT); rtCloseT = setTimeout(() => { rtCloseArm = false; renderRight(); }, 3500); return; }
  rtCloseArm = false; clearTimeout(rtCloseT);
  const n = await Z.invoke('tabs:closeCtx', ctxK());
  toast(`${n} ${n === 1 ? 'separador fechado' : 'separadores fechados'} — ⇧⌘T reabre`);
}, true);
// espaços no Início: mudar o nome (lápis ou duplo clique no nome) e arrastar para mudar a ordem
function spRename(id) {
  const w = $(`#ctxSpaces [data-spw="${CSS.escape(id)}"]`); if (!w) return;
  const sp = S.spaces.find(x => x.id === id); if (!sp) return;
  const nm = w.querySelector('.spc-nm'); if (!nm || nm.querySelector('input')) return;
  spcEditing = id;
  nm.innerHTML = `<input class="spc-in" maxlength="30" value="${esc(sp.name)}" aria-label="Nome do espaço">`;
  const i = nm.querySelector('input'); i.focus(); i.select();
  let done = false;
  const fin = save => { if (done) return; done = true; spcEditing = null; const v = i.value.trim(); if (save && v && v !== sp.name) Z.invoke('space:rename', id, v); spcKey = ''; fillSpaces(); };
  i.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); fin(true); } if (ev.key === 'Escape') { ev.preventDefault(); fin(false); } });
  i.addEventListener('blur', () => fin(true));
  i.addEventListener('click', ev => ev.stopPropagation());
}
$('#pageSlot').addEventListener('click', e => {
  const r = e.target.closest('#ctxSpaces [data-sprename]'); if (!r) return;
  e.stopPropagation(); e.preventDefault(); spRename(r.dataset.sprename);
}, true);
$('#pageSlot').addEventListener('dblclick', e => { const n = e.target.closest('#ctxSpaces .spc-nm'); if (n) { const w = n.closest('[data-spw]'); spcOpen = null; spRename(w.dataset.spw); } });
let spDrag = null;
$('#pageSlot').addEventListener('dragstart', e => {
  const w = e.target.closest && e.target.closest('#ctxSpaces [data-spw]'); if (!w || spcEditing) return;
  spDrag = w.dataset.spw; spcOpen = null; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', spDrag);
  setTimeout(() => w.classList.add('dragging'), 0);
});
$('#pageSlot').addEventListener('dragover', e => {
  if (!spDrag) return; const w = e.target.closest('#ctxSpaces [data-spw]'); if (!w) return;
  e.preventDefault();
  $('#ctxSpaces').querySelectorAll('.drop-l,.drop-r').forEach(x => x.classList.remove('drop-l', 'drop-r'));
  if (w.dataset.spw !== spDrag) { const r = w.getBoundingClientRect(); w.classList.add(e.clientX < r.left + r.width / 2 ? 'drop-l' : 'drop-r'); }
});
$('#pageSlot').addEventListener('drop', e => {
  if (!spDrag) return; const w = e.target.closest('#ctxSpaces [data-spw]'); e.preventDefault();
  const from = spDrag; spDrag = null;
  if (!w || w.dataset.spw === from) { spcKey = ''; fillSpaces(); return; }
  const r = w.getBoundingClientRect(), after = e.clientX >= r.left + r.width / 2;
  const mine = S.spaces.filter(spShared).map(sp => sp.id).filter(id => id !== from);
  let i = mine.indexOf(w.dataset.spw); if (after) i += 1; mine.splice(i, 0, from);
  // a ordem dos espaços do outro contexto não muda: os deste ocupam os mesmos lugares, pela nova ordem
  let j = 0; const all = S.spaces.map(sp => spShared(sp) ? mine[j++] : sp.id);
  spcKey = ''; Z.invoke('space:reorder', all);
});
$('#pageSlot').addEventListener('dragend', () => { if (spDrag) { spDrag = null; } const b = $('#ctxSpaces'); if (b) b.querySelectorAll('.dragging,.drop-l,.drop-r').forEach(x => x.classList.remove('dragging', 'drop-l', 'drop-r')); });
})();
