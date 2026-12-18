import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';

/** Story "Saiu o cap. 4" de Rumo ao Rodeio (12/12/2026), texto sugerido pelo Muse.
 *  Quadro: página 7 (Lauro: "Cusco. Nem pensa."), sem estragar a surpresa. Áreas seguras: 250 px em cima, 300 px embaixo. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const COMIC = 'ComicNeue, Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';
const contorno = (px: number) => ({ WebkitTextStroke: `${px}px ${INK}`, paintOrder: 'stroke fill' as const });

const Voto: React.FC<{ top: number; letra: string; cor: string; texto: string }> = ({ top, letra, cor, texto }) => (
  <div style={{ position: 'absolute', top, left: 80, right: 80, height: 96, borderRadius: 48, background: 'rgba(255,255,255,.94)', border: `5px solid ${INK}`, boxShadow: `7px 8px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', fontFamily: FONT, fontWeight: 900, color: INK }}>
    <div style={{ width: 64, height: 64, flex: 'none', borderRadius: 32, background: cor, color: '#fff', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38 }}>{letra}</div>
    <div style={{ fontSize: 34, lineHeight: 1.1 }}>{texto}</div>
  </div>
);

export const StoryCap4: React.FC<{ caixa?: boolean }> = () => (
  <AbsoluteFill style={{ background: '#2A180F', overflow: 'hidden' }}>
    <Img src={staticFile('img/hq/t1c04b/q8.jpg')} style={{ position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', filter: 'blur(26px) brightness(.42)' }} />

    <div style={{ position: 'absolute', top: 262, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: INK, borderRadius: 40, padding: '10px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
        <span style={{ color: MUST }}>RUMO AO RODEIO 🤠</span> · CAP. 4 “O VESTIDO”
      </div>
    </div>
    <div style={{ position: 'absolute', top: 340, left: 0, right: 0, textAlign: 'center', transform: 'rotate(-2deg)', fontFamily: FONT, fontWeight: 900, lineHeight: 1 }}>
      <div style={{ fontSize: 96, color: '#FFE27A', ...contorno(18) }}>🚨 SAIU O CAP. 4!</div>
    </div>

    {/* quadro da HQ: o aviso do Lauro */}
    <div style={{ position: 'absolute', top: 500, left: 90, width: 900, height: 640, border: `8px solid ${INK}`, borderRadius: 10, overflow: 'hidden', boxShadow: `12px 12px 0 ${INK}, 0 0 0 6px #fff`, transform: 'rotate(1.2deg)', background: '#fff' }}>
      <Img src={staticFile('img/hq/t1c04b/q7.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 42%' }} />
      <div style={{ position: 'absolute', right: 26, top: 22, background: '#fff', border: `5px solid ${INK}`, borderRadius: 30, padding: '8px 22px', fontFamily: COMIC, fontWeight: 700, fontSize: 40, color: INK }}>
        Cusco. Nem pensa. 😠
      </div>
    </div>

    <div style={{ position: 'absolute', top: 1180, left: 70, right: 70, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, lineHeight: 1.15, color: '#fff', ...contorno(9) }}>
      O Cusco fez o que o tio Lauro mandou <span style={{ color: '#FF6B5B' }}>NÃO</span> fazer… 🐕👗
    </div>

    <Voto top={1330} letra="A" cor="#1F6FA8" texto="Vestido emprestado da Bela" />
    <Voto top={1444} letra="B" cor="#C62828" texto="Costurar com a Dona Cota" />

    <div style={{ position: 'absolute', top: 1570, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{ background: MUST, border: `6px solid ${INK}`, borderRadius: 18, padding: '8px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: INK, transform: 'rotate(-1.5deg)', boxShadow: `7px 7px 0 ${INK}` }}>
        ▶️ CORRE NO FEED E VOTA NOS COMENTÁRIOS!
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#FFE27A', ...contorno(6) }}>vale até segunda, 20h</div>
    </div>
  </AbsoluteFill>
);
