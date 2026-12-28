import React from 'react';

/* Gente e bichos genéricos pros clipes "Bah, que música!" (28/12/2026, pedido do usuário: "os bonecos têm que andar",
   "colocar outros animais", "pode pôr outros participantes"). Mesmo tamanho dos personagens principais:
   pessoa adulta com cerca de 1800 unidades de altura (pés em y=0), usar com escala parecida com a do Lauro (≈0.38).
   Mãos sempre com 5 dedos. */

export type Visual = {
  pele?: string; cabelo?: string; camisa?: string; calca?: string; bota?: string;
  vestido?: string; babado?: string; chapeu?: string; lenco?: string; colete?: string;
  bigode?: boolean; barba?: boolean; mulher?: boolean; coque?: boolean; flor?: string; oculos?: boolean; mochila?: string; boneVira?: string;
};
export type Bracos = 'down' | 'up' | 'wave' | 'point' | 'hug' | 'dance' | 'clap' | 'hold' | 'photo';
export type Cara = 'smile' | 'laugh' | 'shock' | 'love' | 'sing' | 'sleep';

const Mao: React.FC<{ pele: string }> = ({ pele }) => (
  <g>
    <ellipse cx={0} cy={0} rx={34} ry={38} fill={pele} />
    {[-24, -8, 8, 24].map((x, i) => <rect key={i} x={x - 8} y={18} width={16} height={36 + (i === 1 || i === 2 ? 6 : 0)} rx={8} fill={pele} />)}
    <rect x={-46} y={-4} width={16} height={34} rx={8} fill={pele} transform="rotate(-35 -38 10)" />
  </g>
);

