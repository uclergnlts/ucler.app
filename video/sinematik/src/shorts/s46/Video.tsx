/**
 * S-46 "Your body without water: 1 day vs 3 days vs 1 week". Kaynak: "üçler kuralı" (~3 gün susuz), Mayo Clinic dehidrasyon belirtileri
 * (baş ağrısı, ağız kuruluğu, koyu idrar), ağır dehidrasyonda kan hacmi düşer/koyulaşır, akut böbrek hasarı; serin, dinlenik koşulda
 * bir haftaya varan nadir vakalar. Arka plan: b35 çöl (Nano Banana 2.1).
 */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { clamp, INK } from '../../kit';
import { makeShort, pop } from '../ortak';
import { sahne, Kart, Yazi } from '../seri/kit';
import { Bobrek, Damla, Rozet } from '../seri/parcalar';
import raw from './words.json';

const WORDS = raw as Word[];

const cz = { x: 540, y: 1840, s: 1.35, bakis: [0, 0] as [number, number] };
const R = (v: string, renk = '#FFD54A'): React.FC<{ t: number }> => ({ t }) => <Rozet x={540} y={470} s={0.9 * pop(t, 0, 0.25)} t={v} renk={renk} />;
const Ter: React.FC<{ t: number }> = () => {
  const f = useCurrentFrame();
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${470 + i * 70} ${1050 + ((f * 3 + i * 30) % 90)}) scale(0.18)`}>
          <Damla x={0} y={0} renk="#9FD4FF" />
        </g>
      ))}
    </g>
  );
};

export const S46_ILK = sahne({ b: '35', zoom: [1.15, 1.25], origin: [540, 1150], tint: ['#FF8A3D', 0.15], cz: { ...cz, goz: 'sikis', agiz: 'acik', kas: 'uzgun' }, X: Ter, XD: R('DAY 1'), p: { t: 'NO WATER', at: -0.4, size: 140, renk: '#FF8A3D', y: 680 } });
const Idrar: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(830 1100) scale(${pop(t, 0.6)})`}>
    {['#FFF6B0', '#FFE36A', '#E8B830', '#B8860B'].map((c, i) => (
      <rect key={c} x={-50} y={-200 + i * 100} width={100} height={90} rx={12} fill={c} stroke={INK} strokeWidth={6} />
    ))}
    <path d="M-90 145 h-40" stroke="#FF4A3A" strokeWidth={16} strokeLinecap="round" />
  </g>
);
const S2 = sahne({ b: '35', zoom: [1.2, 1.3], origin: [540, 1150], cz: { ...cz, x: 420, goz: 'sikis', agiz: 'eksi', kas: 'uzgun', kolSol: [150, 60] }, X: Idrar, XD: R('DAY 1'), p: { t: 'HEADACHE', size: 120, y: 680 }, e: { t: 'DARK PEE', at: 'pee.', y: 830, size: 90, renk: '#E8B830' } });
const Kucul: React.FC<{ t: number }> = ({ t }) => <Damla x={540} y={1100} s={interpolate(t, [0, 1.6], [2.2, 1.1], clamp)} />;
const S3 = sahne({ b: '35', zoom: [1.05, 1.12], karart: 0.5, bulanik: true, X: Kucul, XD: R('DAY 1'), p: { t: 'SAVING EVERY DROP', at: 'saving', size: 96, renk: '#9FD4FF', y: 680 } });
const S4 = sahne({ b: '35', zoom: [1.1, 1.2], origin: [540, 1150], tint: ['#FF4A3A', 0.18], shake: 0.05, cz: { ...cz, goz: 'yari', agiz: 'eksi', kas: 'uzgun', egim: 10 }, XD: R('DAY 3', '#FF8A3D'), p: { t: '3 DAYS', size: 160, renk: '#FF8A3D', y: 700 } });
const Kan: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const k = interpolate(t, [0.2, 1.0], [0, 1], clamp);
  return (
    <g>
      {Array.from({ length: 16 }, (_, i) => {
        const x0 = 200 + ((i * 211) % 680);
        const y0 = 760 + ((i * 131) % 560);
        const x = x0 + (540 - x0) * k * 0.35 + Math.sin(f / 8 + i) * 8 * (1 - k);
        const y = y0 + (1040 - y0) * k * 0.35;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 40})`}>
            <ellipse rx={56} ry={40} fill="#B8303C" stroke={INK} strokeWidth={8} />
            <ellipse rx={24} ry={14} fill="#000" opacity={0.18} />
          </g>
        );
      })}
    </g>
  );
};
const S5 = sahne({ b: '35', zoom: [1.05, 1.12], karart: 0.6, bulanik: true, panel: true, X: Kan, XD: R('DAY 3', '#FF8A3D'), p: { t: 'THICK BLOOD', at: 'thick.', size: 120, renk: '#FF6B5A', y: 680 } });
const Bob: React.FC<{ t: number }> = ({ t }) => <Bobrek x={540} y={1100} s={1.4} solgun={interpolate(t, [0.3, 1.0], [0, 1], clamp)} />;
const S6 = sahne({ b: '35', zoom: [1.05, 1.12], karart: 0.6, bulanik: true, X: Bob, XD: R('DAY 3', '#FF8A3D'), p: { t: 'KIDNEYS FAIL', at: 'fail.', size: 120, renk: '#FF6B5A', y: 680 } });
const S7 = sahne({ b: '35', zoom: [1.1, 1.2], origin: [540, 1300], tint: ['#FF4A3A', 0.2], cz: { ...cz, goz: 'kapali', agiz: 'duz', egim: 28, kolSol: [40, 30], kolSag: [10, 10] }, XD: R('DAY 3', '#FF8A3D'), p: { t: 'THE LIMIT', at: 'most', size: 140, renk: '#FF6B5A', y: 680 } });
const S8 = sahne({ b: '35', zoom: [1.0, 1.1], karart: 0.55, shake: 0.05, XD: R('DAY 7', '#FF4A3A'), p: { t: '1 WEEK', size: 170, renk: '#FF4A3A', y: 760 }, e: { t: 'VERY RARE', at: 'rare,', y: 920, size: 100 } });
const Kiyas: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(540 1100) scale(${pop(t, 0.05)})`}>
    <Kart x={0} y={0} w={760} h={420}>
      <Yazi x={-330} y={-50} size={76} anchor="start">FOOD:</Yazi>
      <Yazi x={330} y={-50} size={76} anchor="end" renk="#3FCB6B">WEEKS</Yazi>
      <Yazi x={-330} y={100} size={76} anchor="start">WATER:</Yazi>
      <Yazi x={330} y={100} size={76} anchor="end" renk="#E8434F">DAYS</Yazi>
    </Kart>
  </g>
);
const S9 = sahne({ b: '35', zoom: [1.05, 1.12], karart: 0.55, bulanik: true, XD: Kiyas, p: { t: 'ONLY DAYS', at: 'only#2', size: 120, renk: '#FF6B5A', y: 700 } });
const S10 = sahne({ b: '35', zoom: [1.3, 1.42], origin: [540, 1150], cz: { ...cz, x: 420, goz: 'mutlu', agiz: 'sirit', kolSag: [70, 60], elSag: <Damla x={0} y={-40} s={0.5} /> }, p: { t: 'WATER TODAY?', size: 120, renk: '#9FD4FF', y: 680 } });

