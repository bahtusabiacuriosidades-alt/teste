import rmsData from './data/rms.json';
import wordsData from './data/words.json';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const MUST = '#D9A021';
export const DARK = '#1E1B18';

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x: number) => {
  const v = clamp(x);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
/** keyframe helper: kf(t, [[t0,v0],[t1,v1],...]) with ease-in-out between keys */
export const kf = (t: number, keys: [number, number][]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) return lerp(v0, v1, easeInOut((t - t0) / (t1 - t0)));
  }
  return keys[keys.length - 1][1];
};
/** pop-in scale: overshoots then settles */
export const pop = (t: number, start: number, dur = 0.22) => {
  const x = (t - start) / dur;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x < 0.6 ? easeOut(x / 0.6) * 1.15 : lerp(1.15, 1, easeOut((x - 0.6) / 0.4));
};

const rms = rmsData as number[];
/** voice level 0..1 at time t (Lauro only — silenced while the clerk talks) */
export const voice = (t: number) => {
  const v = rms[Math.floor(t * FPS)] ?? 0;
  return v;
};
export const lauroTalk = (t: number) => (t > 6.5 && t < 8.4 ? 0 : voice(t));
export const clerkTalk = (t: number) => (t > 6.5 && t < 8.4 ? voice(t) : 0);

export type Word = { w: string; s: number; e: number };
export const WORDS = wordsData as Word[];
export const GAUCHO = new Set([
  'bah', 'tchê', 'aprochega', 'cacetinho', 'cacetinhos', 'negrinho', 'bergamota',
  'sinaleira', 'xis', 'tri', 'capaz', 'pechada', 'cusco', 'gaúcho', 'chimarrão', 'cuia', 'erva', 'mate', 'cevar', 'morrinho',
  'piá', 'nono', 'nona', 'nonos', 'talian', 'tropeiros', 'bah…',
]);
/** per-video voice level (0..1) from an rms array sampled at FPS */
export const makeVoice = (r: number[]) => (t: number) => r[Math.floor(t * FPS)] ?? 0;

export const isGaucho = (w: string) => GAUCHO.has(w.toLowerCase().replace(/[?!.,"]/g, ''));

/* Glossário rápido: palavra gaúcha (ou de lenda) → explicação curta para o popup ao lado da legenda.
   Chaves em minúsculas, sem pontuação; expressões com várias palavras separadas por espaço. */
export const GLOSS: Record<string, string> = {
  'piá': 'guri, menino', 'guri': 'menino', 'guria': 'menina', 'tchê': 'amigo, parceiro', 'tri': 'muito, demais',
  'guampa': 'chifre usado como copo', 'cerro': 'morro', 'coxilha': 'campo com morrinhos', 'galpão': 'rancho do campo',
  'cusco': 'cachorro vira-lata', 'cuia': 'copo do chimarrão', 'chimarrão': 'mate amargo', 'bergamota': 'tangerina, mexerica',
  'cacetinho': 'pão francês', 'cacetinhos': 'pães franceses', 'sinaleira': 'semáforo', 'pechada': 'batida de carro',
  'causo': 'história contada', 'prenda': 'moça gaúcha', 'bombacha': 'calça larga do gaúcho', 'pago': 'terra natal',
  'charco': 'poça grande no campo', 'banhado': 'área alagada, brejo', 'peleia': 'briga', 'lagartear': 'tomar sol', 'bagual': 'cavalo xucro; sujeito bom', 'guaiaca': 'cinto largo do gaúcho',
  'teiniaguá': 'lagartixa encantada da lenda', 'salamanca': 'caverna encantada da lenda', 'moura': 'árabe da antiga Espanha',
  'arredou o pé': 'desistiu, saiu do lugar', 'estancieiro': 'dono de estância (fazenda)', 'carreira': 'corrida de cavalos', 'baio': 'cavalo cor de palha', 'tropilha': 'grupo de cavalos', 'pastorear': 'cuidar dos animais no campo', 'campear': 'procurar no campo', 'cerros': 'morros', 'veios': 'filetes de minério na pedra', 'brabos': 'bravos, furiosos', 'teima': 'insiste', 'medonho': 'de dar medo', 'capaz': 'pode ser / nem pensar', 'bem capaz': 'nem pensar!', 'butiá': 'frutinha de palmeira do RS', 'gaita': 'acordeom, sanfona', 'pelego': 'pele de ovelha para sentar e deitar', 'assado': 'churrasco', 'ctg': 'Centro de Tradições Gaúchas', 'capão': 'mato no meio do campo', 'chácaras': 'sítios perto da cidade', 'veraneio': 'temporada de verão', 'veranear': 'passar o verão', 'grená': 'vermelho-escuro, a cor do Caxias', 'ca-ju': 'clássico Caxias × Juventude',
};
const gnorm = (x: string) => x.toLowerCase().replace(/[?!.,…"“”:;]/g, '');
/* primeira ocorrência de cada termo do glossário nas palavras do vídeo */
export const glossHits = (words: Word[], skip: string[] = []): { at: number; k: string; v: string }[] => {
  const seen = new Set<string>(skip);
  const out: { at: number; k: string; v: string }[] = [];
  const keys = Object.keys(GLOSS).sort((a, b) => b.split(' ').length - a.split(' ').length);
  for (let i = 0; i < words.length; i++) {
    for (const k of keys) {
      if (seen.has(k)) continue;
      const parts = k.split(' ');
      if (parts.every((p, j) => words[i + j] && gnorm(words[i + j].w) === p)) {
        seen.add(k);
        out.push({ at: words[i].s, k: parts.map((_, j) => words[i + j].w.replace(/[?!.,…"“”:;]/g, '')).join(' '), v: GLOSS[k] });
        break;
      }
    }
  }
  return out;
};
