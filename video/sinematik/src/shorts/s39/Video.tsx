/**
 * S-39 "Why the elevator close door button doesn't work". 8 Ara 2026.
 * Kaynak: NYT 2016 "Pushing that crosswalk/elevator button? It may do nothing"; ABD'de 1990 ADA sonrası kapı açık kalma süresi
 * zorunluluğu, birçok asansörde kapı kapat düğmesi yalnızca itfaiye (anahtarlı) modunda çalışır. Başka ülkelerde çoğunlukla çalışır.
 * Arka planlar: b30 asansör içi, b31 düğme paneli (Nano Banana 2.1).
 */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { clamp, INK } from '../../kit';
import { makeShort, pop } from '../ortak';
import { Etiket, Onay } from '../parca';
import { sahne, Kart, Yazi } from '../seri/kit';
import { Anahtar, Dugme, Kask } from '../seri/parcalar';
import raw from './words.json';

const WORDS = raw as Word[];

const Basan: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const b = Math.max(0, Math.sin(f / 2.2));
  return <Dugme x={800} y={1080} s={1.1} bas={b} isik={b > 0.6 ? 0.3 : 0} />;
};
const cz = { x: 380, y: 1820, s: 1.35, bakis: [1, -0.2] as [number, number] };

export const S39_ILK = sahne({ b: '30', zoom: [1.12, 1.22], origin: [600, 1100], cz: { ...cz, goz: 'sikis', agiz: 'eksi', kas: 'catik', kolSag: [100, 20] }, X: Basan, p: { t: 'CLOSE DOOR!', at: -0.4, renk: '#FF6B5A' } });
const S2 = sahne({ b: '31', zoom: [1.3, 1.45], origin: [540, 1000], karart: 0.2, XD: ({ t }) => <Dugme x={540} y={1050} s={2.2} bas={Math.max(0, Math.sin(t * 20))} />, p: { t: 'NOTHING.', y: 640 } });
const S3 = sahne({ b: '30', zoom: [1.25, 1.35], origin: [450, 1100], cz: { ...cz, goz: 'yari', agiz: 'duz', kas: 'kalkik', kolSag: [12, 10], kolSol: [40, 120] }, p: { t: 'BROKEN?', renk: '#FFD54A' } });
const S4 = sahne({ b: '30', zoom: [1.1, 1.16], origin: [540, 1100], karart: 0.25, shake: 0.05, cz: { ...cz, goz: 'sok', agiz: 'o', kas: 'kalkik' }, ustu: { t: 'BROKEN', w: 600 }, carpi: 0.12 });
/** Kesik kablo: düğmenin arkasında bağlı olmayan tel. */
const Kablo: React.FC<{ t: number }> = ({ t }) => {
  const u = interpolate(t, [0.1, 0.8], [0, 1], clamp);
  return (
    <g>
      <Dugme x={420} y={1050} s={1.5} />
      <path d={`M560 1050 C 640 1050 660 ${1150 + u * 40} 720 ${1180 + u * 60}`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={`M560 1050 C 640 1050 660 ${1150 + u * 40} 720 ${1180 + u * 60}`} stroke="#E8434F" strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M860 1240 C 920 1240 960 1200 1040 1200" stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M860 1240 C 920 1240 960 1200 1040 1200" stroke="#E8434F" strokeWidth={16} fill="none" strokeLinecap="round" />
      <g opacity={u}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${760 + i * 22} ${1200 + i * 8} l14 -24 l10 18 l14 -26`} stroke="#FFD54A" strokeWidth={6} fill="none" />
        ))}
      </g>
    </g>
  );
};
const S5 = sahne({ b: '31', zoom: [1.05, 1.12], karart: 0.55, bulanik: true, panel: true, X: Kablo, p: { t: 'NOT CONNECTED', at: 'connected.', size: 100, renk: '#FF6B5A', y: 700 } });
/** Kapı açık kalıyor, yavaş yürüyen Çizgi. */
const S6 = sahne({ b: '30', zoom: [1.0, 1.1], origin: [540, 1100], cz: { x: 540, y: 1820, s: 1.3, goz: 'acik', agiz: 'gulus', bacak: 14 }, p: { t: '1990 LAW', y: 640, renk: '#9FD4FF' }, e: { t: 'DOORS STAY OPEN', at: 'doors', y: 780, size: 80 } });
const Itfaiye: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <g transform={`translate(0 ${interpolate(t, [0, 0.3], [-400, 0], clamp)})`}>
      <Kask x={540} y={1000} s={1.3} />
    </g>
    <g opacity={t > 0.5 ? 1 : 0} transform={`translate(0 ${interpolate(t, [0.5, 0.9], [200, 0], clamp)})`}>
      <Anahtar x={420} y={1300} s={1.2} r={-10} />
    </g>
  </g>
);
const S7 = sahne({ b: '31', zoom: [1.05, 1.15], karart: 0.5, bulanik: true, X: Itfaiye, p: { t: 'FIREFIGHTERS ONLY', at: 'firefighters,', size: 92, renk: '#FF6B5A', y: 660 } });
const Ulkeler: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(540 1100) scale(${pop(t, 0.05)})`}>
    <Kart x={0} y={0} w={720} h={380}>
      <Yazi y={-70} size={64}>OTHER COUNTRIES</Yazi>
      <g transform="translate(-170 70)">
        <Dugme x={0} y={0} s={0.7} isik={1} />
      </g>
      <g transform="translate(150 70) scale(0.8)">
        <Onay x={0} y={0} />
      </g>
    </Kart>
  </g>
);
const S8 = sahne({ b: '30', zoom: [1.05, 1.12], karart: 0.45, bulanik: true, XD: Ulkeler, p: { t: 'IT WORKS', at: 'works.', y: 760, renk: '#7CE38B' } });
const S9 = sahne({ b: '30', zoom: [1.3, 1.42], origin: [450, 1100], cz: { ...cz, goz: 'yari', agiz: 'sirit', kas: 'kalkik', kolSag: [80, 40] }, X: () => <Dugme x={800} y={1080} s={1.1} />, p: { t: 'STILL PRESS IT?', size: 104 } });

const short = makeShort({
  kod: 's39',
  logoYok: true,
  words: WORDS,
  voiceLen: 24.15,
  tail: 0.55,
  baslik: ['CLOSE DOOR', 'BUTTON'],
  plan: [
    { w: 'You', C: S39_ILK },
    { w: 'Nothing.', C: S2 },
    { w: 'Is', C: S3 },
    { w: 'Wrong.', C: S4 },
    { w: 'In', C: S5 },
    { w: 'Since', C: S6 },
    { w: 'So', C: S7 },
    { w: 'In#2', C: S8 },
    { w: 'Will', C: S9 },
    { w: '@END', C: S39_ILK },
  ],
  cues: [
    ['click', 'You', 0.1, 0.25],
    ['click', 'Nothing.', 0, 0.25],
    ['buzz', 'broken?', 0, 0.1],
    ['impact', 'Wrong.', 0, 0.18],
    ['glass', 'connected.', 0, 0.12],
    ['gavel', 'Since', 0, 0.2],
    ['alarm', 'firefighters,', 0, 0.08],
    ['ding', 'works.', 0, 0.15],
    ['pop', 'Will', 0.05, 0.2],
  ],
  muzik: ['music-happy', 0.06],
});

export const S39 = short.Comp;
export const S39_FRAMES = short.frames;
