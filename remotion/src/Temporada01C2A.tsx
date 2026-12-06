import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Paper, Caption, Sfx, Swipe, Balao } from './Causos01';

/* ======================= HQ em temporada · T1 "RUMO AO RODEIO" · Capítulo 2 🅰️: O Primeiro Ensaio =======================
 * Imagens do Muse em public/img/hq/t1c02a/q1..q10.jpg (1408 de largura, faixa roxa do alto recortada; originais em orig/).
 * A página 10 foi espelhada para a cuia ficar na mão direita do Lauro. A arte vai na largura toda, encostada embaixo;
 * as coordenadas dos balões são do slide (1080×1350). */
const ALT: Record<number, number> = { 1: 1615, 2: 1615, 3: 1614, 4: 1614, 5: 1615, 6: 1614, 7: 1615, 8: 1615, 9: 1620, 10: 1625 };
const topo = (n: number) => CH - Math.round((ALT[n] * CW) / 1408);
const TOTAL = 11;
const AZUL = '#1F6FA8', VERM = '#C62828';

const Pagina: React.FC<{ n: number; children?: React.ReactNode; swipe?: boolean; tag?: boolean }> = ({ n, children, swipe = true, tag = true }) => (
  <AbsoluteFill style={{ backgroundColor: GELO }}>
    <Paper />
    <Img src={staticFile(`img/hq/t1c02a/q${n}.jpg`)} style={{ position: 'absolute', left: 0, top: topo(n), width: CW, height: CH - topo(n), objectFit: 'cover' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: topo(n) - 5, height: 10, background: INK }} />
    {tag && (
      <div style={{ position: 'absolute', right: 24, top: 16, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 19, color: INK, opacity: 0.7 }}>
        <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 2 · {n}/{TOTAL}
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


/* 1 · capa: vocês escolheram A */
const P1: React.FC = () => (
  <Pagina n={1} tag={false}>
    <div style={{ position: 'absolute', left: 30, top: 8, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 18, color: INK, opacity: 0.75, letterSpacing: 2 }}>CAUSOS DO LAURO · RUMO AO RODEIO</div>
    <div style={{ position: 'absolute', left: 30, top: 36, background: MUST, border: `5px solid ${INK}`, padding: '4px 16px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 25, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
      TEMPORADA 1 · CAPÍTULO 2
    </div>
    <div style={{ position: 'absolute', right: 30, top: 30, background: AZUL, color: '#fff', border: `5px solid ${INK}`, borderRadius: 14, padding: '8px 16px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 24, boxShadow: `5px 6px 0 ${INK}` }}>
      VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅰️</span>: O PIÁ FICA!
    </div>
    <Titulo x={36} y={130} size={70}>O PRIMEIRO<br /><span style={{ color: MUST }}>ENSAIO</span></Titulo>
    <Caption x={36} y={1190} w={560} size={18} bg={GELO}>No capítulo anterior: os gêmeos inventaram uma peneira de futebol, e o Piá caiu no meio do ensaio de dança.</Caption>
    <Balao id="c1a" cx={215} cy={370} rx={140} ry={56} tip={[245, 455]} size={26}>Fica. Por mim.</Balao>
    <Balao id="c1b" cx={585} cy={340} rx={140} ry={60} tip={[505, 440]} size={23}>…Tá. Mas só hoje.</Balao>
    <Balao id="c1c" cx={905} cy={270} rx={140} ry={66} tip={[890, 440]} size={26} grito>Ele… FICOU?</Balao>
  </Pagina>
);

/* 2 · o pisão */
const P2: React.FC = () => (
  <Pagina n={2}>
    <Balao id="c2a" cx={215} cy={600} rx={185} ry={88} tip={[170, 740]} size={24}><span style={{ color: TERRA }}>Pezinho!</span> A dança mais simples que existe.</Balao>
    <Balao id="c2b" cx={905} cy={255} rx={140} ry={80} tip={[800, 400]} size={40} grito>AIIII!</Balao>
    <Sfx text="PISÃO!" x={640} y={980} size={60} rot={-10} fill={MUST} />
    <Sfx text="TOC… TOC…" x={250} y={1110} size={40} rot={-6} fill={GELO} />
    <Caption x={30} y={130} w={430} size={18} bg={GELO}>* Pezinho: dança gaúcha de pares, das recolhidas por Paixão Côrtes e Barbosa Lessa.</Caption>
  </Pagina>
);

/* 3 · o tombo */
const P3: React.FC = () => (
  <Pagina n={3}>
    <Balao id="c3a" cx={220} cy={255} rx={195} ry={92} tip={[260, 570]} size={25}>Tu também não nasceu sabendo chutar, né?</Balao>
    <Balao id="c3b" cx={520} cy={430} rx={170} ry={76} tip={[450, 700]} size={24}>Viu? Eu não nasci pra isso!</Balao>
    <Sfx text="HAHAHA" x={760} y={360} size={46} rot={8} fill={GELO} />
  </Pagina>
);

/* 4 · a tabela */
const P4: React.FC = () => (
  <Pagina n={4}>
    <Balao id="c4a" cx={225} cy={265} rx={200} ry={98} tip={[250, 400]} size={24}>Pensa que é futebol: um-dois… <span style={{ color: TERRA }}>TABELA!</span></Balao>
    <Balao id="c4b" cx={585} cy={300} rx={140} ry={62} tip={[595, 385]} size={26} grito>Ué… DEU CERTO!</Balao>
    <Balao id="c4c" cx={905} cy={215} rx={160} ry={72} tip={[880, 345]} size={21}>(Hum. Tem jeito, o guri.)</Balao>
  </Pagina>
);

/* 5 · o achado no galpão */
const P5: React.FC = () => (
  <Pagina n={5}>
    <Balao id="c5" cx={255} cy={300} rx={225} ry={105} tip={[515, 390]} size={25} grito>Cusco! Larga isso! Isso aí tá guardado faz…</Balao>
    <Sfx text="RRRRASC" x={330} y={1000} size={60} rot={-10} fill={MUST} />
  </Pagina>
);

/* 6 · a lança do pai */
const P6: React.FC = () => (
  <Pagina n={6}>
    <Caption x={30} y={128} w={440} size={20}>Fazia mais de 30 anos que ninguém tirava ela dali.</Caption>
    <Balao id="c6" cx={230} cy={330} rx={160} ry={68} tip={[560, 420]} size={27}>…a lança do pai.</Balao>
  </Pagina>
);

/* 7 · cada dupla sozinha */
const P7: React.FC = () => (
  <Pagina n={7}>
    <Balao id="c7a" cx={770} cy={255} rx={255} ry={100} tip={[815, 410]} size={24}>Hoje cada dupla dança sozinha. Na frente de todo mundo.</Balao>
    <Balao id="c7b" cx={250} cy={340} rx={150} ry={64} tip={[285, 450]} size={26}>Todo… mundo?</Balao>
    <Sfx text="TOC!" x={470} y={1040} size={56} rot={-8} fill={GELO} />
  </Pagina>
);

/* 8 · as palmas */
const P8: React.FC = () => (
  <Pagina n={8}>
    <Balao id="c8" cx={290} cy={300} rx={215} ry={82} tip={[340, 470]} size={24}>(Um-dois… tabela… um-dois…)</Balao>
    <Sfx text="CLAP!" x={40} y={820} size={52} rot={-10} fill={MUST} />
    <Sfx text="CLAP!" x={840} y={790} size={52} rot={10} fill={MUST} />
  </Pagina>
);

/* 9 · o giro */
const P9: React.FC = () => (
  <Pagina n={9}>
    <Caption x={30} y={128} w={480} size={22}>Pela primeira vez, o Piá não estava contando os passos.</Caption>
  </Pagina>
);

/* 10 · o impacto (imagem espelhada: cuia na mão direita) */
const P10: React.FC = () => (
  <Pagina n={10}>
    <Balao id="c10a" cx={230} cy={225} rx={195} ry={80} tip={[330, 335]} size={26}>Piá… isso era do teu avô.</Balao>
    <Balao id="c10b" cx={860} cy={330} rx={190} ry={80} tip={[900, 590]} size={22}>Onde… onde tu achou isso?</Balao>
    <Sfx text="TLEC" x={640} y={1120} size={52} rot={-12} fill={GELO} />
  </Pagina>
);

/* 11 · gancho e votação */
const Opcao: React.FC<{ letra: string; cor: string; children: React.ReactNode }> = ({ letra, cor, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: GELO, border: `7px solid ${INK}`, borderRadius: 26, padding: '18px 26px', boxShadow: `8px 9px 0 ${INK}` }}>
    <div style={{ flex: 'none', width: 104, height: 104, borderRadius: 60, background: cor, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 66, color: '#fff', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill' }}>{letra}</div>
    <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, lineHeight: 1.1, color: INK }}>{children}</div>
  </div>
);
const P11: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    <Img src={staticFile('img/hq/t1c02a/q10.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.35) saturate(0.9) blur(3px)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 28, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
        <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 2 · 11/11
      </div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center' }}>
      <Titulo x={0} y={0} size={104} rot={-3}><span style={{ display: 'block', width: CW, textAlign: 'center' }}>E A LANÇA<br /><span style={{ color: MUST }}>DO AVÔ?</span></span></Titulo>
    </div>
    <div style={{ position: 'absolute', left: 70, right: 70, top: 500, display: 'flex', flexDirection: 'column', gap: 34 }}>
      <Opcao letra="A" cor={AZUL}>O Piá quer aprender a chula com a lança do avô</Opcao>
      <Opcao letra="B" cor={VERM}>O Piá fica só no pezinho com a Guria</Opcao>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 40, padding: '16px 36px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, boxShadow: `0 10px 24px rgba(0,0,0,.5)` }}>
        COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
      </div>
      <div style={{ marginTop: 22, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, color: MUST }}>vale até quarta, 20h</div>
      <div style={{ marginTop: 14, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: GELO }}>O capítulo 3 sai na quinta!</div>
    </div>
  </AbsoluteFill>
);

export const SLIDES_T1C2A = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11];
