import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import './fonts';
import { MUST } from './lib';
import FALAS from './data/vsite/falas.json';
import FALAS_R from './data/vsiteR/falas.json'; // versão Reels: só a última fala muda ("o link tá na bio")

/** Story (15/12/2026): "o Bah, tu sabia? agora tem site" e como ele funciona.
 *  Capturas do site em 390 px de largura (2x) em public/img/storysite/ (site_full = normal,
 *  site_full_virado = fichas e cartas viradas). Áreas seguras: 250 px em cima, 300 px embaixo. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const BG = '#1E140A';
const INK = '#1A1208';
const URL = 'bahtusabia.bahtusabiacuriosas.workers.dev';

// narração: Lauro, Guria e Piá (audio/storysite/, montada em public/audio/vsite_voz.mp3; tempos em src/data/vsite/falas.json)
const fr = (t: number) => Math.round(t * 30);
const HOOK = fr(FALAS[1].s) - 3; // gancho até a Guria dizer "agora tem site"
const INTRO = fr(FALAS[2].s) - 6;
// top = posição da seção (px CSS) na captura normal; topV = na captura virada; tap = toque que vira
// at = segundo em que o passo começa (preso à fala)
const PASSOS: { at: number; top: number; topV?: number; tap?: [number, number]; emoji: string; t1: string; t2: string }[] = [
  { at: FALAS[2].s, top: 0, emoji: '▶️', t1: 'ASSISTE O TEASER', t2: 'da turma toda, logo no começo' },
  { at: FALAS[3].s, top: 1194, emoji: '🔑', t1: 'ACESSO ANTECIPADO', t2: 'no grupo do WhatsApp: a HQ chega lá antes' },
  { at: FALAS[4].s, top: 1380, emoji: '🎨', t1: 'CRIA JUNTO COM A GENTE', t2: 'no grupo tu ajuda a escolher causo, cidade e o rumo da HQ' },
  { at: FALAS[5].s, top: 2651, emoji: '📖', t1: 'TU DECIDE A HQ', t2: 'lê e vota no que acontece no próximo capítulo' },
  { at: FALAS[6].s, top: 3975, topV: 3975, tap: [89, 368], emoji: '⚽', t1: 'MINI JOGOS', t2: 'pênalti contra o Piá, embaixadinha e quiz do futebol do Sul' },
  { at: FALAS[7].s, top: 5694, emoji: '📅', t1: 'VÊ A AGENDA', t2: 'o que sai em cada dia da semana' },
  { at: FALAS[7].s + 1.9, top: 6499, emoji: '🎬', t1: 'ACHA OS VÍDEOS', t2: 'filtra por tema: lendas, futebol, cidades…' },
  { at: FALAS[8].s, top: 4811, topV: 4811, tap: [100, 320], emoji: '👆', t1: 'TOCA NO PERSONAGEM', t2: 'e descobre quem é quem na turma' },
  { at: FALAS[9].s, top: 8172, topV: 8535, tap: [100, 262], emoji: '🃏', t1: 'VIRA AS CARTAS', t2: 'do dicionário gaúcho' },
  { at: FALAS[10].s, top: 9090, emoji: '🏙️', t1: 'COMENTA A TUA CIDADE', t2: 'a mais curtida vira vídeo' },
];
const FIM_AT = fr(FALAS[11].s) - 6;
const CEL = FIM_AT - INTRO;
const INI = PASSOS.map((p) => fr(p.at) - 6 - INTRO); // início de cada passo, relativo ao celular
export const DUR_STORYSITE = fr(FALAS[11].e) + 50;
export const DUR_REELSITE = fr(FALAS_R[11].e) + 50;
/** instantes do popup de seguir no Reels: logo depois do gancho e na chamada final */
export const POPUP_REELSITE = [FALAS[1].s + 0.5, FALAS_R[11].s + 0.5];

// celular
const SW = 540; // largura da tela
const SH = 1000; // altura da tela
const K = SW / 390; // px CSS → px do vídeo
const PHONE_TOP = 520;

const ease = Easing.bezier(0.65, 0, 0.35, 1);

