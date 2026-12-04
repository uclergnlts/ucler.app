/**
 * S-32 "Why does a balloon shrink in the freezer?". Haftalık konu Short'u (1. hafta: Gazlar ve kinetik teori).
 * Fizik: sabit basınçta hacim kelvin sıcaklığıyla orantılı (Charles). 25 °C = 298 K -> −18 °C = 255 K, 255/298 = 0,86:
 * hacim yaklaşık %14 küçülür. Kinetik teori: soğuyan tanecikler yavaşlar, çepere daha seyrek ve daha zayıf çarpar.
 * Lastik basıncı da soğukta düşer (yaklaşık her 5,6 °C için 1 psi; araç lastiği bilgisi, NHTSA).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { INK } from '../../kit';
import { ap, Cizgi, lerp, makeShort, pop, useAt, useTt, Zerre } from '../ortak';
import { Carpi, Etiket, Onay, rnd } from '../parca';
import { Arka, Duz, Panel, Patla, Sahne, Ustu } from '../yb/ortak-yb';
import raw from './words.json';

const WORDS = raw as Word[];
const KIRMIZI = '#FF4F5E';
const BUZ = '#9FD8FF';

/** Balon. b: büyüklük (1 = tam şişkin), buruk: buruşukluk (0..1). */
export const Balon: React.FC<{ x: number; y: number; s?: number; b?: number; buruk?: number; renk?: string }> = ({ x, y, s = 1, b = 1, buruk = 0, renk = KIRMIZI }) => {
  const f = useCurrentFrame();
  const sal = Math.sin(f / 14) * 3;
  const rx = 150 * b;
  const ry = 180 * b * (1 - buruk * 0.12);
  return (
    <g transform={`translate(${x} ${y}) rotate(${sal}) scale(${s})`}>
      <path d={`M0 ${ry - 8} q-6 60 14 120 q20 60 -10 140`} stroke="#E9E2D0" strokeWidth={5} fill="none" />
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={renk} stroke={INK} strokeWidth={10} />
      <path d={`M-16 ${ry - 4} l16 26 l16 -26 z`} fill={renk} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <ellipse cx={-rx * 0.38} cy={-ry * 0.42} rx={rx * 0.16} ry={ry * 0.24} fill="#fff" opacity={0.45} transform={`rotate(-24 ${-rx * 0.38} ${-ry * 0.42})`} />
      {buruk > 0 && (
        <g opacity={buruk} stroke="#9E2433" strokeWidth={7} fill="none" strokeLinecap="round">
          <path d={`M${-rx * 0.6} ${ry * 0.1} q${rx * 0.3} ${-ry * 0.12} ${rx * 0.5} ${ry * 0.05}`} />
          <path d={`M${rx * 0.1} ${ry * 0.45} q${rx * 0.25} ${-ry * 0.1} ${rx * 0.45} ${ry * 0.04}`} />
          <path d={`M${rx * 0.2} ${-ry * 0.5} q${rx * 0.2} ${ry * 0.12} ${rx * 0.4} ${ry * 0.02}`} />
          <path d={`M${-rx * 0.3} ${ry * 0.6} q${rx * 0.15} ${-ry * 0.1} ${rx * 0.3} 0`} />
        </g>
      )}
    </g>
  );
};

/** Mutfakta Çizgi elinde balonla (b07 arka planı). */
const Mutfak: React.FC<{ b?: number; buruk?: number; goz?: 'acik' | 'sok' | 'yari' | 'mutlu'; agiz?: 'o' | 'acik' | 'sirit' | 'gulus' | 'duz' }> = ({ b = 1, buruk = 0, goz = 'sok', agiz = 'o' }) => (
  <>
    <Arka b="07" />
    <Cizgi x={420} y={1820} s={1.45} goz={goz} agiz={agiz} bakis={[1, -0.6]} kolSag={[40, 40]} kolSol={[12, 10]} />
    <Balon x={756} y={860 + (1 - b) * 189} s={1.05} b={b} buruk={buruk} />
  </>
);

/** Tek bir taneciğin kutu içindeki konumu: üçgen dalga ile duvarlardan sekme. faz = birikmiş "hız-zaman". */
const tri = (u: number) => {
  const m = ((u % 2) + 2) % 2;
  return m < 1 ? m : 2 - m;
};