export const Pessoa: React.FC<{ t: number; v: Visual; walk?: number; bracos?: Bracos; cara?: Cara; talk?: number; hop?: number; lean?: number; flip?: boolean; fase?: number }> = ({ t, v, walk = 0, bracos = 'down', cara = 'smile', talk = 0, hop = 0, lean = 0, flip = false, fase = 0 }) => {
  const pele = v.pele ?? '#E7B48A', cab = v.cabelo ?? '#3B2416', cam = v.camisa ?? '#F4F1EA', calca = v.calca ?? '#5C5F66';
  const tt = t + fase;
  const passo = Math.sin(tt * 7) * 22 * walk;
  const bob = -Math.abs(Math.sin(tt * 7)) * 18 * walk - hop;
  const danca = bracos === 'dance' ? Math.sin(tt * 6.6) : 0;
  const sway = Math.sin(tt * 1.5) * 1.5 + lean + danca * 4;
  const blink = (tt % 3.7) > 3.58 || cara === 'sleep';
  /* ângulo dos braços (graus, 0 = pendurado; positivo abre pro lado) */
  const ang: Record<Bracos, [number, number, number, number]> = {
    down: [8, 8, 0, 0], up: [160, 160, 10, 10], wave: [10, 150 + Math.sin(tt * 10) * 18, 0, 30], point: [10, 95, 0, 0],
    hug: [60, 60, 70, 70], dance: [40 + danca * 30, 120 - danca * 30, 40, 40], clap: [35 + Math.abs(Math.sin(tt * 8)) * 25, 35 + Math.abs(Math.sin(tt * 8)) * 25, 70, 70],
    hold: [10, 45, 0, 60], photo: [55, 55, 95, 95],
  };
  const [aE, aD, cE, cD] = ang[bracos];
  const braco = (lado: -1 | 1, a: number, c: number) => (
    <g transform={`translate(${lado * 165},-1290) rotate(${lado * -a + (walk ? -passo * 0.6 * lado : 0)})`}>
      <rect x={-34} y={-10} width={68} height={240} rx={34} fill={v.mulher ? (v.vestido ?? '#C95A7A') : cam} />
      <g transform={`translate(0,220) rotate(${lado * -c})`}>
        <rect x={-30} y={-10} width={60} height={200} rx={30} fill={v.mulher ? pele : cam} />
        <g transform="translate(0,205)"><Mao pele={pele} /></g>
      </g>
    </g>
  );
  return (
    <g transform={`scale(${flip ? -1 : 1},1)`}>
      <ellipse cx={0} cy={6} rx={200} ry={30} fill="rgba(0,0,0,.18)" />
      <g transform={`translate(0,${bob}) rotate(${sway} 0 0)`}>
        {/* pernas */}
        {!v.mulher && [-1, 1].map((l) => (
          <g key={l} transform={`translate(${l * 62},-880) rotate(${l * passo})`}>
            <rect x={-56} y={0} width={112} height={640} rx={44} fill={calca} />
            {[0.25, 0.5, 0.75].map((k) => <path key={k} d={`M-50,${640 * k} q50,18 100,0`} stroke="rgba(0,0,0,.15)" strokeWidth={6} fill="none" />)}
            <path d="M-60,600 L60,600 L64,860 L110,880 L110,900 L-62,900 Z" fill={v.bota ?? '#2B211C'} />
          </g>
        ))}
        {v.mulher && (
          <g>
            {[-1, 1].map((l) => <g key={l} transform={`translate(${l * 50 + passo * 0.6 * l},-60)`}><rect x={-30} y={0} width={60} height={50} fill={pele} /><ellipse cx={l * 6} cy={56} rx={52} ry={22} fill={v.bota ?? '#7A2E3A'} /></g>)}
            <path d={`M-150,-1010 L150,-1010 L${300 + danca * 30},-80 L${-300 + danca * 30},-80 Z`} fill={v.vestido ?? '#C95A7A'} />
            {[0, 1, 2].map((i) => <path key={i} d={`M${-300 + danca * 30 + i * 30},${-80 - i * 70} Q0,${-40 - i * 70} ${300 + danca * 30 - i * 30},${-80 - i * 70}`} stroke={v.babado ?? '#FFF4EE'} strokeWidth={22} fill="none" />)}
          </g>
        )}
        {/* tronco */}
        <rect x={-175} y={-1370} width={350} height={v.mulher ? 420 : 520} rx={90} fill={v.mulher ? (v.vestido ?? '#C95A7A') : cam} />
        {v.colete && <path d="M-175,-1300 L-60,-1300 L-40,-880 L-175,-880 Z M175,-1300 L60,-1300 L40,-880 L175,-880 Z" fill={v.colete} />}
        {!v.mulher && <rect x={-180} y={-900} width={360} height={60} rx={16} fill="#3A2A20" />}
        {v.mochila && <rect x={140} y={-1280} width={90} height={300} rx={30} fill={v.mochila} />}
        {braco(-1, aE, cE)}
        {braco(1, aD, cD)}
        {/* pescoço, lenço e cabeça */}
        <rect x={-50} y={-1440} width={100} height={100} fill={pele} />
        {v.lenco && <path d="M-110,-1370 L110,-1370 L0,-1230 Z" fill={v.lenco} />}
        <g transform={`translate(0,-1560) rotate(${Math.sin(tt * 2.1) * 3 + danca * 6})`}>
          {v.mulher && !v.coque && <path d="M-150,-40 Q-170,170 -110,230 L110,230 Q170,170 150,-40 Z" fill={cab} />}
          <ellipse cx={0} cy={0} rx={140} ry={155} fill={pele} />
          <path d={v.mulher ? 'M-145,-10 Q-140,-170 0,-170 Q140,-170 145,-10 Q60,-110 -145,-10 Z' : 'M-140,-30 Q-120,-160 0,-160 Q120,-160 140,-30 Q40,-90 -140,-30 Z'} fill={cab} />
          {v.coque && <circle cx={0} cy={-170} r={60} fill={cab} />}
          {v.flor && <g transform="translate(110,-110)">{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-18} rx={14} ry={22} fill={v.flor} transform={`rotate(${r})`} />)}<circle r={10} fill="#FFD54F" /></g>}
          {/* olhos */}
          {[-52, 52].map((x) => blink
            ? <path key={x} d={`M${x - 20},-10 q20,12 40,0`} stroke="#2A1A10" strokeWidth={7} fill="none" />
            : cara === 'love'
              ? <path key={x} d={`M${x},6 l-18,-18 a10,10 0 0 1 18,-8 a10,10 0 0 1 18,8 z`} fill="#E53950" />
              : <g key={x}><ellipse cx={x} cy={-10} rx={cara === 'shock' ? 22 : 17} ry={cara === 'shock' ? 26 : 20} fill="#fff" /><circle cx={x + 3} cy={-8} r={11} fill="#2A1A10" /></g>)}
          {[-52, 52].map((x) => <path key={x} d={`M${x - 26},${cara === 'shock' ? -56 : -44} q26,-14 52,0`} stroke={cab} strokeWidth={9} fill="none" strokeLinecap="round" />)}
          <circle cx={-80} cy={40} r={20} fill="#E9897A" opacity={0.35} /><circle cx={80} cy={40} r={20} fill="#E9897A" opacity={0.35} />
          <path d="M-8,10 q10,30 -2,42" stroke="rgba(0,0,0,.25)" strokeWidth={6} fill="none" />
          {v.bigode && <path d="M-70,70 Q-30,50 0,66 Q30,50 70,70 Q40,92 0,80 Q-40,92 -70,70 Z" fill={cab} />}
          {v.barba && <path d="M-120,40 Q-110,170 0,180 Q110,170 120,40 Q60,120 0,120 Q-60,120 -120,40 Z" fill={cab} />}
          {(() => {
            const abre = cara === 'laugh' || cara === 'sing' ? 0.6 + 0.4 * Math.abs(Math.sin(tt * 9)) : cara === 'shock' ? 0.8 : Math.max(0, Math.min(1, talk));
            return abre > 0.12
              ? <ellipse cx={0} cy={98} rx={34} ry={10 + 26 * abre} fill="#6B1E1E" />
              : <path d="M-38,92 q38,30 76,0" stroke="#6B1E1E" strokeWidth={8} fill="none" strokeLinecap="round" />;
          })()}
          {v.oculos && <g fill="none" stroke="#222" strokeWidth={8}><circle cx={-52} cy={-10} r={34} /><circle cx={52} cy={-10} r={34} /><path d="M-18,-10 L18,-10" /></g>}
          {v.chapeu && <g><ellipse cx={0} cy={-120} rx={270} ry={46} fill={v.chapeu} /><path d="M-140,-120 Q-140,-280 0,-280 Q140,-280 140,-120 Z" fill={v.chapeu} /><rect x={-140} y={-160} width={280} height={30} fill="rgba(0,0,0,.25)" /></g>}
          {v.boneVira && <g><path d="M-140,-90 Q-140,-230 0,-230 Q140,-230 140,-90 Z" fill={v.boneVira} /><ellipse cx={0} cy={-90} rx={190} ry={30} fill={v.boneVira} /></g>}
        </g>
      </g>
    </g>
  );
};

