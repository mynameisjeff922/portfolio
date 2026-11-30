import {
  siClaude, siGooglesheets, siGoogleanalytics, siPython, siGithub, siUpwork, siLooker,
  siMake, siN8n, siGoogleappsscript, siYoutube, siFacebook,
  siJavascript, siReact, siNextdotjs, siNodedotjs, siTypescript,
} from 'simple-icons';

const fill = (si) => `<path d="${si.path}" fill="currentColor"/>`;
const S = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';

/* 24×24 glyphs. Brand marks are simplified monochrome versions. */
const GLYPHS = {
  powerbi: `<rect x="3" y="13" width="4.6" height="8.5" rx="1.6" fill="currentColor" opacity=".55"/><rect x="9.7" y="8" width="4.6" height="13.5" rx="1.6" fill="currentColor" opacity=".8"/><rect x="16.4" y="2.5" width="4.6" height="19" rx="1.6" fill="currentColor"/>`,
  excel: `<rect x="2.6" y="2.6" width="18.8" height="18.8" rx="4.6" ${S}/><path d="M8.3 7.6l7.4 8.8M15.7 7.6l-7.4 8.8" ${S} stroke-width="2.2"/>`,
  sheets: fill(siGooglesheets),
  claude: fill(siClaude),
  sqlserver: `<ellipse cx="12" cy="5.6" rx="7.6" ry="2.9" ${S}/><path d="M4.4 5.6v12.6c0 1.6 3.4 2.9 7.6 2.9s7.6-1.3 7.6-2.9V5.6" ${S}/><path d="M4.4 11.9c0 1.6 3.4 2.9 7.6 2.9s7.6-1.3 7.6-2.9" ${S}/>`,
  powerquery: `<rect x="2.6" y="4" width="12.8" height="14.5" rx="2.4" ${S}/><path d="M2.6 9h12.8M7.4 4v14.5" ${S}/><path d="M15.6 13.4h6m-2.6-2.6 2.6 2.6-2.6 2.6" ${S}/>`,
  python: fill(siPython),
  looker: fill(siLooker),
  make: fill(siMake),
  n8n: fill(siN8n),
  appsscript: fill(siGoogleappsscript),
  youtube: fill(siYoutube),
  javascript: fill(siJavascript),
  typescript: fill(siTypescript),
  azuredevops: `<path d="M3 8.6 6.8 5l7.4-2.4v4.1L5.8 9.5V16L3 15z" fill="currentColor" opacity=".6"/><path d="M21 5.2v13.6l-6.8 2.6-8.4-2.9h8.4V6.7z" fill="currentColor"/><path d="M5.8 9.5 14.2 6.7v11.8H5.8z" fill="currentColor" opacity=".3"/>`,
  react: fill(siReact),
  nextjs: fill(siNextdotjs),
  nodejs: fill(siNodedotjs),
  facebook: fill(siFacebook),
  powerautomate: `<path d="M2.4 5.4h8.4l6.3 6.6-6.3 6.6H2.4L8.7 12z" fill="currentColor" opacity=".5"/><path d="M9.4 5.4h5.3l6.9 6.6-6.9 6.6H9.4l6.3-6.6z" fill="currentColor"/>`,
  capcut: `<path d="M3.6 6.6 11 12l-7.4 5.4M20.4 6.6 13 12l7.4 5.4" ${S} stroke-width="2.4"/>`,
  clock: `<circle cx="12" cy="12" r="8.6" ${S}/><path d="M12 7.4V12l3 2" ${S}/>`,
  filter: `<path d="M3.6 5h16.8l-6.4 7.6v5.6l-4 1.8v-7.4z" ${S}/>`,
  briefcase: `<rect x="2.6" y="7" width="18.8" height="13" rx="2.8" ${S}/><path d="M8.6 7V5.4c0-1 .8-1.8 1.8-1.8h3.2c1 0 1.8.8 1.8 1.8V7M2.6 12.6h18.8M10.4 12.6v1.6h3.2v-1.6" ${S}/>`,
  analytics: fill(siGoogleanalytics),
  github: fill(siGithub),
  upwork: fill(siUpwork),
  linkedin: `<rect x="2.6" y="2.6" width="18.8" height="18.8" rx="4.4" ${S}/><path d="M7.6 10.6v6M7.6 7.4v.01M11.2 16.6v-6m0 2.6c0-1.6 1.1-2.6 2.6-2.6s2.6 1 2.6 2.6v3.4" ${S}/>`,
  crm: `<circle cx="9" cy="9" r="3.2" ${S}/><path d="M3.4 19c.6-3 2.8-4.8 5.6-4.8s5 1.8 5.6 4.8M15.6 7.4h5M15.6 11h5M17.6 14.6h3" ${S}/>`,
  mail: `<rect x="2.6" y="4.6" width="18.8" height="14.8" rx="3" ${S}/><path d="m3.4 6.4 8.6 6.4 8.6-6.4" ${S}/>`,
  arrow: `<path d="M5 12h14m-5.5-5.5L19 12l-5.5 5.5" ${S}/>`,
  arrowUp: `<path d="M7 17 17 7M8.5 7H17v8.5" ${S}/>`,
  star: `<path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor"/>`,
  quote: `<path d="M10 7c-3.3.6-5.2 3-5.2 6.4V18h5.3v-5.2H7.6c0-2 .9-3.2 2.9-3.6zM19.2 7c-3.3.6-5.2 3-5.2 6.4V18h5.3v-5.2h-2.5c0-2 .9-3.2 2.9-3.6z" fill="currentColor"/>`,
  menu: `<path d="M4 8h16M4 16h16" ${S}/>`,
  close: `<path d="M6 6l12 12M18 6 6 18" ${S}/>`,
};

