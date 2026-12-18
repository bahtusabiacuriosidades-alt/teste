import React from 'react';
import { AbsoluteFill, Audio, Freeze, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeOut, Word } from './lib';
import { Lauro, LauroDefs } from './chars/Lauro';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { Captions } from './ui/Overlays';

/* Chamada pra seguir (pedido do usuário, dez/2026). Vai NO MEIO do vídeo, nunca logo depois do gancho (derrubava a retenção).
 * O vídeo original pausa (congela) no fim da 1ª fala; entra um card com o Lauro falando a chamada,
 * o botão SEGUIR, o Cusco dando a patada e o botão virando SEGUINDO ✓; depois o vídeo continua de onde parou.
 * Áudio da chamada: public/audio/chamada_vNN.wav · palavras e volume: src/data/chamadas/vNN.json */
export type ChamadaDados = { dur: number; words: Word[]; rms: number[] };
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const PAD = 0.3;
export const duracaoChamada = (d: ChamadaDados) => d.dur + PAD * 2;

const CardSeguir: React.FC<{ d: ChamadaDados; voz: string; musica: string; t0: number; cusco: boolean; yt: boolean }> = ({ d, voz, musica, t0, cusco, yt }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const D = duracaoChamada(d);
  const inK = easeOut(clamp(t / 0.25));
  const outK = clamp((t - (D - 0.25)) / 0.25);
  const tl = t - PAD; // tempo dentro da fala
  const talk = tl > 0 && tl < d.dur ? d.rms[Math.min(d.rms.length - 1, Math.floor(tl * 30))] ?? 0 : 0;
  // a patada no botão: logo depois da palavra "segue/seguir" (ou aos 60% da fala)
  const wSeg = d.words.find((w) => (yt ? /inscrev/i : /^segu(e|ir)\b/i).test(w.w));
  const tap = PAD + (wSeg ? wSeg.e + 0.15 : d.dur * 0.6);
  const seguindo = t >= tap;
  const pata = t > tap - 0.35 && t < tap + 0.25 ? 1 : 0;
  const cHop = t > tap - 0.35 && t < tap ? Math.sin(((t - tap + 0.35) / 0.35) * Math.PI) * 40 : 0;
  const wordsShift = d.words.map((w) => ({ ...w, s: w.s + PAD, e: w.e + PAD }));
  return (
    <AbsoluteFill style={{ opacity: 1 - outK }}>
      <AbsoluteFill style={{ background: `rgba(10,8,6,${0.45 * inK})` }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <CuscoDefs />
        <g transform={`translate(${270 - (1 - inK) * 300},1870) scale(0.42)`}>
          <Lauro t={t0 + t} talk={talk} expr="delight" arm="pointUp" armWobble={Math.sin(t * 5) * 4} shadow={false} />
        </g>
        {cusco && (
          <g transform={`translate(800,${1840 - cHop}) scale(0.5)`}>
            <CuscoSit t={t} chew={false} tiltHead={seguindo ? 12 : -14} paw={pata} />
          </g>
        )}
      </svg>
      {/* card */}
      <div style={{ position: 'absolute', left: 70, right: 70, top: 470, textAlign: 'center', transform: `scale(${pop(t, 0.05, 0.3)}) rotate(-2deg)` }}>
        <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.94)', border: `7px solid ${MUST}`, borderRadius: 40, padding: '34px 46px', fontFamily: FONT, fontWeight: 900, color: '#fff', boxShadow: '0 18px 40px rgba(0,0,0,.5)' }}>
          <div style={{ fontSize: 46, color: MUST }}>{yt ? '🔔 SE INSCREVE NO' : '👆 SEGUE O'}</div>
          <div style={{ fontSize: 92, lineHeight: 1.05, WebkitTextStroke: '3px #000' }}>BAH, TU SABIA?</div>
          <div style={{ fontSize: 34, marginTop: 8, opacity: 0.9 }}>pra não perder os próximos!</div>
          {/* botão */}
          <div style={{ marginTop: 30, display: 'flex', justifyContent: 'center' }}>
            <div style={{ transform: `scale(${seguindo ? pop(t, tap, 0.25) : 1 + 0.04 * Math.sin(t * 10)})`, background: seguindo ? '#EFEFEF' : yt ? '#FF0000' : '#0095F6', color: seguindo ? '#1E1B18' : '#fff', borderRadius: 22, padding: '20px 70px', fontSize: 58, fontWeight: 900, border: '5px solid #fff', boxShadow: '0 10px 22px rgba(0,0,0,.45)' }}>
              {yt ? (seguindo ? 'INSCRITO ✓' : 'INSCREVER-SE') : seguindo ? 'SEGUINDO ✓' : 'SEGUIR'}
            </div>
          </div>
        </div>
      </div>
      {seguindo && t - tap < 0.8 && (
        <svg width={1080} height={1920} style={{ position: 'absolute', pointerEvents: 'none' }}>
          {Array.from({ length: 18 }).map((_, i) => {
            const a = (i / 18) * Math.PI * 2, k = easeOut(clamp((t - tap) / 0.6));
            return <circle key={i} cx={540 + Math.cos(a) * 320 * k} cy={800 + Math.sin(a) * 160 * k} r={10 * (1 - k)} fill={i % 3 ? MUST : '#fff'} />;
          })}
        </svg>
      )}
      <Captions t={t} hidden={false} words={wordsShift} y={1545} />
      <Sequence from={Math.round(PAD * FPS)} layout="none"><Audio src={staticFile(voz)} /></Sequence>
      <Audio src={staticFile(musica)} startFrom={Math.round(t0 * FPS)} volume={0.8} />
      <Sequence from={0} layout="none"><Audio src={staticFile('sfx/whoosh.wav')} volume={0.2} /></Sequence>
      <Sequence from={Math.round(tap * FPS)} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.45} /></Sequence>
      <Sequence from={Math.round((tap + 0.05) * FPS)} layout="none"><Audio src={staticFile('sfx/plim.wav')} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};

