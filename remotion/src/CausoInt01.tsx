import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { CW, CH, INK, GELO, EMOJI, Caption, Sfx, Swipe, Balao } from './Causos01';

/* ======================= Domingo de Causo · Edição interativa (PILOTO) · "O Convidado do Fandango" =======================
 * Lenda do Angoera/Generoso (Missões; Simões Lopes Neto, Lendas do Sul). Enredo em hq/causo_interativo/piloto01_convidado_do_fandango.md.
 * Imagens do Muse em public/img/hq/ci01/q2..q10.jpg (1408 de largura, faixa roxa recortada; originais em orig/).
 * Páginas 7 e 8 espelhadas (orelha direita do Cusco em pé). A página 1 (galpão) ainda não veio: a capa vai na página 2.
 * Só a história, sem narração (pedido do usuário, 12/12). Coordenadas dos balões = slide 1080×1350. */
const ALT: Record<number, number> = { 2: 1620, 3: 1620, 4: 1623, 5: 1615, 6: 1579, 7: 1620, 8: 1636, 9: 1620, 10: 1619 };
const topo = (n: number) => CH - Math.round((ALT[n] * CW) / 1408);
const TOTAL = 10;
const AZUL = '#1F6FA8', VERM = '#C62828';
const NOITE = '#2B2350';

const Pagina: React.FC<{ n: number; children?: React.ReactNode; swipe?: boolean; tag?: boolean }> = ({ n, children, swipe = true, tag = true }) => (
  <AbsoluteFill style={{ backgroundColor: NOITE }}>
    <Img src={staticFile(`img/hq/ci01/q${n}.jpg`)} style={{ position: 'absolute', left: 0, top: topo(n), width: CW, height: CH - topo(n), objectFit: 'cover' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: topo(n) - 5, height: 10, background: INK }} />
    {tag && (
      <div style={{ position: 'absolute', right: 24, top: 16, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 19, color: GELO, opacity: 0.8 }}>
        <span style={{ fontFamily: EMOJI }}>🔥</span> DOMINGO DE CAUSO · O CONVIDADO DO FANDANGO · {n - 1}/{TOTAL}
      </div>
    )}
    {children}
    {swipe && <Swipe />}
  </AbsoluteFill>
);

