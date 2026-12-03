/**
 * S-44 "Your body without sleep: 1 night vs 3 days vs 11 days". Kaynak: Dawson & Reid 1997 Nature (24 saat uykusuzluk ≈ %0,10 kan alkolü
 * performansı), uzun uykusuzlukta halüsinasyon (Waters ve ark. 2018 derleme), Randy Gardner 1964: 264 saat (11 gün), sonra ~14 saat uyudu.
 * Gerçek kişi çizilmez; Çizgi temsil eder. Arka plan: b09 yatak odası (mevcut).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { INK } from '../../kit';
import { makeShort, pop } from '../ortak';
import { sahne, Kart, Yazi } from '../seri/kit';
import { Beyin, Rozet } from '../seri/parcalar';
import raw from './words.json';

const WORDS = raw as Word[];

const cz = { x: 540, y: 1840, s: 1.35, bakis: [0, 0] as [number, number] };
const R = (v: string, renk = '#FFD54A'): React.FC<{ t: number }> => ({ t }) => <Rozet x={540} y={470} s={0.9 * pop(t, 0, 0.25)} t={v} renk={renk} />;

export const S44_ILK = sahne({ b: '09', zoom: [1.15, 1.25], origin: [540, 1150], cz: { ...cz, goz: 'yari', agiz: 'duz', kas: 'uzgun' }, XD: R('24 H'), p: { t: '1 NIGHT', at: -0.4, size: 150, y: 680 } });
const S2 = sahne({ b: '09', zoom: [1.05, 1.12], karart: 0.55, bulanik: true, X: () => <Beyin x={540} y={1120} s={1.3} donme={1} />, XD: R('24 H'), p: { t: 'LIKE DRUNK', at: 'drunk.', size: 130, renk: '#FF9EB5', y: 680 } });
const Yavas: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={200} y={1080} width={680} height={60} rx={30} fill="#1B2033" stroke="#F1E9D8" strokeWidth={6} />
      <circle cx={230 + Math.min(620, f * 3)} cy={1110} r={44} fill="#FF6B5A" stroke={INK} strokeWidth={8} />
    </g>
  );
};
const S3 = sahne({ b: '09', zoom: [1.05, 1.12], karart: 0.55, bulanik: true, X: Yavas, XD: R('24 H'), p: { t: 'REACTIONS SLOW', size: 104, y: 680 }, e: { t: '= A FEW DRINKS', at: 'drinks.', y: 1380, size: 80, renk: '#FF9EB5' } });
const Hayal: React.FC<{ t: number }> = () => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => {
        const x = 200 + ((i * 167) % 700) + Math.sin(f / 9 + i) * 40;
        const y = 800 + ((i * 113) % 500) + Math.cos(f / 11 + i) * 30;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${f * 2 + i * 40})`} opacity={0.75}>
            <path d="M0 -50 q40 0 50 50 q-10 50 -50 50 q-40 -10 -50 -50 q10 -50 50 -50" fill={['#C9B8FF', '#7CE38B', '#FF9EB5', '#9FD4FF'][i % 4]} stroke={INK} strokeWidth={6} />
            <circle cx={-12} cy={-5} r={8} fill={INK} />
            <circle cx={12} cy={-5} r={8} fill={INK} />
          </g>
        );
      })}
    </g>
  );
};
const S4 = sahne({ b: '09', zoom: [1.1, 1.25], origin: [540, 1150], tint: ['#7A3A7A', 0.3], cz: { ...cz, goz: 'sikis', agiz: 'o', kas: 'kalkik' }, X: Hayal, XD: R('72 H', '#FF8A3D'), p: { t: '3 DAYS', size: 150, renk: '#FF8A3D', y: 680 }, e: { t: 'SEEING THINGS', at: 'seeing', y: 830, size: 80, renk: '#C9B8FF' } });
const S5 = sahne({ b: '09', zoom: [1.05, 1.15], karart: 0.5, shake: 0.05, XD: R('264 H', '#FF4A3A'), p: { t: '11 DAYS', size: 160, renk: '#FF4A3A', y: 760 }, e: { t: 'THE RECORD', at: 'record.', y: 920, size: 90 } });
const Yil: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(540 1100) scale(${pop(t, 0.05)})`}>
    <Kart x={0} y={0} w={700} h={360}>
      <Yazi y={-40} size={120}>1964</Yazi>
      <Yazi y={80} size={54} renk="#7A3A7A">AGE 17 · 264 HOURS</Yazi>
    </Kart>
  </g>
);
const S6 = sahne({ b: '09', zoom: [1.05, 1.12], karart: 0.55, bulanik: true, XD: Yil, p: { t: 'RANDY GARDNER', at: 'Randy', size: 100, y: 700 } });
const Soru: React.FC<{ t: number }> = () => {
  const f = useCurrentFrame();
  return (
    <g>
      {['1', '2', '?', '4', '?'].map((c, i) => (
        <text key={i} x={300 + i * 120} y={820 + Math.sin(f / 5 + i) * 30} fontFamily="Manrope Duz" fontWeight={800} fontSize={110} fill="#F1E9D8" stroke={INK} strokeWidth={10} paintOrder="stroke" textAnchor="middle">
          {c}
        </text>
      ))}
    </g>
  );
};
const S7 = sahne({ b: '09', zoom: [1.2, 1.3], origin: [540, 1150], cz: { ...cz, goz: 'sikis', agiz: 'eksi', kas: 'uzgun', egim: 8 }, X: Soru, p: { t: "CAN'T COUNT", at: 'count.', size: 120, renk: '#FF6B5A', y: 640 } });
const Uyku: React.FC<{ t: number }> = () => {
  const f = useCurrentFrame();
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const u = ((f / 30) * 0.6 + i / 3) % 1;
        return (
          <text key={i} x={640 + u * 120} y={1000 - u * 260} fontFamily="Manrope Duz" fontWeight={800} fontSize={60 + u * 40} fill="#C9B8FF" opacity={1 - u}>
            Z
          </text>
        );
      })}
    </g>
  );
};
const S8 = sahne({ b: '09', zoom: [1.1, 1.2], origin: [540, 1150], cz: { ...cz, goz: 'kapali', agiz: 'duz', egim: -10, nefes: true }, X: Uyku, XD: R('14 H', '#7CE38B'), p: { t: 'SLEPT 14 HOURS', at: 'slept', size: 100, renk: '#C9B8FF', y: 680 }, e: { t: 'FINE', at: 'fine.', y: 830, size: 110, renk: '#7CE38B' } });
const S9 = sahne({ b: '09', zoom: [1.3, 1.42], origin: [540, 1150], cz: { ...cz, goz: 'yari', agiz: 'sirit', kas: 'kalkik' }, p: { t: 'HOW LONG FOR YOU?', size: 96 } });

const short = makeShort({
  kod: 's44',
  logoYok: true,
  words: WORDS,
  voiceLen: 25.75,
  tail: 0.55,
  baslik: ['NO SLEEP', 'FOR 11 DAYS'],
  plan: [
    { w: 'One', C: S44_ILK },
    { w: 'Your', C: S2 },
    { w: 'Your#2', C: S3 },
    { w: 'Three', C: S4 },
    { w: 'Eleven', C: S5 },
    { w: 'A', C: S6 },
    { w: 'He', C: S7 },
    { w: 'Then', C: S8 },
    { w: 'How', C: S9 },
    { w: '@END', C: S44_ILK },
  ],
  cues: [
    ['tick', 'One', 0, 0.15],
    ['buzz', 'drunk.', 0, 0.1],
    ['whoosh', 'reactions', 0, 0.1],
    ['riser', 'Three', 0, 0.08],
    ['impact', 'Eleven', 0, 0.16],
    ['gavel', 'record.', 0, 0.2],
    ['buzz', 'count.', 0, 0.1],
    ['ding', 'fine.', 0, 0.15],
    ['pop', 'How', 0.05, 0.2],
  ],
  muzik: ['music-dark', 0.06],
});

export const S44 = short.Comp;
export const S44_FRAMES = short.frames;
