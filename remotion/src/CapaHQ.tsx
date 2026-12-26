import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';

/** Capa do Reels da HQ (Rumo ao Rodeio). Página da HQ em tela cheia, título no estilo do canal.
 *  Texto importante entre y≈300 e y≈1600 (o perfil corta a capa em 3:4). */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const COMIC = 'ComicNeue, Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';
const contorno = (px: number) => ({ WebkitTextStroke: `${px}px ${INK}`, paintOrder: 'stroke fill' as const });

type P = { img: string; imgPos?: string; cobrirTopo?: number; cap: number; titulo: string; tituloSize?: number; pergunta: string; marcaTop?: number; perguntaTop?: number };
export const CAPA_T1C3: P = { img: 'img/stories/hoje_cap03.jpg', cobrirTopo: 560, cap: 3, titulo: 'PÉ ESQUERDO', tituloSize: 116, pergunta: 'O Piá vai aprender a CHULA?' };
export const CAPA_T1C5B: P = { img: 'img/stories/capa_t1c05b.jpg', cobrirTopo: 640, cap: 5, titulo: 'A LANÇA SUMIDA', tituloSize: 104, pergunta: 'Quem pegou a lança? 🔍', marcaTop: 1840 };
export const CAPA_T1C4B: P = { img: 'img/stories/capa_t1c04b.jpg', cobrirTopo: 700, cap: 4, titulo: 'O VESTIDO', tituloSize: 128, pergunta: 'Será que o Cusco obedeceu? 👀', marcaTop: 1840 };

export const CAPA_T1C6B: P = { img: 'img/stories/capa_t1c06b.jpg', cobrirTopo: 640, cap: 6, titulo: 'O SEGREDO DA\nDONA COTA', tituloSize: 92, pergunta: 'Por que ela nunca mais dançou? 💔', perguntaTop: 630, marcaTop: 1850 };
export const CAPA_T1C7A: P = { img: 'img/stories/capa_t1c07a.jpg', cobrirTopo: 640, cap: 7, titulo: 'O ENSAIO\nGERAL', tituloSize: 100, pergunta: 'O Piá vai desistir da chula? 😢', perguntaTop: 630, marcaTop: 1850 };

export const CAPA_T1C8A: P = { img: 'img/hq/t1c08a/q10.jpg', imgPos: '45% center', cap: 8, titulo: 'PÉ NA\nESTRADA', tituloSize: 116, pergunta: 'Atolou! E o rodeio é amanhã! 😱', perguntaTop: 1660, marcaTop: 1850 };

export const CAPA_T1C9A: P = { img: 'img/hq/t1c09a/capa_1080x1920.jpg', cap: 9, titulo: 'O PARQUE\nDO RODEIO', tituloSize: 112, pergunta: 'Será que o tio Lauro assina? 😱', perguntaTop: 1640, marcaTop: 1850 };

export const CAPA_T1C10A: P = { img: 'img/hq/t1c10a/q10.jpg', imgPos: '70% center', cap: 10, titulo: 'NO\nTABLADO', tituloSize: 128, pergunta: 'A gaita PAROU no meio da dança! 😱', perguntaTop: 1640, marcaTop: 1850 };

export const CapaHQ: React.FC<P> = ({ img, imgPos = 'center', cobrirTopo = 0, cap, titulo, tituloSize = 128, pergunta, marcaTop = 1540, perguntaTop = 560 }) => (
  <AbsoluteFill style={{ backgroundColor: '#0B1430', overflow: 'hidden' }}>
    <Img src={staticFile(img)} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: imgPos }} />
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,10,24,.85) 0%, rgba(8,10,24,.55) 30%, rgba(8,10,24,0) 46%, rgba(8,10,24,0) 70%, rgba(8,10,24,.75) 88%, rgba(8,10,24,.9) 100%)' }} />

    {cobrirTopo > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: cobrirTopo + 80, background: `linear-gradient(180deg, #0B1430 0%, #0E1A3D ${Math.round(cobrirTopo / (cobrirTopo + 80) * 100)}%, rgba(14,26,61,0) 100%)` }} />}
    {cobrirTopo > 0 && (
      <svg width={1080} height={cobrirTopo} style={{ position: 'absolute', top: 0 }}>
        {Array.from({ length: 46 }).map((_, i) => <circle key={i} cx={(i * 211.7) % 1080} cy={20 + ((Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1) * (cobrirTopo - 60)} r={i % 7 === 0 ? 3.2 : 1.6} fill="#fff" opacity={0.35 + (i % 4) * 0.15} />)}
      </svg>
    )}
    <div style={{ position: 'absolute', top: 330, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: INK, borderRadius: 40, padding: '12px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 36, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
        <span style={{ color: MUST }}>RUMO AO RODEIO 🤠</span> · CAP. {cap}
      </div>
    </div>
    <div style={{ position: 'absolute', top: 410, left: 0, right: 0, textAlign: 'center', transform: 'rotate(-2deg)', fontFamily: FONT, fontWeight: 900, fontSize: tituloSize, lineHeight: 1, whiteSpace: 'pre-line', color: '#FFE27A', ...contorno(22) }}>
      {titulo}
    </div>
    <div style={{ position: 'absolute', top: perguntaTop, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '6px 26px', fontFamily: COMIC, fontWeight: 700, fontSize: 44, color: INK, transform: 'rotate(1.5deg)', boxShadow: `7px 7px 0 ${INK}` }}>
        {pergunta}
      </div>
    </div>

    <div style={{ position: 'absolute', top: marcaTop, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, fontFamily: FONT }}>
      <div style={{ fontWeight: 800, fontSize: 30, color: '#fff', ...contorno(7) }}>BAH, TU SABIA? · HQ 📚</div>
    </div>
  </AbsoluteFill>
);
