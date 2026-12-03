/**
 * S-41 "Why your phone dies at 20% in the cold". Kaynak: Apple (iPhone 0-35 °C çalışma aralığı, soğukta pil ömrü geçici kısalır),
 * Battery University BU-502/BU-410: soğukta lityum iyon iç direnç artar, yük altında voltaj düşer, cihaz kesme voltajına inip kapanır;
 * ısınınca kapasite geri gelir.
 * Arka plan: b20 karlı sokak (mevcut).
 */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { clamp, INK } from '../../kit';
import { makeShort, pop } from '../ortak';
import { sahne } from '../seri/kit';
import { Rozet, Telefon } from '../seri/parcalar';
import raw from './words.json';

const WORDS = raw as Word[];

const cz = { x: 400, y: 1840, s: 1.35, bakis: [1, -0.1] as [number, number], kolSag: [60, 70] as [number, number] };
const T20 = <Telefon s={0.55} r={-10} yuzde="20%" renk="#FF6B5A" />;
const Tkapali = <Telefon s={0.55} r={-10} kapali />;

export const S41_ILK = sahne({ b: '20', zoom: [1.15, 1.25], origin: [540, 1150], zerre: '#FFFFFF', cz: { ...cz, goz: 'acik', agiz: 'o', kas: 'kalkik', elSag: T20 }, p: { t: '20%', at: -0.4, size: 180, renk: '#FF6B5A', y: 680 } });
const S2 = sahne({ b: '20', zoom: [1.35, 1.45], origin: [560, 1150], zerre: '#FFFFFF', shake: 0.1, cz: { ...cz, goz: 'sok', agiz: 'kocaman', kas: 'kalkik', elSag: Tkapali }, p: { t: 'DEAD.', at: 'dies.', size: 160, renk: '#C9D2E3' } });
const Derece: React.FC<{ t: number }> = ({ t }) => <Rozet x={540} y={1000} s={1.5 * pop(t, 0.1)} t="-10°C" renk="#9FD4FF" />;
const S3 = sahne({ b: '20', zoom: [1.0, 1.12], zerre: '#FFFFFF', tint: ['#3A8BFF', 0.2], XD: Derece, p: { t: 'IN THE COLD', y: 700, renk: '#9FD4FF' } });
const S4 = sahne({ b: '20', zoom: [1.25, 1.35], origin: [450, 1150], zerre: '#FFFFFF', cz: { ...cz, goz: 'yari', agiz: 'duz', kas: 'catik', elSag: Tkapali }, p: { t: 'BROKEN BATTERY?', size: 100 } });
const S5 = sahne({ b: '20', zoom: [1.1, 1.16], origin: [540, 1150], karart: 0.25, shake: 0.05, cz: { ...cz, goz: 'sok', agiz: 'o', kas: 'kalkik', elSag: Tkapali }, ustu: { t: 'BROKEN', w: 600 }, carpi: 0.12 });
/** Pil kesiti: içinde iyonlar (hız). */
const Pil: React.FC<{ hiz: number; dolu?: number }> = ({ hiz, dolu = 0.8 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={250} y={720} width={580} height={760} rx={50} fill="#1B2033" stroke="#F1E9D8" strokeWidth={14} />
      <rect x={460} y={670} width={160} height={60} rx={14} fill="#F1E9D8" />
      <rect x={290} y={760 + 680 * (1 - dolu)} width={500} height={680 * dolu} rx={30} fill="#3FCB6B" opacity={0.35} />
      {Array.from({ length: 16 }, (_, i) => {
        const x = 320 + ((i * 97 + f * 14 * hiz) % 440);
        const y = 800 + ((i * 151) % 620);
        return <circle key={i} cx={x} cy={y} r={20} fill="#FFD54A" stroke={INK} strokeWidth={5} />;
      })}
    </g>
  );
};
const S6 = sahne({ b: '20', zoom: [1.05, 1.1], karart: 0.6, bulanik: true, X: () => <Pil hiz={1} />, p: { t: 'CHARGE IS STILL THERE', size: 84, renk: '#7CE38B', y: 600 } });
const S7 = sahne({ b: '20', zoom: [1.05, 1.12], karart: 0.6, bulanik: true, tint: ['#3A8BFF', 0.25], X: () => <Pil hiz={0.12} />, p: { t: 'CHEMISTRY SLOWS', at: 'slows', size: 96, renk: '#9FD4FF', y: 600 }, zerre: '#DDF1FF' });
const Volt: React.FC<{ t: number }> = ({ t }) => {
  const v = interpolate(t, [0.1, 0.9], [3.7, 3.0], clamp);
  return (
    <g transform={`translate(540 1100) scale(${pop(t, 0)})`}>
      <path d="M-260 0 A260 260 0 0 1 260 0" stroke="#F1E9D8" strokeWidth={30} fill="none" />
      <path d="M-260 0 A260 260 0 0 1 -180 -190" stroke="#FF4A3A" strokeWidth={30} fill="none" />
      <path d="M0 0 L0 -230" stroke="#FFD54A" strokeWidth={14} strokeLinecap="round" transform={`rotate(${interpolate(v, [3.0, 4.2], [-70, 70])})`} />
      <circle r={24} fill="#FFD54A" />
      <text y={120} textAnchor="middle" fontFamily="IBM Plex Mono" fontSize={90} fill="#FFD54A">{v.toFixed(1)} V</text>
    </g>
  );
};
const S8 = sahne({ b: '20', zoom: [1.05, 1.12], karart: 0.6, bulanik: true, XD: Volt, p: { t: 'VOLTAGE DROPS', size: 110, renk: '#FF6B5A', y: 640 }, e: { t: 'PHONE: "EMPTY!"', at: 'thinks', y: 1420, size: 80 } });
const Kalkan: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(540 1100) scale(${pop(t, 0.1)})`}>
    <Telefon s={1.4} kapali />
    <path d="M0 -120 L110 -80 Q110 60 0 120 Q-110 60 -110 -80 Z" fill="#3FCB6B" stroke={INK} strokeWidth={10} />
    <path d="M-40 0 l30 30 l60 -60" stroke="#fff" strokeWidth={20} fill="none" strokeLinecap="round" />
  </g>
);
const S9 = sahne({ b: '20', zoom: [1.05, 1.12], karart: 0.5, bulanik: true, XD: Kalkan, p: { t: 'SHUTS DOWN', at: 'shuts', size: 120, y: 640 } });
const Cep: React.FC<{ t: number }> = ({ t }) => {
  const y = interpolate(t, [0.1, 0.8], [0, 160], clamp);
  const yz = Math.round(interpolate(t, [1.3, 2.2], [0, 18], clamp));
  return (
    <g transform={`translate(560 ${1150 + y})`}>
      <Telefon s={0.9} yuzde={`${yz}%`} renk={yz > 10 ? '#7CE38B' : '#FF6B5A'} kapali={t < 1.2} />
    </g>
  );
};
const S10 = sahne({ b: '20', zoom: [1.1, 1.2], origin: [540, 1150], zerre: '#FFFFFF', tint: ['#FF8A3D', 0.15], cz: { x: 330, y: 1840, s: 1.35, goz: 'mutlu', agiz: 'gulus', bakis: [1, 0.3] }, X: Cep, p: { t: 'IT COMES BACK', at: 'comes', size: 110, renk: '#7CE38B' } });
const S11 = sahne({ b: '20', zoom: [1.3, 1.42], origin: [450, 1150], zerre: '#FFFFFF', cz: { ...cz, goz: 'yari', agiz: 'sirit', kas: 'kalkik', elSag: T20 }, p: { t: 'HAPPENED TO YOU?', size: 100 } });

const short = makeShort({
  kod: 's41',
  logoYok: true,
  words: WORDS,
  voiceLen: 24.2,
  tail: 0.55,
  baslik: ['PHONE DIES', 'AT 20%'],
  plan: [
    { w: 'Your', C: S41_ILK },
    { w: 'Then', C: S2 },
    { w: 'In', C: S3 },
    { w: 'Broken', C: S4 },
    { w: 'Wrong.', C: S5 },
    { w: 'The', C: S6 },
    { w: 'Cold', C: S7 },
    { w: 'The#2', C: S8 },
    { w: 'So', C: S9 },
    { w: 'Warm', C: S10 },
    { w: 'Has', C: S11 },
    { w: '@END', C: S41_ILK },
  ],
  cues: [
    ['ding', 'Your', 0, 0.12],
    ['impact', 'dies.', 0, 0.16],
    ['whoosh', 'In', 0, 0.12],
    ['buzz', 'battery?', 0, 0.1],
    ['impact', 'Wrong.', 0, 0.18],
    ['ding', 'charge', 0, 0.12],
    ['glass', 'Cold', 0, 0.1],
    ['tick', 'voltage', 0, 0.2],
    ['click', 'shuts', 0, 0.25],
    ['riser', 'Warm', 0, 0.08],
    ['ding', 'comes', 0, 0.15],
    ['pop', 'Has', 0.05, 0.2],
  ],
  muzik: ['music-happy', 0.06],
});

export const S41 = short.Comp;
export const S41_FRAMES = short.frames;
