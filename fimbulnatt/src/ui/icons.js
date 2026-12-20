// Vektor-ikoner (24x24) for våpen, egenskaper, gjenstander og ferdigheter. Tegnet i spillets stil.
const P = {
  // våpen
  sverd: '<path d="M20.6 2.6l.8.8-8.9 11.1-2.6-2.6z"/><path d="M8.4 11.7l3.9 3.9-1.6 1.6-3.9-3.9z"/><path d="M6.2 15.2l2.6 2.6-3.6 3.6a1.2 1.2 0 0 1-1.7-1.7z"/>',
  oks: '<path d="M11 3h2v18h-2z"/><path d="M12 4C7 3 3.5 6 3 10c2.5 1.6 5.6 1.4 8-.5zM12 4c5-1 8.5 2 9 6-2.5 1.6-5.6 1.4-8-.5z"/>',
  bue: '<path d="M5 3c9 1 15 7 16 16l-1.8-.2C18 10.8 13.2 6 6 4.8z"/><path d="M4 20L20 4" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M17 3.5h3.5V7z"/>',
  kniv: '<path d="M4 20l5-1.5 11-11a2.1 2.1 0 0 0-3-3L6 15.500z"/><path d="M3 21l1.700-4.700 3 3z"/>',
  isbolt: '<path d="M12 1l2.700 7.300L22 12l-7.300 2.700L12 23l-2.700-8.300L2 12l7.300-2.700z"/>',
  lyn: '<path d="M13.500 1L4 13.500h6L8.500 23 20 9.500h-6.500z"/>',
  ildkrans: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.600-4.500 3-6 .3 2 1.200 3 2 3 0-3-.5-5.500 1-9z"/><path d="M12 22a3 3 0 0 0 3-3c0-2-3-3-3-5.500C11 16 9 17 9 19a3 3 0 0 0 3 3z" fill="#0008"/>',
  solrune: '<circle cx="12" cy="12" r="4.500"/><path d="M12 1.500l1.500 4h-3zM12 22.500l-1.500-4h3zM1.500 12l4-1.500v3zM22.500 12l-4 1.500v-3zM4.600 4.600l4 1.300-1.900 1.900zM19.400 19.400l-4-1.300 1.900-1.900zM19.400 4.600l-1.300 4-1.900-1.900zM4.600 19.400l1.300-4 1.900 1.900z"/>',
  ravn: '<path d="M2 14c4 0 6-3 9-6 2-2 5-2.500 8-1l3-1.500-1.500 3.500c.5 2-1 3.500-3 4.500l-1 3 3.500 3h-2.500l-3-2.500-3 .5c-3.500 0-6.500-.5-10.500-2.500z"/>',
  saks: '<path d="M3 15l4-8 2 1-1.500 7zM21 15l-4-8-2 1 1.500 7z"/><path d="M3 17h18v3H3z"/><path d="M6 17v3M9 17v3M12 17v3M15 17v3M18 17v3" stroke="#0009" stroke-width="1"/>',
  // egenskaper
  styrke: '<path d="M4 9h3v6H4zM17 9h3v6h-3zM7 11h10v2H7zM2 10.500h2v3H2zM20 10.500h2v3h-2z"/>',
  hurtighet: '<path d="M3 7h10l-2 3H3zM5 12h12l-2 3H5zM2 17h9l-2 3H2z"/><path d="M15 6l7 6-7 6V6z"/>',
  rekkevidde: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.500"/>',
  fart: '<path d="M4 19c2 0 3-1 3-3V9l5-1 .5 6c0 3 4 1 6 4z"/><path d="M3 21h18v1.500H3z"/>',
  liv: '<path d="M12 21C5 15.500 2 12 2 8.500A5 5 0 0 1 12 6.500 5 5 0 0 1 22 8.500C22 12 19 15.500 12 21z"/>',
  regen: '<path d="M12 2l1.500 3.500L17 7l-3.500 1.500L12 12l-1.500-3.500L7 7l3.500-1.500z"/><path d="M9 14h6v2h-6zM11 12h2v6h-2z" transform="translate(0 3)"/>',
  magnet: '<path d="M4 3h5v9a3 3 0 0 0 6 0V3h5v9a8 8 0 0 1-16 0z"/><path d="M4 3h5v3H4zM15 3h5v3h-5z" fill="#fff9"/>',
  rustning: '<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z"/><path d="M12 5v14c3-1.600 5-4.600 5-8V7.200z" fill="#0006"/>',
  hell: '<path d="M12 2l3 6.500 7 1-5 5 1.200 7-6.200-3.500L5.800 21.500 7 14.500l-5-5 7-1z"/>',
  flerskudd: '<path d="M2 6l9 2-9 2zM2 14l9 2-9 2z"/><path d="M13 4l9 2-9 2zM13 12l9 2-9 2z" transform="translate(0 2)"/>',
  erfaring: '<path d="M4 4h13a3 3 0 0 1 3 3v13l-3-2-3 2-3-2-3 2V7a3 3 0 0 0-3-3z" opacity=".95"/><path d="M8 9h8M8 12.500h8" stroke="#0009" stroke-width="1.600"/>',
  smidighet: '<path d="M13 2l-8 11h6l-2 9 10-13h-6.500z"/>',
  // gjenstander
  ulvetann: '<path d="M7 2c6 0 11 6 11 14 0 3-1 5-3 6-.5-4-2-7-5-8 1-3 0-7-3-12z"/>',
  jernring: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 2.500l2 2.500h-4z"/>',
  mjodhorn: '<path d="M3 4h18l-2 6c0 5-2 9-7 10-5-1-7-5-7-10z"/><path d="M3 4h18v3H3z" fill="#fff8"/><path d="M12 20v3M8 23h8" stroke="currentColor" stroke-width="2"/>',
  ornefjaer: '<path d="M21 2C12 3 5 8 4 17l-2 5 1.500.5L5 20c9-1 15-8 16-18z"/><path d="M6 19c3-5 6-8 11-11" stroke="#0008" stroke-width="1.200" fill="none"/>',
  bjornepels: '<path d="M5 3l3 3h8l3-3 3 5-3 4v9H5v-9L2 8z"/><path d="M9 12l3 3 3-3" stroke="#0008" stroke-width="1.600" fill="none"/>',
  flintestein: '<path d="M12 2l8 7-3 13H7L4 9z"/><path d="M12 2l3 9-3 11M12 2L9 11l3 11" stroke="#0007" stroke-width="1" fill="none"/>',
  draupnir: '<circle cx="12" cy="13" r="7" fill="none" stroke="currentColor" stroke-width="3.500"/><circle cx="12" cy="4.500" r="3"/>',
  skaldeskrift: '<path d="M5 2h14v18l-7-3-7 3z"/><path d="M8 7h8M8 11h6" stroke="#0009" stroke-width="1.600"/>',
  blodhorn: '<path d="M3 17c0-8 7-14 17-14-1 8-6 14-13 14z"/><path d="M3 17c2 3 5 4 8 4l-2-3z"/><path d="M12 8c2 3 1 6-1 7-2-1-2-4 1-7z" fill="#a1261f"/>',
  torsgnist: '<path d="M14 1L5 13h6l-2 10 10-13h-6z"/><path d="M3 20l3-2M21 6l-3 2" stroke="currentColor" stroke-width="1.800"/>',
  frostrune: '<path d="M11 1h2v22h-2zM3.300 6.500l1-1.700 19 11-1 1.700zM3.300 17.500l-1-1.700 19-11 1 1.700z"/><path d="M12 5l-3 3M12 5l3 3M12 19l-3-3M12 19l3-3" stroke="currentColor" stroke-width="1.600"/>',
  brannmerke: '<path d="M12 1c1 4 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 4-7 0 2 1 3 2 3 0-3-1-5 1-9z"/><path d="M12 22a3.500 3.500 0 0 0 3.500-3.500C15.500 16 12 15 12 12c-1 2-3.500 3-3.500 6.500A3.500 3.500 0 0 0 12 22z" fill="#fff9"/>',
  ravnefot: '<path d="M12 22V9M12 9L5 4M12 9l7-5M12 14l-6-2M12 14l6-2" stroke="currentColor" stroke-width="2.600" fill="none" stroke-linecap="round"/>',
  skjoldbrudd: '<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z"/><path d="M12 5l-2.500 5 3 1-2 5 4-6-3-1z" fill="#0009"/>',
  idunseple: '<path d="M12 6c-5-3-10 0-10 7 0 5 4 9 7 8 1.500-.5 2-1 3-1s1.500.5 3 1c3 1 7-3 7-8 0-7-5-10-10-7z"/><path d="M12 6c0-2 1-4 3-5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 6c2-1 4-1 6 0-1 2-4 3-6 0z" fill="#8fd16a"/>',
  fenrisband: '<path d="M2 12a5 5 0 0 1 8-4l2 2-2 2-2-2a2 2 0 1 0 0 4l3 3-2 2-3-3a5 5 0 0 1-4-4z"/><path d="M22 12a5 5 0 0 1-8 4l-2-2 2-2 2 2a2 2 0 1 0 0-4l-3-3 2-2 3 3a5 5 0 0 1 4 4z"/>',
  mjolnirskar: '<path d="M3 3h12l3 3-2 2 5 5-3 3-5-5-2 2-3-3 2-2-4-4z"/><path d="M5 21l8-8" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
  helskyss: '<path d="M12 2C6.500 2 3 6 3 11c0 3 1.500 5 3 6v4h12v-4c1.500-1 3-3 3-6 0-5-3.500-9-9-9z"/><circle cx="8.500" cy="11" r="2.500" fill="#0009"/><circle cx="15.500" cy="11" r="2.500" fill="#0009"/><path d="M12 14l-1.500 3h3zM9 21v-3M12 21v-3M15 21v-3" stroke="#0009" stroke-width="1.200"/>',
  gungnir: '<path d="M4 20L18 6" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M14 2l8 0 0 8-3-1-3-5z" /><path d="M20 4l-6 6" stroke="#0008" stroke-width="1"/>',
  midgardskjell: '<path d="M12 2c5 0 9 4 9 9 0 6-4.500 11-9 11S3 17 3 11c0-5 4-9 9-9z"/><path d="M12 4v17M5 8c4 1 10 1 14 0M4 13c5 1.500 11 1.500 16 0" stroke="#0008" stroke-width="1.300" fill="none"/>',
  brisingamen: '<path d="M3 5c3 12 15 12 18 0" stroke="currentColor" stroke-width="2.200" fill="none"/><path d="M12 12l4 4-4 6-4-6z"/><circle cx="3.500" cy="5" r="2"/><circle cx="20.500" cy="5" r="2"/>',
  valkyrjevinger: '<path d="M21 3c-9 0-17 4-18 12l3-1c2-4 5-6 9-6-3 2-5 5-5 8l2-.5c1-3 3-5 6-6-1 2-2 4-4 6l3 1c2-3 4-8 4-13z"/>',
  odinsoye: '<path d="M1 12c3-6 7-8 11-8s8 2 11 8c-3 6-7 8-11 8S4 18 1 12z"/><circle cx="12" cy="12" r="4.500" fill="#0009"/><circle cx="12" cy="12" r="2.200"/>',
  yggdrasilsfro: '<path d="M12 22V10" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><path d="M12 12C5 12 3 6 4 3c6 0 9 3 8 9zM12 9c0-5 4-7 8-6 1 5-2 9-8 8z"/>',
  ragnarokhorn: '<path d="M2 18c0-9 7-15 16-15 2 0 4 .5 4 .5L21 7c-1 6-4 11-11 12z"/><path d="M22 3.500c-2 0-3 1-3 3" stroke="currentColor" stroke-width="2" fill="none"/><path d="M5 20l3 2" stroke="currentColor" stroke-width="2"/>',
  // ferdigheter
  skjoldsmell: '<path d="M12 2l7 2.500v6c0 4-3 7.500-7 9-4-1.500-7-5-7-9v-6z"/><path d="M1 22l5-3M23 22l-5-3M12 23v-3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  kamprop: '<path d="M3 19c0-6 4-11 9-11s9 5 9 11z"/><path d="M12 2l1.600 4h-3.200zM3 7l4 1-2 3zM21 7l-4 1 2 3z"/>',
  valkyrjensdom: '<path d="M12 2l3 6 6 1-4.500 4.500L17.500 21 12 17.500 6.500 21l1-7.500L3 9l6-1z"/><path d="M1 12h4M19 12h4M12 22v1" stroke="currentColor" stroke-width="1.800"/>',
  piltorden: '<path d="M12 2v7M12 15v7M2 12h7M15 12h7M5 5l5 5M19 19l-5-5M19 5l-5 5M5 19l5-5" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/><circle cx="12" cy="12" r="2"/>',
  skogslop: '<path d="M4 20c4-1 7-4 8-9 2 2 3 5 3 8 3-1 5-4 5-8-4 0-7-3-8-8-3 2-4 4-4 7-2 0-3 1-4 2 1 4 2 6 0 8z"/>',
  villjakt: '<circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.500"/>',
  dash: '<path d="M12 2l9 10h-6v10H9V12H3z"/>',
  // altere og diverse
  silver: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6" fill="none" stroke="#0007" stroke-width="1.400"/><path d="M9 15l3-7 3 7z" fill="#0007"/>',
  kiste: '<path d="M3 9a9 4 0 0 1 18 0v2H3z"/><path d="M3 12h18v8H3z"/><rect x="10.500" y="10" width="3" height="4.500" fill="#0009"/>',
};
const ALIAS = { skjoldsmell: 'skjoldsmell', 'Skjoldsmell': 'skjoldsmell' };
export function icon(id, col, size) {
  const d = P[id]; if (!d) return `<span style="color:${col || '#fff'}">${String(id).slice(0, 1).toUpperCase()}</span>`;
  const s = size || 26;
  return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="${col || 'currentColor'}" style="color:${col || 'currentColor'}" aria-hidden="true">${d}</svg>`;
}
export const hasIcon = id => !!P[id];
export const SKILL_ICON = { 'Skjoldsmell': 'skjoldsmell', 'Kamprop': 'kamprop', 'Valkyrjens dom': 'valkyrjensdom', 'Piltorden': 'piltorden', 'Skogsløp': 'skogslop', 'Villjakt': 'villjakt' };
