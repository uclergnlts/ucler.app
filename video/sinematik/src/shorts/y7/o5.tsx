/**
 * O-5 "Leftover boiled egg. Thirty seconds." — tam animasyon (22 Ara 2026).
 * Güvenlik: DON'T TRY THIS rozeti patlamaya kadar ekranda; doğru davranış: SLICE IT FIRST.
 * Bilim: sarıdaki küçük su cepleri kaynama noktasının üstünde sıvı kalır (aşırı ısınma), dokununca birden kaynar.
 * Ölçüm: Nash & von Blohn (ASA 2017), ~100 yumurta, 30 cm'de 86–133 dB.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { FPS, OFF } from '../ortak';
import { Cizgi } from './cizgi7';
import { BicakD, CamKase, CatalD, Tahta, YumurtaD } from './esya7';
import { MutfakCan } from './fon7';
import { basKonum, ik, lin, Poz, yumusat } from '../sessiz/kit';
import { KREM, r1, SARI } from '../y7sb/parcalar';
import { Buhar, Etiket7, GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, Sunucu7, tepe, Toz, Vurgu, Zemin } from './ortak7';
import { AcilisVurgu, donarak, Kedi, YuzYumurta, zipla7 } from './kedi7';
import WORDS from './o5-words.json';

const words = WORDS as Word[];
const SES = 24.7;
export const Y7_O5_FRAMES = 26 * FPS;

const C = { geri: 0.45, mutfak: 0.75, ding: 2.95, kesit: 4.35, catal: 10.1, pat: 11.95, olcum: 15.15, son: 21.6 };

const CZ = { x: 230, y: 1878, s: 1.6 };
const kol = (tx: number, ty: number, side: 1 | -1) => ik(CZ.x, CZ.y, CZ.s, tx, ty, side);
const ICERI: [number, number] = [695, 1085]; // mikrodalga içi kâse
const TEZGAH: [number, number] = [610, 1300]; // tezgâhtaki kâse
const BAS_Y = CZ.y - 552 * CZ.s;
const DUZ: [number, number] = [12, 10];

/** Kâsenin yeri (P zamanı). */
const kaseYer = (P: number): [number, number] => {
  if (P < C.ding + 0.15) return ICERI;
  const u = io(lin(P, C.ding + 0.15, C.ding + 0.75));
  return [ICERI[0] + (TEZGAH[0] - ICERI[0]) * u, ICERI[1] + (TEZGAH[1] - ICERI[1]) * u - Math.sin(u * Math.PI) * 60];
};

const cizgiPoz = (P: number): Poz => {
  const b: Poz = { x: CZ.x, y: CZ.y, s: CZ.s, goz: 'acik', agiz: 'sirit', kas: 'duz', bakis: [1, 0.3], golge: true, nefes: true, kolSag: DUZ, kolSol: DUZ };
  const goster = kol(530, 960, 1);
  if (P < C.ding) return { ...b, kolSag: kolKaris(DUZ, goster, io(lin(P, 0.8, 1.1))), kas: 'kalkik', agiz: 'sirit' };
  if (P < C.catal) {
    const [kx, ky] = kaseYer(P);
    const al = io(lin(P, C.ding, C.ding + 0.15)) * (1 - io(lin(P, C.ding + 0.8, C.ding + 1.1)));
    const tut = kol(kx - 70, ky - 20, 1);
    return { ...b, kolSag: kolKaris(DUZ, tut, al), agiz: P > C.ding + 1 ? 'gulus' : 'o', kas: 'kalkik', bakis: [1, 0.6], kolSol: P > 3.6 ? [40, -60] : DUZ };
  }
  if (P < C.pat) {
    const yak = io(lin(P, C.catal, C.pat - 0.1));
    const el = kol(TEZGAH[0] - 140 + 30 * yak, 990 + 70 * yak, 1);
    return { ...b, kolSag: el, egim: 7 * yak, goz: 'yari', agiz: 'duz', kas: 'catik', bakis: [1, 1], bas: 6 * yak };
  }
  if (P < C.son) {
    const sav = io(lin(P, C.pat, C.pat + 0.25));
    // sonra yavaşça doğrulur, kâseye bakar, göz kırpar, kafasını silkeler
    const dogrul = io(lin(P, 12.7, 13.2));
    const silk = tepe(P, 13.9, 14.05, 14.5, 14.65);
    const kirp = (P > 13.3 && P < 13.42) || (P > 13.62 && P < 13.74);
    const son = P > 14.7;
    return { ...b, x: CZ.x - 20 * sav * (1 - dogrul), egim: -12 * sav * (1 - dogrul) + Math.sin(P * 42) * 3 * silk,
      goz: silk > 0.3 ? 'sikis' : kirp ? 'kapali' : son ? 'acik' : 'sok', agiz: dogrul < 0.5 ? 'kocaman' : silk > 0.3 ? 'eksi' : son ? 'duz' : 'o', kas: son ? 'uzgun' : 'kalkik',
      bakis: dogrul > 0.5 && !son ? [1, 0.8] : [0, -0.2], bas: Math.sin(P * 42) * 9 * silk,
      kolSag: kolKaris(kolKaris(kol(TEZGAH[0] - 110, 1060, 1), [118, 40], sav), [34, 26], dogrul), kolSol: kolKaris(kolKaris(DUZ, [118, 40], sav), [34, 26], dogrul) };
  }
  // S8: yüzünü siler, yeni yumurtayı dilimler, sonra mikrodalgayı gösterir (döngü)
  const sil = tepe(P, C.son, C.son + 0.18, C.son + 0.42, C.son + 0.55);
  const kes = tepe(P, 22.12, 22.3, 22.55, 22.8);
  const don = io(lin(P, 25.2, 25.7));
  const silEl: [number, number] = kol(CZ.x + 30 + Math.sin(P * 30) * 30, BAS_Y + 20, 1);
  const kesEl: [number, number] = kol(TEZGAH[0] - 120, 1110 + 60 * io(lin(P, 22.2, 22.5)), 1);
  let sag: [number, number] = kolKaris(DUZ, silEl, sil);
  if (kes > 0) sag = kolKaris(sag, kesEl, kes);
  sag = kolKaris(sag, kol(530, 960, 1), don);
  return { ...b, goz: sil > 0.3 ? 'kapali' : P > 23.2 && P < 24.6 ? 'goz-kirp' : 'acik', agiz: P > 22.6 ? 'sirit' : 'duz', kas: 'kalkik', kolSag: sag, bakis: P > 23.2 && P < 24.8 ? [0, 0] : [1, 0.5] };
};
const cizgiPozY = yumusat(cizgiPoz, 0);

