import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { Lauro, LauroDefs } from './chars/Lauro';
import { EstadioWorld } from './scenes/Estadio';

/** Story: resultado da enquete do próximo vídeo de time (13/12/2026).
 *  Números reais do print: Caxias 73% × Brasil de Pelotas 27%, 44 respostas. Clubes só por nome e cores. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const COMIC = 'ComicNeue, Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';
const GRENA = '#7A1F2B';
const ct = (px: number) => ({ WebkitTextStroke: `${px}px ${INK}`, paintOrder: 'stroke fill' as const });

const Barra: React.FC<{ top: number; nome: string; cores: string[]; pct: number; win?: boolean }> = ({ top, nome, cores, pct, win }) => (
  <div style={{ position: 'absolute', top, left: 70, right: 70, height: 104, borderRadius: 52, background: 'rgba(255,255,255,.94)', border: `5px solid ${win ? MUST : '#fff'}`, overflow: 'hidden', boxShadow: win ? `0 0 38px ${MUST}` : '0 8px 18px rgba(0,0,0,.35)', transform: win ? 'scale(1.05)' : undefined }}>
    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, background: win ? `linear-gradient(90deg,${GRENA},#B23A4A)` : '#9E9E9E' }} />
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 18, fontFamily: FONT, fontWeight: 900 }}>
      <div style={{ display: 'flex', borderRadius: 12, overflow: 'hidden', border: '3px solid #fff', flex: 'none' }}>
        {cores.map((c, i) => <div key={i} style={{ width: 20, height: 56, background: c }} />)}
      </div>
      <div style={{ flex: 1, fontSize: 40, color: win ? '#fff' : INK, textShadow: win ? '0 2px 6px rgba(0,0,0,.5)' : undefined }}>{nome}{win ? ' 🏆' : ''}</div>
      <div style={{ fontSize: 52, color: INK }}>{pct}%</div>
    </div>
  </div>
);

export const StoryResultadoTime: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#0B1020' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <LauroDefs />
      <EstadioWorld t={1.2} noite={1} cores={[GRENA, '#FFFFFF', '#9C3343', '#FFFFFF', GRENA, '#E8C3C8']} bandeiras={[[GRENA, '#FFFFFF', GRENA], ['#FFFFFF', GRENA, '#FFFFFF']]} />
      <rect width={1080} height={1920} fill="rgba(8,6,16,.45)" />
      <g transform="translate(830,1900) scale(0.36)">
        <Lauro t={0.6} talk={0.4} expr="delight" arm="thumbsUp" />
      </g>
    </svg>

    <div style={{ position: 'absolute', top: 262, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: INK, borderRadius: 40, padding: '10px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
        <span style={{ color: MUST }}>⚽ QUARTA DO FUTEBOL</span> · RESULTADO
      </div>
    </div>
    <div style={{ position: 'absolute', top: 345, left: 0, right: 0, textAlign: 'center', transform: 'rotate(-2deg)', fontFamily: FONT, fontWeight: 900, lineHeight: 1.02 }}>
      <div style={{ fontSize: 62, color: '#fff', ...ct(12) }}>VOCÊS ESCOLHERAM:</div>
      <div style={{ fontSize: 150, color: '#FFE27A', ...ct(26) }}>CAXIAS!</div>
      <div style={{ fontSize: 50, color: '#fff', marginTop: 10, ...ct(10) }}>o Grená da Serra 🔴⚪</div>
    </div>

    <Barra top={720} nome="Caxias" cores={[GRENA, '#fff', GRENA]} pct={73} win />
    <Barra top={850} nome="Brasil de Pelotas" cores={['#D32F2F', '#111', '#D32F2F']} pct={27} />
    <div style={{ position: 'absolute', top: 985, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 30, color: 'rgba(255,255,255,.85)' }}>44 votos · valeu, gauchada! 💛</div>

    <div style={{ position: 'absolute', top: 1050, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', border: `6px solid ${INK}`, borderRadius: 22, padding: '12px 30px', fontFamily: COMIC, fontWeight: 700, fontSize: 44, color: INK, transform: 'rotate(-1.5deg)', boxShadow: `7px 7px 0 ${INK}`, textAlign: 'center', lineHeight: 1.15 }}>
        A história do Caxias<br /><b>vem aí na Quarta do Futebol!</b> ⚽
      </div>
    </div>
    <div style={{ position: 'absolute', top: 1290, left: 70, width: 560, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: '#fff', lineHeight: 1.15, transform: 'rotate(-2deg)', ...ct(8) }}>
      Xavantes, calma! 😅<br /><span style={{ color: MUST }}>O Brasil de Pelotas</span><br />não foi esquecido 😉
    </div>
  </AbsoluteFill>
);