/* ---------- bichos (de perfil, olhando pra direita; pés em y=0) ---------- */
export const Cavalo: React.FC<{ t: number; walk?: number; cor?: string; crina?: string; pasta?: number; sela?: boolean }> = ({ t, walk = 0, cor = '#8A5A32', crina = '#2A1A10', pasta = 0, sela = false }) => {
  const p = t * 6;
  const perna = (x: number, ph: number) => (
    <g transform={`translate(${x},-420) rotate(${Math.sin(p + ph) * 22 * walk})`}>
      <rect x={-26} y={0} width={52} height={400} rx={22} fill={cor} />
      <rect x={-30} y={380} width={60} height={40} rx={8} fill="#2A1A10" />
    </g>
  );
  const cabeca = pasta ? 50 + Math.max(0, Math.sin(t * 0.8)) * 30 * pasta : 0;
  return (
    <g>
      <ellipse cx={0} cy={6} rx={420} ry={34} fill="rgba(0,0,0,.18)" />
      <g transform={`translate(0,${-Math.abs(Math.sin(p)) * 14 * walk})`}>
        {perna(-260, Math.PI)}{perna(220, 0)}
        <path d={`M-380,-660 Q-470,-560 -440,${-380 + Math.sin(t * 4) * 20}`} stroke={crina} strokeWidth={46} fill="none" strokeLinecap="round" />
        <ellipse cx={-20} cy={-560} rx={360} ry={170} fill={cor} />
        {perna(-200, 0)}{perna(280, Math.PI)}
        {sela && <path d="M-160,-700 Q-40,-760 100,-700 L80,-600 L-140,-600 Z" fill="#6B2E1E" />}
        <g transform={`translate(270,-640) rotate(${cabeca})`}>
          <path d="M0,0 L80,-300 L170,-300 L150,40 Z" fill={cor} />
          <path d="M40,-40 L100,-310 L60,-300 L10,-20 Z" fill={crina} />
          <ellipse cx={170} cy={-300} rx={140} ry={74} fill={cor} transform="rotate(30 170 -300)" />
          <circle cx={170} cy={-330} r={16} fill="#1A0E08" /><circle cx={175} cy={-335} r={5} fill="#fff" />
          <path d="M120,-380 L140,-450 L170,-380 Z" fill={cor} />
          <ellipse cx={270} cy={-250} rx={14} ry={10} fill="#1A0E08" />
        </g>
      </g>
    </g>
  );
};
export const Vaca: React.FC<{ t: number; walk?: number }> = ({ t, walk = 0 }) => {
  const p = t * 5;
  const perna = (x: number, ph: number) => <g transform={`translate(${x},-330) rotate(${Math.sin(p + ph) * 18 * walk})`}><rect x={-30} y={0} width={60} height={320} rx={24} fill="#F6F1E8" /><rect x={-32} y={300} width={64} height={34} rx={8} fill="#3A2A20" /></g>;
  const mastiga = Math.sin(t * 6) * 8;
  return (
    <g>
      <ellipse cx={0} cy={6} rx={400} ry={32} fill="rgba(0,0,0,.18)" />
      {perna(-230, Math.PI)}{perna(200, 0)}
      <path d={`M-360,-520 Q-430,-420 -410,${-300 + Math.sin(t * 3) * 25}`} stroke="#F6F1E8" strokeWidth={22} fill="none" />
      <ellipse cx={-10} cy={-480} rx={370} ry={180} fill="#F6F1E8" />
      {[[-160, -540, 90], [60, -430, 70], [200, -560, 55]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.75} fill="#2A1A14" />)}
      <ellipse cx={-10} cy={-320} rx={80} ry={40} fill="#F1A6B2" />
      {perna(-170, 0)}{perna(260, Math.PI)}
      <g transform="translate(330,-560)">
        <ellipse cx={60} cy={0} rx={110} ry={130} fill="#F6F1E8" />
        <ellipse cx={90} cy={90 + mastiga * 0.3} rx={90} ry={60} fill="#F1A6B2" />
        <circle cx={70} cy={-30} r={16} fill="#1A0E08" />
        <path d="M-20,-110 Q-60,-190 -20,-200 M140,-110 Q180,-190 140,-200" stroke="#E8DCC0" strokeWidth={20} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
export const Ovelha: React.FC<{ t: number; walk?: number }> = ({ t, walk = 0 }) => (
  <g>
    <ellipse cx={0} cy={6} rx={230} ry={24} fill="rgba(0,0,0,.18)" />
    {[-120, -60, 60, 120].map((x, i) => <rect key={i} x={x - 16} y={-200} width={32} height={200} rx={14} fill="#2A2420" transform={`rotate(${Math.sin(t * 6 + i * 1.6) * 16 * walk} ${x} -200)`} />)}
    {[[-120, -300, 90], [-30, -340, 100], [70, -310, 95], [140, -280, 70], [-60, -240, 90], [40, -230, 90]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#F7F4EC" stroke="#E2DCCF" strokeWidth={6} />)}
    <g transform={`translate(200,-330) rotate(${Math.sin(t * 2) * 6})`}>
      <ellipse cx={30} cy={0} rx={60} ry={80} fill="#2A2420" />
      <circle cx={50} cy={-20} r={10} fill="#fff" /><circle cx={53} cy={-20} r={5} fill="#000" />
      <ellipse cx={-30} cy={-40} rx={40} ry={16} fill="#2A2420" transform="rotate(-20 -30 -40)" />
    </g>
  </g>
);
/* quero-quero: o bicho mais gaúcho que há (cinza, peito preto, topete, esporão) */
export const QueroQuero: React.FC<{ t: number; voa?: number; bica?: number }> = ({ t, voa = 0, bica = 0 }) => {
  const asa = voa ? Math.sin(t * 16) * 50 : 0;
  const b = bica ? Math.max(0, Math.sin(t * 4)) * 30 : 0;
  return (
    <g>
      {!voa && <ellipse cx={0} cy={4} rx={70} ry={10} fill="rgba(0,0,0,.18)" />}
      {!voa && [-14, 14].map((x) => <path key={x} d={`M${x},-90 L${x - 6},0`} stroke="#D06A7A" strokeWidth={8} />)}
      <g transform={`rotate(${b} 0 -110)`}>
        <ellipse cx={0} cy={-130} rx={90} ry={55} fill="#9EA3A8" />
        <ellipse cx={20} cy={-110} rx={60} ry={36} fill="#fff" />
        <path d="M30,-170 Q70,-150 60,-110 L20,-120 Z" fill="#1A1A1A" />
        <g transform={`rotate(${-asa} -10 -150)`}><path d="M-10,-150 Q-120,-230 -150,-130 Q-80,-140 -10,-130 Z" fill="#7E848A" /></g>
        <circle cx={70} cy={-200} r={40} fill="#9EA3A8" />
        <path d="M60,-238 Q30,-280 0,-270" stroke="#1A1A1A" strokeWidth={8} fill="none" />
        <circle cx={82} cy={-205} r={9} fill="#D32F2F" /><circle cx={84} cy={-205} r={4} fill="#000" />
        <path d="M108,-198 L150,-190 L108,-186 Z" fill="#E57373" />
      </g>
    </g>
  );
};
export const Galinha: React.FC<{ t: number; bica?: number }> = ({ t, bica = 1 }) => {
  const b = Math.max(0, Math.sin(t * 5)) * 40 * bica;
  return (
    <g>
      <ellipse cx={0} cy={4} rx={70} ry={10} fill="rgba(0,0,0,.18)" />
      {[-10, 14].map((x) => <path key={x} d={`M${x},-60 L${x},0 M${x - 12},0 L${x + 12},0`} stroke="#E0A020" strokeWidth={7} />)}
      <g transform={`rotate(${b} 30 -80)`}>
        <ellipse cx={0} cy={-100} rx={80} ry={60} fill="#C8642A" />
        <path d="M-70,-110 Q-120,-170 -80,-80 Z" fill="#7A3A18" />
        <circle cx={60} cy={-160} r={34} fill="#C8642A" />
        <path d="M50,-196 q8,-20 16,0 q8,-20 16,0" fill="#D32F2F" />
        <circle cx={70} cy={-165} r={6} fill="#000" />
        <path d="M92,-160 L114,-152 L92,-146 Z" fill="#E0A020" />
      </g>
    </g>
  );
};
export const Borboleta: React.FC<{ t: number; cor?: string }> = ({ t, cor = '#FFB300' }) => {
  const a = Math.abs(Math.sin(t * 14));
  return (
    <g>
      <ellipse cx={-22 * a - 4} cy={-10} rx={24 * a + 4} ry={30} fill={cor} />
      <ellipse cx={22 * a + 4} cy={-10} rx={24 * a + 4} ry={30} fill={cor} />
      <rect x={-4} y={-34} width={8} height={50} rx={4} fill="#2A1A10" />
    </g>
  );
};

/* figurinos prontos */
export const TURISTA_H: Visual = { pele: '#F1C7A4', cabelo: '#C9A15A', camisa: '#3E9FD8', calca: '#E7D7B5', bota: '#5A5A5A', oculos: true, mochila: '#E0602A', boneVira: '#E0602A' };
export const TURISTA_M: Visual = { pele: '#F4D0B4', cabelo: '#6B3A20', mulher: true, vestido: '#F2C14E', babado: '#FFF8E0', flor: '#FF6B8A', bota: '#E0602A' };
export const PEAO: Visual = { pele: '#C98F62', cabelo: '#2A1A10', camisa: '#F4F1EA', calca: '#3A3A42', chapeu: '#5A3A22', lenco: '#C62828', colete: '#6B4A2E', bigode: true };
export const PRENDA: Visual = { pele: '#E7B48A', cabelo: '#4A2A16', mulher: true, vestido: '#2E6FB5', babado: '#F4F7FF', flor: '#FF5252', coque: true };
export const PRENDA2: Visual = { pele: '#8D5A3C', cabelo: '#1A0E08', mulher: true, vestido: '#E9B33E', babado: '#FFF6DC', flor: '#FFFFFF' };
export const PEAO2: Visual = { pele: '#8D5A3C', cabelo: '#1A0E08', camisa: '#E8E2D5', calca: '#5A3A22', chapeu: '#1E1E1E', lenco: '#F2C14E', barba: true };
export const GAITEIRO: Visual = { pele: '#E1A97E', cabelo: '#9A9A9A', camisa: '#FFFFFF', calca: '#2A2A30', chapeu: '#2A2A30', lenco: '#2E7D32', bigode: true, colete: '#3A2A20' };
export const Gaita: React.FC<{ t: number }> = ({ t }) => {
  const abre = 40 + Math.sin(t * 5.8) * 30;
  return (
    <g>
      <rect x={-160 - abre / 2} y={-110} width={110} height={220} rx={14} fill="#C62828" stroke="#7A1010" strokeWidth={8} />
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-50 - abre / 2 + (i * (abre + 100)) / 6} y={-100} width={(abre + 100) / 6 - 4} height={200} fill={i % 2 ? '#F4F1EA' : '#D9D2C2'} />)}
      <rect x={50 + abre / 2} y={-110} width={110} height={220} rx={14} fill="#C62828" stroke="#7A1010" strokeWidth={8} />
      {Array.from({ length: 5 }).map((_, i) => <rect key={i} x={80 + abre / 2} y={-90 + i * 38} width={50} height={24} rx={6} fill="#F4F1EA" />)}
    </g>
  );
};
