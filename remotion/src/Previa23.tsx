import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { NatalWorld, GorroCusco } from './scenes/Natal';
export const Previa23: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
      <NatalWorld t={1.3} />
      <g transform="translate(250,1880) scale(0.42)"><Lauro t={0.5} talk={0.4} expr="laugh" arm="wave" gorro /></g>
      <g transform="translate(500,1870) scale(0.45)"><CuscoSit t={0.3} chew={false} tiltHead={-12} paw={0} /><GorroCusco tilt={-12} /></g>
      <g transform="translate(720,1880) scale(-0.44,0.44)"><Pia t={0.4} talk={0.5} expr="laugh" arms="cheer" walk={0} hop={0} gaze={1} tilt={-4} gorro /></g>
      <g transform="translate(920,1885) scale(-0.44,0.44)"><Guria t={0.6} talk={0.3} expr="smile" arms="cheer" walk={0} hop={0} gaze={1} tilt={4} gorro /></g>
    </svg>
  </AbsoluteFill>
);