/* ---------- parçalar ---------- */
const Yumurta: React.FC<{ x: number; y: number; s?: number; titre?: number }> = ({ x, y, s = 1, titre = 0 }) => (
  <g transform={`translate(${x + Math.sin(titre * 60) * 2 * (titre > 0 ? 1 : 0)} ${y}) scale(${s})`}>
    <YumurtaD rx={42} ry={54} />
  </g>
);
const KaseCiz: React.FC<{ x: number; y: number; yumurta?: boolean; titre?: number }> = ({ x, y, yumurta = true, titre = 0 }) => (
  <g>
    <g transform={`translate(${x} ${y})`}><CamKase>{yumurta && <Yumurta x={0} y={-48} s={1.12} titre={titre} />}</CamKase></g>
  </g>
);
/** Yüzdeki sarı lekeler. */
const Leke: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <g opacity={o}>
    {[[-50, -30, 26], [30, -50, 20], [52, 18, 18], [-20, 34, 16], [-62, 30, 12], [8, -6, 10]].map(([dx, dy, r], i) => (
      <g key={i}>
        <circle cx={x + dx * s} cy={y + dy * s} r={r * s} fill={i % 2 ? '#FFD54A' : '#FBF6EA'} stroke={INK} strokeWidth={2.5} />
        {i % 2 === 0 && <path d={`M${x + dx * s} ${y + (dy + r) * s} q4 ${18 * s} 0 ${26 * s}`} stroke="#FFD54A" strokeWidth={8 * s} strokeLinecap="round" />}
      </g>
    ))}
  </g>
);
const Patlama: React.FC<{ x: number; y: number; u: number; dev?: number }> = ({ x, y, u, dev = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${dev}) translate(${-x} ${-y})`}>
    <circle cx={x} cy={y} r={40 + 300 * io(u)} fill="#FFF6D8" opacity={(1 - u) * 0.8} />
    {Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2 + r1(i + 40) * 0.3;
      const v = 260 + r1(i + 41) * 520;
      const px = x + Math.cos(a) * v * 1.35 * Math.sqrt(u);
      const py = y + Math.sin(a) * v * 1.35 * Math.sqrt(u) + 700 * u * u;
      return <ellipse key={i} cx={px} cy={py} rx={16 + r1(i + 42) * 24} ry={12 + r1(i + 43) * 16} fill={i % 3 === 0 ? '#FFD54A' : '#FBF6EA'} stroke={INK} strokeWidth={3} transform={`rotate(${a * 57 + u * 300} ${px} ${py})`} opacity={1 - lin(u, 0.8, 1)} />;
    })}
    {/* kabuk kırıkları ve buhar bulutları */}
    {Array.from({ length: 16 }, (_, i) => {
      const a = r1(i + 140) * 6.28, v = 300 + r1(i + 141) * 460, px = x + Math.cos(a) * v * Math.sqrt(u), py = y + Math.sin(a) * v * Math.sqrt(u) + 820 * u * u;
      return <path key={`k${i}`} d="M-16 -9 L4 -15 L17 -2 L8 14 L-10 10 Z" fill="#EFC9A0" stroke={INK} strokeWidth={3} strokeLinejoin="round" transform={`translate(${px} ${py}) rotate(${u * 700 + i * 40})`} opacity={1 - lin(u, 0.8, 1)} />;
    })}
    {Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.28; const d = 60 + 170 * io(u); return <circle key={`b${i}`} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.7 - 60 * u} r={50 + 50 * u} fill="#FFF6E6" opacity={0.42 * (1 - u)} />; })}
    <text x={x + (dev > 1 ? 10 : 120)} y={y - 120} fontFamily={fontDuz} fontSize={110 * ob(lin(u, 0, 0.25))} fill={SARI} stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={1 - lin(u, 0.7, 1)}>POP!</text>
  </g>
);

/* ---------- mutfak ---------- */
/** Düşüş: 12.05'te geriye devrilir, bacakları havada çırpınır, 12.95'te aşağıdan fırlar. */
const dusus = (t: number, cx: number, cy: number) => {
  if (t < 12.05 || t >= 13.35) return { tr: undefined as string | undefined, bacak: 0, yuz: false };
  const kalca = cy - 400;
  if (t < 12.95) {
    const u = io(lin(t, 12.05, 12.35)), in2 = io(lin(t, 12.78, 12.95));
    return { tr: `translate(0 ${330 * u + 700 * in2}) rotate(${-180 * u} ${cx} ${kalca})`, bacak: u > 0.7 ? Math.sin(t * 34) * 26 : 0, yuz: u < 0.4 };
  }
  return { tr: `translate(0 ${1300 * (1 - ob(lin(t, 12.95, 13.35)))})`, bacak: 0, yuz: true };
};
const Mutfak: React.FC<{ T: number; P?: number; dev?: number }> = ({ T, P, dev = 1 }) => {
  const t = P ?? T;
  const p = cizgiPozY(t);
  const calisiyor = t >= 0.9 && t < C.ding;
  const [kx, ky] = kaseYer(t);
  const patU = t >= C.pat && t < C.olcum ? lin(t, C.pat, C.pat + 0.9) : 0;
  const lekeO = t >= C.pat + 0.12 ? 1 - lin(t, C.son + 0.1, C.son + 0.7) : 0;
  const yeniYum = t >= C.son;
  const yarik = io(lin(t, 22.45, 22.75));
  const ding = t > C.ding && t < C.ding + 0.7;
  const catal = t >= C.catal && t < C.pat + 0.1;
  const dus = dusus(t, p.x, CZ.y);
  const kesBicak = t >= 22.2 && t < 23.0;
  const sure = calisiyor ? Math.max(0, 30 - Math.floor((t - 0.9) * 14)) : t < 0.9 ? 30 : 0;
  return (
    <Sahne ad="y7/mw-mutfak" u={lin(T, C.mutfak, 26)} ox={520} oy={1100} sars={patU > 0 && patU < 0.3 ? 10 * (1 - patU / 0.3) : 0}>
      <MutfakCan t={T} />
      <Toz t={T} x0={80} x1={1000} y0={260} y1={1300} />
      {/* mikrodalga içi */}
      <defs><clipPath id="o5-cam"><rect x={533} y={800} width={324} height={336} rx={18} /></clipPath></defs>
      <g clipPath="url(#o5-cam)">
        <rect x={533} y={800} width={324} height={336} fill={calisiyor ? '#FFB45A' : '#2A2036'} opacity={calisiyor ? 0.55 : 0.6} />
        {(t < C.ding + 0.15 || t >= 25.6) && <KaseCiz x={ICERI[0] + (calisiyor ? Math.sin(t * 3.4) * 62 : 0)} y={ICERI[1] + (calisiyor ? Math.cos(t * 3.4) * 14 : 0)} titre={calisiyor ? t : 0} />}
        <ellipse cx={ICERI[0]} cy={ICERI[1] + 24} rx={130} ry={16} fill="#000" opacity={0.25} />
      </g>
      <rect x={918} y={790} width={104} height={44} rx={6} fill="#120C1E" />
      <text x={970} y={823} textAnchor="middle" fontFamily={fontDuz} fontSize={30} fill={calisiyor ? '#7CF0A0' : '#3E6B4C'}>{`0:${String(sure).padStart(2, '0')}`}</text>
      {ding && (
        <g opacity={1 - lin(t, C.ding + 0.4, C.ding + 0.7)}>
          {[0, 1, 2].map((i) => <path key={i} d={`M${920 + i * 34} 760 l${10 + i * 8} -40`} stroke={SARI} strokeWidth={8} strokeLinecap="round" />)}
          <text x={850} y={720} fontFamily={fontDuz} fontSize={70} fill={SARI} stroke={INK} strokeWidth={8} paintOrder="stroke">DING!</text>
        </g>
      )}
      {/* kedi mikrodalganın üstünde */}
      <Kedi x={690} y={742 - zipla7(t, [C.ding + 0.02], 60) - zipla7(t, [C.pat], 120, 0.4)} t={T} s={0.95} hal={(t >= C.catal + 0.9 && t < 13.2) ? 'sok' : t >= 13.9 && t < C.son ? 'aglar' : t >= C.son && t < 25 ? 'mutlu' : 'otur'}
        bakis={t < C.ding ? [0, 0.9] : [-0.5, 0.9]} leke={t >= C.pat + 0.2 ? 1 - lin(t, C.son + 0.1, C.son + 0.6) : 0} />
      {/* tezgâhtaki kâse / yumurta */}
      {t >= C.ding + 0.15 && t < C.pat && <KaseCiz x={kx} y={ky} titre={t > C.catal + 1 ? t : 0} />}
      {t >= C.ding + 0.15 && t < C.pat && t > C.ding + 0.8 && <Buhar x={TEZGAH[0]} y={TEZGAH[1] - 120} t={t} s={0.6} o={0.35} n={3} />}
      {t >= C.pat && t < C.son && <KaseCiz x={TEZGAH[0]} y={TEZGAH[1]} yumurta={false} />}
      {/* "All that water boils at once": kâseden kabaran buhar */}
      {t >= C.pat + 0.4 && t < C.son && <Buhar x={TEZGAH[0]} y={TEZGAH[1] - 60} t={t} s={1.7} o={0.85 * tepe(t, 12.35, 12.8, 14.6, 15.1)} n={7} />}
      {t >= 12.5 && t < 15.1 && Array.from({ length: 9 }, (_, i) => {
        const ph = ((t - 12.5) * (0.8 + r1(i + 90) * 0.5) + r1(i + 91)) % 1;
        const r = 26 + r1(i + 92) * 30;
        return <circle key={`b${i}`} cx={TEZGAH[0] + (r1(i + 93) - 0.5) * 150 * (0.6 + ph)} cy={TEZGAH[1] - 50 - ph * 330} r={r * (0.5 + ph)} fill="#FFF6E6" opacity={0.55 * Math.sin(ph * Math.PI) * tepe(t, 12.5, 12.9, 14.6, 15.1)} />;
      })}
      {/* yeni yumurta, tahta ve dilim */}
      {yeniYum && t < 25.6 && (
        <g>
          <g transform={`translate(${TEZGAH[0]} ${TEZGAH[1]})`}><Tahta w={270} /></g>
          {yarik < 0.02 ? <Yumurta x={TEZGAH[0]} y={TEZGAH[1] - 70} /> : (
            <g>
              {[-1, 1].map((sg) => (
                <g key={sg} transform={`translate(${TEZGAH[0] + sg * 26 * yarik} ${TEZGAH[1] - 60}) rotate(${sg * 40 * yarik})`}>
                  <path d={`M0 -52 A40 52 0 0 ${sg > 0 ? 1 : 0} 0 52 Z`} fill="#FBF6EA" stroke={INK} strokeWidth={4} />
                  <path d={`M0 -46 A34 46 0 0 ${sg > 0 ? 1 : 0} 0 46 Z`} fill="#FFFDF6" />
                  <path d={`M0 -20 A20 22 0 0 ${sg > 0 ? 1 : 0} 0 24 Z`} fill="url(#e7-sari)" stroke="#C8641A" strokeWidth={2.5} />
                  {[0, 1, 2, 3].map((q) => <circle key={q} cx={sg * (4 + (q % 2) * 6)} cy={-10 + q * 7} r={1.8} fill="#B8541A" opacity={0.6} />)}
                </g>
              ))}
              <Buhar x={TEZGAH[0]} y={TEZGAH[1] - 110} t={t} s={0.5} o={0.5 * yarik} n={3} />
            </g>
          )}
        </g>
      )}
      {t >= C.pat + 0.15 && t < C.son && [[-70, 0, 26], [40, 14, 34], [96, -6, 18], [-130, 20, 16]].map(([dx, dy, r], i) => <ellipse key={`g${i}`} cx={TEZGAH[0] + dx} cy={TEZGAH[1] + 22 + dy} rx={r * 1.5} ry={r * 0.55} fill={i % 2 ? '#FFD54A' : '#FBF6EA'} stroke={INK} strokeWidth={3} />)}
      <Vurgu x={TEZGAH[0]} y={TEZGAH[1] - 60} u={lin(t, C.pat, C.pat + 0.5)} r={190} n={16} renk="#FFD54A" />
      {patU > 0 && patU < 1 && <Patlama x={TEZGAH[0]} y={TEZGAH[1] - 60} u={patU} dev={dev} />}
      <Zemin />
      <ellipse cx={p.x} cy={CZ.y + 6} rx={150} ry={22} fill="#000" opacity={0.35} />
      <g transform={dus.tr}>
      <Cizgi {...p} golge={!dus.tr} bacak={dus.bacak || p.bacak}
        elSag={catal ? <g transform="rotate(-35)"><CatalD /></g>
          : kesBicak ? <g transform="rotate(-60)"><BicakD boy={154} /></g> : undefined} />
      {lekeO > 0 && <><YuzYumurta x={basKonum(p)[0]} y={basKonum(p)[1]} s={CZ.s} t={t - C.pat} o={lekeO} /><Leke x={basKonum(p)[0] + 4} y={basKonum(p)[1] + 6} s={CZ.s * 0.9} o={lekeO} /></>}
      </g>
    </Sahne>
  );
};

/* ---------- röntgen kesit ---------- */
const Kesit: React.FC<{ T: number }> = ({ T }) => {
  const u = T - C.kesit;
  const cx = 430, cy = 900;
  const cep = lin(T, 5.75, 6.5);
  const sicak = lin(T, 7.3, 8.2);
  const sivi = lin(T, 8.7, 9.2);
  const termo = 60 + 50 * io(lin(T, 7.3, 8.3));
  const ty = (v: number) => 1100 - (v / 120) * 540;
  const nabiz = 1 + 0.012 * Math.sin(T * (4 + 14 * sicak)) * (0.4 + sicak);
  const egri = (k: number) => `M0 ${-410 * k} C${190 * k} ${-410 * k} ${335 * k} ${-90 * k} ${335 * k} ${95 * k} C${335 * k} ${290 * k} ${180 * k} ${400 * k} 0 ${400 * k} C${-180 * k} ${400 * k} ${-335 * k} ${290 * k} ${-335 * k} ${95 * k} C${-335 * k} ${-90 * k} ${-190 * k} ${-410 * k} 0 ${-410 * k} Z`;
  return (
    <Sahne ad="" ton="sicak" zaman={T} u={lin(T, C.kesit, C.catal)} ox={540} oy={800}>
      <defs>
        <radialGradient id="o5-ak" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#FFF0D8" /><stop offset="1" stopColor="#EBC9A8" /></radialGradient>
        <radialGradient id="o5-sari" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFE27A" /><stop offset="0.6" stopColor={sicak > 0.5 ? '#FF9A2E' : '#FFB92E'} /><stop offset="1" stopColor={sicak > 0.5 ? '#E8501E' : '#E8901E'} /></radialGradient>
        <radialGradient id="o5-su" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#D8F4FF" /><stop offset="0.6" stopColor="#4FA8FF" /><stop offset="1" stopColor="#2464C8" /></radialGradient>
      </defs>
      <Toz t={T} renk="#FFD54A" />
      {/* mikrodalgalar yumurtaya girer */}
      {[0, 1, 2].map((i) => <path key={i} d={Array.from({ length: 30 }, (_, k) => { const x = -20 + k * 7; return `${k ? 'L' : 'M'}${x} ${720 + i * 170 + Math.sin(k / 2.2 - T * 11) * 20}`; }).join(' ')} stroke={SARI} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5 + 0.4 * Math.sin(T * 6 + i)} />)}
      <ellipse cx={cx} cy={cy + 425} rx={230} ry={34} fill="#000" opacity={0.35} />
      <g transform={`translate(${cx} ${cy}) scale(${ob(lin(u, 0, 0.35)) * nabiz}) rotate(${Math.sin(T * 1.6) * 2})`}>
        <path d={egri(1)} fill="#D9A878" stroke={INK} strokeWidth={9} />
        {/* kabuk dokusu, zar ve hava boşluğu */}
        <path d={egri(0.975)} fill="none" stroke="#A8744A" strokeWidth={13} strokeDasharray="7 11" />
        <path d={egri(0.945)} fill="url(#o5-ak)" stroke="#fff" strokeWidth={5} />
        <path d={egri(0.915)} fill="none" stroke="#E8A8A0" strokeWidth={4} strokeDasharray="30 9" opacity={0.75} />
        <path d="M-118 318 Q0 262 118 318 Q70 372 0 374 Q-70 372 -118 318 Z" fill="#F3DCC4" stroke="#CFA27E" strokeWidth={5} /><path d="M-84 318 Q0 284 84 318" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
        {Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, d = 250 + r1(i + 930) * 60; return <ellipse key={`h${i}`} cx={Math.cos(a) * d * 0.98} cy={60 + Math.sin(a) * d} rx={5 + r1(i + 931) * 7} ry={4 + r1(i + 931) * 5} fill="none" stroke="#DDB694" strokeWidth={3} opacity={0.65} />; })}
        {/* ısı dalgaları */}
        {sicak > 0 && Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.28 + T * 0.3; return <path key={`w${i}`} d="M236 0 q12 -13 24 0 t24 0" stroke="#FF6A3A" strokeWidth={7} fill="none" strokeLinecap="round" transform={`translate(0 60) rotate(${(a * 180) / Math.PI})`} opacity={sicak * (0.4 + 0.4 * Math.sin(T * 8 + i))} />; })}
        <path d="M-200 -190 q50 -110 130 -145" stroke="#fff" strokeWidth={24} fill="none" strokeLinecap="round" />
        <g transform="translate(0 60)">
          {sicak > 0 && <circle r={225 + 12 * Math.sin(T * 12)} fill="#FF5A2A" opacity={0.28 * sicak} />}
          <circle r={205} fill="url(#o5-sari)" stroke={INK} strokeWidth={7} />
          <circle r={196} fill="none" stroke="#7FA05A" strokeWidth={6} opacity={0.55} />
          {Array.from({ length: 60 }, (_, i) => { const a = i * 2.4, d = 23 * Math.sqrt(i + 0.5); return <circle key={`t${i}`} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={3 + r1(i + 940) * 6} fill={i % 2 ? '#C8641A' : '#FFF0A0'} opacity={0.33} />; })}
          <path d="M-168 -72 A184 184 0 0 1 -52 -176" stroke="#FFF6C8" strokeWidth={17} fill="none" strokeLinecap="round" opacity={0.75} />
          {Array.from({ length: 15 }, (_, i) => {
            const a = i * 2.4, d = 42 * Math.sqrt(i + 0.6);
            const rr = (17 + r1(i + 902) * 13) * ob(lin(cep, i * 0.04, 0.4 + i * 0.04));
            const j = 1.5 + 5 * sicak;
            const w = 0.1 * Math.sin(T * 12 + i) * (0.3 + sivi);
            return rr > 0.5 ? (
              <g key={i} transform={`translate(${Math.cos(a) * d + Math.sin(T * 23 + i * 2) * j} ${Math.sin(a) * d + Math.cos(T * 19 + i * 3) * j})`}>
                {sicak > 0 && <circle r={rr + 11} fill="#FF2A1A" opacity={0.35 * sicak * (0.6 + 0.4 * Math.sin(T * 9 + i))} />}
                <ellipse rx={rr * (1 + w)} ry={rr * (1 - w)} fill="url(#o5-su)" stroke={INK} strokeWidth={4} />
                <circle cx={-rr * 0.3} cy={-rr * 0.35} r={rr * 0.22} fill="#fff" />
              </g>
            ) : null;
          })}
        </g>
      </g>
      <Etiket7 x={cx} y={cy - 235} s="yolk" o={lin(T, 5.05, 5.3) * (1 - lin(T, 6.2, 6.5))} />
      <g opacity={cep}><path d={`M${cx + 30} ${cy + 190} L${cx - 90} ${cy + 425}`} stroke={KREM} strokeWidth={7} strokeDasharray="16 12" /></g>
      <Etiket7 x={cx - 110} y={cy + 455} s="tiny water pockets" renk="#8FD3FF" o={cep} boy={44} />
      {/* termometre */}
      <g transform={`translate(${Math.sin(T * 40) * 4 * sicak} 0)`}>
        <rect x={905} y={530} width={76} height={600} rx={38} fill="#1A1430" stroke={KREM} strokeWidth={7} />
        <rect x={924} y={ty(termo)} width={38} height={1140 - ty(termo)} rx={19} fill="#FF4A3A" />
        <circle cx={943} cy={1150} r={62} fill="#FF4A3A" stroke={KREM} strokeWidth={7} /><circle cx={924} cy={1130} r={14} fill="#fff" opacity={0.6} />
        {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => <path key={v} d={`M905 ${ty(v)} h${v % 20 ? 14 : 24}`} stroke={KREM} strokeWidth={4} />)}
        <path d="M967 580 V1060" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.35} />
        {[0, 1, 2, 3].map((i) => { const ph = (T * 0.9 + i / 4) % 1; return <circle key={`k${i}`} cx={937 + (i % 2) * 12} cy={1130 - ph * (1130 - ty(termo))} r={5} fill="#FFC0B0" opacity={Math.sin(ph * Math.PI)} />; })}
        <path d={`M885 ${ty(100)} H1001`} stroke={SARI} strokeWidth={8} />
      </g>
      <Etiket7 x={890} y={ty(100) - 58} s={sicak > 0.6 ? '>100°C' : '100°C'} renk={sicak > 0.6 ? '#FF8A6A' : SARI} o={1} boy={44} />
      <Sunucu7 T={u} hedef={sicak > 0.4 ? [860, 1290] : [735, 1230]} goz={sicak > 0.6 ? 'sok' : 'acik'} hal={sivi > 0.8 ? 'kork' : 'goster'} vur={[1.45, 3.4]} />
    </Sahne>
  );
};

/* ---------- ölçüm: ses laboratuvarı ---------- */
const Olcum: React.FC<{ T: number }> = ({ T }) => {
  const u = T - C.olcum;
  const n = 7;
  const pop = (i: number) => C.olcum + 0.55 + i * 0.32;
  const buyuk = lin(T, 19.0, 20.3);
  const vurus = Array.from({ length: n }, (_, i) => (T > pop(i) ? Math.exp(-(T - pop(i)) * 5) : 0)).reduce((a, b) => Math.max(a, b), 0);
  const SON = 19.5; // en gürültülü yumurta patlar
  const db = T < SON - 0.6 ? 58 + 44 * vurus : 58 + 75 * io(lin(T, SON - 0.1, SON + 0.55));
  const aci = -90 + (Math.min(140, db) / 140) * 180;
  const sayac = Math.min(100, Math.round(lin(T, C.olcum + 0.4, 17.6) * 100));
  const patla = (x: number, y: number, pp: number, r: number, k: number) => pp > 0 && pp < 1 ? (
    <g key={`p${k}`} opacity={1 - pp * pp}>
      <circle cx={x} cy={y} r={r * 0.9 * io(pp)} fill="#FFF6D8" opacity={0.6 * (1 - pp)} />
      {Array.from({ length: 14 }, (_, j) => { const a = (j / 14) * Math.PI * 2 + k; const d = r * Math.sqrt(pp) * (0.7 + r1(j + k * 9) * 0.7); return <ellipse key={j} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d + r * pp * pp} rx={r * 0.13} ry={r * 0.09} fill={j % 2 ? '#FFD54A' : '#FBF6EA'} stroke={INK} strokeWidth={3} />; })}
    </g>
  ) : null;
  const sars = T > SON && T < SON + 0.9 ? 12 * (1 - lin(T, SON, SON + 0.9)) : vurus * 3;
  return (
    <Sahne ad="y7/lab" u={lin(T, C.olcum, C.son)} ox={540} oy={900} sars={sars} karart={0.12}>
      {/* ses halkaları */}
      {Array.from({ length: n }, (_, i) => { const p = lin(T, pop(i), pop(i) + 0.6); return p > 0 && p < 1 ? <circle key={i} cx={95 + i * 92} cy={1190} r={60 + 340 * p} fill="none" stroke={KREM} strokeWidth={9} opacity={0.5 * (1 - p)} /> : null; })}
      {[0, 1, 2, 3].map((i) => { const p = lin(T, SON + i * 0.14, SON + 0.9 + i * 0.14); return p > 0 && p < 1 ? <circle key={`b${i}`} cx={370} cy={1170} r={80 + 900 * p} fill="none" stroke="#FF7A5A" strokeWidth={18} opacity={0.7 * (1 - p)} /> : null; })}
      {/* ölçer */}
      <g transform={`translate(${540 + Math.sin(T * 60) * sars} 800) scale(${ob(lin(u, 0, 0.35)) * 1.12})`}>
        <path d="M-345 45 V0 A345 345 0 0 1 345 0 V45 Q345 165 225 165 H-225 Q-345 165 -345 45 Z" fill="#E9D9B8" stroke={INK} strokeWidth={9} />
        <path d="M-318 20 A322 322 0 0 1 -150 -286" stroke="#FFF8E8" strokeWidth={11} fill="none" strokeLinecap="round" opacity={0.85} /><path d="M330 40 Q330 150 225 150 H-60" stroke="#B0905E" strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.6} />
        {[[-296, 92], [296, 92], [-226, 136], [226, 136]].map(([a, b], i) => <g key={i}><circle cx={a} cy={b} r={13} fill="#C3CAD8" stroke={INK} strokeWidth={5} /><path d={`M${a - 6} ${b - 5} l12 10`} stroke={INK} strokeWidth={4} /></g>)}
        <circle cx={-236} cy={72} r={17} fill={db > 105 && Math.floor(T * 10) % 2 ? '#FF4A3A' : '#5A1E1E'} stroke={INK} strokeWidth={5} /><circle cx={236} cy={72} r={17} fill={db > 105 ? '#1A5A38' : '#5BD68A'} stroke={INK} strokeWidth={5} />
        <path d="M-300 0 A300 300 0 0 1 300 0 Z" fill="#17122E" stroke={INK} strokeWidth={7} />
        {[[0, 70, '#5BD68A'], [70, 105, '#FFC46B'], [105, 140, '#FF4A3A']].map(([a, b, c]) => { const q = (v: number) => Math.PI * (1 - v / 140); const A = q(a as number), B = q(b as number); return <path key={a} d={`M${Math.cos(A) * 272} ${-Math.sin(A) * 272} A272 272 0 0 1 ${Math.cos(B) * 272} ${-Math.sin(B) * 272}`} stroke={c as string} strokeWidth={34} fill="none" />; })}
        {Array.from({ length: 29 }, (_, i) => { const a = Math.PI * (1 - i / 28), q = i % 4 ? 240 : 228; return <path key={`t${i}`} d={`M${Math.cos(a) * 250} ${-Math.sin(a) * 250} L${Math.cos(a) * q} ${-Math.sin(a) * q}`} stroke={KREM} strokeWidth={i % 4 ? 3 : 6} />; })}
        <path d="M-262 -40 A262 262 0 0 1 -60 -254 L-20 -120 Z" fill="#fff" opacity={0.06} />
        {[0, 40, 80, 120].map((v) => { const a = Math.PI * (1 - v / 140); return <text key={v} x={Math.cos(a) * 205} y={-Math.sin(a) * 205 + (v ? 14 : -8)} textAnchor="middle" fontFamily={fontDuz} fontSize={42} fill={KREM}>{v}</text>; })}
        <g transform={`rotate(${aci + Math.sin(T * 50) * 1.2})`}><path d="M-13 0 L0 -262 L13 0 Z" fill={SARI} stroke={INK} strokeWidth={5} /></g>
        <circle r={32} fill={SARI} stroke={INK} strokeWidth={6} />
        <text x={0} y={124} textAnchor="middle" fontFamily={fontDuz} fontSize={96} fill={db > 125 ? '#D8301E' : INK}>{Math.round(db)} dB</text>
      </g>
      {/* yumurta sırası (masada) */}
      {Array.from({ length: n }, (_, i) => { const x = 95 + i * 92, pp = lin(T, pop(i), pop(i) + 0.45); return pp <= 0 ? <Yumurta key={i} x={x} y={1195 - Math.max(0, Math.sin(lin(T, pop(i) - 0.2, pop(i)) * Math.PI)) * 14} s={0.95} titre={pop(i) - T < 0.3 ? T : 0} /> : patla(x, 1195, pp, 110, i); })}
      {T > 18.0 && T < SON && <Yumurta x={370} y={1140} s={2 * ob(lin(T, 18.0, 18.35)) * (1 + 0.08 * lin(T, 18.9, SON))} titre={T} />}
      {patla(370, 1150, lin(T, SON, SON + 0.8), 330, 9)}
      <Vurgu x={370} y={1150} u={lin(T, SON, SON + 0.5)} r={220} n={16} renk="#FFD54A" />
      <Etiket7 x={230} y={1345} s={`eggs: ${sayac >= 100 ? '~100' : sayac}`} o={lin(u, 0.4, 0.7)} />
      <Sunucu7 T={u} hedef={[740, 1250]} hal={T > 18.7 ? 'kulak' : 'goster'} goz={T > 18.7 ? 'sikis' : 'acik'} agiz={T > SON ? 'kocaman' : T > 18.7 ? 'eksi' : undefined} kas={T > 18.7 ? 'uzgun' : 'kalkik'} vur={[0.55, 1.2, 1.85, SON - C.olcum]} ek={(x, y, s) => <Leke x={x + 6} y={y - 552 * s + 6} s={s * 0.8} o={1} />} />
      {void buyuk}
    </Sahne>
  );
};

const BASLIK: [number, number, string, number][] = [
  [0.85, C.ding, '30 SECONDS.', 200],
  [C.ding + 0.1, C.kesit, 'LOOKS FINE', 200],
  [C.kesit + 0.1, 7.4, 'INSIDE THE YOLK', 200],
  [7.4, C.catal, 'HOTTER THAN\nBOILING.\nSTILL LIQUID.', 120],
  [C.catal + 0.1, C.pat, 'ONE POKE…', 200],
  [C.olcum + 0.1, C.son, 'UP TO 133 dB', 200],
  [C.son + 0.35, 26, 'SLICE IT FIRST', 200],
];
const KUCUK: [number, number, string][] = [[0.75, C.pat, "DON'T TRY THIS"]];
const EFEKT: [string, number, number][] = [
  ['y7/yumurta-pat', 0.02, 0.6],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/mw-beep', 0.85, 0.4],
  ['y7/mw-ding', C.ding, 0.5],
  ['whoosh', C.kesit - 0.08, 0.12], ['y7/fokurtu', 5.6, 0.4], ['y7/sicak', 7.4, 0.3],
  ['whoosh', C.catal - 0.08, 0.12], ['y7/saat-tik', C.catal + 0.2, 0.35],
  ['y7/yumurta-pat', C.pat, 0.75], ['y7/splat', C.pat + 0.15, 0.5], ['y7/vii', 12.1, 0.35], ['y7/boing', 12.95, 0.5], ['y7/wah', 13.4, 0.3],
  ['whoosh', C.olcum - 0.08, 0.12],
  ['y7/yumurta-pat', C.olcum + 0.5, 0.2], ['y7/yumurta-pat', C.olcum + 1.05, 0.22], ['y7/yumurta-pat', C.olcum + 1.6, 0.25], ['y7/yumurta-pat', C.olcum + 2.15, 0.28],
  ['y7/ibre', 18.0, 0.4], ['y7/yumurta-pat', 19.5, 0.7], ['y7/splat', 19.6, 0.35],
  ['whoosh', C.son - 0.08, 0.12], ['y7/bicak', 22.3, 0.5], ['y7/mw-beep', 25.6, 0.3],
];

export const Y7O5: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Mutfak T={Math.max(0, T)} P={C.pat + 0.1 + donarak(T) * 0.2} dev={1.45} />;
  else if (T < C.mutfak) {
    geri = lin(T, C.geri, C.mutfak);
    sahne = <Mutfak T={T} P={C.pat + 0.144 - (C.pat + 0.144 - 0.95) * io(geri)} />;
  } else if (T < C.kesit) sahne = <Mutfak T={T} />;
  else if (T < C.catal) sahne = <Kesit T={T} />;
  else if (T < C.olcum) sahne = <Mutfak T={T} />;
  else if (T < C.son) sahne = <Olcum T={T} />;
  else sahne = <Mutfak T={T} />;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      <AcilisVurgu f={f} cx={610} cy={1150} r={560} />
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o5/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT} kucuk={KUCUK}
        kesimler={[C.mutfak, C.kesit, C.catal, C.olcum, C.son]} yer={[[C.mutfak, C.kesit, 430, 40], [C.kesit, C.catal, 40, 290], [C.catal, C.olcum, 430, 40], [C.olcum, C.son, 40, 290], [C.son, 27, 430, 40]]} ortam={[['y7/mw-hum', 0.9, C.ding, 0.15]]} />
    </AbsoluteFill>
  );
};
