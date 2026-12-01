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
