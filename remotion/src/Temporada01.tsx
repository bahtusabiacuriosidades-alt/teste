import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Paper, Caption, Sfx, Swipe, Balao } from './Causos01';

/* ======================= HQ em temporada · T1 "RUMO AO RODEIO" · Capítulo 1: O Cartaz =======================
 * Imagens do Grok (estilo cartoon) em public/img/hq/t1c01/q1..q10.jpg, com a faixa roxa do alto já recortada
 * (originais em t1c01/orig/). A arte vai na largura toda, encostada embaixo; o papel de cima segura título e balões.
 * Coordenadas: pt(n, x, y) converte um ponto da imagem ORIGINAL do Grok (1264×1568, com a faixa) para o slide. */
const ALT: Record<number, number> = { 1: 1432, 2: 1436, 3: 1434, 4: 1434, 5: 1436, 6: 1428, 7: 1422, 8: 1360, 9: 1427, 10: 1357 };
const BAND: Record<number, number> = { 1: 136, 2: 132, 3: 134, 4: 134, 5: 132, 6: 140, 7: 146, 8: 208, 9: 141, 10: 211 };
const K = CW / 1264;
const topo = (n: number) => CH - Math.round(ALT[n] * K);
const pt = (n: number, x: number, y: number): [number, number] => [Math.round(x * K), Math.round(topo(n) + (y - BAND[n]) * K)];
const TOTAL = 11;
const AZUL = '#1F6FA8', VERM = '#C62828';

const Pagina: React.FC<{ n: number; children?: React.ReactNode; swipe?: boolean; tag?: boolean }> = ({ n, children, swipe = true, tag = true }) => (
  <AbsoluteFill style={{ backgroundColor: GELO }}>
    <Paper />
    <Img src={staticFile(`img/hq/t1c01/q${n}.jpg`)} style={{ position: 'absolute', left: 0, top: topo(n), width: CW, height: CH - topo(n), objectFit: 'cover' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: topo(n) - 5, height: 10, background: INK }} />
    {tag && (
      <div style={{ position: 'absolute', right: 24, top: 16, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 19, color: INK, opacity: 0.7 }}>
        <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 1 · {n}/{TOTAL}
      </div>
    )}
    {children}
    {swipe && <Swipe />}
  </AbsoluteFill>
);

const Titulo: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; rot?: number; color?: string }> = ({ x, y, size, children, rot = -3, color = GELO }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, lineHeight: 0.95, color, WebkitTextStroke: `${Math.round(size / 5.5)}px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(${rot}deg)`, whiteSpace: 'nowrap' }}>
    {children}
  </div>
);

/* 1 · capa */
const P1: React.FC = () => (
  <Pagina n={1} tag={false}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 28, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
        TEMPORADA 1 · CAPÍTULO 1: O CARTAZ
      </div>
    </div>
    <Titulo x={560} y={150} size={96}>RUMO AO<br /><span style={{ color: MUST }}>RODEIO</span></Titulo>
    <Balao id="t1" cx={250} cy={225} rx={215} ry={82} tip={pt(1, 400, 500)} size={28}>Olha só o que chegou, gurizada!</Balao>
  </Pagina>
);

/* 2 · o cartaz */
const P2: React.FC = () => (
  <Pagina n={2}>
    <div style={{ position: 'absolute', left: 30, top: 190, width: 330, transform: 'rotate(-2deg)', textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, color: '#5A2A14', lineHeight: 1.05 }}>
      <div style={{ fontSize: 30, letterSpacing: 1 }}>RODEIO CRIOULO DE</div>
      <div style={{ fontSize: 44, color: TERRA }}>COXILHA BONITA</div>
      <div style={{ height: 6, background: '#5A2A14', margin: '14px 30px' }} />
      <div style={{ fontSize: 34 }}>DANÇA MIRIM<br />EM PAR</div>
      <div style={{ fontSize: 60, margin: '10px 0', fontFamily: EMOJI }}>💃🕺</div>
      <div style={{ fontSize: 30, background: '#5A2A14', color: '#F6E7C8', padding: '6px 4px' }}>DAQUI 4 SEMANAS!</div>
    </div>
    <Balao id="t2" cx={250} cy={1010} rx={225} ry={115} tip={pt(2, 560, 860)} size={27} grito>Categoria mirim! Dança em par! Tio, eu PRECISO ir!</Balao>
  </Pagina>
);

