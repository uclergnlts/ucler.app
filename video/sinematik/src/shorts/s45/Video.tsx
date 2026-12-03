/**
 * S-45 "Falling into icy water: 1 min vs 10 min vs 1 hour". Kaynak: Prof. Mike Tipton / RNLI "Float to Live" (soğuk şok ilk 1 dk,
 * nefesi kontrol et, sırt üstü süzül), Gordon Giesbrecht "1-10-1" kuralı (1 dk soğuk şok, ~10 dk anlamlı hareket, ~1 saat bilinç).
 * Arka plan: b34 donmuş göl (Nano Banana 2.1).
 */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { clamp } from '../../kit';
import { Cizgi, CizgiProps, makeShort, pop } from '../ortak';
import { Ok } from '../parca';
import { sahne } from '../seri/kit';
import { Rozet } from '../seri/parcalar';
import raw from './words.json';

const WORDS = raw as Word[];

/** Suda Çizgi: gövdenin altı buzlu suyun içinde. */
const Suda: React.FC<Partial<CizgiProps> & { renk2?: string }> = (p) => {
  const f = useCurrentFrame();
  const dy = Math.sin(f / 9) * 8;
  return (
    <g>
      <g transform={`translate(0 ${dy})`}>
        <Cizgi s={1.3} golge={false} kolSol={[150, 20]} kolSag={[150, 20]} {...(p as CizgiProps)} x={540} y={1760} />
      </g>
      <path d={`M80 ${1300 + dy * 0.3} q115 -30 230 0 t230 0 t230 0 t230 0 V1920 H80 Z`} fill="#2E5A8A" opacity={0.92} />
      <path d={`M80 ${1300 + dy * 0.3} q115 -30 230 0 t230 0 t230 0 t230 0`} stroke="#DDF1FF" strokeWidth={10} fill="none" />
    </g>
  );
};
const R = (v: string, renk = '#9FD4FF'): React.FC<{ t: number }> => ({ t }) => <Rozet x={540} y={470} s={0.9 * pop(t, 0, 0.25)} t={v} renk={renk} />;
const SudaC = (p: Partial<CizgiProps>): React.FC<{ t: number }> => () => <Suda {...p} />;

export const S45_ILK = sahne({ b: '34', zoom: [1.12, 1.22], origin: [540, 1200], X: SudaC({ goz: 'sok', agiz: 'kocaman', kas: 'kalkik' }), p: { t: 'ICY WATER', at: -0.4, size: 140, renk: '#9FD4FF', y: 680 } });
const S2 = sahne({ b: '34', zoom: [1.3, 1.42], origin: [540, 1150], shake: 'gasp', X: SudaC({ goz: 'sikis', agiz: 'kocaman', kas: 'kalkik' }), XD: R('1:00'), p: { t: '1 MINUTE', size: 140, y: 680 }, e: { t: 'GASP!', at: 'gasp', y: 830, size: 100, renk: '#FF6B5A' } });
const S3 = sahne({ b: '34', zoom: [1.2, 1.3], origin: [540, 1150], X: SudaC({ goz: 'yari', agiz: 'o', kas: 'duz', egim: -25, kolSol: [100, 10], kolSag: [100, 10] }), XD: R('1:00'), p: { t: "DON'T PANIC", size: 120, y: 680, renk: '#7CE38B' }, e: { t: 'FLOAT', at: 'Float', y: 830, size: 110, renk: '#7CE38B' } });
const S4 = sahne({ b: '34', zoom: [1.05, 1.15], karart: 0.45, tint: ['#FF4A3A', 0.15], X: SudaC({ goz: 'sikis', agiz: 'acik' }), XD: R('1:00', '#FF6B5A'), p: { t: 'DEADLIEST MINUTE', at: 'drown', size: 100, renk: '#FF6B5A', y: 680 } });
const S5 = sahne({ b: '34', zoom: [1.15, 1.25], origin: [540, 1150], tint: ['#3A8BFF', 0.25], zerre: '#DDF1FF', X: SudaC({ goz: 'yari', agiz: 'eksi', kolSol: [40, 10], kolSag: [40, 10] }), XD: R('10:00', '#FF8A3D'), p: { t: '10 MINUTES', size: 130, renk: '#FF8A3D', y: 680 }, e: { t: 'ARMS + LEGS NUMB', at: 'numb.', y: 830, size: 80 } });
const Cik: React.FC<{ t: number }> = ({ t }) => (
  <g opacity={pop(t, 0.1)}>
    <Ok x={600} y={1150} L={260} r={-30} renk="#7CE38B" s={1.2} />
  </g>
);
const S6 = sahne({ b: '34', zoom: [1.1, 1.2], origin: [540, 1150], X: (props) => (
  <g>
    <Suda goz="acik" agiz="duz" kolSag={[160, -20]} />
    <Cik {...props} />
  </g>
), XD: R('10:00', '#FF8A3D'), p: { t: 'GET OUT NOW', at: 'get', size: 120, renk: '#7CE38B', y: 680 } });
const S7 = sahne({ b: '34', zoom: [1.15, 1.3], origin: [540, 1150], X: () => <Suda goz="kapali" agiz="duz" egim={-20} kolSol={[30, 10]} kolSag={[30, 10]} />, XD: R('1:00:00', '#FF4A3A'), tint: ['#0B0D16', 0.3], p: { t: '1 HOUR', size: 150, renk: '#FF4A3A', y: 680 }, e: { t: 'PASS OUT', at: 'pass', y: 830, size: 100 } });
const S8 = sahne({ b: '34', zoom: [1.05, 1.12], karart: 0.45, X: SudaC({ goz: 'sok', agiz: 'kocaman' }), ustu: { t: 'THE COLD', w: 640, at: 'cold' }, e: { t: "IT'S THE PANIC", at: 'panic.', y: 860, size: 100, renk: '#FF6B5A' } });
const S9 = sahne({ b: '34', zoom: [1.3, 1.42], origin: [540, 1150], X: SudaC({ goz: 'yari', agiz: 'sirit', kas: 'kalkik' }), p: { t: 'SWIM OR FLOAT?', size: 110, y: 680 } });

const short = makeShort({
  kod: 's45',
  logoYok: true,
  words: WORDS,
  voiceLen: 26.5,
  tail: 0.55,
  baslik: ['ICY WATER', '1-10-1'],
  plan: [
    { w: 'You', C: S45_ILK },
    { w: 'One', C: S2 },
    { w: "Don't", C: S3 },
    { w: 'Many', C: S4 },
    { w: 'Ten', C: S5 },
    { w: 'Use', C: S6 },
    { w: 'One#2', C: S7 },
    { w: 'So', C: S8 },
    { w: 'Would', C: S9 },
    { w: '@END', C: S45_ILK },
  ],
  cues: [
    ['impact', 'You', 0.1, 0.14],
    ['whoosh', 'gasp', 0, 0.14],
    ['pop', 'Float', 0, 0.15],
    ['alarm', 'drown', 0, 0.08],
    ['glass', 'numb.', 0, 0.12],
    ['whoosh', 'get', 0, 0.12],
    ['drone', 'One#2', 0, 0.12],
    ['impact', 'panic.', 0, 0.16],
    ['pop', 'Would', 0.05, 0.2],
  ],
  muzik: ['music-dark', 0.07],
});

export const S45 = short.Comp;
export const S45_FRAMES = short.frames;
