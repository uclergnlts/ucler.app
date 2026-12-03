/**
 * S-47 "Your body on Mars without a suit". Kaynak: NASA Mars Fact Sheet (yüzey basıncı ~6 mbar, Dünya'nın ~%0,6'sı; atmosfer %95 CO2;
 * ortalama -60 °C civarı). Basınç Armstrong sınırının (~62 mbar) çok altında: vücut sıvıları kaynar, ~15 sn bilinç, ~1-2 dk içinde
 * kurtarılmazsa ölüm (vakum verileriyle aynı). Arka plan: b36 Mars yüzeyi (Nano Banana 2.1).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { makeShort, pop } from '../ortak';
import { sahne, Kart, Yazi } from '../seri/kit';
import { Rozet } from '../seri/parcalar';
import raw from './words.json';

const WORDS = raw as Word[];

const cz = { x: 540, y: 1840, s: 1.35, bakis: [0, -0.2] as [number, number] };
const R = (v: string, renk = '#FFD54A'): React.FC<{ t: number }> => ({ t }) => <Rozet x={540} y={470} s={0.9 * pop(t, 0, 0.25)} t={v} renk={renk} />;
const Kabarcik: React.FC<{ t: number }> = () => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => {
        const u = ((f / 30) * 1.2 + i / 10) % 1;
        return <circle key={i} cx={540 + Math.sin(i * 2.3) * 26} cy={1290 - u * 140} r={5 + (i % 3) * 4} fill="none" stroke="#DDF1FF" strokeWidth={4} opacity={1 - u} />;
      })}
    </g>
  );
};

export const S47_ILK = sahne({ b: '36', zoom: [1.12, 1.22], origin: [540, 1200], cz: { ...cz, goz: 'sok', agiz: 'o', kas: 'kalkik', kolSol: [60, 30], kolSag: [60, 30] }, p: { t: 'MARS. NO SUIT.', at: -0.4, size: 120, renk: '#FF8A3D', y: 680 } });
const S2 = sahne({ b: '36', zoom: [1.25, 1.35], origin: [540, 1200], cz: { ...cz, goz: 'sok', agiz: 'acik', kas: 'kalkik' }, XD: R('0:01'), p: { t: '1 SECOND', size: 140, y: 680 } });
const Basinc: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(540 1100) scale(${pop(t, 0.05)})`}>
    <Kart x={0} y={0} w={720} h={380}>
      <Yazi y={-60} size={60}>AIR PRESSURE</Yazi>
      <Yazi y={90} size={150} renk="#E8434F">0.6%</Yazi>
    </Kart>
  </g>
);
const S3 = sahne({ b: '36', zoom: [1.05, 1.12], karart: 0.5, bulanik: true, XD: Basinc, p: { t: 'ALMOST SPACE', at: 'space.', size: 120, renk: '#C9B8FF', y: 700 } });
const S4 = sahne({ b: '36', zoom: [1.7, 1.85], origin: [540, 1180], cz: { ...cz, goz: 'sok', agiz: 'acik', kas: 'kalkik' }, X: Kabarcik, p: { t: 'SPIT BOILS', at: 'boil.', size: 110, renk: '#9FD4FF', y: 1300 } });
const S5 = sahne({ b: '36', zoom: [1.1, 1.2], origin: [540, 1300], tint: ['#0B0D16', 0.35], cz: { ...cz, goz: 'kapali', agiz: 'duz', egim: 30, kolSol: [30, 20], kolSag: [20, 10] }, XD: R('0:15', '#FF8A3D'), p: { t: '15 SECONDS', size: 130, renk: '#FF8A3D', y: 680 }, e: { t: 'BLACK OUT', at: 'black', y: 830, size: 100 } });
const Co2: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(540 1100) scale(${pop(t, 0.05)})`}>
    <Kart x={0} y={0} w={720} h={380}>
      <Yazi y={-40} size={130}>CO₂ 95%</Yazi>
      <Yazi y={100} size={70} renk="#E8434F">O₂ ≈ 0</Yazi>
    </Kart>
  </g>
);
const S6 = sahne({ b: '36', zoom: [1.05, 1.12], karart: 0.5, bulanik: true, XD: Co2, p: { t: 'NO OXYGEN', at: 'oxygen', size: 130, renk: '#FF6B5A', y: 700 } });
const S7 = sahne({ b: '36', zoom: [1.0, 1.1], karart: 0.45, shake: 0.05, cz: { ...cz, goz: 'kapali', agiz: 'duz', egim: 70, y: 1880, kolSol: [10, 10], kolSag: [10, 10] }, XD: R('2:00', '#FF4A3A'), p: { t: '2 MINUTES', size: 140, renk: '#FF4A3A', y: 680 }, e: { t: "WON'T WAKE UP", at: 'wake', y: 830, size: 90 } });
const S8 = sahne({ b: '36', zoom: [1.05, 1.15], karart: 0.35, tint: ['#3A8BFF', 0.2], zerre: '#DDF1FF', XD: R('-60°C', '#9FD4FF'), p: { t: 'THE COLD?', size: 130, renk: '#9FD4FF', y: 680 }, e: { t: 'LEAST OF IT', at: 'least', y: 830, size: 100 } });
const S9 = sahne({ b: '36', zoom: [1.3, 1.42], origin: [540, 1200], cz: { ...cz, goz: 'yari', agiz: 'sirit', kas: 'kalkik' }, p: { t: 'GO TO MARS?', size: 120, y: 680 } });

const short = makeShort({
  kod: 's47',
  logoYok: true,
  words: WORDS,
  voiceLen: 25.65,
  tail: 0.55,
  baslik: ['MARS WITHOUT', 'A SUIT'],
  plan: [
    { w: 'You', C: S47_ILK },
    { w: 'One', C: S2 },
    { w: 'The', C: S3 },
    { w: 'Your', C: S4 },
    { w: 'Fifteen', C: S5 },
    { w: 'The#2', C: S6 },
    { w: 'Two', C: S7 },
    { w: 'And', C: S8 },
    { w: 'Would', C: S9 },
    { w: '@END', C: S47_ILK },
  ],
  cues: [
    ['whoosh', 'You', 0, 0.14],
    ['tick', 'One', 0, 0.2],
    ['drone', 'thin,', 0, 0.12],
    ['glass', 'boil.', 0, 0.12],
    ['impact', 'Fifteen', 0, 0.16],
    ['alarm', 'oxygen', 0, 0.08],
    ['impact', 'Two', 0, 0.16],
    ['glass', 'cold?', 0, 0.12],
    ['pop', 'Would', 0.05, 0.2],
  ],
  muzik: ['music-dark', 0.07],
});

export const S47 = short.Comp;
export const S47_FRAMES = short.frames;