const short = makeShort({
  kod: 's46',
  logoYok: true,
  words: WORDS,
  voiceLen: 26.15,
  tail: 0.55,
  baslik: ['NO WATER', 'FOR A WEEK'],
  plan: [
    { w: 'One', C: S46_ILK },
    { w: 'Headache,', C: S2 },
    { w: 'Your', C: S3 },
    { w: 'Three', C: S4 },
    { w: 'Your#2', C: S5 },
    { w: 'Your#3', C: S6 },
    { w: 'This', C: S7 },
    { w: 'One#2', C: S8 },
    { w: 'Food', C: S9 },
    { w: 'Have', C: S10 },
    { w: '@END', C: S46_ILK },
  ],
  cues: [
    ['whoosh', 'One', 0, 0.14],
    ['buzz', 'Headache,', 0, 0.1],
    ['pop', 'pee.', 0, 0.15],
    ['glass', 'drop.', 0, 0.12],
    ['impact', 'Three', 0, 0.16],
    ['drone', 'thick.', 0, 0.12],
    ['alarm', 'fail.', 0, 0.08],
    ['impact', 'One#2', 0, 0.16],
    ['tick', 'Food', 0, 0.2],
    ['pop', 'Have', 0.05, 0.2],
  ],
  muzik: ['music-dark', 0.07],
});

export const S46 = short.Comp;
export const S46_FRAMES = short.frames;