/* 3 · o pedido */
const P3: React.FC = () => (
  <Pagina n={3}>
    <Balao id="t3a" cx={215} cy={235} rx={195} ry={92} tip={pt(3, 230, 590)} size={28}>Dança comigo? Por favorzinho!</Balao>
    <Balao id="t3b" cx={830} cy={190} rx={225} ry={118} tip={pt(3, 760, 330)} size={26} grito>DANÇAR?! Nem morto! Eu sou jogador, guria!</Balao>
  </Pagina>
);

/* 4 · a chula do avô */
const P4: React.FC = () => (
  <Pagina n={4}>
    <Balao id="t4a" cx={255} cy={165} rx={235} ry={100} tip={pt(4, 330, 470)} size={25}>Pois o teu avô dançava <span style={{ color: TERRA }}>chula</span> que dava gosto, piá!</Balao>
    <Balao id="t4b" cx={830} cy={175} rx={205} ry={88} tip={pt(4, 860, 400)} size={27}>Chula? Que bicho é esse?</Balao>
    <Caption x={30} y={1172} w={540} size={19} bg={GELO}>* Chula: dança em que o peão sapateia em volta de uma lança deitada no chão, sem encostar nela.</Caption>
  </Pagina>
);

/* 5 · os gêmeos */
const P5: React.FC = () => (
  <Pagina n={5}>
    <Caption x={30} y={56} w={560} size={21}>Bento e Bela, campeões mirins do CTG vizinho.</Caption>
    <Balao id="t5a" cx={640} cy={245} rx={215} ry={82} tip={pt(5, 640, 690)} size={26}>O guri de boné tem medo de dançar…</Balao>
    <Balao id="t5b" cx={860} cy={420} rx={205} ry={92} tip={pt(5, 1000, 620)} size={23}>Então vamos ver se ele tem medo de passar vergonha.</Balao>
  </Pagina>
);

/* 6 · o cartaz falso */
const P6: React.FC = () => {
  const [px, py] = pt(6, 680, 270);
  return (
    <Pagina n={6}>
      <div style={{ position: 'absolute', left: px - 125, top: py, width: 250, transform: 'rotate(-4deg)', textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, color: INK, lineHeight: 1.05 }}>
        <div style={{ fontSize: 23 }}>PENEIRA DE</div>
        <div style={{ fontSize: 34, color: VERM }}>FUTEBOL</div>
        <div style={{ fontSize: 23 }}>MIRIM <span style={{ fontFamily: EMOJI }}>⚽</span></div>
        <div style={{ fontSize: 20, marginTop: 8 }}>HOJE · 19H</div>
        <div style={{ fontSize: 15, marginTop: 4 }}>SALÃO DO CTG<br />MATE AMARGO</div>
      </div>
      <Balao id="t6" cx={890} cy={225} rx={170} ry={88} tip={pt(6, 930, 560)} size={30} grito>Larga, cusco! Larga!</Balao>
      <Sfx text="NHAC!" x={560} y={pt(6, 0, 1300)[1]} size={62} rot={-12} fill={MUST} />
    </Pagina>
  );
};

/* 7 · o achado */
const P7: React.FC = () => (
  <Pagina n={7}>
    <Balao id="t7" cx={820} cy={275} rx={235} ry={120} tip={pt(7, 560, 620)} size={27} grito>PENEIRA?! HOJE?! Eu sabia que iam me descobrir!</Balao>
  </Pagina>
);

