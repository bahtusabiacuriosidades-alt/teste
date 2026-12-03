import React from 'react';
import { Composition, Still } from 'remotion';
import { Video01, DURATION_S } from './Video01';
import { Video02, DURATION_02 } from './Video02';
import { Video03, DURATION_03 } from './Video03';
import { Video04, DURATION_04 } from './Video04';
import { Video05, DURATION_05 } from './Video05';
import { Video05L, DURATION_05L } from './Video05L';
import { Video06, DURATION_06 } from './Video06';
import { Video06L, DURATION_06L } from './Video06L';
import { Video07, DURATION_07 } from './Video07';
import { Video07L, DURATION_07L } from './Video07L';
import { Video08, DURATION_08 } from './Video08';
import { Video04L, DURATION_04L } from './Video04L';
import { Teaser04, DURATION_T04 } from './Teaser04';
import { FPS } from './lib';
import { Story02 } from './Story02';
import { StoryGrenal } from './StoryGrenal';
import { StoryCidades, StoryCidadesChamativo } from './StoryCidades';
import { ThumbGremio, ThumbInter, ThumbFarroupilha, ThumbCaxias, ReelInter, Reel08, Reel10, Reel13, Reel14, StoryResultado13 } from './Thumbs';
import { Story500, DURATION_S500 } from './Story500';
import { CapaDestaque, CapaDestaqueBrilho } from './CapaDestaque';
import { PreviewGuria } from './PreviewGuria';
import { Teste3D, DURATION_T3D } from './Teste3D';
import { FundoCoxilha } from './FundoCoxilha';
import { FundoDeserto } from './FundoDeserto';
import { Video09, DURATION_09 } from './Video09';
import { Video09_2D, DURATION_09_2D } from './Video09_2D';
import { Video10, DURATION_10 } from './Video10';
import { Video11, DURATION_11 } from './Video11';
import { Video12, DURATION_12 } from './Video12';
import { Video13, DURATION_13 } from './Video13';
import { Video14, DURATION_14 } from './Video14';
import { Causos01, Capa3D, SLIDES_G, SLIDES_H, SLIDES_E2, SLIDES_E2B, CW, CH } from './Causos01';

import { ComChamada, duracaoChamada, ChamadaDados } from './Chamada';
import ch07 from './data/chamadas/v07.json';
import ch08 from './data/chamadas/v08.json';
import ch09 from './data/chamadas/v09.json';
import ch10 from './data/chamadas/v10.json';
import ch11 from './data/chamadas/v11.json';
import ch12 from './data/chamadas/v12.json';
import ch13 from './data/chamadas/v13.json';
import ch13yt from './data/chamadas/v13_yt.json';
import ch14 from './data/chamadas/v14.json';
import ch14yt from './data/chamadas/v14_yt.json';
import ch07yt from './data/chamadas/v07_yt.json';
import ch09yt from './data/chamadas/v09_yt.json';
import ch10yt from './data/chamadas/v10_yt.json';
import ch11yt from './data/chamadas/v11_yt.json';
import ch12yt from './data/chamadas/v12_yt.json';
/* versão YouTube Shorts ("te inscreve", botão INSCREVER-SE): [id, componente, duração base, t0, dados, áudio da chamada, música, cusco] */
const CHAMADAS_YT: [string, React.FC, number, number, ChamadaDados, string, string, boolean][] = [
  ['Video07Y', Video07, DURATION_07, 3.64, ch07yt as ChamadaDados, 'audio/chamada_v07_yt.wav', 'audio/v07_musica.mp3', true],
  ['Video092DY', Video09_2D, DURATION_09_2D, 3.16, ch09yt as ChamadaDados, 'audio/chamada_v09_yt.wav', 'audio/v09_musica.mp3', true],
  ['Video10Y', Video10, DURATION_10, 6.53, ch10yt as ChamadaDados, 'audio/chamada_v10_yt.wav', 'audio/v10_musica.mp3', true],
  ['Video11Y', Video11, DURATION_11, 5.235, ch11yt as ChamadaDados, 'audio/chamada_v11_yt.wav', 'audio/v11_musica.mp3', true],
  ['Video12Y', Video12, DURATION_12, 5.52, ch12yt as ChamadaDados, 'audio/chamada_v12_yt.wav', 'audio/v12_musica.mp3', true],
  ['Video13Y', Video13, DURATION_13, 5.38, ch13yt as ChamadaDados, 'audio/chamada_v13_yt.wav', 'audio/v13_musica.mp3', true],
  ['Video14Y', Video14, DURATION_14, 5.62, ch14yt as ChamadaDados, 'audio/chamada_v14_yt.wav', 'audio/v14_musica.mp3', true],
];
/* chamada pra seguir depois do gancho: [id, componente, duração base, t0 (entre a 1ª e a 2ª fala), dados, música, cusco] */
const CHAMADAS: [string, React.FC, number, number, ChamadaDados, string, boolean][] = [
  ['Video07S', Video07, DURATION_07, 3.64, ch07 as ChamadaDados, 'audio/v07_musica.mp3', true],
  ['Video092DS', Video09_2D, DURATION_09_2D, 3.16, ch09 as ChamadaDados, 'audio/v09_musica.mp3', true],
  ['Video10S', Video10, DURATION_10, 6.53, ch10 as ChamadaDados, 'audio/v10_musica.mp3', true],
  ['Video11S', Video11, DURATION_11, 5.235, ch11 as ChamadaDados, 'audio/v11_musica.mp3', true],
  ['Video12S', Video12, DURATION_12, 5.52, ch12 as ChamadaDados, 'audio/v12_musica.mp3', true],
  ['Video13S', Video13, DURATION_13, 5.38, ch13 as ChamadaDados, 'audio/v13_musica.mp3', true],
  ['Video14S', Video14, DURATION_14, 5.62, ch14 as ChamadaDados, 'audio/v14_musica.mp3', true],
];