/** Envolve um vídeo pronto: congela em t0, mostra a chamada e continua. */
/** yt = versão do YouTube Shorts: fala "te inscreve" e o botão vermelho INSCREVER-SE vira INSCRITO ✓. */
export const ComChamada: React.FC<{ Comp: React.FC; t0: number; d: ChamadaDados; voz: string; musica: string; cusco?: boolean; yt?: boolean }> = ({ Comp, t0, d, voz, musica, cusco = true, yt = false }) => {
  const T0 = Math.round(t0 * FPS);
  const DF = Math.round(duracaoChamada(d) * FPS);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Sequence from={0} durationInFrames={T0}><Comp /></Sequence>
      <Sequence from={T0} durationInFrames={DF}>
        <AbsoluteFill style={{ filter: 'blur(16px) brightness(0.75)', transform: 'scale(1.06)' }}><Freeze frame={T0}><Comp /></Freeze></AbsoluteFill>
        <CardSeguir d={d} voz={voz} musica={musica} t0={t0} cusco={cusco} yt={yt} />
      </Sequence>
      <Sequence from={T0 + DF}>
        <Sequence from={-T0}><Comp /></Sequence>
      </Sequence>
    </AbsoluteFill>
  );
};

/* ===== Popup de seguir no canto (pedido do usuário, 4/12/2026): o vídeo NÃO pausa e ninguém pede nada.
 * Um cartãozinho entra pelo canto direito (como notificação), a mãozinha toca no botão, ele vira SEGUINDO ✓
 * (ou INSCRITO ✓ no Shorts) com pop + plim, e o cartão sai. Dura cerca de 2,8 s. */
const POP_DUR = 2.8;
const PopupSeguir: React.FC<{ at: number; yt: boolean }> = ({ at, yt }) => {
  const t = useCurrentFrame() / FPS - at;
  if (t < 0 || t > POP_DUR) return null;
  const entra = easeOut(clamp(t / 0.3));
  const sai = easeOut(clamp((t - (POP_DUR - 0.35)) / 0.35));
  const tap = 1.05;
  const feito = t >= tap;
  const mao = clamp((t - 0.45) / 0.5);
  const maoSai = clamp((t - tap - 0.25) / 0.3);
  const btnScale = feito ? pop(t, tap, 0.25) : t > tap - 0.12 ? 0.9 : 1;
  const cor = yt ? '#FF0000' : '#0095F6';
  return (
    <div style={{ position: 'absolute', right: 26, top: 150, transform: `translateX(${(1 - entra + sai) * 600}px) scale(0.85)`, transformOrigin: 'right top', fontFamily: FONT }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(255,255,255,.97)', borderRadius: 26, padding: '14px 16px 14px 14px', boxShadow: '0 12px 30px rgba(0,0,0,.35)' }}>
        <div style={{ width: 74, height: 74, borderRadius: 40, background: MUST, border: '4px solid #1E1B18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>🧉</div>
        <div style={{ lineHeight: 1.05, flexShrink: 0, whiteSpace: 'nowrap' }}>
          <div style={{ fontWeight: 900, fontSize: 28, color: '#1E1B18' }}>Bah, tu sabia?</div>
          <div style={{ fontWeight: 700, fontSize: 20, color: '#6B625A', marginTop: 4 }}>{yt ? 'canal de curiosidades do RS' : 'curiosidades do RS'}</div>
        </div>
        <div style={{ transform: `scale(${1 + (btnScale - 1) * 0.5})`, transformOrigin: 'right center', flexShrink: 0, width: yt ? 210 : 196, textAlign: 'center', boxSizing: 'border-box', marginLeft: 8, background: feito ? '#E8E8E8' : cor, color: feito ? '#1E1B18' : '#fff', borderRadius: 14, padding: '14px 10px', fontWeight: 900, fontSize: feito ? 25 : 26, whiteSpace: 'nowrap' }}>
          {yt ? (feito ? 'Inscrito ✓' : 'Inscrever-se') : feito ? 'Seguindo ✓' : 'Seguir'}
        </div>
      </div>
      {/* mãozinha que toca no botão */}
      <div style={{ position: 'absolute', right: 30 - (1 - mao) * 40, top: 70 + (1 - mao) * 160 + maoSai * 160, fontSize: 64, opacity: mao * (1 - maoSai), transform: `scale(${t > tap - 0.12 && t < tap + 0.1 ? 0.85 : 1})` }}>👆</div>
    </div>
  );
};

/** Envolve um vídeo pronto e põe o popup de seguir nos instantes `ats` (s), sem pausar nada. */
export const ComPopup: React.FC<{ Comp: React.FC; ats: number[]; yt?: boolean }> = ({ Comp, ats, yt = false }) => (
  <AbsoluteFill>
    <Comp />
    {ats.map((at) => (
      <React.Fragment key={at}>
        <PopupSeguir at={at} yt={yt} />
        <Sequence from={Math.round(at * FPS)} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.35} /></Sequence>
        <Sequence from={Math.round((at + 1.05) * FPS)} layout="none"><Audio src={staticFile('sfx/plim.wav')} volume={0.3} /></Sequence>
      </React.Fragment>
    ))}
  </AbsoluteFill>
);
