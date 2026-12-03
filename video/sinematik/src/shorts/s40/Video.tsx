/**
 * S-40 "Why airplane food tastes bland". Kaynak: Lufthansa/Fraunhofer IBP 2010 (kabin basıncı + düşük nem, tuz ve şeker algısı ~%20-30 düşer),
 * Cornell 2015 (motor gürültüsü tatlıyı bastırır, umamiyi artırır; domates suyu). Kabin ~8.000 ft basınç, nem çoğu zaman %20 altı.
 * Arka plan: b32 uçak kabini (Nano Banana 2.1).
 */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { clamp } from '../../kit';
import { makeShort, pop } from '../ortak';
import { sahne } from '../seri/kit';
import { Dil, Domates, Rozet, Tepsi } from '../seri/parcalar';
import raw from './words.json';

const WORDS = raw as Word[];

const Catal: React.FC = () => (
  <g transform="rotate(-30)">
    <path d="M0 0 v-120" stroke="#C9D2E3" strokeWidth={12} strokeLinecap="round" />
    <path d="M-18 -120 v-50 M-6 -120 v-55 M6 -120 v-55 M18 -120 v-50 M-20 -118 h40" stroke="#C9D2E3" strokeWidth={7} strokeLinecap="round" />
  </g>
);
const cz = { x: 330, y: 1840, s: 1.3, bakis: [1, 0.2] as [number, number], kolSag: [70, 40] as [number, number], elSag: <Catal /> };
const T: React.FC<{ t: number }> = () => <Tepsi x={700} y={1300} s={0.9} />;

