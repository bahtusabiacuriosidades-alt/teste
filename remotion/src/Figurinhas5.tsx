import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import './fonts';

/** 5 figurinhas animadas (GIF) pros comentários. Recortes da HQ em public/img/figurinha/.
 *  Renderizar sem fundo e passar no tools/figurinha_gif.py (põe a borda branca de adesivo). */
export const F5_FPS = 30, F5_DUR = 90;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';
const MUST = '#F2B630';
const W = Math.PI * 2;
const ct = (px: number) => ({ WebkitTextStroke: `${px}px ${INK}`, paintOrder: 'stroke fill' as const });
const fig = (n: string) => staticFile(`img/figurinha/${n}.png`);
const Txt: React.FC<{ x?: number; y: number; size: number; color?: string; rot?: number; s?: number; children: React.ReactNode; st?: number }> = ({ x = 0, y, size, color = '#fff', rot = 0, s = 1, children, st }) => (
  <div style={{ position: 'absolute', left: x, right: x ? undefined : 0, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, color, transform: `rotate(${rot}deg) scale(${s})`, whiteSpace: 'nowrap', ...ct(st ?? Math.round(size / 5)) }}>{children}</div>
);
const Faixa: React.FC<{ y: number; children: React.ReactNode; bg?: string; size?: number; rot?: number }> = ({ y, children, bg = INK, size = 46, rot = -2 }) => (
  <div style={{ position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: bg, border: '6px solid #fff', boxShadow: `0 0 0 6px ${INK}`, borderRadius: 30, padding: '12px 34px', fontFamily: FONT, fontWeight: 900, fontSize: size, color: '#fff', transform: `rotate(${rot}deg)`, whiteSpace: 'nowrap' }}>{children}</div>
  </div>
);

