import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Paper, Caption, Sfx, Swipe, Balao } from './Causos01';

/* ======================= HQ em temporada · T1 "RUMO AO RODEIO" · Capítulo 1: O Cartaz =======================
 * Imagens do Grok (estilo cartoon) em public/img/hq/t1c01/q1..q10.jpg, com a faixa roxa do alto já recortada
 * (originais em t1c01/orig/). A arte vai na largura toda, encostada embaixo; o papel de cima segura título e balões.
 * Coordenadas: pt(n, x, y) converte um ponto da imagem ORIGINAL do Grok (1264×1568, com a faixa) para o slide. */
const ALT: Record<number, number> = { 1: 1440, 2: 1440, 3: 1434, 4: 1434, 5: 1436, 6: 1430, 7: 1426, 8: 1360, 9: 1428, 10: 1357 };
const BAND: Record<number, number> = { 1: 128, 2: 128, 3: 134, 4: 134, 5: 132, 6: 138, 7: 142, 8: 208, 9: 140, 10: 211 };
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
    <Balao id="t1" cx={250} cy={215} rx={215} ry={82} tip={[300, 342]} size={28}>Olha só o que chegou, gurizada!</Balao>
  </Pagina>
);

/* 2 · o cartaz (texto já desenhado pelo Grok) */
const P2: React.FC = () => (
  <Pagina n={2}>
    <Balao id="t2" cx={810} cy={185} rx={245} ry={112} tip={[520, 330]} size={26} grito>Categoria mirim! Dança em par! Tio, eu PRECISO ir!</Balao>
  </Pagina>
);

/* 3 · o pedido */
const P3: React.FC = () => (
  <Pagina n={3}>
    <Balao id="t3a" cx={215} cy={205} rx={195} ry={88} tip={[150, 335]} size={28}>Dança comigo? Por favorzinho!</Balao>
    <Balao id="t3b" cx={860} cy={175} rx={210} ry={100} tip={[595, 292]} size={26} grito>DANÇAR?! Nem morto! Eu sou jogador, guria!</Balao>
  </Pagina>
);

/* 4 · a chula do avô */
const P4: React.FC = () => (
  <Pagina n={4}>
    <Balao id="t4a" cx={255} cy={165} rx={235} ry={100} tip={[240, 345]} size={25}>Pois o teu avô dançava <span style={{ color: TERRA }}>chula</span> que dava gosto, piá!</Balao>
    <Balao id="t4b" cx={830} cy={175} rx={205} ry={88} tip={[705, 368]} size={27}>Chula? Que bicho é esse?</Balao>
    <Caption x={30} y={1172} w={540} size={19} bg={GELO}>* Chula: dança em que o peão sapateia em volta de uma lança deitada no chão, sem encostar nela.</Caption>
  </Pagina>
);

/* 5 · os gêmeos */
const P5: React.FC = () => (
  <Pagina n={5}>
    <Caption x={30} y={56} w={560} size={21}>Bento e Bela, campeões mirins do CTG vizinho.</Caption>
    <Balao id="t5a" cx={640} cy={245} rx={215} ry={82} tip={[500, 455]} size={26}>O guri de boné tem medo de dançar…</Balao>
    <Balao id="t5b" cx={870} cy={395} rx={200} ry={85} tip={[962, 498]} size={23}>Então vamos ver se ele tem medo de passar vergonha.</Balao>
  </Pagina>
);

/* 6 · o cartaz falso (texto já desenhado pelo Grok) */
const P6: React.FC = () => (
  <Pagina n={6}>
    <Balao id="t6" cx={890} cy={225} rx={170} ry={88} tip={[885, 370]} size={30} grito>Larga, cusco! Larga!</Balao>
    <Sfx text="NHAC!" x={560} y={pt(6, 0, 1300)[1]} size={62} rot={-12} fill={MUST} />
  </Pagina>
);

/* 7 · o achado (v3, 5/12: o Piá de costas lendo o papel na cerca; a v1 ficou em t1c01/v1/) */
const P7: React.FC = () => (
  <Pagina n={7}>
    <Balao id="t7" cx={825} cy={262} rx={232} ry={112} tip={[640, 400]} size={27} grito>PENEIRA?! HOJE?! Eu sabia que iam me descobrir!</Balao>
  </Pagina>
);

/* 8 · a corrida */
const P8: React.FC = () => (
  <Pagina n={8}>
    <Balao id="t8a" cx={250} cy={150} rx={230} ry={92} tip={[200, 415]} size={25}>Piá! Hoje às sete no CTG é o…</Balao>
    <Balao id="t8b" cx={870} cy={235} rx={185} ry={78} tip={[800, 338]} size={27}>Depois tu me conta!</Balao>
    <Sfx text="VUPT!" x={40} y={pt(8, 0, 1240)[1]} size={72} rot={-10} fill={MUST} />
  </Pagina>
);

/* 9 · na porta (placa já desenhada pelo Grok) */
const P9: React.FC = () => (
  <Pagina n={9}>
    <Sfx text="TOC! TOC!" x={40} y={pt(9, 0, 900)[1]} size={50} rot={-8} fill={GELO} />
    <Balao id="t9" cx={890} cy={540} rx={175} ry={100} tip={[605, 470]} size={25}>(Já tão batendo bola lá dentro!)</Balao>
  </Pagina>
);

/* 10 · o impacto */
const P10: React.FC = () => (
  <Pagina n={10}>
    <Balao id="t10" cx={520} cy={135} rx={400} ry={92} tip={[800, 478]} size={29}>Atrasado, guri. A peneira aqui… é de <span style={{ color: VERM }}>DANÇA</span>.</Balao>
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
