import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';

/** Story pra compartilhar o post da HQ e pedir o voto A ou B (7/12/2026, cap. 1 de "Rumo ao Rodeio").
 *  No Instagram: compartilhar o post nos stories, encaixar o card do post no espaço tracejado de cima
 *  e colar o adesivo de ENQUETE (A / B) no espaço tracejado de baixo.
 *  Áreas seguras: 250 px em cima, 300 px embaixo. `placeholder: false` tira os tracejados. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const COMIC = 'ComicNeue, Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';

export type VotoHQ = { cap: string; pergunta: string; a: string; b: string; prazo: string; fundoA: string; fundoB: string };
export const VOTO_T1C1: VotoHQ = {
  cap: 'CAPÍTULO 1 · O CARTAZ',
  pergunta: 'E AGORA, PIÁ?',
  a: 'Ele fica e encara o ensaio',
  b: 'Ele dá meia-volta e foge',
  prazo: '⏰ VALE ATÉ HOJE, 12H',
  fundoA: 'img/hq/t1c01/q10.jpg',
  fundoB: 'img/hq/t1c01/q9.jpg',
};

export const VOTO_T1C2A: VotoHQ = {
  cap: 'CAPÍTULO 2 · O PRIMEIRO ENSAIO',
  pergunta: 'E AGORA, PIÁ?',
  a: 'Aprender a chula com a lança do avô',
  b: 'Ficar só no pezinho com a Guria',
  prazo: '⏰ VALE ATÉ QUARTA, 20H',
  fundoA: 'img/hq/t1c02a/q10.jpg',
  fundoB: 'img/hq/t1c02a/q9.jpg',
};

const Opcao: React.FC<{ letra: string; txt: string; cor: string; rot: number }> = ({ letra, txt, cor, rot }) => (
  <div style={{ position: 'relative', width: 600, height: 140, background: '#FFF8E6', border: `7px solid ${INK}`, borderRadius: 22, boxShadow: `8px 8px 0 ${INK}`, transform: `rotate(${rot}deg)`, display: 'flex', alignItems: 'center', padding: '0 20px 0 96px', boxSizing: 'border-box' }}>
    <div style={{ position: 'absolute', left: -30, top: 12, width: 112, height: 112, borderRadius: 60, background: cor, border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, color: '#fff', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill' }}>
      {letra}
    </div>
    <div style={{ fontFamily: COMIC, fontWeight: 700, fontSize: 38, lineHeight: 1.1, color: INK }}>{txt}</div>
  </div>
);

export const StoryVotoHQ: React.FC<{ placeholder?: boolean; v?: VotoHQ }> = ({ placeholder = true, v = VOTO_T1C1 }) => (
  <AbsoluteFill style={{ backgroundColor: '#F5B82E', overflow: 'hidden' }}>
    {/* fundo: o último quadro da HQ, desfocado, com raios de HQ por cima */}
    <Img src={staticFile(v.fundoA)} style={{ position: 'absolute', left: -200, top: -100, width: 1480, height: 2120, objectFit: 'cover', filter: 'blur(26px) saturate(1.2) brightness(0.8)' }} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <radialGradient id="svBg" cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#FFE58A" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#F5A623" stopOpacity="0.7" />
          <stop offset="1" stopColor="#8A2A10" stopOpacity="0.92" />
        </radialGradient>
        <pattern id="svDots" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="13" cy="13" r="5" fill="#7A2A08" opacity="0.18" />
        </pattern>
      </defs>
      <rect width={1080} height={1920} fill="url(#svBg)" />
      <g opacity={0.25}>
        {Array.from({ length: 28 }).map((_, i) => (
          <path key={i} d="M540,820 L510,-500 L570,-500 Z" fill="#FFF6D0" transform={`rotate(${i * (360 / 28)} 540 820)`} />
        ))}
      </g>
      <rect width={1080} height={1920} fill="url(#svDots)" />
    </svg>

    {/* selo */}
    <div style={{ position: 'absolute', top: 255, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: INK, borderRadius: 40, padding: '12px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
        <span style={{ color: MUST }}>RUMO AO RODEIO 🤠</span> · {v.cap}
      </div>
    </div>
    {/* pergunta */}
    <div style={{ position: 'absolute', top: 330, left: 20, right: 20, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1, color: '#FFE27A', WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', fontSize: 112, transform: 'rotate(-2deg)' }}>
      {v.pergunta}
    </div>

    {/* espaço do post compartilhado */}
    {placeholder && (
      <div style={{ position: 'absolute', top: 480, left: 190, width: 700, height: 650, borderRadius: 30, border: '6px dashed rgba(255,255,255,.95)', background: 'rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#fff', lineHeight: 1.25 }}>
        encaixe aqui<br />o POST da HQ 📚
      </div>
    )}

    {/* opções A e B */}
    <div style={{ position: 'absolute', top: 1160, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ marginLeft: 30 }}><Opcao letra="A" txt={v.a} cor="#1F6FA8" rot={-2} /></div>
      <div style={{ marginLeft: 70 }}><Opcao letra="B" txt={v.b} cor="#C62828" rot={1.5} /></div>
    </div>

    {/* chamada + enquete */}
    <div style={{ position: 'absolute', top: 1505, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, fontFamily: FONT }}>
      <div style={{ background: '#C62828', color: '#fff', borderRadius: 40, padding: '10px 30px', fontWeight: 900, fontSize: 38, border: '5px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,.35)' }}>
        VOTA AQUI 👇 · {v.prazo}
      </div>
      {placeholder && (
        <div style={{ marginTop: 6, width: 600, height: 105, borderRadius: 26, border: '5px dashed rgba(255,255,255,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 30, background: 'rgba(0,0,0,.25)' }}>
          cole o adesivo de ENQUETE (A / B)
        </div>
      )}
    </div>
  </AbsoluteFill>
);
