/**
 * S-38 "Space without a suit: 1 s vs 15 s vs 1 min". Seri B (karşılaştırma) denemesi, 3 Ara 2026.
 * Kaynak: NASA "Ask an Astrophysicist: human body in a vacuum" (patlamaz, nefes tutulursa akciğer yırtılır,
 * tükürük kaynar, deri şişer ama tutar, ~10-15 sn bilinç), 1965 NASA vakum odası kazası (~14 sn bilinç),
 * köpek deneyleri: ~90 sn içinde basınç verilirse kurtuluyor.
 * Arka planlar: b25 hava kilidi, b26 açık uzay, b27 istasyon içi, b29 açık uzay 2 (Nano Banana 2.1).
 */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { clamp, INK } from '../../kit';
import { ap, Cizgi, lerp, makeShort, pop, useAt, useTt, Zerre } from '../ortak';
import { Etiket } from '../parca';
import { Arka, Duz, Panel, Patla, Sahne, Ustu } from '../yb/ortak-yb';
import raw from './words.json';

const WORDS = raw as Word[];

/** Sağ üstte sayaç rozeti. */
const Sayac: React.FC<{ v: string; renk?: string; t: number }> = ({ v, renk = '#FFD54A', t }) => (
  <Duz>
    <g transform={`translate(860 460) scale(${0.85 * pop(t, 0, 0.25)})`}>
      <rect x={-150} y={-62} width={300} height={124} rx={62} fill="#0E1022" stroke={renk} strokeWidth={8} />
      <circle cx={-96} cy={0} r={18} fill={renk} />
      <text x={22} y={26} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={74} fill={renk}>
        {v}
      </text>
    </g>
  </Duz>
);

/** Uzayda süzülen Çizgi (gölgesiz, yavaş döner). */
const Suzulen: React.FC<{ x?: number; y?: number; s?: number; goz?: 'acik' | 'sok' | 'kapali' | 'yari' | 'sikis'; agiz?: 'o' | 'acik' | 'kocaman' | 'eksi' | 'duz' | 'sirit'; sis?: number; r0?: number }> = ({
  x = 540, y = 1200, s = 1.2, goz = 'sok', agiz = 'o', sis = 1, r0 = -8,
}) => {
  const f = useCurrentFrame();
  const r = r0 + Math.sin(f / 22) * 6;
  const dy = Math.sin(f / 17) * 14;
  return (
    <g transform={`translate(${x} ${y + dy}) rotate(${r}) scale(${sis}) translate(0 360)`}>
      <Cizgi x={0} y={0} s={s} goz={goz} agiz={agiz} kas="kalkik" kolSol={[110, 30]} kolSag={[120, 20]} bacak={12} golge={false} nefes={false} />
    </g>
  );
};

/** 1 · One second in space without a suit. */
export const S38_ILK: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.15, 1.25]} origin={[540, 1000]}>
      <Arka b="26" />
      <Suzulen />
      <Sayac v="0:01" t={t} />
      <Patla t={t} at={-0.4} y={650} size={130}>
        1 SECOND
      </Patla>
    </Sahne>
  );
};

/** 2 · You don't explode. */
const S2: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.3, 1.4]} origin={[540, 1000]}>
      <Arka b="26" />
      <Suzulen goz="acik" agiz="o" />
      <Sayac v="0:02" t={t} />
      <Ustu t={t} at={useAt('explode.')} y={720} w={640} size={120}>
        EXPLODE
      </Ustu>
    </Sahne>
  );
};

/** Akciğerler; sis: şişme 0..1, yirt: kırmızı çatlak. */
const Akciger: React.FC<{ sis: number; yirt?: number }> = ({ sis, yirt = 0 }) => {
  const s = 1 + sis * 0.25;
  return (
    <g>
      <path d="M540 740 v130 M540 860 l-90 70 M540 860 l90 70" stroke="#F1E9D8" strokeWidth={26} strokeLinecap="round" fill="none" />
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${540 + k * 170} 1100) scale(${k * s} ${s})`}>
          <path d="M-40 -230 q-130 20 -130 220 q0 150 90 190 q80 20 90 -80 z" fill="#FF8A9A" stroke={INK} strokeWidth={12} />
          {yirt > 0 && <path d="M-110 -60 l30 30 l-24 26 l34 30" stroke="#E8434F" strokeWidth={14} fill="none" opacity={yirt} strokeLinecap="round" />}
        </g>
      ))}
    </g>
  );
};

/** 3 · But breathe out, or your lungs burst. */
const S3: React.FC = () => {
  const t = useTt();
  const f = useCurrentFrame();
  const b = useAt('burst.');
  const out = interpolate(t, [0.2, 1.2], [0, 1], clamp);
  return (
    <Sahne zoom={[1.05, 1.12]} shakeAt={[b]} shake={16}>
      <Arka b="26" bulanik karart={0.55} />
      <Panel x={110} y={560} w={860} h={1000} />
      <Akciger sis={t < b ? interpolate(t, [0, b], [0.6, 1], clamp) : 1} yirt={ap(t, b, 0.15)} />
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M${470 + i * 35} ${640 - ((f * 6 + i * 40) % 160)} q10 -20 0 -40`} stroke="#DDF1FF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={out * (t < b ? 1 : 0.4)} />
      ))}
      <g opacity={ap(t, 0.1)}>
        <Etiket x={540} y={680} size={96} renk="#9FD4FF">
          BREATHE OUT
        </Etiket>
      </g>
      <Sayac v="0:03" t={t} />
    </Sahne>
  );
};

