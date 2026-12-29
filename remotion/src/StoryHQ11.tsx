import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';

/* Story: "o capítulo 11 já tá no ar" · espaço livre embaixo pro adesivo de link/menção do Reels */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const MUST = '#F2C14A';
export const StoryHQ11: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg,#3B1F4D 0%,#2A1A0E 100%)', fontFamily: F, fontWeight: 900 }}>
    <Img src={staticFile('img/hq/t1c11a/capa.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(26px) brightness(.45)', transform: 'scale(1.15)' }} />
    <div style={{ position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center' }}>
      <span style={{ background: '#E53935', color: '#fff', border: '6px solid #1A1208', borderRadius: 40, padding: '10px 30px', fontSize: 46, letterSpacing: 2 }}>🔴 JÁ TÁ NO AR</span>
      <div style={{ marginTop: 34, fontSize: 40, color: '#fff', letterSpacing: 6 }}>RUMO AO RODEIO</div>
      <div style={{ fontSize: 120, lineHeight: 0.95, color: MUST, WebkitTextStroke: '18px #1A1208', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', marginTop: 8 }}>CAPÍTULO 11</div>
      <div style={{ fontSize: 66, color: '#fff', WebkitTextStroke: '12px #1A1208', paintOrder: 'stroke fill', marginTop: 6 }}>O RESULTADO</div>
    </div>
    <div style={{ position: 'absolute', top: 690, left: 170, width: 740, height: 925, borderRadius: 30, overflow: 'hidden', border: '8px solid #1A1208', boxShadow: `0 0 0 6px ${MUST}, 0 30px 60px rgba(0,0,0,.6)`, transform: 'rotate(2deg)' }}>
      <Img src={staticFile('img/hq/t1c11a/capa.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
    <div style={{ position: 'absolute', top: 1450, left: 0, right: 0, textAlign: 'center' }}>
      <span style={{ display: 'inline-block', background: MUST, color: '#1A1208', border: '6px solid #1A1208', borderRadius: 28, padding: '16px 34px', fontSize: 48, boxShadow: '0 8px 0 #1A1208' }}>🗳️ VOTA A OU B!</span>
      <div style={{ marginTop: 22, fontSize: 36, color: '#fff', WebkitTextStroke: '7px #1A1208', paintOrder: 'stroke fill' }}>vale até quarta, 20h · o FINAL sai na quinta</div>
    </div>
  </AbsoluteFill>
);
