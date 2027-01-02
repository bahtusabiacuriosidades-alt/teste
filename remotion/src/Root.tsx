import React from 'react';
import { Composition, Still } from 'remotion';
import { Video01, DURATION_S } from './Video01';
import { Video02, DURATION_02 } from './Video02';
import { Video03, DURATION_03 } from './Video03';
import { Video04, DURATION_04 } from './Video04';
import { Video05, DURATION_05 } from './Video05';
import { Video05L, DURATION_05L } from './Video05L';
import { Video14L, DURATION_14L } from './Video14L';
import { Video06, DURATION_06 } from './Video06';
import { Video06L, DURATION_06L } from './Video06L';
import { Video07, DURATION_07 } from './Video07';
import { Video07L, DURATION_07L } from './Video07L';
import { Video07D, DURATION_07D } from './Video07D';
import { Video08, DURATION_08 } from './Video08';
import { Video04L, DURATION_04L } from './Video04L';
import { Teaser04, DURATION_T04 } from './Teaser04';
import { FPS } from './lib';
import { Story02 } from './Story02';
import { StoryGrenal } from './StoryGrenal';
import { StoryCidades, StoryCidadesChamativo } from './StoryCidades';
import { StoryTemporada } from './StoryTemporada';
import { StoryVenceuA, VENCEU_T1C2 } from './StoryVenceuA';
import { StoryHojeHQ } from './StoryHojeHQ';
import { StorySite, DUR_STORYSITE, DUR_REELSITE, POPUP_REELSITE } from './StorySite';
import { StoryCanoas } from './StoryCanoas';
import { Reel17 } from './Reel17';
import { Reel19B } from './Reel19B';
import { Reel07D } from './Reel07D';
import { Reel24 } from './Reel24';
import { Reel18 } from './Reel18';
import { ReelM01 } from './ReelM01';
import { CapaT1C10Forte } from './CapaT1C10Forte';
import { CapaT1C11Forte } from './CapaT1C11Forte';
import { CapaT1C12B } from './CapaT1C12B';
import { StoryHQ11 } from './StoryHQ11';
import { StoryHQ12 } from './StoryHQ12';
import { CapaSerieMusica } from './CapaSerieMusica';
import { Reel23 } from './Reel23';
import { Previa23 } from './Previa23';
import { Video23, DURATION_23, POPUPS_23 } from './Video23';
import { StoryResultadoHQ, StoryResultadoT1C4 } from './StoryResultadoHQ';
import { StoryResultadoTime } from './StoryResultadoTime';
import { StoryCap4 } from './StoryCap4';
import { SerieRodeio } from './SerieRodeio';
import { WhatsHQ, WHATS_T1C8A } from './WhatsHQ';
import { CapaHQ, CAPA_T1C3, CAPA_T1C4B, CAPA_T1C5B, CAPA_T1C6B, CAPA_T1C7A, CAPA_T1C8A, CAPA_T1C9A, CAPA_T1C10A } from './CapaHQ';
import { FigurinhaSegue, FIG_FPS, FIG_DUR } from './Figurinha';
import { Figurinha5, F5_FPS, F5_DUR } from './Figurinhas5';
import { StoryVotoHQ, VOTO_T1C2A } from './StoryVotoHQ';
import { ThumbGremio, ThumbInter, ThumbFarroupilha, ThumbCaxias, ReelInter, Reel08, Reel10, Reel12, Reel12b, Reel13, Reel09, Reel14, ThumbJuventude, Reel15, Reel16, Reel11, Reel20 } from './Thumbs';
import { Story500, DURATION_S500 } from './Story500';
import { Story2000, DURATION_S2000 } from './Story2000';
import { Post1000, Post1000b } from './Post1000';
import { Story1000, DURATION_S1000 } from './Story1000';
import { CapaDestaque, CapaDestaqueBrilho } from './CapaDestaque';
import { PreviewGuria } from './PreviewGuria';
import { Teste3D, DURATION_T3D } from './Teste3D';
import { FundoCoxilha } from './FundoCoxilha';
import { FundoDeserto } from './FundoDeserto';
import { Video09, DURATION_09 } from './Video09';
import { Video09_2D, DURATION_09_2D } from './Video09_2D';
import { Video10, DURATION_10 } from './Video10';
import { Video11, DURATION_11, POPUPS_11 } from './Video11';
import { Video12, DURATION_12 } from './Video12';
import { Video15, DURATION_15, POPUPS_15 } from './Video15';
import { Video24, DURATION_24, POPUPS_24 } from './Video24';
import { Musica01, DURATION_M01, POPUPS_M01 } from './Musica01';
import { Musica01B, Musica01E, Musica01F, DURATION_M01B, POPUPS_M01B } from './Musica01B';
import { Musica01C, DURATION_M01C } from './Musica01C';
import { Musica01D, DURATION_M01D, POPUPS_M01D } from './Musica01D';
import { Musica01G, Musica01H, DURATION_M01H, POPUPS_M01H } from './Musica01G';
import { Musica02, CapaM02, DURATION_M02, POPUPS_M02 } from './Musica02';
import { Musica03, CapaM03, DURATION_M03, POPUPS_M03 } from './Musica03';
import { Musica04, CapaM04, DURATION_M04, POPUPS_M04 } from './Musica04';
import { Musica05, CapaM05, DURATION_M05, POPUPS_M05 } from './Musica05';
import { Musica06, CapaM06, DURATION_M06, POPUPS_M06 } from './Musica06';
import { Musica07, CapaM07, DURATION_M07, POPUPS_M07 } from './Musica07';
import { Musica08, CapaM08, DURATION_M08, POPUPS_M08 } from './Musica08';
import { Piada01, CapaP01, DURATION_P01, POPUPS_P01 } from './Piada01';
import { Piada02, CapaP02, DURATION_P02, POPUPS_P02 } from './Piada02';
import { Retro2026, DURATION_RETRO, POPUPS_RETRO } from './Retro2026';
import { CapaRetro2026 } from './CapaRetro2026';
import { Video16, DURATION_16, POPUPS_16 } from './Video16';
import { Video17, DURATION_17, POPUPS_17 } from './Video17';
import { Video18, DURATION_18, POPUPS_18 } from './Video18';
import { Video18D, DURATION_18D, POPUPS_18D } from './Video18D';
import { Video19, DURATION_19, POPUPS_19 } from './Video19';
import { Video19B, DURATION_19B, POPUPS_19B } from './Video19b';
import { Video25, DURATION_25, POPUPS_25 } from './Video25';
import { Video20, DURATION_20, POPUPS_20 } from './Video20';
import { Video21, DURATION_21, POPUPS_21 } from './Video21';
import { Video26, DURATION_26, POPUPS_26 } from './Video26';
import { Video22, DURATION_22, POPUPS_22 } from './Video22';
import { Capa22 } from './Capa22';
import { Capa25 } from './Capa25';
import { Video13, DURATION_13 } from './Video13';
import { Video14, DURATION_14 } from './Video14';
import { Causos01, Capa3D, SLIDES_G, SLIDES_H, SLIDES_E2, SLIDES_E2B, SLIDES_C3, CW, CH } from './Causos01';
import { SLIDES_T1C1 } from './Temporada01';
import { SLIDES_T1C2A } from './Temporada01C2A';
import { SLIDES_T1C3A } from './Temporada01C3A';
import { SLIDES_CI01 } from './CausoInt01';
import { CapaSerieFutebol } from './CapaSerieFutebol';
import { CapaSerieCuriosidades } from './CapaSerieCuriosidades';
import { CapaSerieContos } from './CapaSerieContos';
import { CapaSerieCidades } from './CapaSerieCidades';
import { StoryMisterio14 } from './StoryMisterio14';
import { ReelT1C03, DUR_T1C03, FPS_R } from './ReelT1C03';
import { ReelT1C04B, DUR_T1C04B } from './ReelT1C04B';
import { SiteLauro, SitePia, SiteGuria, SiteCusco } from './SiteArte';
import { ReelT1C05B, DUR_T1C05B, DUR_T1C05B_YT } from './ReelT1C05B';
import { Capa21 } from './Capa21';
import { Capa26 } from './Capa26';
import { ReelT1C06B, DUR_T1C06B, DUR_T1C06B_YT } from './ReelT1C06B';
import { ReelT1C07A, DUR_T1C07A, DUR_T1C07A_YT } from './ReelT1C07A';
import { ReelT1C08A, DUR_T1C08A, DUR_T1C08A_YT } from './ReelT1C08A';
import { ReelT1C09A, DUR_T1C09A, DUR_T1C09A_YT } from './ReelT1C09A';
import { ReelT1C10A, DUR_T1C10A, DUR_T1C10A_YT } from './ReelT1C10A';
import { ReelT1C11A, DUR_T1C11A, DUR_T1C11A_YT } from './ReelT1C11A';
import { ReelT1C12B, DUR_T1C12B, DUR_T1C12B_YT } from './ReelT1C12B';

