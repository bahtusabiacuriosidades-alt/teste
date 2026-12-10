import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';

/** Story: resultado da votação do cap. 1 de "Rumo ao Rodeio" (7/12/2026): venceu a 🅰️, o Piá fica.
 *  Sem porcentagem (só com número real). Prévia do cap. 2 com a 1ª página e espaço pro adesivo de contagem regressiva.
 *  Áreas seguras: 250 px em cima, 300 px embaixo. `placeholder: false` tira o tracejado. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const COMIC = 'ComicNeue, Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';
const CORES = ['#FFE27A', '#FFFFFF', '#1F6FA8', '#C62828', '#6E9A45', '#F48FB1'];

type P = { placeholder?: boolean; manchete?: string; mancheteSize?: number; sub?: string; img?: string; imgPos?: string; etiqueta?: string; chamada?: string };
/** Cap. 3 → 4 (10/12/2026): venceu a 🅰️, o Piá dança só o pezinho com a Guria. */
export const VENCEU_T1C3 = { manchete: 'SÓ O PEZINHO!', mancheteSize: 90, sub: '…o Piá cumpre a promessa com a Guria! 💃', img: 'img/hq/t1c03a/q10.jpg', imgPos: 'center 30%', etiqueta: 'ONDE PARAMOS 👀', chamada: 'CAPÍTULO 4 SAI SÁBADO! 📚' };
export const StoryVenceuA: React.FC<P> = ({ placeholder = true, manchete = 'O PIÁ FICA!', mancheteSize = 112, sub = '…e vai encarar o ensaio de dança! 💃', img = 'img/hq/t1c02a/q1.jpg', imgPos = 'center 35%', etiqueta = 'PRÉVIA 👀', chamada = 'CAPÍTULO 2 SAI AMANHÃ! 📚' }) => (
  <AbsoluteFill style={{ backgroundColor: '#1F6FA8', overflow: 'hidden' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <PiaDefs />
      <GuriaDefs />
      <defs>
        <radialGradient id="vaBg" cx="50%" cy="35%" r="80%">
          <stop offset="0" stopColor="#7FC8FF" />
          <stop offset="0.5" stopColor="#1F6FA8" />
          <stop offset="1" stopColor="#0B2D4F" />
        </radialGradient>
        <pattern id="vaDots" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="13" cy="13" r="5" fill="#06223D" opacity="0.2" />
        </pattern>
      </defs>
      <rect width={1080} height={1920} fill="url(#vaBg)" />
      <g opacity={0.22}>
        {Array.from({ length: 28 }).map((_, i) => (
          <path key={i} d="M540,520 L510,-600 L570,-600 Z" fill="#FFFFFF" transform={`rotate(${i * (360 / 28)} 540 520)`} />
        ))}
      </g>
      <rect width={1080} height={1920} fill="url(#vaDots)" />
      {/* confete parado */}
      {Array.from({ length: 70 }).map((_, i) => {
        const x = (i * 157.3) % 1080, y = 120 + ((i * 263.7) % 1650);
        return <rect key={i} x={x} y={y} width={16} height={28} rx={4} fill={CORES[i % CORES.length]} transform={`rotate(${(i * 47) % 360} ${x} ${y})`} opacity={0.85} />;
      })}
    </svg>

    {/* selo */}
    <div style={{ position: 'absolute', top: 255, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: INK, borderRadius: 40, padding: '12px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
        <span style={{ color: MUST }}>RUMO AO RODEIO 🤠</span> · 🗳️ RESULTADO
      </div>
    </div>
    {/* manchete */}
    <div style={{ position: 'absolute', top: 335, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 66, color: '#fff', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', transform: 'rotate(-2deg)' }}>
      VOCÊS ESCOLHERAM…
    </div>
    <div style={{ position: 'absolute', top: 420, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, transform: 'rotate(-2deg)' }}>
      <div style={{ width: 150, height: 150, borderRadius: 80, background: '#1F6FA8', border: `9px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 100, color: '#fff', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill' }}>A</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: mancheteSize, lineHeight: 1, color: '#FFE27A', WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill' }}>{manchete}</div>
    </div>
    <div style={{ position: 'absolute', top: 590, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '8px 24px', fontFamily: COMIC, fontWeight: 700, fontSize: 38, color: INK, transform: 'rotate(1.5deg)', boxShadow: `7px 7px 0 ${INK}` }}>
        {sub}
      </div>
    </div>

    {/* prévia do cap. 2: 1ª página */}
    <div style={{ position: 'absolute', top: 700, left: 170, width: 740, height: 560, transform: 'rotate(-2.5deg)' }}>
      <div style={{ width: '100%', height: '100%', border: `9px solid ${INK}`, background: '#fff', boxShadow: `14px 16px 0 rgba(6,20,40,.6)`, overflow: 'hidden' }}>
        <Img src={staticFile(img)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: imgPos }} />
      </div>
      <div style={{ position: 'absolute', top: -30, right: -40, background: '#C62828', border: `6px solid ${INK}`, borderRadius: 14, padding: '8px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#fff', transform: 'rotate(8deg)', boxShadow: `6px 6px 0 ${INK}` }}>
        {etiqueta}
      </div>
    </div>

    {/* Piá e Guria comemorando nos cantos */}
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', pointerEvents: 'none' }}>
      <g transform="translate(120,1610) scale(0.27)">
        <Pia t={0.6} talk={0.8} expr="laugh" arms="cheer" gaze={1} />
      </g>
      <g transform="translate(965,1610) scale(-0.28,0.28)">
        <Guria t={1.1} talk={0.8} expr="laugh" arms="cheer" gaze={1} />
      </g>
    </svg>

    {/* chamada + contagem regressiva */}
    <div style={{ position: 'absolute', top: 1300, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, fontFamily: FONT }}>
      <div style={{ background: '#C62828', color: '#fff', borderRadius: 40, padding: '12px 30px', fontWeight: 900, fontSize: 38, border: '5px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,.35)' }}>
        {chamada}
      </div>
      <div style={{ fontWeight: 800, fontSize: 30, color: '#fff', WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill' }}>
        valeu por votar, tchê! 🧉
      </div>
      {placeholder && (
        <div style={{ marginTop: 6, width: 560, height: 110, borderRadius: 26, border: '5px dashed rgba(255,255,255,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#fff', fontWeight: 800, fontSize: 28, background: 'rgba(0,0,0,.25)' }}>
          cole o adesivo de CONTAGEM<br />REGRESSIVA aqui
        </div>
      )}
    </div>
  </AbsoluteFill>
);