export function icon(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${GLYPHS[name] ?? ''}</svg>`;
}

/* Site mark: a donut-chart "C" with a data point. */
export function mark(cls = '') {
  return `<svg class="mark ${cls}" viewBox="0 0 32 32" aria-hidden="true"><path d="M24.5 8.4A11 11 0 1 0 24.5 23.6" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="26.6" cy="16" r="2.6" fill="var(--accent)"/></svg>`;
}

/* Small visualization-type glyphs for the editor's right panel (16×16). */
const VZ = 'fill="currentColor"';
export const VIZ_ICONS = [
  `<rect x="2" y="9" width="2.6" height="5" rx=".6" ${VZ}/><rect x="6.7" y="5" width="2.6" height="9" rx=".6" ${VZ}/><rect x="11.4" y="2" width="2.6" height="12" rx=".6" ${VZ}/>`,
  `<rect x="2" y="2.5" width="9" height="2.6" rx=".6" ${VZ}/><rect x="2" y="6.7" width="12" height="2.6" rx=".6" ${VZ}/><rect x="2" y="10.9" width="6" height="2.6" rx=".6" ${VZ}/>`,
  `<path d="M2 12.5 6 8l3 2.5L14 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  `<path d="M2 14V9l4-3 3 2 5-4v10z" ${VZ} opacity=".85"/>`,
  `<circle cx="8" cy="8" r="5.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="20 40"/><circle cx="8" cy="8" r="5.2" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width="2.6"/>`,
  `<path d="M8 2.5A5.5 5.5 0 1 1 2.5 8H8z" ${VZ}/><path d="M7 1.5A5.5 5.5 0 0 0 1.5 7H7z" ${VZ} opacity=".5"/>`,
  `<circle cx="4" cy="11" r="1.4" ${VZ}/><circle cx="7.5" cy="6.5" r="1.4" ${VZ}/><circle cx="11" cy="9" r="1.4" ${VZ}/><circle cx="12.5" cy="3.8" r="1.4" ${VZ}/>`,
  `<rect x="2" y="2.5" width="12" height="11" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 6h12M2 9.5h12M6.5 2.5v11" stroke="currentColor" stroke-width="1.3"/>`,
  `<rect x="2" y="2.5" width="12" height="11" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="6.5" y="6" width="7.5" height="3.5" ${VZ} opacity=".5"/><path d="M2 6h12M6.5 2.5v11" stroke="currentColor" stroke-width="1.3"/>`,
  `<rect x="2" y="4" width="12" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5 9.2h3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  `<path d="M2.5 12a5.5 5.5 0 0 1 11 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="m8 12 2.6-3.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>`,
  `<path d="M3 4.5 6.5 3l3 1.5L13 3v8.5L9.5 13l-3-1.5L3 13z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>`,
  `<rect x="2" y="2" width="7" height="7" rx="1" ${VZ}/><rect x="10" y="2" width="4" height="7" rx="1" ${VZ} opacity=".7"/><rect x="2" y="10" width="5" height="4" rx="1" ${VZ} opacity=".55"/><rect x="8" y="10" width="6" height="4" rx="1" ${VZ} opacity=".4"/>`,
  `<path d="M2 3h12l-4 4.5V13l-4-1.5v-4z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>`,
  `<rect x="2" y="3" width="2.6" height="10" rx=".5" ${VZ}/><rect x="5.6" y="3" width="2.6" height="4" rx=".5" ${VZ} opacity=".6"/><rect x="9.2" y="7" width="2.6" height="3" rx=".5" ${VZ} opacity=".6"/><rect x="12.8" y="9" width="1.6" height="4" rx=".5" ${VZ}/>`,
  `<rect x="2" y="3" width="12" height="3" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="2" y="9" width="12" height="3" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="11.5" cy="10.5" r="1.1" ${VZ}/>`,
  `<path d="M2 13 6 9l3 2 5-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 5h3v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  `<path d="M2 11c2-4 4-6 6-3s4 1 6-5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M2 14c2-3 4-4 6-2s4 0 6-3" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round"/>`,
];
