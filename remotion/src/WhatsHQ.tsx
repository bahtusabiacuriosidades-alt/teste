import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';

/* Imagem 1280×720 pro aviso do grupo do WhatsApp (mesmo molde de thumbnails/whatsapp_hq_t1c05b.jpg) */
type P = { img: string; pos?: string; titulo: string; cap: number; emoji: string };
export const WHATS_T1C8A: P = { img: 'img/hq/t1c08a/q10.jpg', pos: '50% 52%', titulo: 'PÉ NA ESTRADA', cap: 8, emoji: '🛻' };

export const WhatsHQ: React.FC<P> = ({ img, pos = 'center', titulo, cap, emoji }) => (
  <AbsoluteFill style={{ backgroundColor: '#111' }}>
    <Img src={staticFile(img)} style={{ position: 'absolute', inset: 0, width: 1280, height: 720, objectFit: 'cover', objectPosition: pos }} />
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.42)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 222, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, letterSpacing: 8, color: '#fff', textShadow: '0 3px 10px rgba(0,0,0,.8)' }}>
      BAH, TU SABIA? · RUMO AO RODEIO
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 280, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 112, lineHeight: 1, color: '#fff', textShadow: '0 6px 18px rgba(0,0,0,.85)' }}>
      {titulo}
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#D9A021', borderRadius: 12, padding: '10px 34px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, letterSpacing: 4, color: '#1b1b1b' }}>
        CAPÍTULO {cap} <span style={{ fontFamily: 'Noto Color Emoji' }}>{emoji}</span>
      </div>
    </div>
  </AbsoluteFill>
);
