import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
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

export const FigurinhaSegue: React.FC<{ yt?: boolean }> = ({ yt = false }) => (
  <AbsoluteFill style={{ backgroundColor: 'transparent' }}>
    <div style={{ position: 'absolute', inset: 0, filter: borda(14) }}>
      {/* balão do Cusco */}
      <div style={{ position: 'absolute', left: 70, top: 120, width: 470, background: '#fff', border: `7px solid ${INK}`, borderRadius: 60, padding: '26px 30px', textAlign: 'center', fontFamily: COMIC, fontWeight: 700, fontSize: 64, lineHeight: 1.05, color: INK, transform: 'rotate(-4deg)' }}>
        AU AU! 🐾<br /><span style={{ fontSize: 50 }}>{yt ? 'Se inscreve!' : 'Segue a gente!'}</span>
        <svg width={110} height={90} style={{ position: 'absolute', right: -84, top: 60, overflow: 'visible' }}>
          <path d="M22,4 L116,44 L22,78 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <rect x={12} y={9} width={26} height={64} fill="#fff" />
        </svg>
      </div>
      {/* Cusco */}
      <Img src={staticFile('img/figurinha/cusco.png')} style={{ position: 'absolute', left: 462, top: 120, height: 840 }} />
      {/* card com o botão */}
      <div style={{ position: 'absolute', left: 40, top: 640, width: 640, background: INK, border: '6px solid #fff', borderRadius: 40, padding: '26px 30px 32px', transform: 'rotate(-2deg)', boxShadow: '0 0 0 6px ' + INK }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#fff', textAlign: 'center', lineHeight: 1.1 }}>
          {yt ? 'SE INSCREVE NO' : 'SEGUE O'}<br /><span style={{ color: MUST, fontSize: 62 }}>BAH, TU SABIA?</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20, position: 'relative' }}>
          <div style={{ background: yt ? '#E62117' : '#0095F6', borderRadius: 22, padding: yt ? '14px 34px' : '14px 70px', marginRight: yt ? 60 : 0, fontFamily: FONT, fontWeight: 800, fontSize: yt ? 46 : 52, color: '#fff' }}>
            {yt ? 'Inscrever-se' : 'Seguir'}
          </div>
          <div style={{ position: 'absolute', right: yt ? 0 : 60, top: 26, fontSize: 88, fontFamily: FONT, transform: 'rotate(-18deg)' }}>👆</div>
        </div>
      </div>
    </div>
  </AbsoluteFill>
);
