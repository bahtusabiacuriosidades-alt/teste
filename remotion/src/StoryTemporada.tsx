import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';

/** Story: "E se a HQ virasse temporada?", pergunta ao público + mini spoiler de "Rumo ao Rodeio".
 *  O adesivo de ENQUETE é colado no Instagram, no espaço tracejado. Áreas seguras: 250 px em cima, 300 px embaixo. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const COMIC = 'ComicNeue, Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';

const Painel: React.FC<{ src: string; x: number; y: number; rot: number; letra: string; cor: string; pos?: string }> = ({ src, x, y, rot, letra, cor, pos = 'center 30%' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 430, height: 370, transform: `rotate(${rot}deg)` }}>
    <div style={{ width: '100%', height: '100%', border: `9px solid ${INK}`, background: '#fff', boxShadow: '14px 16px 0 rgba(26,18,8,.55)', overflow: 'hidden' }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos }} />
    </div>
    <div style={{ position: 'absolute', top: -46, left: -34, width: 110, height: 110, borderRadius: 60, background: cor, border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, color: '#fff', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill' }}>
      {letra}
    </div>
  </div>
);

export const StoryTemporada: React.FC<{ placeholder?: boolean }> = ({ placeholder = true }) => (
  <AbsoluteFill style={{ backgroundColor: '#F5B82E' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <radialGradient id="stBg" cx="50%" cy="38%" r="80%">
          <stop offset="0" stopColor="#FFE58A" />
          <stop offset="0.5" stopColor="#F5A623" />
          <stop offset="1" stopColor="#B8401A" />
        </radialGradient>
        <pattern id="stDots" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="13" cy="13" r="5" fill="#7A2A08" opacity="0.18" />
        </pattern>
      </defs>
      <rect width={1080} height={1920} fill="url(#stBg)" />
      <g opacity={0.28}>
        {Array.from({ length: 28 }).map((_, i) => (
          <path key={i} d="M540,700 L510,-500 L570,-500 Z" fill="#FFF6D0" transform={`rotate(${i * (360 / 28)} 540 700)`} />
        ))}
      </g>
      <rect width={1080} height={1920} fill="url(#stDots)" />
    </svg>

    {/* selo do canal */}
    <div style={{ position: 'absolute', top: 258, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: INK, borderRadius: 40, padding: '12px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 36, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
        <span style={{ color: MUST }}>BAH, TU SABIA?</span> · 📚 IDEIA NOVA
      </div>
    </div>

    {/* manchete */}
    <div style={{ position: 'absolute', top: 340, left: 30, right: 30, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1.0, color: '#fff', WebkitTextStroke: `15px ${INK}`, paintOrder: 'stroke fill', transform: 'rotate(-2deg)' }}>
      <div style={{ fontSize: 76 }}>E SE A NOSSA HQ</div>
      <div style={{ fontSize: 96, color: '#FFE27A', WebkitTextStroke: `18px ${INK}` }}>VIRASSE SÉRIE?</div>
    </div>
    <div style={{ position: 'absolute', top: 550, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ maxWidth: 860, textAlign: 'center', background: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '10px 26px', fontFamily: COMIC, fontWeight: 700, fontSize: 42, lineHeight: 1.1, color: INK, transform: 'rotate(1.5deg)', boxShadow: `8px 8px 0 ${INK}` }}>
        uma história em capítulos… e <b style={{ color: '#C62828' }}>TU ESCOLHE</b> o que acontece!
      </div>
    </div>

    {/* dois quadros: caminho A e caminho B */}
    <Painel src="img/hq/c03/q1.jpg" x={70} y={700} rot={-5} letra="A" cor="#1F6FA8" />
    <Painel src="img/hq/c02/q3.jpg" x={580} y={715} rot={4} letra="B" cor="#C62828" />
    <div style={{ position: 'absolute', top: 840, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: 120, height: 120, borderRadius: 70, background: '#FFE27A', border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 46, color: INK, boxShadow: `6px 6px 0 ${INK}` }}>
        OU
      </div>
    </div>
    <div style={{ position: 'absolute', top: 1100, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#fff', WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill' }}>
      no fim de cada capítulo: COMENTA A OU B 👇
    </div>

    {/* mini spoiler */}
    <div style={{ position: 'absolute', top: 1160, left: 50, right: 50, height: 255, background: '#FFF8E6', border: `7px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, transform: 'rotate(-1deg)', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 16, left: 24, background: INK, color: MUST, borderRadius: 12, padding: '6px 16px', fontFamily: FONT, fontWeight: 900, fontSize: 28 }}>
        🤫 MINI SPOILER · TEMPORADA 1
      </div>
      <div style={{ position: 'absolute', top: 70, left: 26, width: 640, fontFamily: FONT, fontWeight: 900, fontSize: 52, color: '#B2361A', lineHeight: 1 }}>
        RUMO AO RODEIO 🤠
      </div>
      <div style={{ position: 'absolute', top: 128, left: 26, width: 640, fontFamily: COMIC, fontWeight: 700, fontSize: 29, color: INK, lineHeight: 1.18 }}>
        Faltam 4 semanas pro rodeio. A Guria quer dançar… o Piá só quer saber de bola. E uma dupla de campeões vai cruzar o caminho deles 👀
      </div>
      {/* silhuetas misteriosas dos gêmeos */}
      <svg width={320} height={255} viewBox="0 0 320 255" style={{ position: 'absolute', right: -10, top: 0 }}>
        <PiaDefs />
        <GuriaDefs />
        <defs>
          <filter id="stSil"><feColorMatrix type="matrix" values="0 0 0 0 0.10  0 0 0 0 0.07  0 0 0 0 0.03  0 0 0 1 0" /></filter>
        </defs>
        <g filter="url(#stSil)">
          <g transform="translate(95,290) scale(0.19)"><Pia t={0.5} talk={0} expr="smug" arms="cross" shadow={false} /></g>
          <g transform="translate(215,290) scale(-0.19,0.19)"><Guria t={0.8} talk={0} expr="smug" arms="hips" shadow={false} /></g>
        </g>
        <text x={95} y={70} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill="#FFE27A" stroke={INK} strokeWidth={8} paintOrder="stroke">?</text>
        <text x={215} y={70} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill="#FFE27A" stroke={INK} strokeWidth={8} paintOrder="stroke">?</text>
      </svg>
    </div>

    {/* chamada + espaço da enquete */}
    <div style={{ position: 'absolute', top: 1440, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, fontFamily: FONT }}>
      <div style={{ background: '#C62828', color: '#fff', borderRadius: 40, padding: '12px 32px', fontWeight: 900, fontSize: 40, border: '5px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,.35)' }}>
        TU TOPA? VOTA AQUI 👇
      </div>
      {placeholder && (
        <div style={{ marginTop: 6, width: 600, height: 120, borderRadius: 26, border: '5px dashed rgba(255,255,255,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 30, background: 'rgba(0,0,0,.22)' }}>
          cole o adesivo de ENQUETE aqui
        </div>
      )}
    </div>
  </AbsoluteFill>
);
