import { continueRender, delayRender, staticFile } from 'remotion';

// Montserrat (variable, 100–900) served locally so renders work offline.
const faces = [
  { file: 'fonts/montserrat-latin.woff2', range: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' },
  { file: 'fonts/montserrat-latin-ext.woff2', range: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF' },
];

if (typeof document !== 'undefined') {
  const handle = delayRender('Loading Montserrat');
  const comic = new FontFace('ComicNeue', `url(${staticFile('fonts/comicneue-700.woff2')}) format('woff2')`, { weight: '700' });
  Promise.all([
    comic.load().then((l) => document.fonts.add(l)),
    ...faces.map((f) => {
      const ff = new FontFace('Montserrat', `url(${staticFile(f.file)}) format('woff2')`, { weight: '100 900', unicodeRange: f.range });
      return ff.load().then((loaded) => document.fonts.add(loaded));
    }),
  ])
    .then(() => continueRender(handle))
    .catch((e) => { console.error(e); continueRender(handle); });
}
