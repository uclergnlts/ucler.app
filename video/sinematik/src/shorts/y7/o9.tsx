/**
 * O-9 "One cut, and you're already crying." — tam animasyon (22 Ara 2026).
 * Bilim (basitleştirilmiş): kesim hücreleri bozar, alliinaz + sülfoksitler buluşur, ikinci enzim uçucu gaz yapar
 * (syn-propanetial-S-oksit; ekranda adı yazılmaz), gözdeki sinirleri uyarır, gözyaşı yıkar.
 * Yardımcılar: keskin bıçak daha az hücre ezer, soğuk soğan tepkimeyi/buharlaşmayı yavaşlatır, gözlük bariyer.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { FPS, OFF } from '../ortak';
import { Cizgi } from './cizgi7';
import { BicakD, GozlukD, SoganD, Tahta } from './esya7';
import { MutfakCan } from './fon7';
import { ik, lin, Poz, yumusat } from '../sessiz/kit';
import { KREM, r1, SARI } from '../y7sb/parcalar';
import { Etiket7, GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, Sunucu7, tepe, Toz, Vurgu, Zemin } from './ortak7';
import { AcilisVurgu, donarak, Kedi } from './kedi7';
import WORDS from './o9-words.json';

const words = WORDS as Word[];
const SES = 23.6;
export const Y7_O9_FRAMES = 25 * FPS;

const C = { geri: 0.45, mutfak: 0.75, hucre: 2.4, gaz: 6.5, goz: 9.9, sor: 14.6, kiyas: 16.5, soguk: 19.2, gozluk: 21.0, cikar: 23.4 };

const CZ = { x: 230, y: 1878, s: 1.6 };
const kol = (tx: number, ty: number, side: 1 | -1) => ik(CZ.x, CZ.y, CZ.s, tx, ty, side);
const TAHTA: [number, number] = [620, 1300];
const DUZ: [number, number] = [12, 10];
const GOZ = (x: number, y: number, s: number): [number, number][] => [[x - 28 * s, y - 548 * s], [x + 28 * s, y - 548 * s]];
const MAVI = '#7CC8FF';

/** Gözyaşı: damla ya da fıskiye. g: 0 yok, 0-1 damla, >1 fıskiye. */
const Gozyasi: React.FC<{ x: number; y: number; s: number; t: number; g: number; b?: number }> = ({ x, y, s: s0, t, g, b = 1 }) => {
  const s = s0 * b;
  return (
  <g>
    {GOZ(x, y, s0).map(([ex, ey], k) => {
      const yon = k === 0 ? -1 : 1;
      if (g <= 1) {
        return Array.from({ length: 2 }, (_, i) => {
          const ph = (t * 0.9 + i * 0.5 + k * 0.3) % 1;
          return <path key={`${k}${i}`} d={`M${ex} ${ey + 14 * s + ph * 120 * s} q${8 * s} ${12 * s} 0 ${18 * s} q${-8 * s} ${-6 * s} 0 ${-18 * s}`} fill={MAVI} stroke={INK} strokeWidth={2} opacity={g * (1 - ph)} />;
        });
      }
      const guc = Math.min(1, g - 1);
      return Array.from({ length: 14 }, (_, i) => {
        const ph = (t * 1.6 + i / 14) % 1;
        const vx = yon * (260 + 60 * Math.sin(i)) * s * guc;
        const vy = -360 * s * guc;
        const px = ex + vx * ph;
        const py = ey + vy * ph + 900 * s * ph * ph * guc;
        const r = (7 + 4 * r1(i + k * 20)) * s, yn = (Math.atan2(vy + 1800 * s * ph * guc, vx) * 180) / Math.PI;
        return <g key={`${k}${i}`} transform={`translate(${px} ${py}) rotate(${yn})`} opacity={0.97 - ph * 0.4}><path d={`M${-r * 2.1} 0 Q${-r * 0.4} ${-r * 1.05} ${r * 0.4} ${-r * 0.9} A${r * 0.95} ${r * 0.9} 0 0 1 ${r * 0.4} ${r * 0.9} Q${-r * 0.4} ${r * 1.05} ${-r * 2.1} 0 Z`} fill={MAVI} stroke={INK} strokeWidth={0.9 * s} strokeLinejoin="round" /><ellipse cx={r * 0.25} cy={-r * 0.35} rx={r * 0.35} ry={r * 0.2} fill="#fff" /></g>;
      });
    })}
  </g>
  );
};
const Gozluk: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y - 548 * s})`}><GozlukD s={s} /></g>
);

/** Soğan (bütün, yarım, doğranmış). */
const Sogan: React.FC<{ x: number; y: number; kes: number; s?: number; buz?: number }> = ({ x, y, kes, s = 1, buz = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <SoganD kes={kes} buz={buz} />
  </g>
);

/* ---------- mutfak ---------- */
const cizgiPoz = (P: number): Poz => {
  const b: Poz = { x: CZ.x, y: CZ.y, s: CZ.s, goz: 'acik', agiz: 'eksi', kas: 'uzgun', bakis: [1, 0.6], golge: true, nefes: true, kolSag: DUZ, kolSol: DUZ };
  const dogra = (t: number, hiz = 7) => kol(TAHTA[0] - 120, 1130 + 40 * Math.max(0, Math.sin(t * hiz)), 1);
  if (P < C.hucre) return { ...b, kolSag: dogra(P), kolSol: kol(TAHTA[0] - 200, 1200, 1), goz: 'sikis', agiz: 'eksi' };
  // gözlükle mutlu doğrar, sonra gözlüğü çıkarır
  const cik = io(lin(P, C.cikar, C.cikar + 0.35));
  const kolSol: [number, number] = kolKaris(kol(TAHTA[0] - 200, 1200, 1), kol(CZ.x - 130, CZ.y - 548 * CZ.s, -1), tepe(P, C.cikar - 0.1, C.cikar + 0.15, C.cikar + 0.45, C.cikar + 0.7));
  return { ...b, goz: P > C.cikar + 0.5 ? 'sikis' : 'mutlu', agiz: P > C.cikar + 0.5 ? 'eksi' : 'sirit', kas: P > C.cikar + 0.5 ? 'uzgun' : 'kalkik',
    kolSag: kolKaris(dogra(P, 9), DUZ, cik * 0), kolSol, bas: Math.sin(P * 4.5) * 3 * (1 - cik) };
};
const cizgiPozY = yumusat(cizgiPoz, 0);

const Mutfak: React.FC<{ T: number; P?: number; fiskiye?: boolean }> = ({ T, P, fiskiye }) => {
  const t = P ?? T;
  const p = cizgiPozY(t);
  const gozluk = t >= C.gozluk && t < C.cikar + 0.3;
  const cek = io(lin(t, C.cikar + 0.08, C.cikar + 0.3)); // gözlük yüzden yana çekilir, sonra elde kalır
  const yas = fiskiye ? 1.8 : t < C.hucre ? 0.9 : t > C.cikar + 0.5 ? lin(t, C.cikar + 0.5, 24.8) * 1.6 : 0;
  return (
    <Sahne ad="y7/mw-mutfak" u={lin(T, 0, 25)} ox={520} oy={1100}>
      <MutfakCan t={T} />
      <Toz t={T} x0={80} x1={1000} y0={260} y1={1300} />
      <rect x={533} y={800} width={324} height={336} rx={18} fill="#2A2036" opacity={0.6} />
      <g transform={`translate(${TAHTA[0]} ${TAHTA[1]}) scale(1.1)`}><Tahta w={320} /></g>
      <Sogan x={TAHTA[0] + 20} y={TAHTA[1] - 100} kes={1} s={0.8} />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${TAHTA[0] - 120 + i * 22} ${TAHTA[1] - 26} q8 -14 16 0`} stroke="#F4EAD0" strokeWidth={8} fill="none" />)}
      {/* her vuruşta sıçrayan soğan parçaları ve özsu */}
      {Array.from({ length: 12 }, (_, i) => { const ph = (t * 1.3 + r1(i + 210)) % 1, a = -Math.PI * (0.2 + 0.6 * r1(i + 211)), v = 130 + r1(i + 212) * 120, x = TAHTA[0] + 10 + Math.cos(a) * v * ph, y = TAHTA[1] - 60 + Math.sin(a) * v * ph + 190 * ph * ph; return i % 3 ? <path key={`p${i}`} d="M-9 3 Q0 -9 9 3" stroke={i % 2 ? '#FFFDF2' : '#CFE0A0'} strokeWidth={6} fill="none" strokeLinecap="round" transform={`translate(${x} ${y}) rotate(${ph * 400})`} opacity={1 - ph} /> : <circle key={`p${i}`} cx={x} cy={y} r={4.5} fill="#E8FFD8" stroke="#8FB060" strokeWidth={1.5} opacity={1 - ph} />; })}
      {/* kedi mikrodalganın üstünde: Çizgi'yle ağlar, gözlük sırası gelince o da takar */}
      <Kedi x={700} y={742} t={T} s={0.95} hal={yas > 0.5 ? 'aglar' : gozluk ? 'mutlu' : 'otur'} gozluk={t >= C.gozluk} bakis={[-0.5, 0.9]} />
      {/* yükselen gaz */}
      {Array.from({ length: 6 }, (_, i) => {
        const ph = (t * 0.5 + i / 6) % 1;
        return <circle key={i} cx={TAHTA[0] - 20 + Math.sin(t * 2 + i) * 40 - ph * 200} cy={TAHTA[1] - 120 - ph * 380} r={8} fill={SARI} opacity={gozluk ? 0.25 : 0.55 * Math.sin(ph * Math.PI)} />;
      })}
      <Zemin />
      <ellipse cx={p.x} cy={CZ.y + 6} rx={150} ry={22} fill="#000" opacity={0.35} />
      <Cizgi {...p} elSol={t >= C.cikar + 0.3 ? <Gozluk x={0} y={548} s={0.9} /> : undefined} elSag={<g transform="rotate(-60)"><BicakD /></g>} />
      {gozluk && <Gozluk x={p.x - 130 * cek} y={p.y} s={CZ.s} />}
      {yas > 0 && <Gozyasi x={p.x} y={p.y} s={CZ.s} t={T} g={yas} />}
    </Sahne>
  );
};

