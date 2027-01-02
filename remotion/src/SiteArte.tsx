import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';

// Retratos sem fundo para o site (800×1000, PNG transparente)
const W = 800, H = 1000;
const Box: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: 'transparent' }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
      {children}
    </svg>
  </AbsoluteFill>
);

export const SiteLauro: React.FC = () => (
  <Box><g transform="translate(400,1000) scale(0.5)"><Lauro t={0.5} talk={0.5} expr="smile" arm="wave" /></g></Box>
);
export const SitePia: React.FC = () => (
  <Box><g transform="translate(400,1000) scale(0.78)"><Pia t={0.4} talk={0.6} expr="laugh" arms="down" walk={0} hop={0} gaze={1} tilt={-4} /></g></Box>
);
export const SiteGuria: React.FC = () => (
  <Box><g transform="translate(400,1000) scale(0.78)"><Guria t={0.6} talk={0.3} expr="smile" arms="hips" walk={0} hop={0} gaze={1} tilt={4} /></g></Box>
);
export const SiteCusco: React.FC = () => (
  <Box><g transform="translate(400,960) scale(1.1)"><CuscoSit t={0.3} chew={false} tiltHead={-18} /></g></Box>
);