const Fundo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, #4A3018 0%, ${BG} 62%, #120B05 100%)` }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 0.18 }}>
        {Array.from({ length: 26 }).map((_, i) => (
          <circle key={i} cx={(i * 263.3) % 1080} cy={((i * 151.7 + f * (0.6 + (i % 3) * 0.3)) % 2100) - 90} r={6 + (i % 5) * 4} fill={MUST} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const Intro: React.FC<{ reels?: boolean }> = ({ reels = false }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (d: number) => spring({ frame: f - d - HOOK, fps, config: { damping: 11, stiffness: 140 } });
  const turma = [
    { n: 'pia', x: 90, h: 500, d: 14 },
    { n: 'lauro', x: 330, h: 660, d: 8 },
    { n: 'guria', x: 600, h: 500, d: 18 },
    { n: 'cusco', x: 830, h: 380, d: 22 },
  ];
  const sai = interpolate(f, [INTRO - 12, INTRO], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const G = HOOK;
  const g = spring({ frame: f, fps, config: { damping: 10, stiffness: 180 } });
  const gSai = interpolate(f, [G - 6, G], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: 1 - sai, transform: `scale(${1 + sai * 0.08})` }}>
      {f < G && (
        <div style={{ position: 'absolute', top: 640, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, opacity: gSai, transform: `scale(${0.5 + 0.5 * g}) rotate(-2deg)` }}>
          <div style={{ fontSize: 150 }}>👀</div>
          <div style={{ fontSize: 78, color: '#fff', lineHeight: 1.08, WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill' }}>TEM COISA QUE<br />SÓ QUEM ENTRA<br /><span style={{ color: MUST }}>VÊ ANTES…</span></div>
        </div>
      )}
      <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, transform: `scale(${s(0)}) rotate(-2deg)`, opacity: f < HOOK ? 0 : 1 }}>
        <div style={{ fontSize: 58, color: '#fff' }}>O <span style={{ color: MUST }}>BAH, TU SABIA?</span></div>
        <div style={{ fontSize: 120, color: '#fff', lineHeight: 1.05, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill' }}>AGORA TEM</div>
        <div style={{ fontSize: 190, color: MUST, lineHeight: 0.95, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill' }}>SITE! 🎉</div>
      </div>
      {turma.map((t) => (
        <Img key={t.n} src={staticFile(`img/storysite/${t.n}.webp`)} style={{ position: 'absolute', left: t.x, bottom: reels ? 400 : 330, height: t.h, transform: `translateY(${(1 - s(t.d)) * 700}px)`, opacity: f < HOOK ? 0 : 1, filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.5))' }} />
      ))}
    </AbsoluteFill>
  );
};

const Toque: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => {
  if (f < 0 || f > 26) return null;
  const r = interpolate(f, [0, 26], [20, 110]);
  const o = interpolate(f, [0, 26], [0.9, 0]);
  const dedo = interpolate(f, [0, 6, 12], [40, 0, 0], { extrapolateRight: 'clamp' });
  return (
    <>
      <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `8px solid ${MUST}`, opacity: o }} />
      <div style={{ position: 'absolute', left: x - 30, top: y - 10 + dedo, fontSize: 96, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.6))' }}>👆</div>
    </>
  );
};

const Celular: React.FC = () => {
  const f = useCurrentFrame(); // relativo ao fim da abertura
  const { fps } = useVideoConfig();
  let i = 0;
  while (i < PASSOS.length - 1 && f >= INI[i + 1]) i++;
  const lf = f - INI[i];
  const prev = PASSOS[Math.max(0, i - 1)];
  const p = PASSOS[i];
  const SCROLL = 22;
  const k = i === 0 ? 1 : interpolate(lf, [0, SCROLL], [0, 1], { extrapolateRight: 'clamp', easing: ease });
  const topN = prev.top + (p.top - prev.top) * k;
  // virada: só nas seções com toque, depois do toque
  const TAP = 34;
  const vir = p.tap ? interpolate(lf, [TAP + 4, TAP + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const topV = p.topV ?? topN;
  const entra = spring({ frame: f, fps, config: { damping: 14 } });
  const rotulo = spring({ frame: lf - 4, fps, config: { damping: 12, stiffness: 160 } });
  const sai = interpolate(f, [CEL - 10, CEL], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const W = SW + 2 * 22;
  const left = (1080 - W) / 2;
  return (
    <AbsoluteFill style={{ opacity: 1 - sai }}>
      {/* rótulo do passo */}
      <div style={{ position: 'absolute', top: 262, left: 40, right: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT, transform: `scale(${0.6 + 0.4 * rotulo})`, opacity: rotulo }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 74, height: 74, borderRadius: 40, background: MUST, color: INK, fontWeight: 900, fontSize: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '5px solid #fff' }}>{i + 1}</div>
          <div style={{ fontSize: p.t1.length > 16 ? 54 : 66, fontWeight: 900, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap' }}>{p.emoji} {p.t1}</div>
        </div>
        <div style={{ marginTop: 10, fontSize: 38, fontWeight: 700, color: '#FFE9B8', textAlign: 'center' }}>{p.t2}</div>
      </div>
      {/* celular */}
      <div style={{ position: 'absolute', left, top: PHONE_TOP, width: W, height: SH + 44, borderRadius: 64, background: '#0C0C0C', border: `6px solid ${MUST}`, boxShadow: '0 30px 60px rgba(0,0,0,.6)', transform: `translateY(${(1 - entra) * 900}px)` }}>
        <div style={{ position: 'absolute', left: 22, top: 22, width: SW, height: SH, borderRadius: 44, overflow: 'hidden', background: BG }}>
          <Img src={staticFile('img/storysite/site_full.jpg')} style={{ position: 'absolute', left: 0, top: -topN * K, width: SW }} />
          {p.tap && <Img src={staticFile('img/storysite/site_full_virado.jpg')} style={{ position: 'absolute', left: 0, top: -topV * K, width: SW, opacity: vir }} />}
          {p.tap && <Toque x={p.tap[0] * K} y={p.tap[1] * K} f={lf - TAP} />}
        </div>
        <div style={{ position: 'absolute', left: W / 2 - 70, top: 30, width: 140, height: 30, borderRadius: 20, background: '#0C0C0C' }} />
      </div>
    </AbsoluteFill>
  );
};

/** quem está falando aparece no canto, balançando enquanto fala (Lauro à esquerda, crianças à direita) */
const IMG: Record<string, string> = { L: 'lauro', P: 'pia', G: 'guria' };
const Falante: React.FC<{ reels?: boolean }> = ({ reels = false }) => {
  const f = useCurrentFrame() + INTRO; // tempo absoluto
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      {FALAS.map((x, k) => {
        const a = fr(x.s), b = fr(x.e);
        if (f < a - 8 || f > b + 12) return null;
        const ent = spring({ frame: f - a + 8, fps, config: { damping: 13 } });
        const sai = interpolate(f, [b, b + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const esq = reels || x.quem === 'L'; // no Reels todos à esquerda (a direita é dos botões)
        const fala = f >= a && f <= b;
        const bob = fala ? Math.abs(Math.sin(f / 3.2)) * -14 : 0;
        const dx = (1 - ent + sai) * (esq ? -420 : 420);
        return (
          <Img key={k} src={staticFile(`img/storysite/${IMG[x.quem]}.webp`)} style={{ position: 'absolute', bottom: reels ? 400 : 300, [esq ? 'left' : 'right']: 10, height: x.quem === 'L' ? 470 : 400, transform: `translate(${dx}px, ${bob}px) rotate(${fala ? Math.sin(f / 6) * 2 : 0}deg)`, filter: 'drop-shadow(0 16px 24px rgba(0,0,0,.6))' }} />
        );
      })}
    </AbsoluteFill>
  );
};

const Fim: React.FC<{ reels?: boolean }> = ({ reels = false }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (d: number) => spring({ frame: f - d, fps, config: { damping: 11, stiffness: 140 } });
  const pulso = 1 + 0.04 * Math.sin(f / 5);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, transform: `scale(${s(0)})` }}>
        <div style={{ fontSize: 60, color: '#fff' }}>ENTRA ANTES DE</div>
        <div style={{ fontSize: 60, color: '#fff' }}>TODO MUNDO 🔑</div>
        <div style={{ fontSize: 34, color: '#FFE9B8', fontWeight: 700, margin: '6px 0 4px' }}>é de graça e funciona no celular</div>
        <div style={{ fontSize: reels ? 90 : 116, color: MUST, lineHeight: 1.1, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${pulso})` }}>{reels ? 'O LINK TÁ NA BIO' : 'TOCA NO LINK'}</div>
        {!reels && <div style={{ fontSize: 90, transform: `translateY(${Math.sin(f / 4) * 10}px)` }}>👇</div>}
      </div>
      <div style={{ position: 'absolute', top: reels ? 640 : 850, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${s(10)})` }}>
        <div style={{ background: '#fff', color: INK, borderRadius: 26, padding: '16px 26px', fontFamily: FONT, fontWeight: 800, fontSize: 34, border: `6px solid ${MUST}` }}>🌐 {URL}</div>
      </div>
      {reels ? (
        <>
          {/* Reels: sem link clicável, então o perfil + a turma toda no lugar do adesivo */}
          <div style={{ position: 'absolute', top: 800, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${s(14)})` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: MUST, color: INK, borderRadius: 60, padding: '12px 30px 12px 14px', fontFamily: FONT, fontWeight: 900, fontSize: 40, border: `6px solid ${INK}`, boxShadow: `0 8px 0 ${INK}` }}>
              <div style={{ width: 64, height: 64, borderRadius: 40, background: INK, color: MUST, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34 }}>👆</div>
              @bahtu_sabia · link na bio
            </div>
          </div>
          {[{ n: 'pia', x: 300, h: 380, d: 20 }, { n: 'lauro', x: 60, h: 520, d: 16 }, { n: 'guria', x: 510, h: 380, d: 24 }, { n: 'cusco', x: 720, h: 290, d: 28 }].map((t) => (
            <Img key={t.n} src={staticFile(`img/storysite/${t.n}.webp`)} style={{ position: 'absolute', left: t.x, bottom: 400, height: t.h, transform: `translateY(${(1 - s(t.d)) * 700}px)`, filter: 'drop-shadow(0 16px 24px rgba(0,0,0,.6))' }} />
          ))}
        </>
      ) : (
        <>
          {/* lugar do adesivo de link (o vídeo vai sem o tracejado: o adesivo cobre essa área) */}
          <Img src={staticFile('img/storysite/lauro.webp')} style={{ position: 'absolute', left: 60, bottom: 300, height: 560, transform: `translateX(${(1 - s(16)) * -500}px)` }} />
          <Img src={staticFile('img/storysite/cusco.webp')} style={{ position: 'absolute', right: 80, bottom: 300, height: 330, transform: `translateX(${(1 - s(22)) * 500}px)` }} />
        </>
      )}
    </AbsoluteFill>
  );
};

const SFX: React.FC<{ at: number; s: string; v?: number }> = ({ at, s, v = 0.5 }) => (
  <Sequence from={at} durationInFrames={60}><Audio src={staticFile(`sfx/${s}.wav`)} volume={v} /></Sequence>
);

export const StorySite: React.FC<{ reels?: boolean }> = ({ reels = false }) => {
  const DUR = reels ? DUR_REELSITE : DUR_STORYSITE;
  const ULT = reels ? FALAS_R[11] : FALAS[11];
  return (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <Fundo />
    <Sequence durationInFrames={INTRO}><Intro reels={reels} /></Sequence>
    <Sequence from={INTRO} durationInFrames={CEL}><Celular /><Falante reels={reels} /></Sequence>
    <Sequence from={FIM_AT}><Fim reels={reels} /></Sequence>
    <Audio src={staticFile(reels ? 'audio/vsiteR_voz.mp3' : 'audio/vsite_voz.mp3')} />
    <Audio src={staticFile('audio/storysite_musica.mp3')} volume={(f) => interpolate(f, [0, 10, DUR - 30, DUR], [0, 0.13, 0.13, 0], { extrapolateRight: 'clamp' })} />
    <SFX at={0} s="toin" v={0.45} />
    <SFX at={14} s="riser" v={0.35} />
    <SFX at={HOOK} s="boom" v={0.3} />
    <SFX at={HOOK + 8} s="pop" v={0.35} />
    <SFX at={HOOK + 14} s="pop" v={0.35} />
    <SFX at={HOOK + 18} s="pop" v={0.35} />
    {PASSOS.map((p, i) => (
      <React.Fragment key={i}>
        <SFX at={INTRO + INI[i]} s="whoosh" v={0.25} />
        {p.tap && <SFX at={INTRO + INI[i] + 34} s="pop" v={0.45} />}
        {p.tap && <SFX at={INTRO + INI[i] + 40} s="plim" v={0.3} />}
      </React.Fragment>
    ))}
    <SFX at={FIM_AT} s="ding" v={0.4} />
    <SFX at={fr(ULT.e) + 4} s="latido_cusco2" v={0.5} />
  </AbsoluteFill>
  );
};