const Titulo: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; rot?: number }> = ({ x, y, size, children, rot = -3 }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, lineHeight: 0.95, color: GELO, WebkitTextStroke: `${Math.round(size / 5.5)}px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: `rotate(${rot}deg)`, whiteSpace: 'nowrap' }}>
    {children}
  </div>
);

/* 1 · capa: a fita esquecida (estrada de noite) */
const P2: React.FC = () => (
  <Pagina n={2} tag={false}>
    <div style={{ position: 'absolute', left: 30, top: 22, background: MUST, border: `5px solid ${INK}`, padding: '4px 16px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 25, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
      <span style={{ fontFamily: EMOJI }}>🔥</span> DOMINGO DE CAUSO · EDIÇÃO INTERATIVA
    </div>
    <Titulo x={36} y={128} size={74}>O CONVIDADO<br /><span style={{ color: MUST }}>DO FANDANGO</span></Titulo>
    <Balao id="ci2a" cx={250} cy={440} rx={190} ry={66} tip={[340, 650]} size={23} grito>A fita da vó! Ficou no CTG!</Balao>
    <Balao id="ci2b" cx={770} cy={510} rx={200} ry={72} tip={[680, 640]} size={22}>Vamo rapidinho. O tio nem vai saber.</Balao>
    <Caption x={420} y={1110} w={610} size={21} bg={GELO}>Se o teu cusco latisse pra uma porta fechada às 3h da manhã… tu abria? <span style={{ fontFamily: EMOJI }}>🤔</span></Caption>
  </Pagina>
);

/* 2 · o CTG de noite */
const P3: React.FC = () => (
  <Pagina n={3}>
    <Caption x={20} y={1110} w={410} size={19}>Lá nas Missões, contam que todo fandango tem um convidado que ninguém convidou…</Caption>
    <Balao id="ci3a" cx={470} cy={480} rx={120} ry={52} tip={[630, 610]} size={25}>Tava aberto?</Balao>
    <Balao id="ci3b" cx={935} cy={470} rx={130} ry={58} tip={[905, 590]} size={21}>A fita tá lá dentro…</Balao>
  </Pagina>
);

/* 3 · o Cusco trava */
const P4: React.FC = () => (
  <Pagina n={4}>
    <Balao id="ci4a" cx={900} cy={360} rx={150} ry={56} tip={[860, 545]} size={24}>Cusco? Que foi?</Balao>
    <Balao id="ci4b" cx={560} cy={455} rx={160} ry={58} tip={[620, 555]} size={22}>É só uma porta, Cusco.</Balao>
    <Sfx text="GRRRR…" x={60} y={760} size={50} rot={-8} fill={MUST} />
    <Sfx text="FIUUU" x={150} y={260} size={38} rot={6} fill={GELO} />
  </Pagina>
);

/* 4 · a gaita sozinha */
const P5: React.FC = () => (
  <Pagina n={5}>
    <Sfx text="FOOOOM…" x={560} y={250} size={54} rot={-6} fill={GELO} />
    <Balao id="ci5a" cx={820} cy={400} rx={150} ry={56} tip={[860, 500]} size={24}>Guria… a gaita…</Balao>
    <Balao id="ci5b" cx={330} cy={730} rx={190} ry={62} tip={[300, 830]} size={22} grito>Achei a fita! Vamo embora!</Balao>
  </Pagina>
);

/* 5 · o tio acorda */
const P6: React.FC = () => (
  <Pagina n={6}>
    <Caption x={30} y={165} w={380} size={22}>Enquanto isso, em casa…</Caption>
    <Balao id="ci6a" cx={850} cy={290} rx={160} ry={58} tip={[900, 545]} size={25}>Esses dois…</Balao>
    <Caption x={30} y={1180} w={560} size={20} bg={GELO}>E o tio sabia muito bem onde eles tinham ido.</Caption>
  </Pagina>
);

/* 6 · pegadas que dançam */
const P7: React.FC = () => (
  <Pagina n={7}>
    <Balao id="ci7a" cx={270} cy={290} rx={215} ry={72} tip={[170, 470]} size={22}>(Piá… isso é passo de dança.)</Balao>
    <Sfx text="TEC… TEC-TEC…" x={470} y={1050} size={44} rot={-6} fill={GELO} />
  </Pagina>
);

/* 7 · a sombra na parede */
const P8: React.FC = () => (
  <Pagina n={8}>
    <Sfx text="♪ FIU-FIU ♪" x={560} y={140} size={40} rot={-4} fill={GELO} />
    <Balao id="ci8a" cx={830} cy={310} rx={170} ry={64} tip={[790, 480]} size={25} grito>Tem alguém ali?!</Balao>
  </Pagina>
);

/* 8 · o convite */
const P9: React.FC = () => (
  <Pagina n={9}>
    <Caption x={560} y={125} w={490} size={19}>A sombra fez uma reverência. Do jeito que se faz num fandango.</Caption>
    <Balao id="ci9a" cx={850} cy={520} rx={195} ry={66} tip={[770, 625]} size={22}>Ele… tá me chamando pra dançar?</Balao>
  </Pagina>
);

/* 9 · a porta (corte no auge) */
const P10: React.FC = () => (
  <Pagina n={10}>
    <Sfx text="BAM!" x={40} y={260} size={80} rot={-12} fill={MUST} />
    <Balao id="ci10a" cx={220} cy={600} rx={120} ry={58} tip={[350, 650]} size={28} grito>AAAH!</Balao>
    <Balao id="ci10b" cx={940} cy={590} rx={120} ry={56} tip={[790, 650]} size={23}>Q-quem é?!</Balao>
  </Pagina>
);

/* 10 · gancho e votação */
const Opcao: React.FC<{ letra: string; cor: string; children: React.ReactNode }> = ({ letra, cor, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: GELO, border: `7px solid ${INK}`, borderRadius: 26, padding: '18px 26px', boxShadow: `8px 9px 0 ${INK}` }}>
    <div style={{ flex: 'none', width: 104, height: 104, borderRadius: 60, background: cor, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 66, color: '#fff', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill' }}>{letra}</div>
    <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, lineHeight: 1.1, color: INK }}>{children}</div>
  </div>
);
const Card: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    <Img src={staticFile('img/hq/ci01/q10.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.32) saturate(0.9) blur(3px)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '6px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 26, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
        <span style={{ fontFamily: EMOJI }}>🔥</span> DOMINGO DE CAUSO · O CONVIDADO DO FANDANGO · 10/10
      </div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center' }}>
      <Titulo x={0} y={0} size={104} rot={-3}><span style={{ display: 'block', width: CW, textAlign: 'center' }}>E AGORA,<br /><span style={{ color: MUST }}>GURIA?</span></span></Titulo>
    </div>
    <div style={{ position: 'absolute', left: 70, right: 70, top: 500, display: 'flex', flexDirection: 'column', gap: 34 }}>
      <Opcao letra="A" cor={AZUL}>A Guria aceita a dança com a sombra</Opcao>
      <Opcao letra="B" cor={VERM}>Os três correm pela porta dos fundos</Opcao>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: VERM, color: '#fff', border: `6px solid ${GELO}`, borderRadius: 40, padding: '16px 36px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, boxShadow: `0 10px 24px rgba(0,0,0,.5)` }}>
        COMENTA A OU B <span style={{ fontFamily: EMOJI }}>👇</span>
      </div>
      <div style={{ marginTop: 22, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, color: MUST }}>vale até quarta, 20h</div>
      <div style={{ marginTop: 14, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: GELO }}>Quem tava na porta? A parte 2 sai no domingo! <span style={{ fontFamily: EMOJI }}>👀</span></div>
    </div>
  </AbsoluteFill>
);

export const SLIDES_CI01 = [P2, P3, P4, P5, P6, P7, P8, P9, P10, Card];
