import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';

/** Story "hoje à noite" do cap. 3 de Rumo ao Rodeio (10/12/2026). Arte do usuário (Muse) de fundo;
 *  o texto que veio escrito na arte fica coberto pelo degradê do céu. Áreas seguras: 250 px em cima, 300 px embaixo.
 *  `placeholder: false` tira o tracejado do adesivo. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const COMIC = 'ComicNeue, Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';
const contorno = (px: number) => ({ WebkitTextStroke: `${px}px ${INK}`, paintOrder: 'stroke fill' as const });

export const StoryHojeHQ: React.FC<{ placeholder?: boolean }> = ({ placeholder = true }) => (
  <AbsoluteFill style={{ backgroundColor: '#0B1430', overflow: 'hidden' }}>
    <Img src={staticFile('img/stories/hoje_cap03.jpg')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover' }} />
    {/* céu noturno por cima do texto antigo da arte */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 640, background: 'linear-gradient(180deg, #0B1430 0%, #0E1A3D 84%, rgba(14,26,61,0) 100%)' }} />
    <svg width={1080} height={640} style={{ position: 'absolute', top: 0 }}>
      {Array.from({ length: 46 }).map((_, i) => (
        <circle key={i} cx={(i * 211.7) % 1080} cy={20 + ((i * 97.3) % 520)} r={i % 7 === 0 ? 3.2 : 1.6} fill="#fff" opacity={0.35 + (i % 4) * 0.15} />
      ))}
      <circle cx={930} cy={300} r={46} fill="#FFF4C8" opacity={0.95} />
      <circle cx={948} cy={288} r={42} fill="#0E1A3D" />
    </svg>
    {/* brilho das luzinhas do galpão */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 520, height: 300, background: 'radial-gradient(ellipse at 50% 60%, rgba(255,190,90,.18), rgba(255,190,90,0) 70%)' }} />

    {/* selo */}
    <div style={{ position: 'absolute', top: 262, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: INK, borderRadius: 40, padding: '10px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
        <span style={{ color: MUST }}>RUMO AO RODEIO 🤠</span> · CAP. 3
      </div>
    </div>
    {/* manchete */}
    <div style={{ position: 'absolute', top: 338, left: 0, right: 0, textAlign: 'center', transform: 'rotate(-2deg)', fontFamily: FONT, fontWeight: 900, lineHeight: 1.02 }}>
      <div style={{ fontSize: 50, color: '#FFFFFF', ...contorno(12) }}>HOJE À NOITE</div>
      <div style={{ fontSize: 76, color: '#FFFFFF', ...contorno(16) }}>O PIÁ VAI APRENDER</div>
      <div style={{ fontSize: 118, color: '#FFE27A', ...contorno(20) }}>A CHULA!</div>
    </div>
    {/* título do capítulo */}
    <div style={{ position: 'absolute', top: 618, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '6px 24px', fontFamily: COMIC, fontWeight: 700, fontSize: 40, color: INK, transform: 'rotate(1.5deg)', boxShadow: `7px 7px 0 ${INK}` }}>
        Capítulo 3: <b>“PÉ ESQUERDO”</b> 🦶
      </div>
    </div>

    <div style={{ position: 'absolute', top: 712, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#C62828', borderRadius: 40, padding: '8px 12px 8px 26px', border: '5px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,.45)', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#fff' }}>
        DAS 18H ÀS 21H · VOTA
        {['A', 'B'].map((l, k) => (
          <div key={l} style={{ width: 58, height: 58, borderRadius: 40, background: k ? INK : '#1F6FA8', border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>{l}</div>
        ))}
      </div>
    </div>
    {placeholder && (
      <div style={{ position: 'absolute', top: 1500, left: 0, right: 0, display: 'flex', justifyContent: 'center', fontFamily: FONT }}>
        <div style={{ width: 520, height: 96, borderRadius: 26, border: '5px dashed rgba(255,255,255,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#fff', fontWeight: 800, fontSize: 26, background: 'rgba(0,0,0,.45)' }}>
          cole o adesivo de LEMBRETE<br />ou CONTAGEM REGRESSIVA aqui
        </div>
      </div>
    )}
  </AbsoluteFill>
);