export const RemotionRoot: React.FC = () => (
  <>
    <Still id="Causos01-capa3d" component={Capa3D} width={CW} height={CH} />
    <Still id="Causos01-capa-ia" component={() => <Capa3D img="img/hq/capa_ia.jpg" balloon={[560, 170, 400, 370]} titleTop={1040} />} width={CW} height={CH} />
    {SLIDES_E2.map((C, i) => <Still key={'e2' + i} id={`Causos02-${i + 1}`} component={C} width={CW} height={CH} />)}
    {SLIDES_E2B.map((C, i) => <Still key={'e2b' + i} id={`Causos02b-${i + 1}`} component={C} width={CW} height={CH} />)}
    {SLIDES_H.map((C, i) => <Still key={'h' + i} id={`Causos01-h${i + 1}`} component={C} width={CW} height={CH} />)}
    {SLIDES_G.map((C, i) => <Still key={i} id={`Causos01-g${i + 2}`} component={C} width={CW} height={CH} />)}
    <Still id="Causos01-capa-ilustra" component={() => <Capa3D img="img/hq/capa_ilustra.png" />} width={CW} height={CH} />
    {[1, 2, 3, 4, 5, 6, 7].map((n) => <Still key={n} id={`Causos01-${n}`} component={() => <Causos01 slide={n} />} width={CW} height={CH} />)}
    <Composition id="Video01" component={Video01} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video02" component={Video02} durationInFrames={Math.round(DURATION_02 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video03" component={Video03} durationInFrames={Math.round(DURATION_03 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video04" component={Video04} durationInFrames={Math.round(DURATION_04 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video04L" component={Video04L} durationInFrames={Math.round(DURATION_04L * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Video05" component={Video05} durationInFrames={Math.round(DURATION_05 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video05L" component={Video05L} durationInFrames={Math.round(DURATION_05L * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Video06" component={Video06} durationInFrames={Math.round(DURATION_06 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video06L" component={Video06L} durationInFrames={Math.round(DURATION_06L * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Video07" component={Video07} durationInFrames={Math.round(DURATION_07 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video07L" component={Video07L} durationInFrames={Math.round(DURATION_07L * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Video08" component={Video08} durationInFrames={Math.round(DURATION_08 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video09" component={Video09} durationInFrames={Math.round(DURATION_09 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video092D" component={Video09_2D} durationInFrames={Math.round(DURATION_09_2D * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video10" component={Video10} durationInFrames={Math.round(DURATION_10 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video11" component={Video11} durationInFrames={Math.round(DURATION_11 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video12" component={Video12} durationInFrames={Math.round(DURATION_12 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video14" component={Video14} durationInFrames={Math.round(DURATION_14 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video13" component={Video13} durationInFrames={Math.round(DURATION_13 * FPS)} fps={FPS} width={1080} height={1920} />
    {CHAMADAS_YT.map(([id, C, dur, t0, d, voz, mus, cusco]) => <Composition key={id} id={id} component={() => <ComChamada Comp={C} t0={t0} d={d} voz={voz} musica={mus} cusco={cusco} yt />} durationInFrames={Math.round((dur + duracaoChamada(d)) * FPS)} fps={FPS} width={1080} height={1920} />)}
    {CHAMADAS.map(([id, C, dur, t0, d, mus, cusco]) => <Composition key={id} id={id} component={() => <ComChamada Comp={C} t0={t0} d={d} voz={`audio/chamada_${id.slice(5, 7) === '09' ? 'v09' : 'v' + id.slice(5, 7)}.wav`} musica={mus} cusco={cusco} />} durationInFrames={Math.round((dur + duracaoChamada(d)) * FPS)} fps={FPS} width={1080} height={1920} />)}
    <Still id="FundoDeserto" component={FundoDeserto} width={1080} height={1920} />
    <Still id="FundoCoxilha" component={FundoCoxilha} width={1080} height={1920} />
    <Composition id="Teste3D" component={Teste3D} durationInFrames={Math.round(DURATION_T3D * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Teaser04" component={Teaser04} durationInFrames={Math.round(DURATION_T04 * FPS)} fps={FPS} width={1080} height={1920} />
    <Still id="Story02" component={Story02} width={1080} height={1920} />
    <Still id="Story02Limpo" component={Story02} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="StoryGrenal" component={StoryGrenal} width={1080} height={1920} />
    <Composition id="Story500" component={Story500} durationInFrames={Math.round(DURATION_S500 * FPS)} fps={FPS} width={1080} height={1920} />
    <Still id="Story500Foto" component={Story500} width={1080} height={1920} defaultProps={{ still: true }} />
    <Still id="DestaqueConquistas" component={CapaDestaque} width={1080} height={1920} defaultProps={{ emoji: '🏆' }} />
    <Still id="DestaqueConquistasBrilho" component={CapaDestaqueBrilho} width={1080} height={1920} defaultProps={{ emoji: '🏆' }} />
    <Still id="PreviewGuria" component={PreviewGuria} width={1920} height={1080} />
    <Still id="ThumbGremio" component={ThumbGremio} width={1280} height={720} />
    <Still id="ThumbFarroupilha" component={ThumbFarroupilha} width={1280} height={720} />
    <Still id="ThumbCaxias" component={ThumbCaxias} width={1280} height={720} />
    <Still id="ReelInter" component={ReelInter} width={1080} height={1920} />
    <Still id="Reel08" component={Reel08} width={1080} height={1920} />
    <Still id="Reel10" component={Reel10} width={1080} height={1920} />
    <Still id="Reel13" component={Reel13} width={1080} height={1920} />
    <Still id="Reel14" component={Reel14} width={1080} height={1920} />
    <Still id="StoryResultado13" component={StoryResultado13} width={1080} height={1920} />
    <Still id="ThumbInter" component={ThumbInter} width={1280} height={720} />
    <Still id="StoryGrenalLimpo" component={StoryGrenal} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="StoryCidades" component={StoryCidades} width={1080} height={1920} />
    <Still id="StoryCidadesLimpo" component={StoryCidades} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="StoryCidades2" component={StoryCidadesChamativo} width={1080} height={1920} />
    <Still id="StoryCidades2Limpo" component={StoryCidadesChamativo} width={1080} height={1920} defaultProps={{ placeholder: false }} />
  </>
);
