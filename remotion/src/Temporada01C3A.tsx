import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, TERRA, EMOJI, Paper, Caption, Sfx, Swipe, Balao } from './Causos01';

/* ======================= HQ em temporada · T1 "RUMO AO RODEIO" · Capítulo 3 🅰️: Pé Esquerdo =======================
 * Imagens do Muse em public/img/hq/t1c03a/q1..q10.jpg (1408 de largura, faixa roxa do alto recortada; originais em orig/).
 * A página 7 foi espelhada para a orelha direita do Cusco ficar em pé. A arte vai na largura toda, encostada embaixo;
 * as coordenadas dos balões são do slide (1080×1350). */
const ALT: Record<number, number> = { 1: 1616, 2: 1614, 3: 1614, 4: 1613, 5: 1613, 6: 1616, 7: 1613, 8: 1620, 9: 1616, 10: 1613 };
const topo = (n: number) => CH - Math.round((ALT[n] * CW) / 1408);
const TOTAL = 11;
const AZUL = '#1F6FA8', VERM = '#C62828';

const Pagina: React.FC<{ n: number; children?: React.ReactNode; swipe?: boolean; tag?: boolean }> = ({ n, children, swipe = true, tag = true }) => (
  <AbsoluteFill style={{ backgroundColor: GELO }}>
    <Paper />
    <Img src={staticFile(`img/hq/t1c03a/q${n}.jpg`)} style={{ position: 'absolute', left: 0, top: topo(n), width: CW, height: CH - topo(n), objectFit: 'cover' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: topo(n) - 5, height: 10, background: INK }} />
    {tag && (
      <div style={{ position: 'absolute', right: 24, top: 16, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 19, color: INK, opacity: 0.7 }}>
        <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 3 · {n}/{TOTAL}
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
      TEMPORADA 1 · CAPÍTULO 3
    </div>
    <div style={{ position: 'absolute', right: 30, top: 24, background: AZUL, color: '#fff', border: `5px solid ${INK}`, borderRadius: 14, padding: '6px 16px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 22, lineHeight: 1.15, textAlign: 'center', boxShadow: `5px 6px 0 ${INK}` }}>
      VOCÊS ESCOLHERAM <span style={{ fontFamily: EMOJI }}>🅰️</span><br />A CHULA COM A LANÇA!
    </div>
    <Titulo x={36} y={128} size={72}>PÉ <span style={{ color: MUST }}>ESQUERDO</span></Titulo>
    <Caption x={36} y={1190} w={560} size={18} bg={GELO}>No capítulo anterior: o Cusco achou a lança do avô do Piá, guardada há mais de 30 anos.</Caption>
    <Balao id="d1a" cx={195} cy={330} rx={165} ry={62} tip={[265, 440]} size={23}>Eu conheço essa lança.</Balao>
    <Balao id="d1b" cx={850} cy={330} rx={170} ry={60} tip={[640, 400]} size={24}>Conhece, Dona Cota?</Balao>
    <Balao id="d1c" cx={210} cy={1050} rx={170} ry={58} tip={[215, 900]} size={23}>…Outro dia eu conto.</Balao>
  </Pagina>
);

/* 2 · a condição */
const P2: React.FC = () => (
  <Pagina n={2}>
    <Balao id="d2a" cx={620} cy={200} rx={200} ry={66} tip={[600, 440]} size={24} grito>Me ensina a chula! Por favor!</Balao>
    <Balao id="d2b" cx={215} cy={300} rx={200} ry={108} tip={[290, 420]} size={21}>Ensino. Com uma condição: tu NÃO larga a Guria. Pezinho <span style={{ color: TERRA }}>E</span> chula.</Balao>
    <Balao id="d2c" cx={900} cy={360} rx={140} ry={56} tip={[925, 455]} size={25}>Ouviu, né?</Balao>
  </Pagina>
);

/* 3 · a primeira chula (desastre) */
const P3: React.FC = () => (
  <Pagina n={3}>
    <Balao id="d3a" cx={850} cy={235} rx={200} ry={72} tip={[870, 365]} size={24} grito>Sem encostar na lança, guri!</Balao>
    <Sfx text="TROPEÇ!" x={665} y={1125} size={46} rot={-10} fill={MUST} />
    <Caption x={30} y={1214} w={590} size={15} bg={GELO}>* Chula: dança gaúcha de sapateio em que os peões se revezam fazendo passos sobre e em volta de uma lança deitada no chão, sem encostar nela.</Caption>
  </Pagina>
);

/* 4 · a virada: o drible */
const P4: React.FC = () => (
  <Pagina n={4}>
    <Balao id="d4a" cx={300} cy={205} rx={225} ry={74} tip={[430, 300]} size={24}>(É drible. É <span style={{ color: TERRA }}>IGUAL</span> drible!)</Balao>
    <Balao id="d4b" cx={850} cy={245} rx={160} ry={60} tip={[860, 350]} size={22}>Igualzinho ao…</Balao>
    <Sfx text="TAC!" x={40} y={880} size={50} rot={-12} fill={GELO} />
    <Sfx text="TAC-TAC!" x={420} y={990} size={44} rot={8} fill={MUST} />
    <Sfx text="TAC!" x={700} y={1130} size={44} rot={-6} fill={GELO} />
  </Pagina>
);

/* 5 · corte: o CTG vizinho */
const P5: React.FC = () => (
  <Pagina n={5}>
    <Caption x={30} y={128} w={470} size={20}>Enquanto isso, no CTG Laço Firme…</Caption>
    <Balao id="d5a" cx={810} cy={255} rx={235} ry={98} tip={[830, 440]} size={22}>Adivinha quem tá aprendendo chula com a Dona Cota.</Balao>
    <Balao id="d5b" cx={190} cy={400} rx={150} ry={60} tip={[350, 430]} size={24} grito>O guri do boné? HA!</Balao>
  </Pagina>
);

/* 6 · a lista de inscrição */
const P6: React.FC = () => (
  <Pagina n={6}>
    <Balao id="d6a" cx={175} cy={180} rx={170} ry={96} tip={[255, 300]} size={20}>Pronto. Quero ver ele ter coragem de assinar embaixo.</Balao>
    <Balao id="d6b" cx={830} cy={170} rx={140} ry={52} tip={[840, 345]} size={24}>Ele não vai.</Balao>
  </Pagina>
);

/* 7 · cada um pro seu lado (imagem espelhada: orelha direita do Cusco em pé) */
const P7: React.FC = () => (
  <Pagina n={7}>
    <Balao id="d7a" cx={220} cy={290} rx={205} ry={80} tip={[170, 450]} size={24} grito>Ô Piá! E o NOSSO pezinho?</Balao>
    <Balao id="d7b" cx={560} cy={180} rx={160} ry={60} tip={[705, 240]} size={23}>Já vou! Só mais um!</Balao>
    <Sfx text="GRRR" x={560} y={590} size={48} rot={8} fill={GELO} />
    <Caption x={30} y={1206} w={520} size={18} bg={GELO}>Foi o “só mais um” número 47.</Caption>
  </Pagina>
);

/* 8 · a história do avô */
const P8: React.FC = () => (
  <Pagina n={8}>
    <Balao id="d8a" cx={280} cy={225} rx={235} ry={100} tip={[410, 380]} size={21}>Teu avô dançava chula que nem ninguém. Só perdeu uma vez na vida.</Balao>
    <Balao id="d8b" cx={830} cy={330} rx={120} ry={50} tip={[800, 470]} size={25}>Pra quem?</Balao>
    <Balao id="d8c" cx={600} cy={470} rx={125} ry={52} tip={[420, 470]} size={21}>Nunca quis contar.</Balao>
  </Pagina>
);

/* 9 · a folha oficial */
const P9: React.FC = () => (
  <Pagina n={9}>
    <Caption x={30} y={128} w={480} size={20}>Na coluna da chula, só um nome.</Caption>
    <Balao id="d9a" cx={200} cy={305} rx={165} ry={60} tip={[260, 405]} size={22}>Inscrições até sábado.</Balao>
    <Balao id="d9b" cx={510} cy={320} rx={95} ry={45} tip={[480, 470]} size={24}>Piá…?</Balao>
  </Pagina>
);

/* 10 · impacto: a caneta */
const P10: React.FC = () => (
  <Pagina n={10}>
    <Balao id="d10a" cx={730} cy={168} rx={225} ry={64} tip={[790, 300]} size={21}>Assina, se tiver coragem, guri do boné.</Balao>
    <Balao id="d10b" cx={200} cy={245} rx={180} ry={74} tip={[230, 350]} size={22}>Piá… tu prometeu o pezinho.</Balao>
    <Sfx text="FWIP" x={640} y={430} size={46} rot={-12} fill={MUST} />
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
    <Img src={staticFile('img/hq/t1c03a/q10.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.35) saturate(0.9) blur(3px)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 28, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
        <span style={{ fontFamily: EMOJI }}>🤠</span> RUMO AO RODEIO · CAP. 3 · 11/11
      </div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center' }}>
      <Titulo x={0} y={0} size={104} rot={-3}><span style={{ display: 'block', width: CW, textAlign: 'center' }}>E AGORA,<br /><span style={{ color: MUST }}>PIÁ?</span></span></Titulo>
    </div>
    <div style={{ position: 'absolute', left: 70, right: 70, top: 500, display: 'flex', flexDirection: 'column', gap: 34 }}>
      <Opcao letra="A" cor={AZUL}>O Piá dança só o pezinho com a Guria</Opcao>
      <Opcao letra="B" cor={VERM}>O Piá se inscreve também na chula contra o Bento</Opcao>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 40, padding: '16px 36px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, boxShadow: `0 10px 24px rgba(0,0,0,.5)` }}>
        COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
      </div>
      <div style={{ marginTop: 22, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, color: MUST }}>vale até sexta, 20h</div>
      <div style={{ marginTop: 14, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: GELO }}>O capítulo 4 sai no sábado!</div>
    </div>
  </AbsoluteFill>
);

export const SLIDES_T1C3A = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11];
