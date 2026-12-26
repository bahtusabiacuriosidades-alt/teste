import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';

/** Capa da série "Rumo ao Rodeio" no Instagram. Vertical 1080×1920 (tudo importante no quadrado central, y 420–1500)
 *  e quadrada 1080×1080 (prop quadrada). Fundo: turma toda na caminhonete (cap. 8, pág. 6). */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';
const contorno = (px: number) => ({ WebkitTextStroke: `${px}px ${INK}`, paintOrder: 'stroke fill' as const });

export const SerieRodeio: React.FC<{ quadrada?: boolean }> = ({ quadrada }) => {
  // quadrada = versão do post 1080×1350
  const H = quadrada ? 1350 : 1920;
  const top = quadrada ? 40 : 230;
  const imgTop = quadrada ? 330 : 560;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1430', overflow: 'hidden' }}>
      <Img src={staticFile('img/hq/t1c08a/q6.jpg')} style={{ position: 'absolute', left: 0, top: imgTop, width: 1080, height: 1350 }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: imgTop + 330, background: `linear-gradient(180deg, #0B1430 0%, #0E1A3D ${Math.round(imgTop / (imgTop + 330) * 100)}%, rgba(14,26,61,0) 100%)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 260, background: 'linear-gradient(180deg, rgba(8,10,24,0), rgba(8,10,24,.9))' }} />
      <div style={{ position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: INK, borderRadius: 40, padding: '10px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
          <span style={{ color: MUST }}>HQ DO BAH, TU SABIA?</span> · TEMPORADA 1
        </div>
      </div>
      <div style={{ position: 'absolute', top: top + 70, left: 0, right: 0, textAlign: 'center', transform: 'rotate(-2deg)', fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: '#FFE27A', ...contorno(24) }}>
        RUMO AO<br />RODEIO <span style={{ fontFamily: 'Noto Color Emoji' }}>🤠</span>
      </div>
      <div style={{ position: 'absolute', top: top + 400, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '8px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: INK, transform: 'rotate(1.5deg)', boxShadow: `7px 7px 0 ${INK}` }}>
          TU DECIDE A HISTÓRIA: <span style={{ color: '#1F6FA8' }}>A</span> OU <span style={{ color: '#C62828' }}>B</span>
        </div>
      </div>
      <div style={{ position: 'absolute', top: H - 120, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: '#fff', ...contorno(8) }}>
        TERÇA · QUINTA · SÁBADO
      </div>
    </AbsoluteFill>
  );
};