/** Birikmiş faz: hız çarpanı v0'dan v1'e [a, a+d] aralığında geçer. */
const faz = (t: number, v0: number, v1: number, a: number, d: number) => {
  if (t <= a) return v0 * t;
  if (t >= a + d) return v0 * a + ((v0 + v1) / 2) * d + v1 * (t - a - d);
  const u = (t - a) / d;
  return v0 * a + (v0 * u + ((v1 - v0) * u * u) / 2) * d;
};

/** Balonun içi: lastik çeperli kutu, uçuşan tanecikler, çepere çarpınca parlama. */
const Ic: React.FC<{ t: number; v0?: number; v1?: number; a?: number; d?: number; soguk?: number; n?: number; okVar?: number }> = ({ t, v0 = 1, v1 = 1, a = 0, d = 1, soguk = 0, n = 26, okVar = 0 }) => {
  const X = 140;
  const Y = 640;
  const W = 800;
  const H = 820;
  const p = faz(t, v0, v1, a, d);
  const v = t < a ? v0 : t > a + d ? v1 : lerp(v0, v1, (t - a) / d);
  const renk = soguk > 0.5 ? BUZ : '#FFB25C';
  return (
    <g>
      <rect x={X - 30} y={Y - 30} width={W + 60} height={H + 60} rx={70} fill={KIRMIZI} stroke={INK} strokeWidth={12} />
      <rect x={X} y={Y} width={W} height={H} rx={44} fill="#1A1430" />
      <rect x={X} y={Y} width={W} height={H} rx={44} fill={BUZ} opacity={soguk * 0.12} />
      {Array.from({ length: n }, (_, i) => {
        const vx = 0.55 + rnd(i + 1) * 0.6;
        const vy = 0.5 + rnd(i + 50) * 0.6;
        const ux = tri(rnd(i + 100) * 2 + p * vx * 1.6);
        const uy = tri(rnd(i + 200) * 2 + p * vy * 1.6);
        const cx = X + 30 + ux * (W - 60);
        const cy = Y + 30 + uy * (H - 60);
        const kenar = Math.min(ux, 1 - ux, uy, 1 - uy);
        const vur = kenar < 0.03 ? (1 - kenar / 0.03) * v : 0;
        return (
          <g key={i}>
            {vur > 0.05 && <circle cx={cx} cy={cy} r={34 + 30 * v} fill="#FFE14A" opacity={vur * 0.55} />}
            <circle cx={cx} cy={cy} r={20} fill={renk} stroke={INK} strokeWidth={5} />
          </g>
        );
      })}
      {okVar > 0 && (
        <g opacity={okVar}>
          {[0, 1, 2, 3].map((k) => {
            const L = lerp(30, 120, v);
            return (
              <g key={k} transform={`rotate(${k * 90} 540 ${Y + H / 2})`}>
                <path d={`M540 ${Y + 20} v${-L}`} stroke={INK} strokeWidth={34} strokeLinecap="round" />
                <path d={`M540 ${Y + 20} v${-L}`} stroke="#FFD54A" strokeWidth={18} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/** Basınç göstergesi. a: 0 (düşük) .. 1 (yüksek). */
const Gosterge: React.FC<{ x: number; y: number; s?: number; a: number; yazi?: string }> = ({ x, y, s = 1, a, yazi }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={170} fill="#F1E9D8" stroke={INK} strokeWidth={14} />
    <path d="M-120 60 A136 136 0 1 1 120 60" fill="none" stroke="#D8CDB6" strokeWidth={22} />
    <path d="M-120 60 A136 136 0 0 1 -136 -10" fill="none" stroke={KIRMIZI} strokeWidth={22} />
    <path d="M0 0 L0 -130" stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${lerp(-125, 125, a)})`} />
    <circle r={18} fill={INK} />
    {yazi && (
      <text y={120} textAnchor="middle" fontFamily="Manrope Duz" fontWeight={800} fontSize={44} fill={INK}>
        {yazi}
      </text>
    )}
  </g>
);

/** Dondurucu kapağı açık: buz kristalleri ve soğuk buhar (kodla). */
const Dondurucu: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={90} y={380} width={900} height={1300} rx={50} fill="#DDEFFC" stroke={INK} strokeWidth={14} />
      <rect x={140} y={440} width={800} height={1180} rx={30} fill="#A9D4F2" />
      {[0, 1, 2].map((k) => (
        <rect key={k} x={140} y={760 + k * 300} width={800} height={18} fill="#7FB4DC" />
      ))}
      {Array.from({ length: 22 }, (_, i) => {
        const x = 160 + rnd(i + 7) * 760;
        const y = 460 + rnd(i + 70) * 1140;
        return <path key={i} d={`M${x} ${y - 16} v32 M${x - 14} ${y - 8} l28 16 M${x - 14} ${y + 8} l28 -16`} stroke="#fff" strokeWidth={5} opacity={0.5 + 0.4 * Math.sin(f / 7 + i)} strokeLinecap="round" />;
      })}
      {Array.from({ length: 6 }, (_, i) => {
        const u = ((t * 0.5 + i / 6) % 1);
        return <ellipse key={i} cx={200 + i * 130 + Math.sin(u * 6 + i) * 40} cy={lerp(1500, 520, u)} rx={110} ry={50} fill="#fff" opacity={0.18 * Math.sin(u * Math.PI)} />;
      })}
    </g>
  );
};

/** 1 · Your balloon didn't leak. (kanca: buruşuk balon, büyük soru) */
export const S32_ILK: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.25, 1.34]} origin={[640, 1000]}>
      <Mutfak b={0.82} buruk={1} />
      <Patla t={t} at={0} y={520} size={150} renk={KIRMIZI}>
        LEAKED?
      </Patla>
    </Sahne>
  );
};

/** 2 · It got cold. */
const S2: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.34, 1.4]} origin={[640, 1000]}>
      <Mutfak b={0.82} buruk={1} goz="yari" agiz="duz" />
      <Ustu t={t} at={0.02} y={540} w={640} size={130}>
        LEAKED
      </Ustu>
      <Duz>
        <g transform={`translate(880 420) scale(${pop(t, 0.02)})`}>
          <Carpi x={0} y={0} s={0.45} />
        </g>
      </Duz>
      <Patla t={t} at={useAt('cold.')} y={1780} size={170} renk={BUZ} r={3}>
        COLD
      </Patla>
    </Sahne>
  );
};

/** 3 · Inside are billions of air particles */
const S3: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.0, 1.08]}>
      <Arka b="07" bulanik karart={0.6} />
      <g opacity={ap(t, 0, 0.3)} transform={`translate(540 1010) scale(${lerp(0.3, 1, ap(t, 0, 0.5))}) translate(-540 -1010)`}>
        <Ic t={t} v0={1.2} v1={1.2} />
      </g>
      <g opacity={ap(t, useAt('billions'))}>
        <Etiket x={540} y={560} size={90} renk="#F1E9D8">
          BILLIONS
        </Etiket>
      </g>
    </Sahne>
  );
};

/** 3b · racing around */
const S3b: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.08, 1.16]}>
      <Arka b="07" bulanik karart={0.6} />
      <Ic t={t + 1.6} v0={1.3} v1={1.3} />
      <Zerre n={12} color="#FFE2A8" o={0.25} />
    </Sahne>
  );
};

/** 4 · at five hundred meters per second. */
const S4: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.16, 1.22]}>
      <Arka b="07" bulanik karart={0.6} />
      <Ic t={t + 3.6} v0={1.3} v1={1.3} />
      <Duz>
        <g transform={`translate(540 1680) scale(${pop(t, 0)})`}>
          <rect x={-330} y={-100} width={660} height={140} rx={30} fill="#FFD54A" stroke={INK} strokeWidth={10} />
          <text y={10} textAnchor="middle" fontFamily="Manrope Duz" fontWeight={800} fontSize={100} fill={INK}>
            500 m/s
          </text>
        </g>
      </Duz>
    </Sahne>
  );
};

/** 5 · Cold slows them down. (dondurucu, tanecikler yavaşlar) */
const S5: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.0, 1.06]}>
      <Arka b="07" karart={0.4} />
      <Dondurucu t={t} />
      <g transform="translate(540 1030) scale(0.78) translate(-540 -1010)">
        <Ic t={t + 5} v0={1.3} v1={0.45} a={0.5} d={0.9} soguk={ap(t, 0.4, 0.6)} />
      </g>
      <g opacity={ap(t, useAt('slows'))}>
        <Etiket x={540} y={1690} size={120} renk={BUZ}>
          −18 °C
        </Etiket>
      </g>
    </Sahne>
  );
};

/** 6 · Slower particles hit the rubber less often */
const S6: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.3, 1.36]} odak={[540, 700]} ekran={[540, 900]}>
      <Arka b="07" bulanik karart={0.7} />
      <Ic t={t + 7} v0={0.45} v1={0.45} soguk={1} n={18} />
      <Duz>
        <g opacity={ap(t, useAt('less'))}>
          <Etiket x={540} y={1680} size={110} renk={BUZ}>
            LESS OFTEN
          </Etiket>
        </g>
      </Duz>
    </Sahne>
  );
};

/** 6b · and less hard. (darbe okları kısalır) */
const S6b: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.0, 1.05]}>
      <Arka b="07" bulanik karart={0.7} />
      <Ic t={t + 9} v0={1.2} v1={0.45} a={0} d={0.5} soguk={1} n={18} okVar={1} />
      <Duz>
        <g opacity={ap(t, 0.05)}>
          <Etiket x={540} y={1680} size={110} renk={BUZ}>
            LESS HARD
          </Etiket>
        </g>
      </Duz>
    </Sahne>
  );
};

/** 7 · So the push from inside drops */
const S7: React.FC = () => {
  const t = useTt();
  const d = useAt('drops,');
  return (
    <Sahne zoom={[1.05, 1.12]}>
      <Arka b="07" bulanik karart={0.65} />
      <Panel x={170} y={560} w={740} h={860} />
      <Gosterge x={540} y={990} s={1.5} a={lerp(0.62, 0.3, ap(t, d - 0.3, 0.9))} yazi="PRESSURE" />
    </Sahne>
  );
};

/** 8 · and the balloon shrinks. */
const S8: React.FC = () => {
  const t = useTt();
  const s = useAt('shrinks.');
  const u = ap(t, s - 0.2, 0.8);
  return (
    <Sahne zoom={[1.0, 1.04]}>
      <Arka b="07" karart={0.4} />
      <Dondurucu t={t} />
      <g opacity={0.5}>
        <ellipse cx={540} cy={960} rx={330} ry={396} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="22 18" />
      </g>
      <Balon x={540} y={960} s={2.2} b={lerp(1, 0.86, u)} buruk={u} />
    </Sahne>
  );
};

/** 9 · About fourteen percent. */
const S9: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.06, 1.12]}>
      <Arka b="07" karart={0.4} />
      <Dondurucu t={t + 2} />
      <g opacity={0.5}>
        <ellipse cx={540} cy={1040} rx={330} ry={396} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="22 18" />
      </g>
      <Balon x={540} y={1040} s={2.2} b={0.86} buruk={1} />
      <Patla t={t} at={useAt('fourteen')} y={1700} size={200} renk="#FFD54A">
        −14%
      </Patla>
    </Sahne>
  );
};

/** 10 · Same air. No leak. */
const S10: React.FC = () => {
  const t = useTt();
  const n = useAt('No');
  return (
    <Sahne zoom={[1.3, 1.36]} origin={[640, 1000]}>
      <Mutfak b={0.86} buruk={1} goz="yari" agiz="sirit" />
      <Patla t={t} at={0.02} y={500} size={130} renk="#F1E9D8">
        SAME AIR
      </Patla>
      <Duz>
        <g transform={`translate(540 680) scale(${pop(t, n)})`}>
          <Onay x={0} y={0} s={0.6} />
        </g>
      </Duz>
    </Sahne>
  );
};

/** 11 · Warm it up, and it comes right back. */
const S11: React.FC = () => {
  const t = useTt();
  const u = ap(t, useAt('comes') - 0.2, 1.0);
  return (
    <Sahne zoom={[1.25, 1.2]} origin={[640, 1000]}>
      <Mutfak b={lerp(0.86, 1, u)} buruk={1 - u} goz={u > 0.6 ? 'mutlu' : 'acik'} agiz={u > 0.6 ? 'gulus' : 'o'} />
      <g opacity={ap(t, 0.05) * (1 - u * 0.6)}>
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${640 + k * 60} 1260 q-20 -40 0 -80 q20 -40 0 -80`} stroke="#FFB25C" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.7} transform={`translate(0 ${-((t * 60 + k * 30) % 60)})`} />
        ))}
      </g>
      <Patla t={t} at={useAt('back.')} y={540} size={130} renk="#FFB25C">
        BACK!
      </Patla>
    </Sahne>
  );
};

/** Araba lastiği yakın çekim. */
const Lastik: React.FC<{ x: number; y: number; s?: number; bas?: number }> = ({ x, y, s = 1, bas = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={250} rx={300} ry={40} fill="#000" opacity={0.35} />
    <path d={`M-260 0 a260 ${260 - bas * 30} 0 1 1 520 0 a260 ${260} 0 0 1 -520 0 z`} fill="#1B1E2A" stroke={INK} strokeWidth={10} transform={`scale(1 ${1 - bas * 0.06}) translate(0 ${bas * 14})`} />
    <circle r={150} fill="#9AA3B8" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 5 }, (_, i) => (
      <circle key={i} cx={Math.cos((i * 2 * Math.PI) / 5) * 80} cy={Math.sin((i * 2 * Math.PI) / 5) * 80} r={18} fill="#6D7488" stroke={INK} strokeWidth={6} />
    ))}
    <circle r={40} fill="#C9D2E3" stroke={INK} strokeWidth={8} />
  </g>
);