import { ComChamada, duracaoChamada, ChamadaDados, ComPopup } from './Chamada';
import ch07 from './data/chamadas/v07_meio.json';
import ch08 from './data/chamadas/v08.json';
import ch09 from './data/chamadas/v09_meio.json';
import ch10 from './data/chamadas/v10_meio.json';
import ch11 from './data/chamadas/v11_meio.json';
import ch12 from './data/chamadas/v12_meio.json';
import ch13 from './data/chamadas/v13.json';
import ch13yt from './data/chamadas/v13_yt.json';
import ch07yt from './data/chamadas/v07_meio_yt.json';
import ch09yt from './data/chamadas/v09_meio_yt.json';
import ch10yt from './data/chamadas/v10_meio_yt.json';
import ch11yt from './data/chamadas/v11_meio_yt.json';
import ch12yt from './data/chamadas/v12_meio_yt.json';
/* versão YouTube Shorts ("te inscreve", botão INSCREVER-SE): [id, componente, duração base, t0, dados, áudio da chamada, música, cusco] */
const CHAMADAS_YT: [string, React.FC, number, number, ChamadaDados, string, string, boolean][] = [
  ['Video07Y', Video07, DURATION_07, 56.5, ch07yt as ChamadaDados, 'audio/chamada_v07_meio_yt.wav', 'audio/v07_musica.mp3', true],
  ['Video092DY', Video09_2D, DURATION_09_2D, 56.47, ch09yt as ChamadaDados, 'audio/chamada_v09_meio_yt.wav', 'audio/v09_musica.mp3', true],
  ['Video10Y', Video10, DURATION_10, 37.2, ch10yt as ChamadaDados, 'audio/chamada_v10_meio_yt.wav', 'audio/v10_musica.mp3', true],
  ['Video11Y', Video11, DURATION_11, 39.44, ch11yt as ChamadaDados, 'audio/chamada_v11_meio_yt.wav', 'audio/v11_musica.mp3', true],
  ['Video12Y', Video12, DURATION_12, 48.43, ch12yt as ChamadaDados, 'audio/chamada_v12_meio_yt.wav', 'audio/v12_musica.mp3', true],
  ['Video13Y', Video13, DURATION_13, 5.38, ch13yt as ChamadaDados, 'audio/chamada_v13_yt.wav', 'audio/v13_musica.mp3', true],
];
/* chamada pra seguir NO MEIO do vídeo (dez/2026; antes era logo depois do gancho e derrubava a retenção):
   [id, componente, duração base, t0 (silêncio entre falas, depois do selo; nos causos, num gancho de suspense), dados, música, cusco].
   Áudios cortados sem o "antes de eu te contar" por tools/chamada_meio.py. O #013 ficou na versão antiga (já postado). */
