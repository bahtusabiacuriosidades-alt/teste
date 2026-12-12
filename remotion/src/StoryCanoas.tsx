import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { EstacaoWorld } from './scenes/Canoas';

/** Story de curiosidade do #017 (Canoas). Fundo: a estação do vídeo no fim da tarde.
 *  Não entrega a resposta (Capão das Canoas): só a pergunta. `placeholder: false` tira o tracejado do adesivo. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';
const contorno = (px: number) => ({ WebkitTextStroke: `${px}px ${INK}`, paintOrder: 'stroke fill' as const });
const T = 3.9; // instante "congelado" do cenário

export const StoryCanoas: React.FC<{ placeholder?: boolean }> = ({ placeholder = true }) => (
  <AbsoluteFill style={{ backgroundColor: '#F7B267', overflow: 'hidden' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <LauroDefs />
      <PiaDefs />
      <CuscoDefs />
      <EstacaoWorld t={T} trem={1} aviao={0} />
      <g transform="translate(300,1868) scale(0.46)">
        <Lauro t={T} talk={0.4} expr="wink" arm="pointSide" armWobble={0} walk={0} hop={0} />
      </g>
      <g transform="translate(770,1868) scale(-0.44,0.44)">
        <Pia t={T} talk={0.6} expr="shock" arms="shrug" walk={0} hop={0} gaze={0.4} tilt={-6} />
      </g>
      <g transform="translate(960,1858) scale(0.42)">
        <CuscoSit t={T} chew={false} tiltHead={-18} paw={0} />
      </g>
    </svg>
    {/* véu no alto pra leitura */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 900, background: 'linear-gradient(180deg, rgba(26,18,8,.55) 0%, rgba(26,18,8,.25) 70%, rgba(26,18,8,0) 100%)' }} />

    <div style={{ position: 'absolute', top: 262, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: INK, borderRadius: 40, padding: '10px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
        <span style={{ color: MUST }}>BAH, TU SABIA?</span> · SEXTA DAS CIDADES 🚂
      </div>
    </div>
    <div style={{ position: 'absolute', top: 340, left: 0, right: 0, textAlign: 'center', transform: 'rotate(-2deg)', fontFamily: FONT, fontWeight: 900, lineHeight: 1.04 }}>
      <div style={{ fontSize: 58, color: '#FFFFFF', ...contorno(12) }}>A CIDADE SE CHAMA</div>
      <div style={{ fontSize: 150, color: '#FFE27A', ...contorno(22) }}>CANOAS</div>
      <div style={{ fontSize: 64, color: '#FFFFFF', ...contorno(13) }}>MAS CADÊ AS CANOAS?! 🛶</div>
    </div>
    <div style={{ position: 'absolute', top: 690, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '10px 28px', fontFamily: FONT, fontWeight: 800, fontSize: 36, color: INK, transform: 'rotate(1.5deg)', boxShadow: `7px 7px 0 ${INK}`, textAlign: 'center', lineHeight: 1.25 }}>
        A resposta começa numa<br /><b>estação de trem de 1874</b> 👀
      </div>
    </div>
    <div style={{ position: 'absolute', top: 860, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#C62828', borderRadius: 40, padding: '10px 30px', border: '5px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,.45)', fontFamily: FONT, fontWeight: 900, fontSize: 36, color: '#fff' }}>
        VÍDEO NOVO HOJE NO PERFIL ▶️
      </div>
    </div>
    {placeholder && (
      <div style={{ position: 'absolute', top: 1015, left: 0, right: 0, display: 'flex', justifyContent: 'center', fontFamily: FONT }}>
        <div style={{ width: 560, height: 110, borderRadius: 26, border: '5px dashed rgba(255,255,255,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#fff', fontWeight: 800, fontSize: 26, background: 'rgba(0,0,0,.45)' }}>
          cole o adesivo de TESTE (quiz)<br />ou de LINK do vídeo aqui
        </div>
      </div>
    )}
  </AbsoluteFill>
);