export const S40_ILK = sahne({ b: '32', zoom: [1.12, 1.22], origin: [540, 1150], cz: { ...cz, goz: 'sikis', agiz: 'eksi', kas: 'uzgun' }, X: T, p: { t: 'TASTES LIKE NOTHING', at: -0.4, size: 92, renk: '#C9D2E3' } });
const S2 = sahne({ b: '32', zoom: [1.25, 1.35], origin: [540, 1150], cz: { ...cz, goz: 'yari', agiz: 'duz', kas: 'catik' }, X: T, p: { t: 'BAD CHEFS?', renk: '#FFD54A' } });
const S3 = sahne({ b: '32', zoom: [1.1, 1.16], origin: [540, 1150], karart: 0.25, shake: 0.05, cz: { ...cz, goz: 'sok', agiz: 'o', kas: 'kalkik' }, X: T, ustu: { t: 'BAD CHEFS', w: 700 }, carpi: 0.12 });
const Nem: React.FC<{ t: number }> = ({ t }) => <Rozet x={540} y={1150} s={1.4 * pop(t, 0.1)} t={`${Math.round(interpolate(t, [0.1, 1.2], [60, 15], clamp))}%`} renk="#FF8A3D" />;
const S4 = sahne({ b: '32', zoom: [1.05, 1.15], karart: 0.45, bulanik: true, tint: ['#FF8A3D', 0.15], XD: Nem, p: { t: 'DRY AS A DESERT', size: 100, renk: '#FF8A3D', y: 700 }, e: { t: 'HUMIDITY', at: 0.2, y: 960, size: 70, renk: '#F1E9D8' } });
const Dag: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(540 1250) scale(${pop(t, 0.05)})`}>
    <path d="M-380 200 L-80 -220 L40 -60 L140 -180 L400 200 Z" fill="#7A3A7A" stroke="#0B0D16" strokeWidth={12} strokeLinejoin="round" />
    <path d="M-80 -220 L-140 -140 L-90 -150 L-40 -120 Z M140 -180 L100 -120 L150 -130 L180 -110 Z" fill="#F1E9D8" />
  </g>
);
const S5 = sahne({ b: '32', zoom: [1.05, 1.15], karart: 0.5, bulanik: true, XD: Dag, p: { t: '8,000 FT', at: 'pressure', y: 700, renk: '#9FD4FF' }, e: { t: 'MOUNTAIN TOP', at: 'mountain', y: 1600, size: 80 } });
const Tat: React.FC<{ t: number }> = ({ t }) => <Dil x={540} y={1130} s={1.2} sonuk={interpolate(t, [1.5, 3.5], [0, 1], clamp)} />;
const S6 = sahne({ b: '32', zoom: [1.05, 1.12], karart: 0.55, bulanik: true, panel: true, X: Tat, p: { t: '-30%', at: 'thirty', size: 180, renk: '#FF6B5A', y: 760 }, e: { t: 'SALT + SUGAR', at: 'salt', y: 1440, size: 80 } });
const Gurultu: React.FC<{ t: number }> = () => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => {
        const u = ((f / 30) * 1.2 + i / 5) % 1;
        return <path key={i} d={`M${200 + u * 680} 1000 q30 -60 60 0 q30 60 60 0`} stroke="#FFD54A" strokeWidth={12} fill="none" opacity={1 - u} />;
      })}
    </g>
  );
};
const S7 = sahne({ b: '32', zoom: [1.15, 1.25], karart: 0.35, shake: 'noise', X: Gurultu, p: { t: 'ENGINE NOISE', size: 110, renk: '#FFD54A' }, e: { t: 'SWEET ↓', at: 'sweet', y: 1250, size: 110, renk: '#FF9EB5' } });
const Tuz: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(540 1150) rotate(${160 + Math.sin(f / 2) * 10}) scale(${1.3 * pop(t, 0.05)})`}>
      <path d="M-70 -120 h140 l20 220 h-180 z" fill="#F1E9D8" stroke="#0B0D16" strokeWidth={10} />
      <path d="M-70 -120 q70 -70 140 0 z" fill="#C9D2E3" stroke="#0B0D16" strokeWidth={10} />
      {[-30, 0, 30].map((x) => (
        <circle key={x} cx={x} cy={-150} r={8} fill="#0B0D16" />
      ))}
    </g>
  );
};
const S8 = sahne({ b: '32', zoom: [1.05, 1.15], karart: 0.45, bulanik: true, X: Tuz, p: { t: 'EXTRA SALT', at: 'salt.', size: 120 } });
const Suyu: React.FC<{ t: number }> = ({ t }) => <Domates x={540} y={1150} s={1.6 * pop(t, 0.05)} />;
const S9 = sahne({ b: '32', zoom: [1.1, 1.2], karart: 0.35, X: Suyu, p: { t: 'TOMATO JUICE', at: 'tomato', size: 110, renk: '#FF6B5A' }, e: { t: 'AMAZING', at: 'amazing.', y: 820, size: 90, renk: '#7CE38B' } });
const S10 = sahne({ b: '32', zoom: [1.3, 1.42], origin: [450, 1150], cz: { ...cz, goz: 'mutlu', agiz: 'sirit', elSag: <Domates x={0} y={-60} s={0.5} /> }, p: { t: 'DO YOU ORDER IT?', size: 100 } });

const short = makeShort({
  kod: 's40',
  logoYok: true,
  words: WORDS,
  voiceLen: 26.15,
  tail: 0.55,
  baslik: ['AIRPLANE', 'FOOD'],
  plan: [
    { w: 'Airplane', C: S40_ILK },
    { w: 'Bad', C: S2 },
    { w: 'Wrong.', C: S3 },
    { w: 'Up', C: S4 },
    { w: 'and', C: S5 },
    { w: 'Your', C: S6 },
    { w: 'Engine', C: S7 },
    { w: "That's", C: S8 },
    { w: 'And', C: S9 },
    { w: 'Do', C: S10 },
    { w: '@END', C: S40_ILK },
  ],
  cues: [
    ['whoosh', 'Airplane', 0, 0.14],
    ['buzz', 'chefs?', 0, 0.1],
    ['impact', 'Wrong.', 0, 0.18],
    ['whoosh', 'Up', 0, 0.12],
    ['riser', 'pressure', 0, 0.08],
    ['tick', 'thirty', 0, 0.2],
    ['drone', 'Engine', 0, 0.12],
    ['pop', 'salt.', 0, 0.2],
    ['ding', 'amazing.', 0, 0.15],
    ['pop', 'Do', 0.05, 0.2],
  ],
  muzik: ['music-happy', 0.06],
});

export const S40 = short.Comp;
export const S40_FRAMES = short.frames;
