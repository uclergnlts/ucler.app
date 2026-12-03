/**
 * S-37 "Why McDonald's ice cream machines always break". Seri A (Why/How) denemesi, 3 Ara 2026.
 * Kaynak: Taylor C602 gece ısıl işlem döngüsü (karışımı ısıtıp bakteriyi öldürür, yavaş soğutur, ~4 saate kadar);
 * bir adım hata verirse makine kilitlenir, kod teknisyen içindir (WSJ 2021, Wired 2021; ABD Telif Ofisi 2024 tamir istisnası).
 * Arka planlar: b22 tezgâh, b23 makine yakın, b24 gece mutfak (Nano Banana 2.1).
 */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { clamp, INK } from '../../kit';
import { ap, Cizgi, lerp, makeShort, pop, useAt, useTt, Zerre } from '../ortak';
import { Carpi, Etiket } from '../parca';
import { Arka, Duz, Panel, Patla, Sahne, Ustu } from '../yb/ortak-yb';
import raw from './words.json';

const WORDS = raw as Word[];

/** Boş külah (elde). */
const Kulah: React.FC<{ s?: number; r?: number; dolu?: number }> = ({ s = 1, r = 0, dolu = 0 }) => (
  <g transform={`rotate(${r}) scale(${s})`}>
    {dolu > 0 && (
      <g transform={`scale(${dolu})`}>
        <path d="M-46 -70 q-10 -50 46 -70 q56 20 46 70 z" fill="#FFF4DC" stroke={INK} strokeWidth={6} />
      </g>
    )}
    <path d="M-48 -70 L0 70 L48 -70 Z" fill="#E7A84E" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-30 -40 L20 -10 M-20 -66 L36 -30 M30 -40 L-20 -10 M20 -66 L-36 -30" stroke="#B8752A" strokeWidth={5} />
  </g>
);

/** Makinenin üstündeki "OUT OF ORDER" kartı. */
const Bozuk: React.FC<{ x: number; y: number; s?: number; sall?: number }> = ({ x, y, s = 1, sall = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${-6 + Math.sin(f / 5) * sall}) scale(${s})`}>
      <path d="M-40 -70 L0 -110 L40 -70" stroke="#C9D2E3" strokeWidth={5} fill="none" />
      <rect x={-130} y={-70} width={260} height={110} rx={10} fill="#FFF4DC" stroke={INK} strokeWidth={8} />
      <text y={-22} textAnchor="middle" fontFamily="Manrope Duz" fontWeight={800} fontSize={38} fill="#E8434F">OUT OF</text>
      <text y={24} textAnchor="middle" fontFamily="Manrope Duz" fontWeight={800} fontSize={38} fill="#E8434F">ORDER</text>
    </g>
  );
};

/** Tezgâh önünde müşteri Çizgi, boş külahla. */
const Tezgah: React.FC<{ goz?: 'acik' | 'sok' | 'yari' | 'sikis' | 'mutlu'; agiz?: 'o' | 'acik' | 'duz' | 'eksi' | 'sirit' | 'kocaman'; kas?: 'duz' | 'kalkik' | 'catik' | 'uzgun'; sall?: number }> = ({
  goz = 'acik', agiz = 'eksi', kas = 'uzgun', sall = 1,
}) => (
  <>
    <Arka b="22" />
    <Bozuk x={665} y={720} s={1.1} sall={sall} />
    <Cizgi x={360} y={1820} s={1.35} goz={goz} agiz={agiz} kas={kas} bakis={[1, -0.4]} kolSag={[40, 70]} elSag={<Kulah s={1.1} r={-20} />} />
  </>
);

/** 1 · The ice cream machine is broken. */
export const S37_ILK: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.12, 1.24]} origin={[560, 1050]} shakeAt={[0.05]} shake={10}>
      <Tezgah />
      <Patla t={t} at={-0.4} y={600} size={140} renk="#FF6B5A">
        BROKEN
      </Patla>
    </Sahne>
  );
};

/** 2 · Again. (takvimde çarpılar) */
const S2: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.3, 1.42]} origin={[560, 1050]}>
      <Tezgah goz="yari" agiz="duz" kas="catik" sall={3} />
      <Duz>
        <g transform="translate(790 1180)">
          <rect x={-170} y={-150} width={340} height={300} rx={20} fill="#FFF4DC" stroke={INK} strokeWidth={10} />
          <rect x={-170} y={-150} width={340} height={64} rx={20} fill="#E8434F" stroke={INK} strokeWidth={10} />
          {Array.from({ length: 12 }, (_, i) => {
            const x = -120 + (i % 4) * 80;
            const y = -40 + Math.floor(i / 4) * 70;
            const p = pop(t, 0.05 + i * 0.07, 0.2);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${p * 0.22})`} opacity={p > 0 ? 1 : 0}>
                <Carpi x={0} y={0} />
              </g>
            );
          })}
        </g>
      </Duz>
      <Patla t={t} at={0.05} y={640} size={150}>
        AGAIN.
      </Patla>
    </Sahne>
  );
};

