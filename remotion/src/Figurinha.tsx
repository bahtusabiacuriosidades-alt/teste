import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import './fonts';

/** Figurinha "segue" para o 1º comentário do Instagram (PNG transparente 1080×1080, borda branca de adesivo).
 *  Cusco recortado da HQ (t1c04b/q7); o card do botão cobre a base do rabo (onde ficou o recorte). */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const COMIC = 'ComicNeue, Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';
const MUST = '#D9A021';
const borda = (px: number) => Array.from({ length: 12 }).map((_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return `drop-shadow(${(Math.cos(a) * px).toFixed(1)}px ${(Math.sin(a) * px).toFixed(1)}px 0 #fff)`;
}).join(' ') + ' drop-shadow(0 10px 14px rgba(0,0,0,.35))';

export const FIG_FPS = 30, FIG_DUR = 90; // 3 s em loop

export const FigurinhaSegue: React.FC<{ yt?: boolean; anim?: boolean }> = ({ yt = false, anim = false }) => {
  const f = useCurrentFrame();
  const t = anim ? f / FIG_FPS : 0.4;
  const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
  const W = Math.PI * 2;
  const bob = anim ? -Math.abs(Math.sin(t * W / 1.5 * 2)) * 16 : 0;      // 4 pulinhos em 3 s
  const tilt = anim ? Math.sin(t * W / 1.5) * 2.5 : 0;
  const balS = anim ? 1 + 0.035 * Math.sin(t * W) : 1;
  const balR = -4 + (anim ? Math.sin(t * W / 1.5) * 1.5 : 0);
  const TAP = 1.0;
  const handIn = interpolate(t, [0.55, 0.9, 1.35, 1.7], [1, 0, 0, 1], { ...cl, easing: Easing.inOut(Easing.quad) });
  const press = interpolate(t, [0.9, TAP, 1.12], [1, 0.82, 1], cl);
  const on = anim && t >= TAP && t < 2.8;
  const pop = anim ? interpolate(t, [TAP, TAP + 0.08, TAP + 0.22], [1, 1.14, 1], cl) : 1;
  const spark = anim ? interpolate(t, [TAP, TAP + 0.45], [0, 1], cl) : 0;
  const btnTxt = on ? (yt ? 'Inscrito ✓' : 'Seguindo ✓') : (yt ? 'Inscrever-se' : 'Seguir');
  const btnBg = on ? '#EFEFEF' : (yt ? '#E62117' : '#0095F6');
  return (
  <AbsoluteFill style={{ backgroundColor: 'transparent' }}>
    <div style={{ position: 'absolute', inset: 0, filter: anim ? 'none' : borda(14) }}>
      {/* balão do Cusco */}
      <div style={{ position: 'absolute', left: 70, top: 120, width: 470, background: '#fff', border: `7px solid ${INK}`, borderRadius: 60, padding: '26px 30px', textAlign: 'center', fontFamily: COMIC, fontWeight: 700, fontSize: 64, lineHeight: 1.05, color: INK, transform: `rotate(${balR}deg) scale(${balS})` }}>
        AU AU! 🐾<br /><span style={{ fontSize: 50 }}>{yt ? 'Se inscreve!' : 'Segue a gente!'}</span>
        <svg width={110} height={90} style={{ position: 'absolute', right: -84, top: 60, overflow: 'visible' }}>
          <path d="M22,4 L116,44 L22,78 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <rect x={12} y={9} width={26} height={64} fill="#fff" />
        </svg>
      </div>
      {/* Cusco */}
      <Img src={staticFile('img/figurinha/cusco.png')} style={{ position: 'absolute', left: 462, top: 120, height: 840, transformOrigin: '50% 100%', transform: `translateY(${bob}px) rotate(${tilt}deg)` }} />
      {/* card com o botão */}
      <div style={{ position: 'absolute', left: 40, top: 640, width: 640, background: INK, border: '6px solid #fff', borderRadius: 40, padding: '26px 30px 32px', transform: 'rotate(-2deg)', boxShadow: '0 0 0 6px ' + INK }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#fff', textAlign: 'center', lineHeight: 1.1 }}>
          {yt ? 'SE INSCREVE NO' : 'SEGUE O'}<br /><span style={{ color: MUST, fontSize: 62 }}>BAH, TU SABIA?</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20, position: 'relative' }}>
          <div style={{ background: btnBg, borderRadius: 22, minWidth: yt ? 330 : 360, textAlign: 'center', padding: '14px 20px', marginRight: yt ? 60 : 0, fontFamily: FONT, fontWeight: 800, fontSize: yt ? 46 : 52, color: on ? INK : '#fff', transform: `scale(${pop})` }}>
            {btnTxt}
          </div>
          {spark > 0 && spark < 1 && Array.from({ length: 8 }).map((_, k) => {
            const a = (k / 8) * W, r = 150 + spark * 120;
            return <div key={k} style={{ position: 'absolute', left: (yt ? 245 : 290) + Math.cos(a) * r, top: 40 + Math.sin(a) * r * 0.45, fontSize: 40, opacity: 1 - spark, fontFamily: FONT }}>{k % 2 ? '✨' : '❤️'}</div>;
          })}
          <div style={{ position: 'absolute', right: yt ? 0 : 40, top: 26, fontSize: 88, fontFamily: FONT, transform: `translate(${handIn * 90}px, ${handIn * 120}px) rotate(-18deg) scale(${press})`, opacity: anim ? 1 - handIn * 0.0 : 1 }}>👆</div>
        </div>
      </div>
    </div>
  </AbsoluteFill>
  );
};