/** 4 · Your spit starts to boil. (yakın yüz, ağızda kabarcıklar) */
const S4: React.FC = () => {
  const t = useTt();
  const f = useCurrentFrame();
  return (
    <Sahne zoom={[1.7, 1.85]} origin={[540, 900]}>
      <Arka b="26" />
      <Suzulen goz="sok" agiz="acik" r0={0} />
      <g>
        {Array.from({ length: 10 }, (_, i) => {
          const u = ((f / 30) * 1.2 + i / 10) % 1;
          return <circle key={i} cx={540 + Math.sin(i * 2.3) * 26} cy={985 - u * 120} r={5 + (i % 3) * 4} fill="none" stroke="#DDF1FF" strokeWidth={3} opacity={(1 - u) * ap(t, 0.2)} />;
        })}
      </g>
      <Patla t={t} at={useAt('boil.')} y={1300} size={110} renk="#9FD4FF">
        SPIT BOILS
      </Patla>
      <Sayac v="0:05" t={t} />
    </Sahne>
  );
};

/** 5 · Fifteen seconds. */
const S5: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.0, 1.1]} origin={[540, 1000]} shakeAt={[0.05]} shake={8}>
      <Arka b="29" />
      <Suzulen goz="yari" agiz="o" r0={-20} />
      <Sayac v="0:15" t={t} renk="#FF8A3D" />
      <Patla t={t} at={0} y={650} size={130} renk="#FF8A3D">
        15 SECONDS
      </Patla>
    </Sahne>
  );
};

/** 6 · Your skin swells, but it holds. */
const S6: React.FC = () => {
  const t = useTt();
  const sis = interpolate(t, [0, 0.8], [1, 1.22], clamp);
  return (
    <Sahne zoom={[1.4, 1.5]} origin={[540, 1000]}>
      <Arka b="29" />
      <Suzulen goz="sikis" agiz="eksi" sis={sis} r0={-20} />
      <Sayac v="0:16" t={t} renk="#FF8A3D" />
      <Patla t={t} at={0.1} y={650} size={120} renk="#FF8A3D">
        SWELLS
      </Patla>
      <g opacity={ap(t, useAt('holds.'))}>
        <Duz>
          <Etiket x={540} y={780} size={90} renk="#7CE38B">
            BUT HOLDS
          </Etiket>
        </Duz>
      </g>
    </Sahne>
  );
};

/** 7 · And you black out. */
const S7: React.FC = () => {
  const t = useTt();
  const k = interpolate(t, [0.3, 0.9], [0, 0.82], clamp);
  return (
    <Sahne zoom={[1.2, 1.35]} origin={[540, 1000]} vignette={1}>
      <Arka b="29" />
      <Suzulen goz={t > 0.5 ? 'kapali' : 'yari'} agiz="duz" r0={-35} />
      <rect x={-200} y={-200} width={1480} height={2320} fill="#000" opacity={k} />
      <Sayac v="0:15" t={t} renk="#FF8A3D" />
      <Patla t={t} at={0.35} y={650} size={120} renk="#F1E9D8">
        BLACK OUT
      </Patla>
    </Sahne>
  );
};