/** 3 · Lazy workers? */
const S3: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.05, 1.12]} origin={[665, 900]}>
      <Arka b="22" />
      <Cizgi x={830} y={1820} s={1.3} goz="yari" agiz="sirit" kas="kalkik" renk="#E8434F" golge bakis={[-1, 0]} kolSol={[150, 10]} kolSag={[160, -10]} egim={-6} />
      <Zerre n={8} color="#C9D2E3" x={720} y={900} w={260} h={300} o={0.5} r={6} />
      <g opacity={ap(t, 0.1)}>
        <Etiket x={860} y={960} size={90} renk="#C9D2E3">
          Zzz
        </Etiket>
      </g>
      <Patla t={t} at={0} y={640} size={120} renk="#FFD54A">
        LAZY WORKERS?
      </Patla>
    </Sahne>
  );
};

/** 4 · Wrong. */
const S4: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.12, 1.18]} origin={[665, 900]} shakeAt={[0.05]}>
      <Arka b="22" karart={0.2} />
      <Cizgi x={830} y={1820} s={1.3} goz="sok" agiz="o" kas="kalkik" renk="#E8434F" golge bakis={[-1, -0.2]} kolSol={[40, 40]} kolSag={[40, 40]} />
      <Ustu t={t} at={0.05} y={660} w={860} size={110}>
        LAZY WORKERS
      </Ustu>
      <Duz>
        <g transform={`translate(540 980) scale(${pop(t, 0.12)})`}>
          <Carpi x={0} y={0} s={0.8} />
        </g>
      </Duz>
    </Sahne>
  );
};