const CHAMADAS: [string, React.FC, number, number, ChamadaDados, string, boolean][] = [
  ['Video07S', Video07, DURATION_07, 56.5, ch07 as ChamadaDados, 'audio/v07_musica.mp3', true],
  ['Video092DS', Video09_2D, DURATION_09_2D, 56.47, ch09 as ChamadaDados, 'audio/v09_musica.mp3', true],
  ['Video10S', Video10, DURATION_10, 37.2, ch10 as ChamadaDados, 'audio/v10_musica.mp3', true],
  ['Video11S', Video11, DURATION_11, 39.44, ch11 as ChamadaDados, 'audio/v11_musica.mp3', true],
  ['Video12S', Video12, DURATION_12, 48.43, ch12 as ChamadaDados, 'audio/v12_musica.mp3', true],
  ['Video13S', Video13, DURATION_13, 5.38, ch13 as ChamadaDados, 'audio/v13_musica.mp3', true],
];

/* Popup de seguir no canto, SEM pausar e sem fala (pedido do usuário, 4/12/2026; substitui a chamada com congelamento).
   [id, componente, duração, instantes do popup]: logo depois do gancho e, quando o tom permite, depois do selo do Cusco
   (nos causos, num gancho de suspense). O #010 só tem o do começo (depois do selo vem o trecho sóbrio de 2024). */
