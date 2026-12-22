import { Y7Storyboard, Y7Tum, Y7_SIRA } from './shorts/y7sb/Storyboard';
import React from 'react';
import { Composition } from 'remotion';
import { ONKASIM_FRAMES, OnKasim } from './onkasim/Video';
import { S01, S01_FRAMES, S01TR, S01TR_FRAMES } from './shorts/s01/Video';
import { S02, S02_FRAMES, S02TR, S02TR_FRAMES } from './shorts/s02/Video';
import { S03, S03_FRAMES, S03TR, S03TR_FRAMES } from './shorts/s03/Video';
import { S04, S04_FRAMES, S04TR, S04TR_FRAMES } from './shorts/s04/Video';
import { S05, S05_FRAMES, S05TR, S05TR_FRAMES } from './shorts/s05/Video';
import { S11, S11_FRAMES } from './shorts/s11/Video';
import { S12, S12_FRAMES, S12TR, S12TR_FRAMES } from './shorts/s12/Video';
import { S13, S13_FRAMES, S13TR, S13TR_FRAMES } from './shorts/s13/Video';
import { S14, S14_FRAMES, S14TR, S14TR_FRAMES } from './shorts/s14/Video';
import { S14G, S14G_FRAMES } from './shorts/s14g/Video';
import { S15, S15_FRAMES, S15TR, S15TR_FRAMES } from './shorts/s15/Video';
import { S16, S16_FRAMES, S16TR, S16TR_FRAMES } from './shorts/s16/Video';
import { S17, S17_FRAMES, S17TR, S17TR_FRAMES } from './shorts/s17/Video';
import { S18, S18_FRAMES, S18TR, S18TR_FRAMES } from './shorts/s18/Video';
import { S19, S19_FRAMES } from './shorts/s19/Video';
import { S22, S22_FRAMES } from './shorts/s22/Video';
import { S23, S23_FRAMES } from './shorts/s23/Video';
import { S24, S24_FRAMES } from './shorts/s24/Video';
import { S25, S25_FRAMES } from './shorts/s25/Video';
import { S26, S26_FRAMES } from './shorts/s26/Video';
import { S32, S32_FRAMES } from './shorts/s32/Video';
import { S27, S27_FRAMES } from './shorts/s27/Video';
import { S28, S28_FRAMES } from './shorts/s28/Video';
import { S29, S29_FRAMES } from './shorts/s29/Video';
import { S30, S30_FRAMES } from './shorts/s30/Video';
import { S31, S31_FRAMES } from './shorts/s31/Video';
import { S37, S37_FRAMES } from './shorts/s37/Video';
import { S38, S38_FRAMES } from './shorts/s38/Video';
import { S39, S39_FRAMES } from './shorts/s39/Video';
import { S40, S40_FRAMES } from './shorts/s40/Video';
import { S41, S41_FRAMES } from './shorts/s41/Video';
import { S42, S42_FRAMES } from './shorts/s42/Video';
import { S43, S43_FRAMES } from './shorts/s43/Video';
import { S44, S44_FRAMES } from './shorts/s44/Video';
import { S45, S45_FRAMES } from './shorts/s45/Video';
import { S46, S46_FRAMES } from './shorts/s46/Video';
import { S47, S47_FRAMES } from './shorts/s47/Video';
import { S48, S48_FRAMES } from './shorts/s48/Video';
import { S49, S49_FRAMES } from './shorts/s49/Video';
import { S50, S50_FRAMES } from './shorts/s50/Video';
import { S51, S51_FRAMES } from './shorts/s51/Video';
import { O3Storyboard } from './shorts/o3sb/Storyboard';
import { O3, O3_FRAMES } from './shorts/o3/Video';
import { Y7O1, Y7_O1_FRAMES } from './shorts/y7/o1';
import { Y7O6, Y7_O6_FRAMES } from './shorts/y7/o6';
import { Y7O7, Y7_O7_FRAMES } from './shorts/y7/o7';
import { Y7O5, Y7_O5_FRAMES } from './shorts/y7/o5';
import { Y7O9, Y7_O9_FRAMES } from './shorts/y7/o9';
import { Y7O8, Y7_O8_FRAMES } from './shorts/y7/o8';
import { Y7O2, Y7_O2_FRAMES } from './shorts/y7/o2';
import { S52, S52_FRAMES } from './shorts/s52/Video';
import { S53, S53_FRAMES } from './shorts/s53/Video';
import { S54, S54_FRAMES } from './shorts/s54/Video';
import { S20, S20_FRAMES } from './shorts/s20/Video';
import { S21, S21_FRAMES } from './shorts/s21/Video';