export const Figurinha5: React.FC<{ v: 'bah' | 'vota' | 'sininho' | 'valeu' | 'kkk' }> = ({ v }) => {
  const t = useCurrentFrame() / F5_FPS; // loop de 3 s: tudo periódico em 3 s, 1,5 s, 1 s, 0,75 s…
  const s = (per: number, ph = 0) => Math.sin((t / per) * W + ph);

  if (v === 'bah') {
    const shake = Math.sin(t * W * 6) * (t % 1.5 < 0.5 ? 1 : 0.25);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1080} style={{ position: 'absolute' }}>
          <g transform={`translate(540 600) rotate(${t * 40})`}>
            {Array.from({ length: 16 }).map((_, i) => <polygon key={i} points="0,0 -60,-470 60,-470" fill={i % 2 ? MUST : '#FFE27A'} stroke={INK} strokeWidth={5} transform={`rotate(${i * 22.5})`} />)}
            <circle r={300} fill="#FFE27A" stroke="none" />
          </g>
        </svg>
        <Img src={fig('lauro_bah')} style={{ position: 'absolute', left: 540 - 703 * 0.95 / 2 + 20, top: 270, height: 924 * 0.95, transform: `translateX(${shake * 6}px)` }} />
        <Txt y={70} size={250} color={MUST} rot={-6 + shake * 3} s={1 + 0.06 * Math.abs(s(0.75))}>BAH!</Txt>
        <div style={{ position: 'absolute', left: 820, top: 300, fontSize: 120, fontFamily: FONT, transform: `rotate(${shake * 10}deg)` }}>😱</div>
        <Faixa y={940}>BAH, TU SABIA? 🤠</Faixa>
      </AbsoluteFill>
    );
  }
  if (v === 'vota') {
    const a = Math.max(0, s(1.5)), b = Math.max(0, -s(1.5));
    return (
      <AbsoluteFill>
        <Img src={fig('guria_cintura')} style={{ position: 'absolute', left: 30, top: 140 + s(1.5, 1) * 6, height: 900 }} />
        <Txt x={440} y={120} size={92} color={MUST} rot={-4}>JÁ VOTOU?</Txt>
        {[['🅰️', '#2F7DE1', a, 330], ['🅱️', '#E0453A', b, 520]].map(([e, c, k, y]) => (
          <div key={e as string} style={{ position: 'absolute', left: 560, top: y as number, width: 360, height: 150, borderRadius: 40, background: c as string, border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontFamily: FONT, transform: `scale(${1 + 0.16 * (k as number)}) rotate(${(k as number) * -4}deg)` }}>{e}</div>
        ))}
        <Txt x={470} y={730} size={58} rot={-2}>COMENTA AÍ!</Txt>
        <div style={{ position: 'absolute', left: 690, top: 810 + Math.abs(s(0.5)) * 26, fontSize: 110, fontFamily: FONT }}>👇</div>
      </AbsoluteFill>
    );
  }
  if (v === 'sininho') {
    const hop = Math.abs(s(1.5)) * 70;               // 2 pulos por ciclo
    const ring = s(0.375) * 22 * (0.5 + 0.5 * Math.abs(s(1.5)));
    return (
      <AbsoluteFill>
        <Img src={fig('pia_pulo')} style={{ position: 'absolute', left: 20, top: 210 - hop, height: 760 }} />
        <div style={{ position: 'absolute', left: 620, top: 150, width: 300, height: 300, transformOrigin: '50% 8%', transform: `rotate(${ring}deg)`, fontSize: 270, lineHeight: '300px', textAlign: 'center', fontFamily: FONT }}>🔔</div>
        <svg width={1080} height={1080} style={{ position: 'absolute', opacity: 0.6 + 0.4 * Math.abs(s(0.375)) }}>
          {[-1, 1].map((d) => [0, 1].map((k) => <path key={`${d}${k}`} d={`M${770 + d * (170 + k * 45)},${230} q${d * 30},${70} 0,${140}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />))}
        </svg>
        <Txt x={500} y={490} size={74} color={MUST} rot={-3}>ATIVA O</Txt>
        <Txt x={480} y={575} size={96} color={MUST} rot={-3}>SININHO!</Txt>
        <Faixa y={900} size={40}>pra não perder nenhum capítulo 📚</Faixa>
      </AbsoluteFill>
    );
  }
  if (v === 'valeu') {
    return (
      <AbsoluteFill>
        {Array.from({ length: 7 }).map((_, i) => {
          const ph = ((t / 3 + i / 7) % 1);
          return <div key={i} style={{ position: 'absolute', left: 120 + ((i * 137) % 820), top: 900 - ph * 760, fontSize: 70 + (i % 3) * 20, fontFamily: FONT, transform: `scale(${Math.min(1, Math.sin(ph * Math.PI) * 2.5)}) rotate(${Math.sin(ph * W + i) * 15}deg)` }}>❤️</div>;
        })}
        <Img src={fig('guria_danca')} style={{ position: 'absolute', left: 150, top: 240, height: 780, transformOrigin: '50% 95%', transform: `rotate(${s(1.5) * 5}deg)` }} />
        <div style={{ position: 'absolute', left: 650, top: 365, fontSize: 76, fontFamily: FONT, transform: `scale(${1 + 0.2 * Math.abs(s(0.75))})` }}>❤️</div>
        <Txt y={60} size={150} color={MUST} rot={-4} s={1 + 0.04 * s(0.75)}>VALEU,</Txt>
        <Txt y={200} size={130} color="#fff" rot={-4} s={1 + 0.04 * s(0.75, 1)}>TCHÊ!</Txt>
      </AbsoluteFill>
    );
  }
  // kkk
  const laugh = Math.sin(t * W * 5) * 3;
  return (
    <AbsoluteFill>
      <Img src={fig('cusco_feliz')} style={{ position: 'absolute', left: 520, top: 300, height: 760, transformOrigin: '50% 100%', transform: `rotate(${laugh}deg) translateY(${-Math.abs(Math.sin(t * W * 5)) * 10}px)` }} />
      <div style={{ position: 'absolute', left: 40, top: 110, display: 'flex' }}>
        {'KKKKKK'.split('').map((c, i) => (
          <div key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 190, color: i % 2 ? '#fff' : MUST, transform: `translateY(${Math.sin(t * W * 2 - i * 0.9) * 30}px) rotate(${Math.sin(t * W * 2 - i) * 8}deg)`, ...ct(34) }}>{c}</div>
        ))}
      </div>
      {[[90, 420, 0], [300, 560, 1.5], [120, 760, 0.75]].map(([x, y, ph], i) => {
        const k = ((t + ph) % 1.5) / 1.5;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, fontSize: 150, fontFamily: FONT, transform: `scale(${0.6 + Math.sin(k * Math.PI) * 0.5}) rotate(${(k - 0.5) * 30}deg)` }}>😂</div>;
      })}
    </AbsoluteFill>
  );
};