/* 8 · a corrida */
const P8: React.FC = () => (
  <Pagina n={8}>
    <Balao id="t8a" cx={250} cy={150} rx={230} ry={92} tip={pt(8, 210, 560)} size={25}>Piá! Hoje às sete no CTG é o…</Balao>
    <Balao id="t8b" cx={870} cy={235} rx={185} ry={78} tip={pt(8, 780, 480)} size={27}>Depois tu me conta!</Balao>
    <Sfx text="VUPT!" x={40} y={pt(8, 0, 1240)[1]} size={72} rot={-10} fill={MUST} />
  </Pagina>
);

/* 9 · na porta (placa do Grok coberta com a do CTG certo) */
const P9: React.FC = () => {
  const [x0, y0] = pt(9, 222, 250), [x1, y1] = pt(9, 735, 392);
  return (
    <Pagina n={9}>
      <div style={{ position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, background: 'linear-gradient(#7A4E2C, #5E3A1F)', border: '4px solid #3B2412', borderRadius: 6, boxShadow: 'inset 0 0 12px rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, whiteSpace: 'nowrap', color: '#F6E7C8', letterSpacing: 1, textShadow: '2px 2px 0 #2A170A' }}>
        CTG MATE AMARGO
      </div>
      <Sfx text="TOC! TOC!" x={40} y={pt(9, 0, 900)[1]} size={50} rot={-8} fill={GELO} />
      <Balao id="t9" cx={880} cy={430} rx={180} ry={105} tip={pt(9, 600, 380)} size={25}>(Já tão batendo bola lá dentro!)</Balao>
    </Pagina>
  );
};

/* 10 · o impacto */
const P10: React.FC = () => (
  <Pagina n={10}>
    <Balao id="t10" cx={520} cy={135} rx={400} ry={92} tip={pt(10, 900, 690)} size={29}>Atrasado, guri. A peneira aqui… é de <span style={{ color: VERM }}>DANÇA</span>.</Balao>
    <Sfx text="PLOFT" x={150} y={pt(10, 0, 900)[1]} size={58} rot={-14} fill={GELO} />
  </Pagina>
);

/* 11 · gancho e votação */
const Opcao: React.FC<{ letra: string; cor: string; children: React.ReactNode }> = ({ letra, cor, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: GELO, border: `7px solid ${INK}`, borderRadius: 26, padding: '18px 26px', boxShadow: `8px 9px 0 ${INK}` }}>
    <div style={{ flex: 'none', width: 104, height: 104, borderRadius: 60, background: cor, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 66, color: '#fff', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill' }}>{letra}</div>
    <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, lineHeight: 1.1, color: INK }}>{children}</div>
  </div>
);
const P11: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    <Img src={staticFile('img/hq/t1c01/q10.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.35) saturate(0.9) blur(3px)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 28, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
        <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 1 · 11/11
      </div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center' }}>
      <Titulo x={0} y={0} size={118} rot={-3}><span style={{ display: 'block', width: CW, textAlign: 'center' }}>E AGORA,<br /><span style={{ color: MUST }}>PIÁ?</span></span></Titulo>
    </div>
    <div style={{ position: 'absolute', left: 70, right: 70, top: 520, display: 'flex', flexDirection: 'column', gap: 34 }}>
      <Opcao letra="A" cor={AZUL}>Ele fica e encara o ensaio</Opcao>
      <Opcao letra="B" cor={VERM}>Ele dá meia-volta e foge</Opcao>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 40, padding: '16px 36px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, boxShadow: `0 10px 24px rgba(0,0,0,.5)` }}>
        COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
      </div>
      <div style={{ marginTop: 22, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, color: MUST }}>vale até segunda, 12h</div>
      <div style={{ marginTop: 14, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: GELO }}>O capítulo 2 sai na terça!</div>
    </div>
  </AbsoluteFill>
);

export const SLIDES_T1C1 = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11];