/** Saat: akrep/yelkovan. h = saat (0..12). */
const Saat: React.FC<{ x: number; y: number; s?: number; h: number }> = ({ x, y, s = 1, h }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={150} fill="#FFF4DC" stroke={INK} strokeWidth={12} />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d="M0 -128 V-110" stroke={INK} strokeWidth={i % 3 ? 6 : 12} strokeLinecap="round" transform={`rotate(${i * 30})`} />
    ))}
    <path d="M0 0 V-70" stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${h * 30})`} />
    <path d="M0 0 V-112" stroke="#E8434F" strokeWidth={9} strokeLinecap="round" transform={`rotate(${h * 360})`} />
    <circle r={12} fill={INK} />
  </g>
);

/** 5 · Every night, the machine... (kapalı restoran, makine parlıyor) */
const S5: React.FC = () => {
  const t = useTt();
  const f = useCurrentFrame();
  return (
    <Sahne zoom={[1.0, 1.22]} odak={[720, 900]} ekran={[540, 1000]}>
      <Arka b="24" />
      <ellipse cx={720} cy={840} rx={150} ry={200} fill="#FF8A3D" opacity={0.18 + 0.1 * Math.sin(f / 4)} style={{ mixBlendMode: 'screen' }} />
      <Patla t={t} at={0.05} y={620} size={120} renk="#C9B8FF">
        EVERY NIGHT
      </Patla>
    </Sahne>
  );
};

/** Termometre (v: 0..1 dolum, renk). */
const Termo: React.FC<{ x: number; y: number; v: number; renk: string; s?: number }> = ({ x, y, v, renk, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-40} y={-360} width={80} height={380} rx={40} fill="#FFF4DC" stroke={INK} strokeWidth={10} />
    <rect x={-20} y={-340 + 340 * (1 - v)} width={40} height={340 * v + 20} rx={20} fill={renk} />
    <circle cy={40} r={70} fill={renk} stroke={INK} strokeWidth={10} />
  </g>
);

/** Bakteri lekeleri; ol: 0..1 ölüm. */
const Bakteri: React.FC<{ ol: number }> = ({ ol }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const x = 300 + ((i * 173) % 520);
        const y = 1180 + ((i * 97) % 300);
        const p = Math.max(0, 1 - Math.max(0, ol * 9 - i) );
        return (
          <g key={i} transform={`translate(${x + Math.sin(f / 5 + i) * 10} ${y}) scale(${0.6 + 0.4 * p})`} opacity={p}>
            <ellipse rx={40} ry={26} fill="#7CD66A" stroke={INK} strokeWidth={6} />
            <circle cx={-12} cy={-4} r={6} fill={INK} />
            <circle cx={12} cy={-4} r={6} fill={INK} />
            <path d="M-46 0 l-20 -10 M46 0 l20 -10 M0 -26 v-18" stroke={INK} strokeWidth={5} />
          </g>
        );
      })}
    </>
  );
};

/** 6 · heats the mix to kill bacteria */
const S6: React.FC = () => {
  const t = useTt();
  const k = useAt('kill');
  return (
    <Sahne zoom={[1.05, 1.15]} origin={[540, 900]}>
      <Arka b="23" />
      <rect x={-100} y={-100} width={1300} height={2200} fill="#FF5A2A" opacity={interpolate(t, [0, 1.2], [0, 0.22], clamp)} style={{ mixBlendMode: 'screen' }} />
      <Termo x={880} y={1100} v={interpolate(t, [0, 1.0], [0.25, 0.95], clamp)} renk="#FF5A3A" s={0.9} />
      <Bakteri ol={interpolate(t, [k, k + 0.9], [0, 1], clamp)} />
      <g opacity={ap(t, 0.15)}>
        <Etiket x={880} y={700} size={90} renk="#FF8A5A">
          66°C
        </Etiket>
      </g>
      <Patla t={t} at={0.05} y={1700} size={110} renk="#FF8A5A">
        HEAT
      </Patla>
    </Sahne>
  );
};

/** 7 · then cools it slowly */
const S7: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.15, 1.05]} origin={[540, 900]}>
      <Arka b="23" />
      <rect x={-100} y={-100} width={1300} height={2200} fill="#3A8BFF" opacity={interpolate(t, [0, 1.0], [0, 0.25], clamp)} style={{ mixBlendMode: 'screen' }} />
      <Termo x={880} y={1100} v={interpolate(t, [0, 1.4], [0.95, 0.2], clamp)} renk="#4AA8FF" s={0.9} />
      <Zerre n={24} color="#DDF1FF" o={0.5} r={5} />
      <g opacity={ap(t, 0.15)}>
        <Etiket x={880} y={700} size={90} renk="#9FD4FF">
          4°C
        </Etiket>
      </g>
      <Patla t={t} at={0.05} y={1700} size={110} renk="#9FD4FF">
        COOL
      </Patla>
    </Sahne>
  );
};

/** 8 · That takes up to four hours. */
const S8: React.FC = () => {
  const t = useTt();
  const h = interpolate(t, [0, 1.6], [0, 4], { ...clamp });
  return (
    <Sahne zoom={[1.1, 1.2]} origin={[540, 1000]}>
      <Arka b="24" bulanik karart={0.45} />
      <Saat x={540} y={1060} s={1.7 * pop(t, 0)} h={h} />
      <Patla t={t} at={useAt('four')} y={640} size={150}>
        4 HOURS
      </Patla>
    </Sahne>
  );
};

/** Makine ekranı (yakın çekim b23, ekran ~520,434). */
const Ekran: React.FC<{ yazi: string; renk?: string; yanip?: boolean }> = ({ yazi, renk = '#FF4A3A', yanip = true }) => {
  const f = useCurrentFrame();
  const on = !yanip || f % 16 < 10;
  return (
    <g>
      <rect x={350} y={392} width={370} height={130} rx={12} fill="#1A0D12" />
      {on && (
        <text x={535} y={485} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={84} fill={renk}>
          {yazi}
        </text>
      )}
      {on && <rect x={350} y={392} width={370} height={130} rx={12} fill={renk} opacity={0.12} />}
    </g>
  );
};

/** Asma kilit. */
const Kilit: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-70 -40 v-60 a70 70 0 0 1 140 0 v60" stroke="#C9D2E3" strokeWidth={30} fill="none" />
    <path d="M-70 -40 v-60 a70 70 0 0 1 140 0 v60" stroke={INK} strokeWidth={8} fill="none" />
    <rect x={-120} y={-50} width={240} height={200} rx={26} fill="#FFD54A" stroke={INK} strokeWidth={12} />
    <circle cy={30} r={24} fill={INK} />
    <rect x={-8} y={30} width={16} height={60} fill={INK} />
  </g>
);

/** 9 · If one step fails, it locks itself */
const S9: React.FC = () => {
  const t = useTt();
  const lk = useAt('locks');
  return (
    <Sahne zoom={[1.5, 1.6]} odak={[535, 457]} ekran={[540, 1000]} shakeAt={[lk]} shake={14}>
      <Arka b="23" />
      <Ekran yazi="ERR 47" />
      <g transform={`translate(0 ${interpolate(t, [lk, lk + 0.25], [-500, 0], clamp)})`} opacity={t >= lk ? 1 : 0}>
        <Kilit x={535} y={680} s={0.55} />
      </g>
      <Patla t={t} at={lk} y={790} size={120} renk="#FF6B5A">
        LOCKED
      </Patla>
    </Sahne>
  );
};

/** İngiliz anahtarı. */
const Anahtar: React.FC<{ s?: number; r?: number }> = ({ s = 1, r = 0 }) => (
  <g transform={`rotate(${r}) scale(${s})`}>
    <rect x={-14} y={-10} width={28} height={150} rx={12} fill="#C9D2E3" stroke={INK} strokeWidth={6} />
    <path d="M-40 -60 a45 45 0 1 0 80 0 l-16 0 l0 30 l-48 0 l0 -30 z" fill="#C9D2E3" stroke={INK} strokeWidth={6} />
  </g>
);

/** 10 · and only a technician can read the error code. */
const S10: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.3, 1.4]} odak={[535, 457]} ekran={[540, 820]}>
      <Arka b="23" />
      <Ekran yazi="ERR 47" yanip={false} />
      <Duz>
        <g transform={`translate(540 1180) scale(${1.25 * pop(t, 0.1)})`}>
          <rect x={-330} y={-110} width={660} height={220} rx={30} fill="#FFF4DC" stroke={INK} strokeWidth={12} />
          <g transform="translate(-230 0)">
            <Anahtar s={0.9} r={30} />
          </g>
          <text x={60} y={-12} textAnchor="middle" fontFamily="Manrope Duz" fontWeight={800} fontSize={62} fill={INK}>TECHNICIAN</text>
          <text x={60} y={62} textAnchor="middle" fontFamily="Manrope Duz" fontWeight={800} fontSize={62} fill="#E8434F">ONLY</text>
        </g>
      </Duz>
    </Sahne>
  );
};

/** 11 · So the workers can't fix it, even if they want to. */
const S11: React.FC = () => {
  const t = useTt();
  const f = useCurrentFrame();
  const it = Math.sin(f / 3) * 8;
  return (
    <Sahne zoom={[1.1, 1.22]} origin={[665, 1000]}>
      <Arka b="22" />
      <Bozuk x={665} y={720} s={1.1} sall={2} />
      <Cizgi x={830 + it} y={1820} s={1.3} goz="sikis" agiz="eksi" kas="uzgun" renk="#E8434F" golge bakis={[-1, -0.5]} kolSol={[150, 30]} kolSag={[100, 40]} egim={-8} />
      <Patla t={t} at={useAt("can't")} y={600} size={120} renk="#FF6B5A">
        CAN'T FIX IT
      </Patla>
    </Sahne>
  );
};

/** 12 · Did you blame the workers? */
const S12: React.FC = () => {
  const t = useTt();
  return (
    <Sahne zoom={[1.32, 1.44]} origin={[420, 1150]}>
      <Tezgah goz="yari" agiz="sirit" kas="kalkik" />
      <Patla t={t} at={0.05} y={640} size={104}>
        BLAME THEM?
      </Patla>
    </Sahne>
  );
};

const short = makeShort({
  kod: 's37',
  logoYok: true,
  words: WORDS,
  voiceLen: 23.25,
  tail: 0.55,
  baslik: ['ICE CREAM', 'MACHINE'],
  plan: [
    { w: 'The', C: S37_ILK },
    { w: 'Again.', C: S2 },
    { w: 'Lazy', C: S3 },
    { w: 'Wrong.', C: S4 },
    { w: 'Every', C: S5 },
    { w: 'heats', C: S6 },
    { w: 'then', C: S7 },
    { w: 'That', C: S8 },
    { w: 'If', C: S9 },
    { w: 'and', C: S10 },
    { w: 'So', C: S11 },
    { w: 'Did', C: S12 },
    { w: '@END', C: S37_ILK },
  ],
  cues: [
    ['impact', 'The', 0, 0.14],
    ['buzz', 'Again.', 0, 0.12],
    ['pop', 'Lazy', 0, 0.16],
    ['impact', 'Wrong.', 0, 0.18],
    ['whoosh', 'Every', 0, 0.12],
    ['riser', 'heats', 0, 0.1],
    ['glass', 'cools', 0, 0.1],
    ['tick', 'That', 0, 0.2],
    ['alarm', 'fails,', 0, 0.08],
    ['lock', 'locks', 0, 0.25],
    ['click', 'technician', 0, 0.2],
    ['buzz', "can't", 0, 0.1],
    ['pop', 'Did', 0.05, 0.2],
  ],
  muzik: ['music-happy', 0.06],
});

export const S37 = short.Comp;
export const S37_FRAMES = short.frames;
export const S37_WORDS = WORDS;
