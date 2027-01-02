import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';

/* Story: "o último capítulo da HQ é hoje" (31/12/2026). Mosaico com as capas dos 11 capítulos + card do final.
 * Espaço livre embaixo pro adesivo de contagem regressiva / link. */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const MUST = '#F2C14A';
export const StoryHQ12: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg,#3B1F4D 0%,#1A0F22 100%)', fontFamily: F, fontWeight: 900 }}>
    {Array.from({ length: 12 }).map((_, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      return (
        <div key={i} style={{ position: 'absolute', left: 40 + col * 340, top: 700 + row * 250, width: 320, height: 230, borderRadius: 16, overflow: 'hidden', border: '5px solid #1A1208', transform: `rotate(${((i * 7) % 5) - 2}deg)`, background: '#2A1A0E', opacity: i < 11 ? 0.85 : 1, boxShadow: i === 11 ? `0 0 0 6px ${MUST}, 0 0 40px rgba(242,193,74,.8)` : 'none' }}>
          {i < 11 ? <Img src={staticFile(`img/storyhq12/hq${i + 1}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(.8)' }} /> : (
            <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: MUST, fontSize: 44, textAlign: 'center', lineHeight: 1.05 }}>CAP. 12<span style={{ fontSize: 30, color: '#fff' }}>O BAILE</span><span style={{ fontSize: 50 }}>🔒</span></div>
          )}
        </div>
      );
    })}
    <div style={{ position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center' }}>
      <span style={{ background: '#E53935', color: '#fff', border: '6px solid #1A1208', borderRadius: 40, padding: '10px 30px', fontSize: 46, letterSpacing: 2 }}>🔥 É HOJE!</span>
      <div style={{ marginTop: 30, fontSize: 40, color: '#fff', letterSpacing: 6 }}>RUMO AO RODEIO</div>
      <div style={{ fontSize: 124, lineHeight: 0.95, color: MUST, WebkitTextStroke: '18px #1A1208', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', marginTop: 8 }}>O FINAL</div>
      <div style={{ fontSize: 46, color: '#fff', WebkitTextStroke: '9px #1A1208', paintOrder: 'stroke fill', marginTop: 10 }}>Capítulo 12 · O Baile</div>
    </div>
    <div style={{ position: 'absolute', top: 1720, left: 0, right: 0, textAlign: 'center' }}>
      <span style={{ display: 'inline-block', background: MUST, color: '#1A1208', border: '6px solid #1A1208', borderRadius: 28, padding: '14px 30px', fontSize: 42, boxShadow: '0 8px 0 #1A1208' }}>A Dona Cota vai dançar de novo? 💃</span>
    </div>
  </AbsoluteFill>
);