const POPUPS: [string, React.FC, number, number[]][] = [
  ['Video07D', Video07D, DURATION_07D, [4.3, 85.43]], // #007 remasterizado no formato dinâmico (25/12)
  ['Video07', Video07, DURATION_07, [4.3, 85.43]], // começo (fala 2 + 0,5) e chamada de comentário (fala 14 + 0,5; 14/12: −1,67 s do corte da piadinha do Piá)
  ['Video092D', Video09_2D, DURATION_09_2D, [3.3, 56.3]],
  ['Video10', Video10, DURATION_10, [6.8]],
  ['Video11', Video11, DURATION_11, POPUPS_11],
  ['Video12', Video12, DURATION_12, [5.6, 48.4]],
  ['Video14', Video14, DURATION_14, [9.4, 62.2]],
  ['Video15', Video15, DURATION_15, POPUPS_15],
  ['Video24', Video24, DURATION_24, POPUPS_24],
  ['Musica01', Musica01, DURATION_M01, POPUPS_M01],
  ['Musica01B', Musica01B, DURATION_M01B, POPUPS_M01B],
  ['Musica01D', Musica01D, DURATION_M01D, POPUPS_M01D],
  ['Musica01E', Musica01E, DURATION_M01B, POPUPS_M01B],
  ['Musica01F', Musica01F, DURATION_M01B, POPUPS_M01B],
  ['Musica01G', Musica01G, DURATION_M01B, POPUPS_M01B],
  ['Musica01H', Musica01H, DURATION_M01H, POPUPS_M01H],
  ['Musica02', Musica02, DURATION_M02, POPUPS_M02],
  ['Musica03', Musica03, DURATION_M03, POPUPS_M03],
  ['Musica04', Musica04, DURATION_M04, POPUPS_M04],
  ['Musica05', Musica05, DURATION_M05, POPUPS_M05],
  ['Musica06', Musica06, DURATION_M06, POPUPS_M06],
  ['Musica07', Musica07, DURATION_M07, POPUPS_M07],
  ['Musica08', Musica08, DURATION_M08, POPUPS_M08],
  ['Piada01', Piada01, DURATION_P01, POPUPS_P01],
  ['Piada02', Piada02, DURATION_P02, POPUPS_P02],
  ['Retro2026', Retro2026, DURATION_RETRO, POPUPS_RETRO],
  ['Video16', Video16, DURATION_16, POPUPS_16],
  ['Video17', Video17, DURATION_17, POPUPS_17],
  ['Video18', Video18, DURATION_18, POPUPS_18],
  ['Video18D', Video18D, DURATION_18D, POPUPS_18D], // #018 remasterizado no formato dinâmico (28/12)
  ['Video19', Video19, DURATION_19, POPUPS_19],
  ['Video19B', Video19B, DURATION_19B, POPUPS_19B],
  ['Video25', Video25, DURATION_25, POPUPS_25],
  ['Video23', Video23, DURATION_23, POPUPS_23],
  ['Video20', Video20, DURATION_20, POPUPS_20],
  ['Video21', Video21, DURATION_21, POPUPS_21],
  ['Video26', Video26, DURATION_26, POPUPS_26],
  ['Video22', Video22, DURATION_22, POPUPS_22],
];