/** 12 · So in winter, does your car tire */
const S12: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.1, 1.2]} origin={[540, 1300]}>
      <Arka b="20" />
      <Zerre n={40} color="#FFFFFF" o={0.5} r={4} />
      <Lastik x={540} y={1330} s={1.2} bas={ap(t, 0.4, 1.2)} />
    </Sahne>
  );
};

/** 12b · really lose air? */
const S12b: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.25, 1.32]} origin={[540, 1300]}>
      <Arka b="20" karart={0.2} />
      <Zerre n={40} color="#FFFFFF" o={0.5} r={4} />
      <Lastik x={540} y={1330} s={1.2} bas={1} />
      <Gosterge x={540} y={880} s={0.9} a={lerp(0.55, 0.25, ap(t, 0.1, 0.8))} yazi="PSI" />
      <Patla t={t} at={useAt('lose')} y={560} size={130} renk={BUZ}>
        LOSE AIR?
      </Patla>
    </Sahne>
  );
};

const short = makeShort({
  kod: 's32',
  logoYok: true,
  words: WORDS,
  voiceLen: 29.68,
  tail: 0.55,
  baslik: ['WHY DO BALLOONS', 'SHRINK IN COLD'],
  plan: [
    { w: 'Your', C: S32_ILK },
    { w: 'It', C: S2 },
    { w: 'Inside', C: S3 },
    { w: 'racing', C: S3b },
    { w: 'five', C: S4 },
    { w: 'Cold', C: S5 },
    { w: 'Slower', C: S6 },
    { w: 'and', C: S6b },
    { w: 'So', C: S7 },
    { w: 'and#2', C: S8 },
    { w: 'About', C: S9 },
    { w: 'Same', C: S10 },
    { w: 'Warm', C: S11 },
    { w: 'So#2', C: S12 },
    { w: 'really', C: S12b },
    { w: '@END', C: S32_ILK },
  ],
  cues: [
    ['pop', 'Your', 0, 0.2],
    ['impact', 'It', 0, 0.14],
    ['whoosh', 'Inside', 0, 0.14],
    ['riser', 'racing', 0, 0.06],
    ['ding', 'five', 0, 0.14],
    ['drone', 'Cold', 0, 0.12],
    ['knock', 'hit', 0, 0.12],
    ['knock', 'hard.', 0, 0.1],
    ['tick', 'drops,', 0, 0.14],
    ['whoosh', 'shrinks.', 0, 0.12],
    ['impact', 'fourteen', 0, 0.14],
    ['ding', 'No', 0, 0.16],
    ['pop', 'back.', 0, 0.2],
    ['whoosh', 'So#2', 0, 0.12],
    ['buzz', 'lose', 0, 0.06],
  ],
  muzik: ['music-happy', 0.06],
});

export const S32 = short.Comp;
export const S32_FRAMES = short.frames;
export const S32_WORDS = WORDS;
