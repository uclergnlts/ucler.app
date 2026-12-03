/**
 * S-43 "Why your Wi-Fi is slower in the evening". Kaynak: 2,4 GHz bandında yalnızca 3 çakışmasız kanal (1/6/11), komşu ağlar
 * aynı kanalda sırayla konuşur (CSMA/CA); servis sağlayıcı yerel ağı paylaşımlı, akşam 19-23 yoğun saat (Ofcom/FCC Measuring Broadband).
 * 5 GHz daha çok kanal, daha az çakışma. Arka plan: b01 oturma odası (mevcut).
 */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { clamp, INK } from '../../kit';
import { makeShort, pop } from '../ortak';
import { sahne } from '../seri/kit';
import { Cark, Rozet, Router, Telefon } from '../seri/parcalar';
import raw from './words.json';

const WORDS = raw as Word[];

const cz = { x: 360, y: 1840, s: 1.35, bakis: [1, -0.1] as [number, number], kolSag: [60, 70] as [number, number], elSag: <Telefon s={0.5} r={-10} yuzde="..." renk="#C9D2E3" /> };
const Yukle: React.FC<{ t: number }> = () => <Cark x={720} y={1150} s={1.4} />;

export const S43_ILK = sahne({ b: '01', zoom: [1.15, 1.25], origin: [540, 1150], cz: { ...cz, goz: 'sikis', agiz: 'eksi', kas: 'catik' }, X: Yukle, p: { t: 'SO SLOW...', at: -0.4, size: 140, renk: '#C9D2E3' } });
const S2 = sahne({ b: '01', zoom: [1.2, 1.3], origin: [700, 1150], karart: 0.2, X: () => <Router x={700} y={1250} s={1.2} dalga={0.25} renk="#FF6B5A" />, p: { t: 'ROUTER DYING?', size: 110 } });
const S3 = sahne({ b: '01', zoom: [1.1, 1.16], origin: [540, 1150], karart: 0.25, shake: 0.05, cz: { ...cz, goz: 'sok', agiz: 'o', kas: 'kalkik' }, ustu: { t: 'DYING', w: 520 }, carpi: 0.12 });
/** Komşu evler (pencereler) ve her birinde router. */
const Komsular: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {Array.from({ length: 6 }, (_, i) => {
      const x = 270 + (i % 2) * 540;
      const y = 820 + Math.floor(i / 2) * 330;
      const p = pop(t, 0.1 + i * 0.12);
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${p})`}>
          <path d="M-150 60 v-120 l150 -90 l150 90 v120 z" fill="#2A2050" stroke={INK} strokeWidth={10} />
          <rect x={-60} y={-40} width={120} height={80} fill="#FFC46B" opacity={0.85} />
          <g transform="translate(0 0) scale(0.35)">
            <Router x={0} y={0} renk={['#FFD54A', '#FF6B5A', '#7CE38B', '#9FD4FF', '#FF9EB5', '#C9B8FF'][i]} />
          </g>
        </g>
      );
    })}
  </g>
);
const S4 = sahne({ b: '01', zoom: [1.0, 1.08], karart: 0.6, bulanik: true, X: Komsular, p: { t: 'EVERYONE STREAMS', at: 'streaming', size: 100, y: 640 } });
const Karisik: React.FC<{ t: number }> = () => (
  <g>
    {['#FFD54A', '#FF6B5A', '#7CE38B', '#9FD4FF'].map((r, i) => (
      <Router key={r} x={300 + (i % 2) * 480} y={950 + Math.floor(i / 2) * 420} s={0.8} renk={r} />
    ))}
  </g>
);
const S5 = sahne({ b: '01', zoom: [1.05, 1.15], karart: 0.6, bulanik: true, shake: 'talk', X: Karisik, p: { t: 'SAME CHANNELS', at: 'same', size: 110, y: 640 }, e: { t: 'TALKING OVER EACH OTHER', at: 'talk', y: 1450, size: 60 } });
const Boru: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const u = interpolate(t, [0.2, 1.4], [0, 1], clamp);
  return (
    <g>
      <rect x={480} y={700} width={120} height={360} fill="#8C93A8" stroke={INK} strokeWidth={10} />
      {Array.from({ length: 6 }, (_, i) => {
        const x = 160 + i * 152;
        return (
          <g key={i} opacity={u > i / 6 ? 1 : 0.2}>
            <path d={`M540 1060 Q540 1180 ${x} 1260 V1380`} stroke="#8C93A8" strokeWidth={36} fill="none" />
            <path d={`M${x - 60} 1440 l60 -60 l60 60 v80 h-120 z`} fill="#2A2050" stroke={INK} strokeWidth={8} />
          </g>
        );
      })}
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={i} cx={540} cy={720 + ((f * 6 + i * 45) % 340)} r={14} fill="#FFD54A" />
      ))}
    </g>
  );
};
const S6 = sahne({ b: '01', zoom: [1.0, 1.08], karart: 0.6, bulanik: true, X: Boru, p: { t: 'ONE SHARED PIPE', at: 'pipe', size: 100, y: 600 } });
const Saat: React.FC<{ t: number }> = ({ t }) => <Rozet x={540} y={1100} s={1.5 * pop(t, 0.05)} t="9 PM" renk="#FF8A3D" />;
const S7 = sahne({ b: '01', zoom: [1.1, 1.2], karart: 0.45, XD: Saat, p: { t: 'RUSH HOUR', at: 'rush', size: 140, renk: '#FF6B5A', y: 700 } });
const Hizli: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Router x={540} y={1250} s={1.2} renk="#7CE38B" />
    <g transform="translate(0 -40)">
      <Rozet x={540} y={980} s={1.3 * pop(t, 0.1)} t="5 GHz" renk="#7CE38B" />
    </g>
  </g>
);
const S8 = sahne({ b: '01', zoom: [1.05, 1.15], karart: 0.4, X: Hizli, p: { t: 'FASTER', at: 'faster.', size: 150, renk: '#7CE38B', y: 700 } });
const S9 = sahne({ b: '01', zoom: [1.3, 1.42], origin: [450, 1150], cz: { ...cz, goz: 'yari', agiz: 'sirit', kas: 'kalkik' }, p: { t: 'WORST TIME?', size: 120 } });

const short = makeShort({
  kod: 's43',
  logoYok: true,
  words: WORDS,
  voiceLen: 31.15,
  tail: 0.55,
  baslik: ['EVENING', 'WI-FI'],
  plan: [
    { w: 'Every', C: S43_ILK },
    { w: 'Is', C: S2 },
    { w: 'Wrong.', C: S3 },
    { w: 'At', C: S4 },
    { w: 'Their', C: S5 },
    { w: 'And', C: S6 },
    { w: 'Evening', C: S7 },
    { w: 'Switch', C: S8 },
    { w: 'What', C: S9 },
    { w: '@END', C: S43_ILK },
  ],
  cues: [
    ['tick', 'Every', 0, 0.15],
    ['buzz', 'dying?', 0, 0.1],
    ['impact', 'Wrong.', 0, 0.18],
    ['pop', 'everyone', 0, 0.15],
    ['buzz', 'talk', 0, 0.12],
    ['whoosh', 'pipe', 0, 0.12],
    ['alarm', 'rush', 0, 0.08],
    ['ding', 'faster.', 0, 0.15],
    ['pop', 'What', 0.05, 0.2],
  ],
  muzik: ['music-happy', 0.06],
});

export const S43 = short.Comp;
export const S43_FRAMES = short.frames;