export const RemotionRoot: React.FC = () => (
  <>
    <Still id="Causos01-capa3d" component={Capa3D} width={CW} height={CH} />
    <Still id="Causos01-capa-ia" component={() => <Capa3D img="img/hq/capa_ia.jpg" balloon={[560, 170, 400, 370]} titleTop={1040} />} width={CW} height={CH} />
    {SLIDES_E2.map((C, i) => <Still key={'e2' + i} id={`Causos02-${i + 1}`} component={C} width={CW} height={CH} />)}
    {SLIDES_E2B.map((C, i) => <Still key={'e2b' + i} id={`Causos02b-${i + 1}`} component={C} width={CW} height={CH} />)}
    {SLIDES_C3.map((C, i) => <Still key={'c3' + i} id={`Causos03-${i + 1}`} component={C} width={CW} height={CH} />)}
    {SLIDES_T1C1.map((C, i) => <Still key={'t1c1' + i} id={`T1C1-${i + 1}`} component={C} width={CW} height={CH} />)}
    {SLIDES_T1C2A.map((C, i) => <Still key={'t1c2a' + i} id={`T1C2A-${i + 1}`} component={C} width={CW} height={CH} />)}
    {SLIDES_T1C3A.map((C, i) => <Still key={'t1c3a' + i} id={`T1C3A-${i + 1}`} component={C} width={CW} height={CH} />)}
    {SLIDES_CI01.map((C, i) => <Still key={'ci01' + i} id={`CI01-${i + 1}`} component={C} width={CW} height={CH} />)}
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
    <Composition id="Video14L" component={Video14L} durationInFrames={Math.round(DURATION_14L * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Video06" component={Video06} durationInFrames={Math.round(DURATION_06 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video06L" component={Video06L} durationInFrames={Math.round(DURATION_06L * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Video07" component={Video07} durationInFrames={Math.round(DURATION_07 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video07D" component={Video07D} durationInFrames={Math.round(DURATION_07D * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video07L" component={Video07L} durationInFrames={Math.round(DURATION_07L * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Video08" component={Video08} durationInFrames={Math.round(DURATION_08 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video09" component={Video09} durationInFrames={Math.round(DURATION_09 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video092D" component={Video09_2D} durationInFrames={Math.round(DURATION_09_2D * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video10" component={Video10} durationInFrames={Math.round(DURATION_10 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video11" component={Video11} durationInFrames={Math.round(DURATION_11 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video12" component={Video12} durationInFrames={Math.round(DURATION_12 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Musica01D" component={Musica01D} durationInFrames={Math.round(DURATION_M01D * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Musica01Chapado" component={Musica01C} durationInFrames={Math.round(DURATION_M01C * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Musica01Teste25D" component={Musica01B} defaultProps={{ base25d: { src: 'video/m01_25d_teste.mp4', ate: 19.9 } }} durationInFrames={597} fps={FPS} width={1080} height={1920} />
    <Composition id="Musica01B" component={Musica01B} durationInFrames={Math.round(DURATION_M01B * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Musica01" component={Musica01} durationInFrames={Math.round(DURATION_M01 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video24" component={Video24} durationInFrames={Math.round(DURATION_24 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video15" component={Video15} durationInFrames={Math.round(DURATION_15 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video16" component={Video16} durationInFrames={Math.round(DURATION_16 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video17" component={Video17} durationInFrames={Math.round(DURATION_17 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video18" component={Video18} durationInFrames={Math.round(DURATION_18 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video23" component={Video23} durationInFrames={Math.round(DURATION_23 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video19B" component={Video19B} durationInFrames={Math.round(DURATION_19B * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video25" component={Video25} durationInFrames={Math.round(DURATION_25 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video19" component={Video19} durationInFrames={Math.round(DURATION_19 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video20" component={Video20} durationInFrames={Math.round(DURATION_20 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video21" component={Video21} durationInFrames={Math.round(DURATION_21 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video26" component={Video26} durationInFrames={Math.round(DURATION_26 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video22" component={Video22} durationInFrames={Math.round(DURATION_22 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video14" component={Video14} durationInFrames={Math.round(DURATION_14 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Video13" component={Video13} durationInFrames={Math.round(DURATION_13 * FPS)} fps={FPS} width={1080} height={1920} />
    {POPUPS.map(([id, C, dur, ats]) => <Composition key={id + 'Y'} id={id + 'Y'} component={() => <ComPopup Comp={C} ats={ats} yt />} durationInFrames={Math.round(dur * FPS)} fps={FPS} width={1080} height={1920} />)}
    {POPUPS.map(([id, C, dur, ats]) => <Composition key={id + 'S'} id={id + 'S'} component={() => <ComPopup Comp={C} ats={ats} />} durationInFrames={Math.round(dur * FPS)} fps={FPS} width={1080} height={1920} />)}
    {CHAMADAS_YT.filter(([id]) => id === 'Video13Y').map(([id, C, dur, t0, d, voz, mus, cusco]) => <Composition key={id} id={id} component={() => <ComChamada Comp={C} t0={t0} d={d} voz={voz} musica={mus} cusco={cusco} yt />} durationInFrames={Math.round((dur + duracaoChamada(d)) * FPS)} fps={FPS} width={1080} height={1920} />)}
    {CHAMADAS.filter(([id]) => id === 'Video13S').map(([id, C, dur, t0, d, mus, cusco]) => <Composition key={id} id={id} component={() => <ComChamada Comp={C} t0={t0} d={d} voz={`audio/chamada_v${id.slice(5, 7)}${id.slice(5, 7) === '13' ? '' : '_meio'}.wav`} musica={mus} cusco={cusco} />} durationInFrames={Math.round((dur + duracaoChamada(d)) * FPS)} fps={FPS} width={1080} height={1920} />)}
    <Still id="FundoDeserto" component={FundoDeserto} width={1080} height={1920} />
    <Still id="FundoCoxilha" component={FundoCoxilha} width={1080} height={1920} />
    <Composition id="Teste3D" component={Teste3D} durationInFrames={Math.round(DURATION_T3D * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Teaser04" component={Teaser04} durationInFrames={Math.round(DURATION_T04 * FPS)} fps={FPS} width={1080} height={1920} />
    <Still id="Story02" component={Story02} width={1080} height={1920} />
    <Still id="StoryHojeT1C3" component={StoryHojeHQ} width={1080} height={1920} />
    <Still id="CapaT1C3" component={CapaHQ} width={1080} height={1920} defaultProps={CAPA_T1C3} />
    <Still id="CapaT1C4B" component={CapaHQ} width={1080} height={1920} defaultProps={CAPA_T1C4B} />
    <Still id="CapaT1C5B" component={CapaHQ} width={1080} height={1920} defaultProps={CAPA_T1C5B} />
    <Still id="Capa21" component={Capa21} width={1080} height={1920} />
    <Still id="Capa26" component={Capa26} width={1080} height={1920} />
    <Still id="CapaT1C6B" component={CapaHQ} width={1080} height={1920} defaultProps={CAPA_T1C6B} />
    <Still id="CapaT1C7A" component={CapaHQ} width={1080} height={1920} defaultProps={CAPA_T1C7A} />
    <Still id="SerieRodeio" component={SerieRodeio} width={1080} height={1920} />
    <Still id="SerieRodeioQ" component={() => <SerieRodeio quadrada />} width={1080} height={1350} />
    <Still id="WhatsT1C8A" component={WhatsHQ} width={1280} height={720} defaultProps={WHATS_T1C8A} />
    <Still id="CapaT1C8A" component={CapaHQ} width={1080} height={1920} defaultProps={CAPA_T1C8A} />
    <Still id="CapaT1C9A" component={CapaHQ} width={1080} height={1920} defaultProps={CAPA_T1C9A} />
    <Still id="CapaT1C10A" component={CapaHQ} width={1080} height={1920} defaultProps={CAPA_T1C10A} />
    <Still id="CapaT1C10Forte" component={CapaT1C10Forte} width={1080} height={1920} />
    <Still id="CapaT1C11Forte" component={CapaT1C11Forte} width={1080} height={1920} />
    <Still id="CapaT1C12B" component={CapaT1C12B} width={1080} height={1920} />
    <Still id="StoryHQ11" component={StoryHQ11} width={1080} height={1920} />
    <Still id="StoryHQ12" component={StoryHQ12} width={1080} height={1920} />
    <Still id="CapaSerieMusicaYT" component={CapaSerieMusica} width={1920} height={1080} defaultProps={{ vertical: false }} />
    <Still id="CapaSerieMusicaV" component={CapaSerieMusica} width={1080} height={1920} defaultProps={{ vertical: true }} />
    <Still id="CapaM02" component={CapaM02} width={1080} height={1920} />
    <Still id="CapaM03" component={CapaM03} width={1080} height={1920} />
    <Still id="CapaM04" component={CapaM04} width={1080} height={1920} />
    <Still id="CapaM05" component={CapaM05} width={1080} height={1920} />
    <Still id="CapaM06" component={CapaM06} width={1080} height={1920} />
    <Still id="CapaM07" component={CapaM07} width={1080} height={1920} />
    <Still id="CapaM08" component={CapaM08} width={1080} height={1920} />
    <Still id="CapaP01" component={CapaP01} width={1080} height={1920} />
    <Still id="CapaP02" component={CapaP02} width={1080} height={1920} />
    <Still id="CapaRetro2026" component={CapaRetro2026} width={1080} height={1920} />
    <Still id="FigurinhaSegue" component={FigurinhaSegue} width={1080} height={1080} />
    <Still id="FigurinhaInscreve" component={FigurinhaSegue} width={1080} height={1080} defaultProps={{ yt: true }} />
    <Composition id="FigurinhaSegueGif" component={FigurinhaSegue} width={1080} height={1080} fps={FIG_FPS} durationInFrames={FIG_DUR} defaultProps={{ anim: true }} />
    <Composition id="FigurinhaInscreveGif" component={FigurinhaSegue} width={1080} height={1080} fps={FIG_FPS} durationInFrames={FIG_DUR} defaultProps={{ anim: true, yt: true }} />
    <Composition id="FigBah" component={Figurinha5} width={1080} height={1080} fps={F5_FPS} durationInFrames={F5_DUR} defaultProps={{ v: 'bah' as const }} />
    <Composition id="FigVota" component={Figurinha5} width={1080} height={1080} fps={F5_FPS} durationInFrames={F5_DUR} defaultProps={{ v: 'vota' as const }} />
    <Composition id="FigSininho" component={Figurinha5} width={1080} height={1080} fps={F5_FPS} durationInFrames={F5_DUR} defaultProps={{ v: 'sininho' as const }} />
    <Composition id="FigValeu" component={Figurinha5} width={1080} height={1080} fps={F5_FPS} durationInFrames={F5_DUR} defaultProps={{ v: 'valeu' as const }} />
    <Composition id="FigKkk" component={Figurinha5} width={1080} height={1080} fps={F5_FPS} durationInFrames={F5_DUR} defaultProps={{ v: 'kkk' as const }} />
    <Still id="StoryHojeT1C3Limpo" component={StoryHojeHQ} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="StoryResultadoT1C3" component={StoryResultadoHQ} width={1080} height={1920} />
    <Still id="StoryResultadoT1C4" component={StoryResultadoT1C4} width={1080} height={1920} />
    <Still id="StoryResultadoTime" component={StoryResultadoTime} width={1080} height={1920} />
    <Still id="StoryCap4T1" component={StoryCap4} width={1080} height={1920} />
    <Still id="StoryCanoas" component={StoryCanoas} width={1080} height={1920} />
    <Still id="StoryCanoasLimpo" component={StoryCanoas} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="Story02Limpo" component={Story02} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="StoryGrenal" component={StoryGrenal} width={1080} height={1920} />
    <Composition id="Story500" component={Story500} durationInFrames={Math.round(DURATION_S500 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Story1000" component={Story1000} durationInFrames={Math.round(DURATION_S1000 * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="StorySite" component={StorySite} durationInFrames={DUR_STORYSITE} fps={FPS} width={1080} height={1920} />
    <Composition id="ReelSite" component={() => <ComPopup Comp={() => <StorySite reels />} ats={POPUP_REELSITE} />} durationInFrames={DUR_REELSITE} fps={FPS} width={1080} height={1920} />
    <Composition id="ReelSiteY" component={() => <ComPopup Comp={() => <StorySite reels />} ats={POPUP_REELSITE} yt />} durationInFrames={DUR_REELSITE} fps={FPS} width={1080} height={1920} />
    <Still id="Story1000Foto" component={Story1000} width={1080} height={1920} defaultProps={{ still: true }} />
    <Still id="Post1000" component={Post1000} width={1080} height={1350} />
    <Still id="Post1000b" component={Post1000b} width={1080} height={1350} />
    <Still id="Story500Foto" component={Story500} width={1080} height={1920} defaultProps={{ still: true }} />
    <Composition id="Story2000" component={Story2000} durationInFrames={Math.round(DURATION_S2000 * FPS)} fps={FPS} width={1080} height={1920} />
    <Still id="Story2000Foto" component={Story2000} width={1080} height={1920} defaultProps={{ still: true }} />
    <Still id="DestaqueConquistas" component={CapaDestaque} width={1080} height={1920} defaultProps={{ emoji: '🏆' }} />
    <Still id="DestaqueConquistasBrilho" component={CapaDestaqueBrilho} width={1080} height={1920} defaultProps={{ emoji: '🏆' }} />
    <Still id="PreviewGuria" component={PreviewGuria} width={1920} height={1080} />
    <Still id="ThumbGremio" component={ThumbGremio} width={1280} height={720} />
    <Still id="ThumbFarroupilha" component={ThumbFarroupilha} width={1280} height={720} />
    <Still id="ThumbCaxias" component={ThumbCaxias} width={1280} height={720} />
    <Still id="ReelInter" component={ReelInter} width={1080} height={1920} />
    <Still id="Capa22" component={Capa22} width={1080} height={1920} />
    <Still id="Capa25" component={Capa25} width={1080} height={1920} />
    <Still id="Reel08" component={Reel08} width={1080} height={1920} />
    <Still id="Reel10" component={Reel10} width={1080} height={1920} />
    <Still id="Reel12" component={Reel12} width={1080} height={1920} />
    <Still id="Reel12b" component={Reel12b} width={1080} height={1920} />
    <Still id="Reel09" component={Reel09} width={1080} height={1920} />
    <Still id="Reel14" component={Reel14} width={1080} height={1920} />
    <Still id="Reel15" component={Reel15} width={1080} height={1920} />
    <Still id="Reel11" component={Reel11} width={1080} height={1920} />
    <Still id="Reel20" component={Reel20} width={1080} height={1920} />
    <Still id="SiteLauro" component={SiteLauro} width={800} height={1000} />
    <Still id="SitePia" component={SitePia} width={800} height={1000} />
    <Still id="SiteGuria" component={SiteGuria} width={800} height={1000} />
    <Still id="SiteCusco" component={SiteCusco} width={800} height={1000} />
    <Still id="Reel16" component={Reel16} width={1080} height={1920} />
    <Still id="Reel17" component={Reel17} width={1080} height={1920} />
    <Still id="Previa23" component={Previa23} width={1080} height={1920} />
    <Still id="Reel23" component={Reel23} width={1080} height={1920} />
    <Still id="Reel19B" component={Reel19B} width={1080} height={1920} />
    <Still id="Reel07D" component={Reel07D} width={1080} height={1920} />
    <Still id="Reel24" component={Reel24} width={1080} height={1920} />
    <Still id="Reel18" component={Reel18} width={1080} height={1920} />
    <Still id="ReelM01" component={ReelM01} width={1080} height={1920} />
    <Still id="Reel13" component={Reel13} width={1080} height={1920} />
    <Still id="ThumbInter" component={ThumbInter} width={1280} height={720} />
    <Still id="ThumbJuventude" component={ThumbJuventude} width={1280} height={720} />
    <Still id="StoryGrenalLimpo" component={StoryGrenal} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="StoryCidades" component={StoryCidades} width={1080} height={1920} />
    <Still id="StoryCidadesLimpo" component={StoryCidades} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="StoryCidades2" component={StoryCidadesChamativo} width={1080} height={1920} />
    <Still id="StoryVotoT1C1" component={StoryVotoHQ} width={1080} height={1920} />
    <Still id="StoryVotoT1C1Limpo" component={StoryVotoHQ} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Composition id="ReelT1C03" component={ReelT1C03} durationInFrames={Math.ceil(DUR_T1C03 * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C04B" component={ReelT1C04B} durationInFrames={Math.ceil(DUR_T1C04B * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C05B" component={ReelT1C05B} durationInFrames={Math.ceil(DUR_T1C05B * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C05BY" component={() => <ReelT1C05B yt />} durationInFrames={Math.ceil(DUR_T1C05B_YT * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C06B" component={ReelT1C06B} durationInFrames={Math.ceil(DUR_T1C06B * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C06BY" component={() => <ReelT1C06B yt />} durationInFrames={Math.ceil(DUR_T1C06B_YT * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C07A" component={ReelT1C07A} durationInFrames={Math.ceil(DUR_T1C07A * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C07AY" component={() => <ReelT1C07A yt />} durationInFrames={Math.ceil(DUR_T1C07A_YT * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C08A" component={ReelT1C08A} durationInFrames={Math.ceil(DUR_T1C08A * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C10A" component={ReelT1C10A} durationInFrames={Math.ceil(DUR_T1C10A * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C10AY" component={() => <ReelT1C10A yt />} durationInFrames={Math.ceil(DUR_T1C10A_YT * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C11A" component={ReelT1C11A} durationInFrames={Math.ceil(DUR_T1C11A * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C11AY" component={() => <ReelT1C11A yt />} durationInFrames={Math.ceil(DUR_T1C11A_YT * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C12B" component={ReelT1C12B} durationInFrames={Math.ceil(DUR_T1C12B * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C12BY" component={() => <ReelT1C12B yt />} durationInFrames={Math.ceil(DUR_T1C12B_YT * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C09A" component={ReelT1C09A} durationInFrames={Math.ceil(DUR_T1C09A * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C09AY" component={() => <ReelT1C09A yt />} durationInFrames={Math.ceil(DUR_T1C09A_YT * FPS_R)} fps={FPS_R} width={1080} height={1920} />
      <Composition id="ReelT1C08AY" component={() => <ReelT1C08A yt />} durationInFrames={Math.ceil(DUR_T1C08A_YT * FPS_R)} fps={FPS_R} width={1080} height={1920} />
    <Still id="CapaSerieFutebol" component={CapaSerieFutebol} width={1080} height={1920} />
    <Still id="CapaSerieCidades" component={CapaSerieCidades} width={1080} height={1350} />
    <Still id="CapaSerieCidadesReel" component={CapaSerieCidades} width={1080} height={1920} defaultProps={{ reel: true }} />
    <Still id="CapaSerieContos" component={CapaSerieContos} width={1080} height={1350} />
    <Still id="CapaSerieContosReel" component={CapaSerieContos} width={1080} height={1920} defaultProps={{ reel: true }} />
    <Still id="CapaSerieCuriosidades" component={CapaSerieCuriosidades} width={1080} height={1350} />
    <Still id="CapaSerieCuriosidadesReel" component={CapaSerieCuriosidades} width={1080} height={1920} defaultProps={{ reel: true }} />
    <Still id="CapaSerieFutebolPost" component={CapaSerieFutebol} width={1080} height={1350} defaultProps={{ post: true }} />
    <Still id="StoryMisterio14" component={StoryMisterio14} width={1080} height={1920} />
    <Still id="StoryMisterio14Limpo" component={StoryMisterio14} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="StoryVotoT1C2A" component={StoryVotoHQ} width={1080} height={1920} defaultProps={{ v: VOTO_T1C2A }} />
    <Still id="StoryVotoT1C2ALimpo" component={StoryVotoHQ} width={1080} height={1920} defaultProps={{ v: VOTO_T1C2A, placeholder: false }} />
    <Still id="StoryVenceuT1C1" component={StoryVenceuA} width={1080} height={1920} />
    <Still id="StoryVenceuT1C1Limpo" component={StoryVenceuA} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="StoryVenceuT1C2" component={StoryVenceuA} width={1080} height={1920} defaultProps={VENCEU_T1C2} />
    <Still id="StoryVenceuT1C2Limpo" component={StoryVenceuA} width={1080} height={1920} defaultProps={{ ...VENCEU_T1C2, placeholder: false }} />
    <Still id="StoryTemporada" component={StoryTemporada} width={1080} height={1920} />
    <Still id="StoryTemporadaLimpo" component={StoryTemporada} width={1080} height={1920} defaultProps={{ placeholder: false }} />
    <Still id="StoryCidades2Limpo" component={StoryCidadesChamativo} width={1080} height={1920} defaultProps={{ placeholder: false }} />
  </>
);