export const RemotionRoot: React.FC = () => (
  <>
    {/* 10 Kasım anma videosu (OZEL-10KASIM) */}
    <Composition id="OnKasim" component={OnKasim} durationInFrames={ONKASIM_FRAMES} fps={30} width={1080} height={1920} />
    {/* İngilizce YouTube Shorts (12-25 sn) */}
    <Composition id="S01" component={S01} durationInFrames={S01_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S01TR" component={S01TR} durationInFrames={S01TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S02" component={S02} durationInFrames={S02_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S02TR" component={S02TR} durationInFrames={S02TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S03" component={S03} durationInFrames={S03_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S03TR" component={S03TR} durationInFrames={S03TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S04" component={S04} durationInFrames={S04_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S04TR" component={S04TR} durationInFrames={S04TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S05" component={S05} durationInFrames={S05_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S05TR" component={S05TR} durationInFrames={S05TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S11" component={S11} durationInFrames={S11_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S12" component={S12} durationInFrames={S12_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S12TR" component={S12TR} durationInFrames={S12TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S13" component={S13} durationInFrames={S13_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S13TR" component={S13TR} durationInFrames={S13TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S14" component={S14} durationInFrames={S14_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S14G" component={S14G} durationInFrames={S14G_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S14TR" component={S14TR} durationInFrames={S14TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S15" component={S15} durationInFrames={S15_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S15TR" component={S15TR} durationInFrames={S15TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S16" component={S16} durationInFrames={S16_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S16TR" component={S16TR} durationInFrames={S16TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S17" component={S17} durationInFrames={S17_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S17TR" component={S17TR} durationInFrames={S17TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S18" component={S18} durationInFrames={S18_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S18TR" component={S18TR} durationInFrames={S18TR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S19" component={S19} durationInFrames={S19_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S22" component={S22} durationInFrames={S22_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S23" component={S23} durationInFrames={S23_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S24" component={S24} durationInFrames={S24_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S25" component={S25} durationInFrames={S25_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S26" component={S26} durationInFrames={S26_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S32" component={S32} durationInFrames={S32_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S27" component={S27} durationInFrames={S27_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S28" component={S28} durationInFrames={S28_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S29" component={S29} durationInFrames={S29_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S30" component={S30} durationInFrames={S30_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S31" component={S31} durationInFrames={S31_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S37" component={S37} durationInFrames={S37_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S38" component={S38} durationInFrames={S38_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S39" component={S39} durationInFrames={S39_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S40" component={S40} durationInFrames={S40_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S41" component={S41} durationInFrames={S41_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S42" component={S42} durationInFrames={S42_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S43" component={S43} durationInFrames={S43_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S44" component={S44} durationInFrames={S44_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S45" component={S45} durationInFrames={S45_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S46" component={S46} durationInFrames={S46_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S47" component={S47} durationInFrames={S47_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S48" component={S48} durationInFrames={S48_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S49" component={S49} durationInFrames={S49_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S50" component={S50} durationInFrames={S50_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S51" component={S51} durationInFrames={S51_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Y7SB" component={Y7Storyboard} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ v: 'mw', k: 0 }} />
    <Composition id="Y7TUM" component={Y7Tum} durationInFrames={Y7_SIRA.length} fps={30} width={1080} height={1920} />
    <Composition id="O3SB" component={O3Storyboard} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ k: 0 }} />
    <Composition id="Y7O1" component={Y7O1} durationInFrames={Y7_O1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Y7O6" component={Y7O6} durationInFrames={Y7_O6_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Y7O7" component={Y7O7} durationInFrames={Y7_O7_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Y7O5" component={Y7O5} durationInFrames={Y7_O5_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Y7O9" component={Y7O9} durationInFrames={Y7_O9_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Y7O8" component={Y7O8} durationInFrames={Y7_O8_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Y7O2" component={Y7O2} durationInFrames={Y7_O2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="O3" component={O3} durationInFrames={O3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S52" component={S52} durationInFrames={S52_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S53" component={S53} durationInFrames={S53_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S54" component={S54} durationInFrames={S54_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S20" component={S20} durationInFrames={S20_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S21" component={S21} durationInFrames={S21_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