/** 8 · Your blood has no oxygen left. (alyuvarlar kırmızıdan koyu mora) */
const S8: React.FC = () => {
  const t = useTt();
  const f = useCurrentFrame();
  const u = interpolate(t, [0.2, 1.2], [0, 1], clamp);
  const renk = (i: number) => `rgb(${Math.round(lerp(232, 90, u))},${Math.round(lerp(67, 60, u))},${Math.round(lerp(79, 140, u))})`;
  return (
    <Sahne zoom={[1.05, 1.12]}>
      <Arka b="29" bulanik karart={0.6} />
      <Panel x={110} y={600} w={860} h={900} />
      {Array.from({ length: 14 }, (_, i) => {
        const x = 200 + ((i * 211 + f * 4) % 700);
        const y = 760 + ((i * 131) % 560);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 40})`}>
            <ellipse rx={56} ry={40} fill={renk(i)} stroke={INK} strokeWidth={8} />
            <ellipse rx={24} ry={14} fill="#000" opacity={0.18} />
          </g>
        );
      })}
      <Patla t={t} at={useAt('oxygen')} y={650} size={110} renk="#C9B8FF">
        O₂ = 0
      </Patla>
      <Sayac v="0:20" t={t} renk="#FF8A3D" />
    </Sahne>
  );
};

/** Kalp (atım). */
const Kalp: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 60 C-140 -30 -90 -150 0 -80 C90 -150 140 -30 0 60 Z" transform="scale(2)" fill="#E8434F" stroke={INK} strokeWidth={6} />
  </g>
);

/** 9 · One minute. Your heart still beats. */
const S9: React.FC = () => {
  const t = useTt();
  const f = useCurrentFrame();
  const beat = 1 + Math.max(0, Math.sin(f / 4)) * 0.12 * ap(t, useAt('beats.') - 0.3);
  return (
    <Sahne zoom={[1.1, 1.2]} origin={[540, 1000]}>
      <Arka b="29" karart={0.5} />
      <Suzulen goz="kapali" agiz="duz" r0={-40} />
      <g opacity={ap(t, useAt('heart'))}>
        <Kalp x={540} y={1180} s={beat * 1.1} />
      </g>
      <Sayac v="1:00" t={t} renk="#FF5A5A" />
      <Patla t={t} at={0} y={650} size={130} renk="#FF6B5A">
        1 MINUTE
      </Patla>
    </Sahne>
  );
};

/** 10 · Pulled back inside now, you could live. */
const S10: React.FC = () => {
  const t = useTt();
  const u = interpolate(t, [0, 0.9], [0, 1], { ...clamp });
  return (
    <Sahne zoom={[1.0, 1.12]} origin={[670, 1000]}>
      <Arka b="27" />
      <g transform={`translate(${lerp(-200, 0, u)} 0)`}>
        <g transform="translate(670 1150) rotate(-70) translate(0 360)">
          <Cizgi x={0} y={0} s={1.0} goz={t > 1.2 ? 'yari' : 'kapali'} agiz="o" kolSol={[150, 10]} kolSag={[160, 0]} golge={false} nefes />
        </g>
      </g>
      <Sayac v="1:05" t={t} renk="#7CE38B" />
      <Patla t={t} at={useAt('live.')} y={700} size={110} renk="#7CE38B">
        YOU LIVE
      </Patla>
    </Sahne>
  );
};

/** 11 · Ninety seconds, it's too late. */
const S11: React.FC = () => {
  const t = useTt();
  const f = useCurrentFrame();
  const L = useAt('late.');
  const x0 = 180;
  const pts = Array.from({ length: 72 }, (_, i) => {
    const x = x0 + i * 10;
    const ph = (i + f * 2) % 36;
    const tepe = t < L && ph > 16 && ph < 20 ? (ph === 18 ? -180 : 60) : 0;
    return `${x},${1100 + tepe}`;
  }).join(' ');
  return (
    <Sahne zoom={[1.05, 1.12]} shakeAt={[0.05]} shake={10}>
      <Arka b="29" bulanik karart={0.7} />
      <Panel x={110} y={760} w={860} h={640} />
      <polyline points={pts} stroke={t < L ? '#7CE38B' : '#FF4A3A'} strokeWidth={10} fill="none" strokeLinejoin="round" />
      <Sayac v="1:30" t={t} renk="#FF4A3A" />
      <Patla t={t} at={0} y={680} size={130} renk="#FF4A3A">
        90 SECONDS
      </Patla>
      <g opacity={ap(t, L)}>
        <Duz>
          <Etiket x={540} y={1330} size={90} renk="#FF4A3A">
            TOO LATE
          </Etiket>
        </Duz>
      </g>
    </Sahne>
  );
};

/** 12 · Would you last fifteen seconds? */
const S12: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.35, 1.45]} origin={[540, 1000]}>
      <Arka b="26" />
      <Suzulen goz="yari" agiz="sirit" />
      <Sayac v="0:15" t={t} />
      <Patla t={t} at={0.05} y={650} size={110}>
        WOULD YOU LAST?
      </Patla>
    </Sahne>
  );
};

const short = makeShort({
  kod: 's38',
  logoYok: true,
  words: WORDS,
  voiceLen: 25.85,
  tail: 0.55,
  baslik: ['SPACE WITHOUT', 'A SUIT'],
  plan: [
    { w: 'One', C: S38_ILK },
    { w: 'You', C: S2 },
    { w: 'But', C: S3 },
    { w: 'Your', C: S4 },
    { w: 'Fifteen', C: S5 },
    { w: 'Your#2', C: S6 },
    { w: 'And', C: S7 },
    { w: 'Your#3', C: S8 },
    { w: 'One#2', C: S9 },
    { w: 'Pulled', C: S10 },
    { w: 'Ninety', C: S11 },
    { w: 'Would', C: S12 },
    { w: '@END', C: S38_ILK },
  ],
  cues: [
    ['whoosh', 'One', 0, 0.14],
    ['pop', 'explode.', 0, 0.18],
    ['impact', 'burst.', 0, 0.16],
    ['glass', 'boil.', 0, 0.12],
    ['tick', 'Fifteen', 0, 0.2],
    ['buzz', 'swells,', 0, 0.1],
    ['whoosh', 'black', 0, 0.12],
    ['drone', 'oxygen', 0, 0.12],
    ['knock', 'heart', 0.3, 0.25],
    ['whoosh', 'Pulled', 0, 0.14],
    ['alarm', 'Ninety', 0, 0.08],
    ['pop', 'Would', 0.05, 0.2],
  ],
  muzik: ['music-dark', 0.07],
});

export const S38 = short.Comp;
export const S38_FRAMES = short.frames;
export const S38_WORDS = WORDS;
