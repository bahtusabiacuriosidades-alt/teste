import React from 'react';
import { Shot } from './camera';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { clamp, pop } from './lib';

/** emoji como imagem (public/img/emoji/<códigos>.png, gerados do Noto Color Emoji): o texto emoji deixava fantasma no render */
export const emojiSrc = (e: string) => staticFile(`img/emoji/${[...e].filter((c) => c !== '\ufe0f').map((c) => c.codePointAt(0)!.toString(16)).join('-')}.png`);

/*
 * Ritmo visual (pedido do usuário, 20/12/2026): algo muda na tela a cada 1 a 1,5 s.
 * - ritmoShots: põe cortes curtos de câmera DENTRO das falas, nas palavras, sempre que a câmera
 *   ficaria parada mais que `gap` segundos. Quem decide o enquadramento é o vídeo (`variant`).
 * - Figurinhas: emoji que pula na palavra-chave e some em ~1,1 s.
 * Conferir com tools/medir_ritmo.py (meta: intervalo médio < 1,2 s, nada parado > 2 s).
 */
export type WordT = { w: string; s: number; e: number };

export const ritmoShots = (
  base: Shot[],
  words: WordT[],
  opts: { gap?: number; ease?: number; skip?: [number, number][]; variant: (t: number, cur: Shot, k: number) => Shot | null },
): Shot[] => {
  const gap = opts.gap ?? 1.1, ease = opts.ease ?? 0.25;
  const b = [...base].sort((x, y) => x.at - y.at);
  const starts = b.map((s) => s.at - (s.ease ?? 0.9));
  const out: Shot[] = [...b];
  let last = 0, curIdx = -1, k = 0;
  for (const w of words) {
    const t = w.s;
    // plano-base em vigor e quando a câmera mexeu por último
    while (curIdx + 1 < b.length && starts[curIdx + 1] <= t) { curIdx++; k = 0; last = Math.max(last, starts[curIdx]); }
    if (curIdx < 0) continue;
    const next = starts[curIdx + 1] ?? 1e9;
    if (t - last < gap || next - t < 0.7) continue;
    if (opts.skip?.some(([a, z]) => t >= a && t <= z)) continue;
    const v = opts.variant(t, b[curIdx], k++);
    if (!v) continue;
    out.push({ ...v, at: t + ease, ease });
    last = t;
  }
  return out.sort((x, y) => x.at - y.at);
};

export type Sticker = { at: number; emoji: string; x: number; y: number; r?: number };

export const Stickers: React.FC<{ t: number; list: Sticker[]; hidden?: boolean }> = ({ t, list, hidden }) => {
  const on = hidden ? [] : list.filter((s) => t >= s.at && t < s.at + 1.15);
  // <Img> do Remotion espera a imagem carregar (no <image> do SVG ela podia sair em branco)
  return (
    <>
      {on.map((s, i) => {
        const p = t - s.at;
        const sc = pop(t, s.at, 0.2) * clamp((1.15 - p) / 0.2);
        const rot = (s.r ?? (i % 2 ? 8 : -8)) + Math.sin(p * 14) * 6 * clamp(1 - p);
        return (
          <div key={`${s.at}-${s.emoji}`} style={{ position: 'absolute', left: s.x - 95, top: s.y - 95 - p * 45, width: 190, height: 190, transform: `scale(${sc}) rotate(${rot}deg)` }}>
            <div style={{ width: 190, height: 190, borderRadius: 95, background: '#FFF8E6', border: '7px solid #1A0A04', boxShadow: '0 12px 30px rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Img src={emojiSrc(s.emoji)} style={{ width: 116, height: 116, objectFit: 'contain' }} />
            </div>
          </div>
        );
      })}
    </>
  );
};

/** clarão branco rápido numa virada (0,15 s) */
export const flash = (t: number, at: number, amt = 0.55) => (t >= at && t < at + 0.18 ? amt * (1 - (t - at) / 0.18) : 0);

/* Tarja de palavra-chave (versão "adulta", sem emoji): faixa escura, filete mostarda, entra de lado. */
export type Tag = { at: number; txt: string; sub?: string; side?: 'L' | 'R'; y?: number; dur?: number };
export const Tags: React.FC<{ t: number; list: Tag[]; hidden?: boolean }> = ({ t, list, hidden }) => {
  if (hidden) return null;
  return (
    <>
      {list.filter((g) => t >= g.at && t < g.at + (g.dur ?? 1.4)).map((g) => {
        const d = g.dur ?? 1.4, p = t - g.at;
        const inK = clamp(p / 0.18), outK = clamp((d - p) / 0.2);
        const L = (g.side ?? 'L') === 'L';
        const dx = (1 - inK) * (L ? -80 : 80) + (1 - outK) * (L ? -40 : 40);
        return (
          <div key={`${g.at}-${g.txt}`} style={{ position: 'absolute', top: g.y ?? 1250, [L ? 'left' : 'right']: 48, transform: `translateX(${dx}px) rotate(${L ? -1.5 : 1.5}deg)`, opacity: Math.min(inK, outK), clipPath: `inset(0 ${L ? (1 - inK) * 100 : 0}% 0 ${L ? 0 : (1 - inK) * 100}%)` } as React.CSSProperties}>
            <div style={{ background: 'rgba(10,12,26,.9)', borderLeft: L ? `12px solid ${'#D9A021'}` : undefined, borderRight: L ? undefined : `12px solid #D9A021`, padding: '14px 28px 16px', boxShadow: '0 14px 30px rgba(0,0,0,.45)', textAlign: L ? 'left' : 'right', fontFamily: 'Montserrat, sans-serif' }}>
              <div style={{ color: '#fff', fontWeight: 900, fontSize: 58, letterSpacing: 1, lineHeight: 1.0, whiteSpace: 'nowrap' }}>{g.txt}</div>
              {g.sub && <div style={{ color: '#D9A021', fontWeight: 800, fontSize: 30, letterSpacing: 3, marginTop: 6, whiteSpace: 'nowrap' }}>{g.sub}</div>}
            </div>
          </div>
        );
      })}
    </>
  );
};

/** tinta de clima: cor sobre a cena num intervalo, com entrada e saída suaves */
export const Clima: React.FC<{ t: number; a: number; b: number; cor: string; blend?: React.CSSProperties['mixBlendMode']; max?: number }> = ({ t, a, b, cor, blend = 'soft-light', max = 1 }) => {
  const k = clamp((t - a) / 0.4) * clamp((b - t) / 0.4) * max;
  if (k <= 0) return null;
  return <AbsoluteFill style={{ background: cor, mixBlendMode: blend, opacity: k }} />;
};