/* ---------- sunucu (gözü yaşlı) ---------- */
const Sunucu: React.FC<{ T: number; hedef: [number, number]; vur?: number[]; iyi?: boolean }> = ({ T, hedef, vur, iyi }) => (
  <Sunucu7 T={T} hedef={hedef} vur={vur} goz={iyi ? 'mutlu' : 'yari'} agiz={iyi ? 'sirit' : undefined} kas={iyi ? 'kalkik' : 'uzgun'} ek={(x, y, s) => iyi ? null : <Gozyasi x={x} y={y} s={s} t={T} g={0.9} />} />
);
const Enzim: React.FC<{ x: number; y: number; r: number; t: number; yon?: number }> = ({ x, y, r, t, yon = 0 }) => {
  const a = 0.16 + 0.42 * Math.abs(Math.sin(t * 9));
  return (
    <g transform={`translate(${x} ${y}) rotate(${yon})`}>
      <path d={`M0 0 L${Math.cos(a) * r} ${-Math.sin(a) * r} A${r} ${r} 0 1 0 ${Math.cos(a) * r} ${Math.sin(a) * r} Z`} fill="#2FBF70" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={`M${-r * 0.72} ${-r * 0.2} A${r * 0.76} ${r * 0.76} 0 0 1 ${-r * 0.2} ${-r * 0.74}`} stroke="#B8FFD0" strokeWidth={r * 0.13} fill="none" strokeLinecap="round" /><circle cx={-r * 0.45} cy={r * 0.4} r={r * 0.1} fill="#1A7A48" /><circle cx={-r * 0.12} cy={r * 0.62} r={r * 0.08} fill="#1A7A48" />
      <circle cx={0} cy={-r * 0.5} r={r * 0.17} fill="#fff" /><circle cx={r * 0.05} cy={-r * 0.5} r={r * 0.08} fill={INK} />
    </g>
  );
};
const Molekul: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${t * 90}) scale(${s})`}>
    <path d="M0 0 L34 -12 M0 0 L-30 16" stroke={INK} strokeWidth={13} /><circle r={26} fill={SARI} stroke={INK} strokeWidth={5} /><circle cx={34} cy={-12} r={17} fill="#FF8A3A" stroke={INK} strokeWidth={5} /><circle cx={-30} cy={16} r={14} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={-8} cy={-9} r={7} fill="#fff" opacity={0.8} />
  </g>
);

/* ---------- hücreler: bıçak iki sütunun ortasından geçer ---------- */
const Hucre: React.FC<{ T: number }> = ({ T }) => {
  const ilerle = lin(T, 2.75, 3.7);
  const uc = 330 + 1000 * io(ilerle); // bıçak ucunun y'si
  const W = 400, H = 262, y0 = 400;
  const karisim = io(lin(T, 5.25, 6.2));
  return (
    <Sahne ad="y7/sogan-hucre" u={lin(T, C.hucre, C.gaz)} ox={500} oy={800} karart={0.5} sars={T > 2.9 && T < 3.7 ? 5 : 0}>
      <defs>
        <radialGradient id="o9-h" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#FFFBE0" /><stop offset="0.7" stopColor="#F2E2A8" /><stop offset="1" stopColor="#D9B070" /></radialGradient>
        <radialGradient id="o9-m" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#F0E0FF" /><stop offset="1" stopColor="#B48AE8" /></radialGradient>
        <radialGradient id="o9-y" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#E4FFE8" /><stop offset="1" stopColor="#8ADFA8" /></radialGradient>
      </defs>
      <Toz t={T} renk="#FFF4B0" />
      {Array.from({ length: 6 }, (_, i) => {
        const c = i % 2, r = Math.floor(i / 2);
        const yon = c ? 1 : -1;
        const my = y0 + r * (H + 26) + H / 2;
        const kir = ob(lin(uc, my - 60, my + 130));
        const mx = 500 + yon * (W / 2 + 12 + 34 * kir);
        const sal = Math.sin(T * 3 + i) * 3;
        const kx = -yon; // kesilen kenar: ortaya bakan taraf
        const acik = kir > 0.4;
        const kenar = acik
          ? `M${-kx * 150} ${-H / 2} Q${-kx * 200} ${-H / 2} ${-kx * 200} ${-H / 2 + 60} V${H / 2 - 60} Q${-kx * 200} ${H / 2} ${-kx * 150} ${H / 2} H${kx * 178} l${kx * 26} -48 ${-kx * 44} -42 ${kx * 40} -44 ${-kx * 36} -46 ${kx * 34} ${-(H - 180)} Z`
          : `M-150 ${-H / 2} H150 Q200 ${-H / 2} 200 ${-H / 2 + 60} V${H / 2 - 60} Q200 ${H / 2} 150 ${H / 2} H-150 Q-200 ${H / 2} -200 ${H / 2 - 60} V${-H / 2 + 60} Q-200 ${-H / 2} -150 ${-H / 2} Z`;
        return (
          <g key={i} transform={`translate(${mx} ${my + sal}) rotate(${yon * kir * 3})`}>
            <path d={kenar} fill="url(#o9-h)" stroke="#6E4A2A" strokeWidth={13} strokeLinejoin="round" />
            <path d="M-160 -72 q14 -30 52 -34" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" />
            {/* hücre duvarı lifleri, çekirdek, mitokondri ve akan sitoplazma */}
            <path d={`M-170 ${-H / 2 + 20} H140 M-170 ${H / 2 - 20} H140`} stroke="#C49A5A" strokeWidth={4} strokeDasharray="16 9" opacity={0.8} />
            <circle cx={0} cy={-88} r={25} fill="#C86A8A" stroke="#7A2A4A" strokeWidth={5} /><circle cx={-6} cy={-93} r={9} fill="#7A2A4A" /><circle cx={8} cy={-98} r={5} fill="#fff" opacity={0.7} />
            {[[-150, 96, 20], [0, 100, -14], [152, 98, 24], [150, -100, -20]].map(([a, b, q], j) => <g key={`m${j}`} transform={`translate(${a} ${b + Math.sin(T * 2 + j) * 4}) rotate(${q})`}><ellipse rx={23} ry={12} fill="#F08A5A" stroke="#8A3A1A" strokeWidth={4} /><path d="M-15 0 l6 -6 6 12 6 -12 6 12 6 -6" stroke="#8A3A1A" strokeWidth={3} fill="none" /></g>)}
            {Array.from({ length: 9 }, (_, j) => <circle key={`s${j}`} cx={((j * 47 + T * 40) % 350) - 175} cy={(j % 2 ? 1 : -1) * (104 + (j % 3) * 6)} r={4} fill="#B88A4A" opacity={0.6} />)}
            {/* iki ayrı kese; kesilince açılır */}
            <ellipse cx={-92} cy={4} rx={82} ry={88} fill="url(#o9-m)" stroke="#7A4AC0" strokeWidth={8} strokeDasharray={acik ? '40 26' : undefined} opacity={1 - 0.75 * karisim} />
            <ellipse cx={92} cy={4} rx={82} ry={88} fill="url(#o9-y)" stroke="#2A9A5A" strokeWidth={8} strokeDasharray={acik ? '40 26' : undefined} opacity={1 - 0.75 * karisim} />
            {Array.from({ length: 6 }, (_, j) => {
              const a = j * 1.05 + T * 0.6; const yen = lin(karisim, 0.45 + j * 0.08, 0.6 + j * 0.08);
              return <circle key={j} cx={-92 + Math.cos(a) * 44 + karisim * (95 + j * 9)} cy={4 + Math.sin(a) * 48} r={16 * (1 - yen)} fill="#7A3AD0" stroke="#D8B8FF" strokeWidth={4} opacity={yen >= 1 ? 0 : 1} />;
            })}
            {[0, 1].map((j) => <Enzim key={j} x={92 + Math.cos(T * 1.4 + j * 3) * 30 - karisim * 90} y={-34 + j * 78} r={32} t={T + j * 0.4} yon={180} />)}
            {karisim > 0.5 && Array.from({ length: 3 }, (_, j) => { const ph = (T * 1.1 + j / 3 + i * 0.2) % 1; return <Molekul key={j} x={-10 + (j - 1) * 60} y={20 - ph * 130} t={T + j} s={0.75 * Math.sin(ph * Math.PI)} />; })}
          </g>
        );
      })}
      {/* bıçak */}
      {T < 4.35 && (
        <g transform={`translate(500 ${uc - 1500 * io(lin(T, 3.85, 4.3))})`}>
          <path d="M-46 -900 H46 L40 -130 Q34 -30 0 0 Q-34 -30 -40 -130 Z" fill="#E6EAF2" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <path d="M-22 -880 L-18 -130" stroke="#fff" strokeWidth={15} strokeLinecap="round" /><path d="M24 -880 L18 -120" stroke="#A8B0C4" strokeWidth={11} strokeLinecap="round" />
          {/* bıçağın üstündeki özsu damlaları */}
          {[[-20, -210], [16, -300], [-12, -400], [22, -470], [-24, -560]].map(([a, b], j) => <g key={j}><path d={`M${a} ${b - 20} q13 18 0 31 q-13 -13 0 -31`} fill="#E8FFD8" stroke="#6E9A4A" strokeWidth={3.5} /><circle cx={a - 3} cy={b} r={3} fill="#fff" /></g>)}
        </g>
      )}
      {[0, 1, 2].map((r) => { const my = y0 + r * (H + 26) + H / 2; const a = lin(uc, my, my + 230); return <Vurgu key={r} x={500} y={my} u={a} r={130} renk="#FFE27A" />; })}
      <Etiket7 x={210} y={1330} s="chemical" renk="#D0AAFF" o={lin(T, 4.45, 4.7)} />
      <Etiket7 x={530} y={1330} s="enzyme" renk="#7FF0A8" o={lin(T, 4.7, 4.95)} />
      <Sunucu T={T - C.hucre} hedef={[740, 1280]} vur={[0.75, 3.5]} />
    </Sahne>
  );
};

/* ---------- enzim makinesi ---------- */
const Gaz: React.FC<{ T: number }> = ({ T }) => {
  const u = T - C.gaz;
  const cal = 1 + 0.025 * Math.sin(T * 24);
  return (
    <Sahne ad="" ton="yesil" zaman={T} u={lin(T, C.gaz, C.goz)} ox={540} oy={900}>
      <Toz t={T} renk="#FFE58A" />
      {/* yürüyen bant: mor kimyasallar */}
      <path d="M-20 1160 H250" stroke="#2A2A3A" strokeWidth={34} />{Array.from({ length: 6 }, (_, i) => <circle key={i} cx={((i * 56 + T * 130) % 330) - 50} cy={1160} r={11} fill="#8A8FA0" />)}
      {Array.from({ length: 5 }, (_, i) => { const ph = (u * 0.75 + i / 5) % 1; return <g key={i}><circle cx={-60 + ph * 320} cy={1108 - Math.abs(Math.sin(ph * 14)) * 16} r={33} fill="#8A4AE0" stroke={INK} strokeWidth={6} /><circle cx={-70 + ph * 320} cy={1096 - Math.abs(Math.sin(ph * 14)) * 16} r={9} fill="#fff" opacity={0.7} /></g>; })}
      {/* gaz: bacadan yukarı */}
      {Array.from({ length: 15 }, (_, i) => {
        const ph = ((T - 7.0) * 0.5 + i / 15) % 1;
        if ((T - 7.0) * 0.5 < i / 15 - 0.4 || T < 7.0) return null;
        const x = 470 + Math.sin(T * 2 + i * 1.7) * (30 + 190 * ph) + (r1(i + 50) - 0.5) * 260 * ph, y = 790 - ph * 450;
        return <g key={`g${i}`} opacity={Math.min(1, Math.sin(ph * Math.PI) * 1.6)}><circle cx={x} cy={y} r={70 + 70 * ph} fill="#FFE27A" opacity={0.17} /><Molekul x={x} y={y} t={T + i} s={1.25} /></g>;
      })}
      <g transform={`translate(470 1060) scale(${ob(lin(u, 0, 0.35)) * cal} ${ob(lin(u, 0, 0.35)) * (2 - cal)})`}>
        <path d="M-70 -190 L-54 -290 H54 L70 -190 Z" fill="#1F7A4C" stroke={INK} strokeWidth={9} /><rect x={-70} y={-312} width={140} height={34} rx={14} fill="#5BD68A" stroke={INK} strokeWidth={8} />
        <rect x={-235} y={-200} width={470} height={390} rx={70} fill="#2FA866" stroke={INK} strokeWidth={11} />
        <path d="M-196 -60 q0 -96 90 -104" stroke="#8AF0B4" strokeWidth={19} fill="none" strokeLinecap="round" />
        {/* yüz: enzim makinesi çiğner */}
        {[-78, 78].map((e) => <g key={e}><circle cx={e} cy={-72} r={44} fill="#fff" stroke={INK} strokeWidth={7} /><circle cx={e - 14} cy={-66} r={18} fill={INK} /></g>)}
        <path d={`M-112 18 H112 V${40 + 40 * Math.abs(Math.sin(T * 9))} H-112 Z`} fill="#0E3A26" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {[-84, -28, 28, 84].map((x) => <rect key={x} x={x - 22} y={18} width={44} height={22} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />)}
        {/* perçinler, gösterge, borular ve yanıp sönen lambalar */}
        {[[-206, -160], [206, -160], [-206, 160], [206, 160], [0, -178]].map(([a, b], i) => <g key={`v${i}`}><circle cx={a} cy={b} r={11} fill="#BFF5D2" stroke={INK} strokeWidth={5} /><path d={`M${a - 5} ${b - 4} l10 8`} stroke={INK} strokeWidth={3} /></g>)}
        <path d="M235 -60 h44 q24 0 24 24 V150 q0 24 -24 24 h-44" stroke={INK} strokeWidth={38} fill="none" /><path d="M235 -60 h44 q24 0 24 24 V150 q0 24 -24 24 h-44" stroke="#5BD68A" strokeWidth={24} fill="none" /><path d="M240 -66 h40 q28 2 30 30" stroke="#D8FFE4" strokeWidth={5} fill="none" strokeLinecap="round" />
        {[0, 1, 2].map((i) => <circle key={`l${i}`} cx={-34 + i * 34} cy={-140} r={11} fill={Math.floor(T * 6 + i) % 3 ? '#1A5A38' : ['#FF5A4A', '#FFE27A', '#8FD3FF'][i]} stroke={INK} strokeWidth={4} />)}
        <g transform="translate(176 -84)"><circle r={34} fill="#FFF4DC" stroke={INK} strokeWidth={6} />{[-120, -60, 0, 60, 120].map((a) => <path key={a} d="M0 -26 v7" stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />)}<path d="M0 6 V-22" stroke="#E8413A" strokeWidth={6} strokeLinecap="round" transform={`rotate(${50 + 30 * Math.sin(T * 7)})`} /></g>
        {[-168, 168].map((x, i) => <g key={x} transform={`translate(${x} 128) rotate(${T * 200 * (i ? -1 : 1)})`}>{[0, 60, 120].map((a) => <rect key={a} x={-13} y={-56} width={26} height={112} rx={6} fill="#BFF5D2" stroke={INK} strokeWidth={6} transform={`rotate(${a})`} />)}<circle r={34} fill="#BFF5D2" stroke={INK} strokeWidth={6} /><circle r={11} fill={INK} /></g>)}
        <text x={0} y={152} textAnchor="middle" fontFamily={fontDuz} fontSize={44} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">enzymes</text>
      </g>
      <Sunucu T={u} hedef={T > 8.4 ? [800, 1150] : [735, 1210]} vur={[0.75, 2.4]} />
    </Sahne>
  );
};

/* ---------- yüz yakın: alarm ve fıskiye ---------- */
const YUZ = { x: 540, s: 3.2, y: 2566 };
/** Gözyaşı seli: kareyi alttan doldurur, kedi soğan kabuğundan kayıkla geçer. */
const Sel: React.FC<{ T: number; u: number }> = ({ T, u }) => {
  if (u <= 0) return null;
  const y0 = 1960 - 610 * io(u);
  const Y = (x: number, k: number) => y0 + k * 34 + Math.sin(x / 105 + T * (3.4 - k * 0.7) + k) * (20 - k * 4);
  const dalga = (k: number) => `M-20 ${Y(-20, k)} ${Array.from({ length: 38 }, (_, i) => `L${i * 30} ${Y(i * 30, k)}`).join(' ')} L1110 1930 L-20 1930 Z`;
  const kx = 1230 - 560 * io(lin(u, 0.25, 1)) - 60 * Math.sin(T * 0.8);
  return (
    <g>
      <path d={dalga(0)} fill="#3E98E8" opacity={0.72} />
      <g transform={`translate(${kx} ${Y(kx, 0) + 20}) rotate(${Math.sin(T * 3.4) * 7})`}>
        <Kedi x={0} y={-6} t={T} s={1.35} hal="sok" bakis={[-0.9, -0.5]} golge={false} />
        <path d="M-150 -34 Q0 26 150 -34 Q138 92 0 94 Q-138 92 -150 -34 Z" fill="#D9903F" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-112 6 Q-84 66 -22 80 M112 6 Q84 66 22 80 M-52 20 Q-40 60 0 82 M52 20 Q40 60 0 82" stroke="#8A4A1C" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      <path d={dalga(1)} fill="#5BB4FF" opacity={0.6} />
      <path d={Array.from({ length: 38 }, (_, i) => `${i ? 'L' : 'M'}${i * 30} ${Y(i * 30, 0)}`).join(' ')} stroke="#E4F6FF" strokeWidth={9} fill="none" strokeLinecap="round" />
      {Array.from({ length: 16 }, (_, i) => { const x = r1(i + 970) * 1080, ph = (T * 0.5 + r1(i + 971)) % 1; return <circle key={i} cx={x} cy={1920 - ph * (1920 - y0 - 50)} r={6 + r1(i + 972) * 11} fill="none" stroke="#E4F6FF" strokeWidth={4} opacity={0.7 * Math.sin(ph * Math.PI)} />; })}
    </g>
  );
};
const Yuz: React.FC<{ T: number; fiskiye?: boolean }> = ({ T, fiskiye }) => {
  const alarm = T >= 11.25 && T < 12.8;
  const yas = fiskiye ? 1.9 : T < 12.75 ? lin(T, 12.0, 12.7) * 0.9 : 1 + lin(T, 12.75, 13.2);
  const [g1, g2] = GOZ(YUZ.x, YUZ.y, YUZ.s);
  return (
    <Sahne ad="" ton={T >= 11.25 ? 'sicak' : 'mor'} zaman={T} u={lin(T, C.goz, C.sor)} ox={540} oy={800}>
      <Toz t={T} renk="#FFE58A" />
      <Cizgi x={YUZ.x} y={YUZ.y} s={YUZ.s} goz={fiskiye || T > 11.3 ? 'sikis' : 'acik'} agiz={fiskiye || T > 11.3 ? 'acik' : 'o'} kas={fiskiye || T > 11.3 ? 'uzgun' : 'kalkik'} bakis={[0, 0.6]} nefes />
      {/* gaz gözlere süzülür */}
      {!fiskiye && T < 11.6 && Array.from({ length: 10 }, (_, i) => {
        const u = lin(T, 9.95 + i * 0.07, 10.9 + i * 0.07);
        const hedef = i % 2 ? g1 : g2;
        const x0 = 540 + (r1(i + 60) - 0.5) * 700;
        const x = x0 + (hedef[0] - x0) * io(u);
        const y = 1500 + (hedef[1] - 1500) * io(u);
        return u < 1 && u > 0 ? <Molekul key={i} x={x} y={y} t={T + i} s={1.1} /> : null;
      })}
      {alarm && [g1, g2].map(([x, y], k) => (
        <g key={k} opacity={Math.floor(T * 8) % 2 ? 1 : 0.4}>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = -Math.PI / 2 + (i - 2) * 0.45 + (k ? 0.4 : -0.4);
            return <path key={i} d={`M${x + Math.cos(a) * 110} ${y + Math.sin(a) * 110} L${x + Math.cos(a) * 170} ${y + Math.sin(a) * 170}`} stroke="#FF3A2A" strokeWidth={14} strokeLinecap="round" />;
          })}
        </g>
      ))}
      {alarm && <rect x={0} y={0} width={1080} height={1920} fill="#FF2A2A" opacity={Math.floor(T * 8) % 2 ? 0.12 : 0} />}
      {yas > 0 && <Gozyasi x={YUZ.x} y={YUZ.y} s={YUZ.s} b={0.85} t={T} g={yas} />}
      <Sel T={T} u={lin(T, 12.95, 14.3)} />
    </Sahne>
  );
};

/* ---------- soru kartı ---------- */
const Soru: React.FC<{ T: number }> = ({ T }) => {
  const kart = (i: number, ad: string, ic: React.ReactNode) => {
    const g = ob(lin(T, C.sor + 0.1 + i * 0.25, C.sor + 0.4 + i * 0.25));
    return (
      <g key={i} transform={`translate(${200 + i * 340} ${800 + Math.sin(T * 4 + i * 1.4) * 14}) rotate(${Math.sin(T * 3 + i) * 3}) scale(${g * 1.06})`}>
        <rect x={-142} y={-168} width={300} height={360} rx={30} fill="#1A0E22" opacity={0.45} /><rect x={-150} y={-180} width={300} height={360} rx={30} fill={KREM} stroke={INK} strokeWidth={6} /><rect x={-132} y={-162} width={264} height={246} rx={20} fill={['#F6C9B0', '#BFE4F4', '#CDEBC4'][i]} stroke="#C9A97E" strokeWidth={4} strokeDasharray="13 9" /><circle cx={0} cy={-184} r={15} fill="#E8413A" stroke={INK} strokeWidth={5} /><circle cx={-4} cy={-189} r={4.5} fill="#fff" />
        {ic}
        <text x={0} y={140} textAnchor="middle" fontFamily={fontDuz} fontSize={38} fill={INK}>{ad}</text>
      </g>
    );
  };
  return (
    <Sahne ad="y7/sogan-tahta" karart={0.35} u={lin(T, C.sor, C.kiyas)} ox={540} oy={900}>
      <Toz t={T} />
      {kart(0, 'SHARP KNIFE?', <g transform="translate(-34 -112) rotate(-30) scale(1.12)"><BicakD boy={176} /></g>)}
      {kart(1, 'COLD ONION?', <Sogan x={0} y={-10} kes={0} s={0.8} buz={1} />)}
      {kart(2, 'GOGGLES?', <g transform="translate(0 -40)"><GozlukD s={1.55} /></g>)}
      <Sunucu T={T - C.sor} hedef={[760, 1130]} vur={[0.9]} />
    </Sahne>
  );
};

/* ---------- kör vs keskin bıçak, soğuk soğan ---------- */
const Kiyas: React.FC<{ T: number }> = ({ T }) => {
  const soguk = T >= C.soguk;
  const kes = lin(T, soguk ? C.soguk + 0.3 : C.kiyas + 0.4, soguk ? C.soguk + 0.9 : C.kiyas + 1.0);
  const panel = (x: number, ad: string, ezik: number, bulut: number, renk: string, icerik?: React.ReactNode, hucreli = true) => (
    <g transform={`translate(${x} 0)`}>
      <rect x={-250} y={420} width={500} height={880} rx={36} fill={renk} fillOpacity={0.4} stroke={KREM} strokeWidth={6} />
      <text x={0} y={500} textAnchor="middle" fontFamily={fontDuz} fontSize={62} fill={KREM} stroke={INK} strokeWidth={9} paintOrder="stroke">{ad}</text>
      {/* hücre sırası */}
      {hucreli && Array.from({ length: 12 }, (_, i) => {
        const cx = -165 + (i % 4) * 110, cy = 980 + Math.floor(i / 4) * 95;
        const ez = Math.abs(cx) < ezik * 220 && kes > 0.5;
        return <rect key={i} x={cx - 48} y={cy - 40} width={96} height={80} rx={18} fill={ez ? '#C89A6A' : '#DFF3C8'} stroke={ez ? '#7A4A22' : '#6E9A4A'} strokeWidth={5} transform={ez ? `translate(0 ${cy * 0.3 + 10}) scale(1 0.7)` : undefined} />;
      })}
      {icerik}
      {/* gaz bulutu */}
      {Array.from({ length: Math.round(bulut * 14) }, (_, i) => {
        const ph = ((T - C.kiyas) * 0.5 + (i * 0.382) % 1) % 1;
        return <g key={i} opacity={kes * Math.sin(ph * Math.PI)}><Molekul x={(((i * 0.755 + 0.2) % 1) - 0.5) * (120 + 260 * bulut)} y={(hucreli ? 900 : 770) - ph * 250 * kes} t={T + i} s={0.95} /></g>;
      })}
    </g>
  );
  const bicak = (keskin: boolean) => (
    <g transform={`translate(0 ${735 + 185 * io(kes)})`}>
      <path d={keskin ? 'M-8 -160 L8 -160 L4 60 L0 80 L-4 60 Z' : 'M-30 -160 L30 -160 L28 60 Q0 80 -28 60 Z'} fill="#DDE2EA" stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <Sahne ad="" ton={soguk ? 'deniz' : 'yesil'} zaman={T} u={lin(T, C.kiyas, C.gozluk)} ox={540} oy={900}>
      <Toz t={T} />
      {!soguk ? (
        <g>
          {panel(285, 'DULL', 1, 1, '#C8584A', bicak(false))}
          {panel(795, 'SHARP', 0.3, 0.35, '#5BD68A', bicak(true))}
        </g>
      ) : (
        <g>
          {panel(285, 'WARM', 0.3, 0.7, '#E8803A', <Sogan x={0} y={900} kes={0} s={1.3} />, false)}
          {panel(795, 'COLD', 0.3, 0.3, '#5BB8FF', <Sogan x={0} y={900} kes={0} s={1.3} buz={1} />, false)}
        </g>
      )}
      <Sunucu T={T - C.kiyas} hedef={[790, 1240]} vur={[1.1, C.soguk - C.kiyas + 0.3]} iyi={T > 17.6} />
    </Sahne>
  );
};

const BASLIK: [number, number, string, number][] = [
  [0.85, C.hucre, 'ONE CUT.', 200],
  [C.hucre + 0.1, C.gaz, 'CELLS BREAK', 200],
  [C.gaz + 0.1, C.goz, 'A TEAR GAS', 200],
  [11.25, C.sor, 'EYES: ALARM!', 200],
  [C.sor + 0.1, C.kiyas, 'WHAT HELPS?', 200],
  [C.kiyas + 0.1, C.soguk, 'SHARP KNIFE.', 200],
  [C.soguk + 0.1, C.gozluk, 'COLD ONION.', 200],
  [C.gozluk + 0.1, 22.4, 'OR GOGGLES.', 200],
];
const EFEKT: [string, number, number][] = [
  ['y7/fiskiye', 0, 0.5],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/bicak-kirt', 0.9, 0.5], ['y7/bicak-kirt', 1.35, 0.5], ['y7/bicak-kirt', 1.8, 0.5],
  ['whoosh', C.hucre - 0.08, 0.12], ['y7/sik', 2.9, 0.5], ['y7/hucre-kir', 3.3, 0.5],
  ['whoosh', C.gaz - 0.08, 0.12], ['y7/puf', 7.1, 0.5], ['y7/tislama', 7.6, 0.25],
  ['whoosh', C.goz - 0.08, 0.12], ['y7/alarm', 11.25, 0.35], ['y7/fiskiye', 12.75, 0.55], ['y7/dalga', 13.0, 0.45], ['y7/wah', 13.3, 0.25],
  ['whoosh', C.sor - 0.08, 0.12], ['y7/saat-tik', C.sor + 0.3, 0.35],
  ['whoosh', C.kiyas - 0.08, 0.12], ['y7/sik', C.kiyas + 0.5, 0.45], ['y7/hucre-kir', C.kiyas + 0.6, 0.3],
  ['y7/buzdolabi', C.soguk + 0.05, 0.45],
  ['whoosh', C.gozluk - 0.08, 0.12], ['y7/bicak-kirt', 21.3, 0.45], ['y7/bicak-kirt', 21.65, 0.45], ['y7/bicak-kirt', 22.0, 0.45], ['y7/bicak-kirt', 22.35, 0.45], ['y7/bicak-kirt', 22.7, 0.45],
  ['y7/fiskiye', 24.2, 0.4],
];

export const Y7O9: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Yuz T={13.95 + donarak(T, 0.3)} fiskiye />;
  else if (T < C.mutfak) {
    geri = lin(T, C.geri, C.mutfak);
    sahne = <Mutfak T={T} P={C.mutfak + (C.cikar + 1.4 - C.mutfak) * (1 - io(geri))} fiskiye={geri < 0.5} />;
  } else if (T < C.hucre) sahne = <Mutfak T={T} />;
  else if (T < C.gaz) sahne = <Hucre T={T} />;
  else if (T < C.goz) sahne = <Gaz T={T} />;
  else if (T < C.sor) sahne = <Yuz T={T} />;
  else if (T < C.kiyas) sahne = <Soru T={T} />;
  else if (T < C.gozluk) sahne = <Kiyas T={T} />;
  else sahne = <Mutfak T={T} />;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      <AcilisVurgu f={f} cx={540} cy={820} r={500} />
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o9/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT}
        yer={[[C.mutfak, C.hucre, 430, 40], [C.hucre, C.goz, 40, 290], [C.sor, C.gozluk, 40, 290], [C.gozluk, 26, 430, 40]]} plaka={[[0, C.geri], [C.goz, C.sor]]} kesimler={[C.mutfak, C.hucre, C.gaz, C.goz, C.sor, C.kiyas, C.soguk, C.gozluk]} />
    </AbsoluteFill>
  );
};
