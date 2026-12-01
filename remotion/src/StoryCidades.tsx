import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Guria, GuriaDefs } from './chars/Guria';
import { Pia, PiaDefs } from './chars/Pia';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { GuaibaWorld } from './scenes/Inter';

/** Story de enquete: qual cidade ganha o próximo vídeo (Caxias do Sul, Porto Alegre, Canoas).
 *  O adesivo de ENQUETE é colado no Instagram, no espaço tracejado. Áreas seguras: 250 px em cima, 300 px embaixo. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const CIDADES: [string, string, string][] = [['🍇', 'CAXIAS DO SUL', '#7A3E9A'], ['🌅', 'PORTO ALEGRE', '#C8501A'], ['✈️', 'CANOAS', '#1F6FA8']];

export const StoryCidades: React.FC<{ placeholder?: boolean }> = ({ placeholder = true }) => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <LauroDefs />
      <GuriaDefs />
      <PiaDefs />
      <CuscoDefs />
      <GuaibaWorld t={1} flags="rs" />
      <rect width={1080} height={1920} fill="rgba(20,10,30,.25)" />
      <g transform="translate(190,1985) scale(0.4)"><Lauro t={0.7} talk={0.3} expr="delight" arm="down" shadow={false} /></g>
      <g transform="translate(520,1960) scale(0.38)"><Pia t={0.9} talk={0.2} expr="smug" arms="count" shadow={false} /></g>
      <g transform="translate(860,1965) scale(-0.4,0.4)"><Guria t={1.1} talk={0.2} expr="smile" arms="present" shadow={false} /></g>
      <g transform="translate(700,1900) scale(0.42)"><CuscoSit t={0.4} chew={false} tiltHead={14} /></g>
    </svg>

    <div style={{ position: 'absolute', top: 260, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(20,16,12,.88)', borderRadius: 14, padding: '10px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#fff' }}>
        <span style={{ color: MUST }}>BAH, TU SABIA?</span> · 🗳️ TU DECIDE
      </div>
    </div>

    <div style={{ position: 'absolute', top: 340, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '12px #111', paintOrder: 'stroke fill' }}>
      <div style={{ fontSize: 68 }}>QUAL CIDADE</div>
      <div style={{ fontSize: 68 }}>GANHA O</div>
      <div style={{ fontSize: 100, color: MUST, WebkitTextStroke: '16px #111' }}>PRÓXIMO VÍDEO?</div>
    </div>

    <div style={{ position: 'absolute', top: 650, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      {CIDADES.map(([e, nome, cor], i) => (
        <div key={i} style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)`, background: cor, color: '#fff', borderRadius: 26, padding: '14px 36px', minWidth: 620, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 60, border: '6px solid #fff', boxShadow: '0 12px 28px rgba(0,0,0,.45)' }}>
          {e} {nome}
        </div>
      ))}
    </div>

    <div style={{ position: 'absolute', top: 1060, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, fontFamily: FONT }}>
      <div style={{ background: 'rgba(20,16,12,.9)', color: '#fff', borderRadius: 40, padding: '14px 30px', fontWeight: 900, fontSize: 38, border: `4px solid ${MUST}` }}>
        VOTA 👇 A MAIS VOTADA VIRA VÍDEO
      </div>
      {placeholder && (
        <div style={{ marginTop: 8, width: 620, height: 300, borderRadius: 26, border: '5px dashed rgba(255,255,255,.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,.95)', fontWeight: 800, fontSize: 30, background: 'rgba(0,0,0,.25)' }}>
          cole o adesivo de ENQUETE aqui
        </div>
      )}
    </div>
  </AbsoluteFill>
);

/** Versão chamativa sem as cidades escritas (as opções ficam no adesivo de enquete). */
export const StoryCidadesChamativo: React.FC<{ placeholder?: boolean }> = ({ placeholder = true }) => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <LauroDefs />
      <GuriaDefs />
      <PiaDefs />
      <CuscoDefs />
      <defs>
        <radialGradient id="scBg" cx="50%" cy="42%" r="75%">
          <stop offset="0" stopColor="#FFE27A" />
          <stop offset="0.45" stopColor="#F5A623" />
          <stop offset="1" stopColor="#B2361A" />
        </radialGradient>
        <filter id="scSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#4A1400" floodOpacity="0.55" /></filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#scBg)" />
      <g opacity={0.3}>
        {Array.from({ length: 24 }).map((_, i) => (
          <path key={i} d="M540,800 L505,-400 L575,-400 Z" fill="#FFF6D0" transform={`rotate(${i * 15} 540 800)`} />
        ))}
      </g>
      {Array.from({ length: 70 }).map((_, i) => {
        const x = (i * 157.3) % 1080, y = 120 + ((i * 263.7) % 1500);
        const c = ['#FFFFFF', '#2E7D32', '#C62828', '#FFE27A', '#1E1B18'][i % 5];
        return <rect key={i} x={x} y={y} width={22} height={10} rx={3} fill={c} opacity={0.9} transform={`rotate(${(i * 47) % 360} ${x} ${y})`} />;
      })}
      {/* coxilha embaixo, onde a turma fica */}
      <path d="M-50,1640 Q300,1560 560,1610 T1130,1590 L1130,1980 L-50,1980 Z" fill="#5C8A34" />
      <path d="M-50,1700 Q350,1650 620,1690 T1130,1680 L1130,1980 L-50,1980 Z" fill="#4A7A2A" />
      <g transform="translate(140,2040) scale(0.38)" filter="url(#scSh)"><Lauro t={0.7} talk={0.5} expr="delight" arm="thumbsUp" shadow={false} /></g>
      <g transform="translate(520,1960) scale(0.38)" filter="url(#scSh)"><Pia t={0.9} talk={0.6} expr="laugh" arms="cheer" shadow={false} /></g>
      <g transform="translate(870,1965) scale(-0.4,0.4)" filter="url(#scSh)"><Guria t={1.1} talk={0.6} expr="laugh" arms="cheer" shadow={false} /></g>
      <g transform="translate(700,1900) scale(0.42)"><CuscoSit t={0.4} chew={false} tiltHead={14} /></g>
    </svg>

    <div style={{ position: 'absolute', top: 260, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(20,16,12,.9)', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: '#fff', border: '4px solid #fff' }}>
        <span style={{ color: MUST }}>BAH, TU SABIA?</span> · 🗳️ TU DECIDE
      </div>
    </div>

    <div style={{ position: 'absolute', top: 360, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 170, filter: 'drop-shadow(0 12px 14px rgba(80,20,0,.5))' }}>📍</div>

    <div style={{ position: 'absolute', top: 560, left: 30, right: 30, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1.0, color: '#fff', WebkitTextStroke: '16px #1A0A02', paintOrder: 'stroke fill', transform: 'rotate(-3deg)' }}>
      <div style={{ fontSize: 96 }}>QUAL CIDADE</div>
      <div style={{ fontSize: 96 }}>GANHA O</div>
      <div style={{ fontSize: 112, color: '#FFE27A', WebkitTextStroke: '18px #1A0A02' }}>PRÓXIMO</div>
      <div style={{ fontSize: 112, color: '#FFE27A', WebkitTextStroke: '18px #1A0A02' }}>VÍDEO?</div>
    </div>

    <div style={{ position: 'absolute', top: 1040, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, fontFamily: FONT }}>
      <div style={{ background: '#C62828', color: '#fff', borderRadius: 40, padding: '14px 34px', fontWeight: 900, fontSize: 42, border: '5px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,.4)' }}>
        VOTA 👇 A MAIS VOTADA VIRA VÍDEO!
      </div>
      {placeholder && (
        <div style={{ marginTop: 10, width: 620, height: 330, borderRadius: 26, border: '5px dashed rgba(255,255,255,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 30, background: 'rgba(0,0,0,.2)' }}>
          cole o adesivo de ENQUETE aqui
        </div>
      )}
    </div>
  </AbsoluteFill>
);
