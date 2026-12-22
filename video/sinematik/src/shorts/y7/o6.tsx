/**
 * O-6 "You pour water on burning oil. Then what?" — tam animasyon (22 Ara 2026).
 * Güvenlik: tehlikeli an yalnızca çizgi film; doğru davranış (ocağı kapat, kapağı kaydır, kaldırma, yayılırsa çık) videoda.
 * Arka plan: public/y7/ocak-temiz.png (bardak ve kapak silindi, kodla çiziliyor).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { FPS, OFF } from '../ortak';
import { Cizgi } from './cizgi7';
import { BardakD, KapakD, KapakOn } from './esya7';
import { OcakCan } from './fon7';
import { AcilisVurgu, donarak, Kedi, YuzIs, zipla7 } from './kedi7';
import { basKonum, ik, lin, Poz, yumusat } from '../sessiz/kit';
import { Damla, KREM, MERCAN, r1, SARI } from '../y7sb/parcalar';
import { CanliAlev, Etiket7, GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, Sunucu7, tepe, Toz, Vurgu, Zemin } from './ortak7';
import WORDS from './o6-words.json';

const words = WORDS as Word[];
const SES = 25.25;
export const Y7_O6_FRAMES = 26 * FPS;

const C = { geri: 0.45, mutfak: 0.75, yavas: 2.4, kesit: 4.1, top: 10.8, sor: 13.8, coz: 15.5, bekle: 20.0, son: 24.1 };
const TAVA: [number, number] = [608, 1290];
const DUGME: [number, number] = [545, 1462];
const KANCA: [number, number] = [520, 830];
const BARDAK_YER: [number, number] = [430, 1330];
const CZ = { x: 250, y: 1878, s: 1.5 };
const kol = (tx: number, ty: number, side: 1 | -1 = 1, x = CZ.x, y = CZ.y) => ik(x, y, CZ.s, tx, ty, side);
const DUZ: [number, number] = [12, 10];
/** El hedefini ekranda düz çizgide taşır; açı karışımı kolu yüzün önünden geçiriyordu. */
const ara = (a: [number, number], b: [number, number], u: number): [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const EL_BARDAK: [number, number] = [BARDAK_YER[0], BARDAK_YER[1] - 70];
const EL_GERI: [number, number] = [452, 985];

/** Kapağın konumu (ses saniyesi). */
const kapakYer = (T: number): { x: number; y: number; aci: number; asili: boolean } => {
  if (T < 16.95 || T >= C.son + 0.5) return { x: KANCA[0], y: KANCA[1] + 40, aci: 90, asili: true };
  const a = io(lin(T, 16.95, 17.3));
  const b = io(lin(T, 17.25, 17.7));
  const x = a < 1 ? KANCA[0] + (470 - KANCA[0]) * a : 470 + (TAVA[0] - 470) * b;
  const y = a < 1 ? KANCA[1] + 40 + (TAVA[1] - 30 - KANCA[1] - 40) * a : TAVA[1] - 30 + 6 * b;
  return { x, y, aci: 90 * (1 - a) - 8 * (1 - b) * a, asili: false };
};

/** Mutfakta Çizgi pozu. */
const cizgiPoz = (T: number): Poz => {
  const b: Poz = { x: CZ.x, y: CZ.y, s: CZ.s, goz: 'acik', agiz: 'o', kas: 'catik', bakis: [1, 0.4], golge: true, nefes: true };
  const geride: [number, number] = kol(EL_GERI[0], EL_GERI[1], 1);
  // S2 + S6 (donmuş): bardağı geriye kaldırır
  if (T < C.yavas || (T >= C.sor && T < C.coz)) {
    const kalk = T >= C.sor ? 1 : io(lin(T, 1.4, 1.8));
    return { ...b, kolSag: kol(...ara(EL_BARDAK, EL_GERI, kalk), 1), kolSol: [20, 30], egim: -4 * kalk };
  }
  // S3: fırlatma (ağır çekim)
  if (T < C.kesit) {
    const at = io(lin(T, 2.85, 3.35));
    const ileri: [number, number] = kol(500, 1080, 1);
    return { ...b, goz: 'sok', agiz: 'o', kas: 'uzgun', kolSag: kolKaris(geride, ileri, at), egim: -4 + 14 * at, kolSol: [30, 40], bakis: [1, 0.6] };
  }
  // S5: alev topu, geriye savrulur
  if (T < C.sor) {
    const sav = io(lin(T, 11.15, 11.45));
    // top sönünce donakalır, göz kırpar, ağzından duman puflar
    const kal = T > 12.55;
    return { ...b, x: CZ.x - 25 * sav, goz: (T > 12.7 && T < 12.82) || (T > 12.94 && T < 13.06) ? 'kapali' : sav > 0.3 ? 'sok' : 'acik', agiz: kal ? 'o' : sav > 0.3 ? 'acik' : 'o', kas: 'uzgun', egim: (-18 + 13 * io(lin(T, 12.45, 12.75))) * sav, bakis: kal ? [0, 0] : [1, -0.6],
      kolSag: kolKaris(kol(500, 1080, 1), [112, 46], sav), kolSol: kolKaris([30, 40], [118, 40], sav) };
  }
  // S7: bardağı bırak, düğmeyi kapat, kapağı al ve kaydır
  if (T < C.bekle) {
    const birak = io(lin(T, 15.55, 15.85));
    const dug = tepe(T, 15.85, 16.05, 16.3, 16.55);
    const al = io(lin(T, 16.35, 16.95));
    const kp = kapakYer(T);
    const sal = io(lin(T, 17.75, 18.1));
    let el = ara(EL_GERI, EL_BARDAK, birak);
    el = ara(el, [DUGME[0], DUGME[1] - 10], io(lin(T, 15.85, 16.05)));
    el = ara(el, [kp.x - 45, kp.y - 10], al);
    let sag: [number, number] = kol(el[0], el[1], 1, CZ.x, CZ.y + 30 * dug);
    if (sal > 0) sag = kolKaris(sag, DUZ, sal);
    return { ...b, agiz: 'duz', kas: 'catik', bakis: [1, dug > 0.3 ? 0.9 : al > 0 && T < 17 ? -0.5 : 0.5], egim: 10 * dug, y: CZ.y + 30 * dug, kolSag: sag, kolSol: DUZ };
  }
  // S8: kollar kavuşturur, bekler; "get out" -> sola gösterir
  if (T < C.son) {
    const kav = io(lin(T, 20.05, 20.4)) * (1 - io(lin(T, 21.8, 22.1)));
    const goster = io(lin(T, 22.0, 22.3)) * (1 - io(lin(T, 23.8, 24.1)));
    const ayak = T < 21.8 ? Math.max(0, Math.sin(T * 9)) * 6 : 0;
    return { ...b, agiz: 'duz', kas: 'duz', goz: 'acik', bakis: goster > 0.5 ? [-1, 0] : [1, 0.5], y: CZ.y - ayak,
      kolSag: kolKaris(DUZ, [42, -80], kav), kolSol: goster > 0.01 ? kolKaris(DUZ, [95, -10], goster) : kolKaris(DUZ, [42, -80], kav), bas: goster * -6 };
  }
  // S9: kameraya döner, sonra bardağa uzanır (döngü)
  const don = io(lin(T, C.son, C.son + 0.25)) * (1 - io(lin(T, 25.2, 25.5)));
  const uzan = io(lin(T, 25.2, 25.75));
  return { ...b, goz: don > 0.5 ? 'mutlu' : 'acik', agiz: don > 0.5 ? 'sirit' : 'o', kas: 'kalkik', bakis: [1 - don, 0.4 - 0.4 * don], kolSag: kolKaris(DUZ, kol(...EL_BARDAK, 1), uzan) };
};
const cizgiPozY = yumusat(cizgiPoz, 0);

/** Bardak elde mi, ocağın kenarında mı? */
const elde = (T: number) => T < 15.82 || T >= 25.72;

/* ---------------- mutfak sahnesi ---------------- */
const KEDI: [number, number] = [962, 1262]; // sağ tezgâh
const Mutfak: React.FC<{ T: number; P?: number; donuk?: boolean; dev?: number }> = ({ T, P, donuk, dev = 1 }) => {
  const t = P ?? T; // poz zamanı (geri sarma için ayrı)
  const p = cizgiPozY(t);
  // alevler
  const kp = kapakYer(t);
  const kapali = t >= 17.65 && t < C.son + 0.5;
  const kayan = t >= 17.25 && t < 17.65;
  let alevO = 1;
  if (kapali) alevO = 1 - lin(t, 17.65, 18.25);
  if (t >= C.son + 0.5) alevO = 0;
  // alev topu
  const top = t >= C.top && t < C.sor ? lin(t, 10.95, 11.9) : 0;
  const topR = (120 + 260 * io(top)) * dev;
  const yanik = t >= 11.35 && t < C.sor;
  const kaciyor = t >= 22.35 && t < C.son + 0.15;
  const topY = TAVA[1] - 80 - 360 * io(top);
  const topO = t >= C.top && t < C.sor ? 1 - lin(t, 12.6, 13.6) : 0;
  const is = t >= C.top && t < C.sor ? lin(t, 11.2, 12.0) : 0;
  const alarm = t > 12.3 && t < C.sor ? Math.floor(t * 4) % 2 : 0;
  const elBardak = elde(t);
  const gl = elBardak ? null : BARDAK_YER;
  const atis = t >= 2.95 && t < C.kesit;
  const yavas = t >= C.yavas && t < C.kesit;
  const dugAci = t >= 16.05 && t < C.son + 0.5 ? -90 * io(lin(t, 16.0, 16.2)) : 0;
  const saat = t >= C.bekle && t < C.son;
  return (
    <Sahne ad="y7/ocak-temiz" u={lin(T, C.mutfak, C.son + 1.2)} ox={500} oy={1200} sars={t > 11.1 && t < 11.9 ? 8 * (1 - lin(t, 11.1, 11.9)) : 0}>
      <OcakCan t={T} gaz={t >= 16.05 && t < C.son + 0.5 ? 1 - lin(t, 16.05, 16.25) : 1} yag={kapali ? 0 : 1} />
      <Toz t={T} x0={200} x1={900} y0={780} y1={1250} renk={alevO > 0.2 ? '#FFB066' : '#FFE9BF'} />
      {/* ateşin duvara ışığı */}
      <ellipse cx={TAVA[0]} cy={TAVA[1] - 200} rx={420} ry={360} fill="#FF7A2A" opacity={0.12 * alevO + 0.05 * alevO * Math.sin(T * 13)} />
      {/* duman dedektörü: yalnızca alev topunda çalar */}
      {t > 12.0 && t < C.sor && T > C.top && (
        <g transform={`translate(170 640) scale(${ob(lin(t, 12.0, 12.25))}) rotate(${Math.sin(t * 50) * 4 * alarm})`}>
          <circle r={74} fill="#F4EEF8" stroke={INK} strokeWidth={6} /><circle r={48} fill="none" stroke="#B9AFC6" strokeWidth={7} strokeDasharray="14 10" />
          <circle r={18} fill={alarm ? '#FF3A2A' : '#6A2A2A'} stroke={INK} strokeWidth={4} />{alarm > 0 && <circle r={100} fill="none" stroke="#FF3A2A" strokeWidth={10} opacity={0.8} />}
          <text x={0} y={-100} textAnchor="middle" fontFamily={fontDuz} fontSize={60} fill="#FF6A5A" stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={alarm}>BEEP!</text>
        </g>
      )}
      {/* kapak kancası + asılı kapak */}
      <path d={`M${KANCA[0]} ${KANCA[1] - 10} v18 q0 14 12 14`} stroke="#2A2A33" strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* düğme */}
      <g transform={`translate(${DUGME[0]} ${DUGME[1]}) rotate(${dugAci})`}>
        <circle cx={3} cy={4} r={29} fill="#120818" opacity={0.5} /><circle r={26} fill="#5A3E52" stroke={INK} strokeWidth={4} /><circle r={17} fill="#3A2A3A" stroke="#8A6A80" strokeWidth={2.5} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M20 0 h4" stroke={INK} strokeWidth={3} transform={`rotate(${i * 30})`} />)}
        <rect x={-4} y={-22} width={8} height={20} rx={3} fill={SARI} />
      </g>
      {/* alevler (kapak kayarken kapağın sağında kalanlar) */}
      {alevO > 0 && (
        <g>
          <defs><clipPath id="o6-alev"><rect x={kayan || kapali ? kp.x + 70 : 0} y={0} width={1080} height={1920} /></clipPath></defs>
          <g clipPath="url(#o6-alev)">
            <CanliAlev x={TAVA[0]} y={TAVA[1] - 6} t={T} w={kapali ? 120 : 190} h={(kapali ? 120 : 250) * (yavas ? 1.1 : 1)} o={alevO} />
          </g>
        </g>
      )}
      {/* duman, kapak kapandıktan sonra */}
      {t >= 17.8 && t < C.son + 0.5 && [0, 1, 2].map((i) => {
        const ph = ((t - 17.8) * 0.5 + i / 3) % 1;
        return <circle key={i} cx={TAVA[0] + 60 + Math.sin(t * 2 + i) * 30} cy={TAVA[1] - 60 - ph * 380} r={30 + ph * 60} fill="#CFC8DA" opacity={(1 - ph) * 0.7 * (1 - lin(t, 21, 23.5) * 0.6)} />;
      })}
      {/* kapak */}
      {kp.asili ? (
        <g transform={`translate(${KANCA[0] + 12} ${KANCA[1] + 86}) rotate(${Math.sin(T * 1.5) * 2})`}>
          <KapakOn r={72} />
        </g>
      ) : (
        <KapakD x={kp.x} y={kp.y} w={118} aci={kp.aci} />
      )}
      {/* O2 okları geri seker */}
      {t >= 18.0 && t < 19.9 && [0, 1, 2].map((i) => {
        const ph = ((t - 18.0) * 0.9 + i / 3) % 1;
        const gelx = TAVA[0] - 250 + i * 190;
        const yy = TAVA[1] - 300 + (ph < 0.5 ? ph * 2 : 2 - ph * 2) * 220;
        return (
          <g key={i} opacity={Math.sin(ph * Math.PI)}>
            <circle cx={gelx} cy={yy} r={44} fill="#8FD3FF" stroke={INK} strokeWidth={3} />
            <text x={gelx} y={yy + 13} textAnchor="middle" fontFamily={fontDuz} fontSize={36} fill={INK}>O₂</text>
            {ph > 0.45 && ph < 0.6 && <path d={`M${gelx - 22} ${TAVA[1] - 100} l44 -30 M${gelx - 22} ${TAVA[1] - 130} l44 30`} stroke="#E8413A" strokeWidth={8} strokeLinecap="round" />}
          </g>
        );
      })}
      {/* ocak kenarındaki bardak */}
      {gl && <BardakD x={gl[0]} y={gl[1]} s={0.55} dolu={0.2} />}
      {/* fırlatılan su (ağır çekim) */}
      {atis && Array.from({ length: 12 }, (_, i) => {
        const u = lin(t, 3.1 + i * 0.03, 3.95 + i * 0.02);
        if (u <= 0 || u >= 1) return null;
        const x0 = 545, y0 = 1080, x1 = TAVA[0] - 30 + (r1(i + 600) - 0.5) * 140, y1 = TAVA[1] - 20;
        const x = x0 + (x1 - x0) * u;
        const y = y0 + (y1 - y0) * u - 190 * Math.sin(u * Math.PI);
        return <Damla key={i} x={x + (r1(i + 602) - 0.5) * 70} y={y + (r1(i + 603) - 0.5) * 60} r={20 + r1(i + 601) * 16} />;
      })}
      {/* alev topu + yanan yağ damlaları */}
      {top > 0 && topO > 0 && (
        <g opacity={topO}>
          <ellipse cx={TAVA[0]} cy={topY} rx={topR * 1.5} ry={topR * 1.25} fill="#FF9A2E" opacity={0.25} />
          {Array.from({ length: 26 }, (_, i) => {
            const a = (i / 26) * Math.PI * 2 + T * 0.6;
            const d = topR * (0.4 + r1(i + 20) * 0.5) * (0.9 + 0.1 * Math.sin(T * 9 + i));
            return <circle key={i} cx={TAVA[0] + Math.cos(a) * d} cy={topY + Math.sin(a) * d * 0.8} r={topR * (0.3 + r1(i + 21) * 0.22)} fill={i % 3 === 0 ? '#FF5A2A' : '#FF8A2E'} />;
          })}
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 - T;
            const d = topR * (0.15 + r1(i + 40) * 0.3);
            return <circle key={`i${i}`} cx={TAVA[0] + Math.cos(a) * d} cy={topY + Math.sin(a) * d * 0.8} r={topR * (0.2 + r1(i + 41) * 0.12)} fill="#FFD25E" />;
          })}
          <circle cx={TAVA[0]} cy={topY} r={topR * 0.22} fill="#FFF4C4" />
          {/* kıvrılan alev dilleri, is ve kıvılcım */}
          {Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * 6.28 + Math.sin(T * 2 + i) * 0.15, d = topR * 0.98, L = topR * (0.2 + 0.1 * Math.sin(T * 13 + i * 2)); return <path key={`dil${i}`} d={`M${-topR * 0.24} 14 C${-topR * 0.24} ${-L * 0.7} ${-topR * 0.04} ${-L * 0.6} ${topR * 0.1 * Math.sin(T * 9 + i)} ${-L} C${topR * 0.16} ${-L * 0.7} ${topR * 0.24} ${-L * 0.4} ${topR * 0.24} 14 Z`} fill={i % 2 ? '#FF6A2A' : '#FFA53A'} transform={`translate(${TAVA[0] + Math.cos(a) * d} ${topY + Math.sin(a) * d * 0.8}) rotate(${(a * 180) / Math.PI + 90})`} />; })}
          {Array.from({ length: 7 }, (_, i) => { const a = i * 0.9 + T * 1.2, d = topR * (0.35 + 0.07 * i); return <path key={`kv${i}`} d={`M${TAVA[0] + Math.cos(a) * d} ${topY + Math.sin(a) * d * 0.8} q${topR * 0.2} ${-topR * 0.16} ${topR * 0.3} ${topR * 0.05} q${-topR * 0.03} ${topR * 0.15} ${-topR * 0.15} ${topR * 0.09}`} stroke={i % 2 ? '#FFF0A8' : '#D8401E'} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />; })}
          {Array.from({ length: 8 }, (_, i) => { const ph = (T * 0.6 + i / 8) % 1; return <circle key={`is${i}`} cx={TAVA[0] + (r1(i + 55) - 0.5) * topR * 1.6} cy={topY - topR * (0.8 + ph)} r={26 + 46 * ph} fill="#2E2138" opacity={0.45 * (1 - ph)} />; })}
          {Array.from({ length: 22 }, (_, i) => {
            const u = lin(t, 10.9 + r1(i + 70) * 0.3, 12.2 + r1(i + 71) * 0.6);
            const a = -Math.PI / 2 + (r1(i + 72) - 0.5) * 2.4;
            const v = 500 + r1(i + 73) * 500;
            const x = TAVA[0] + Math.cos(a) * v * u;
            const y = TAVA[1] - 30 + Math.sin(a) * v * u + 600 * u * u;
            return u > 0 && u < 1 ? <circle key={`d${i}`} cx={x} cy={y} r={6 + r1(i + 74) * 8} fill="#FFB347" stroke="#FF5A2A" strokeWidth={3} /> : null;
          })}
        </g>
      )}
      {/* ısı parlaması */}
      {is > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#FF8A2E" opacity={tepe(t, 11.0, 11.3, 11.6, 12.6) * 0.35} />}
      {/* kedi tezgâhta: suyu görünce irkilir, alev topunda kararır, "get out" denince kaçar */}
      {!kaciyor && (() => {
        const kac = t >= 22.0 && t < 22.35 ? lin(t, 22.0, 22.35) : t >= C.son + 0.15 ? 1 - lin(t, C.son + 0.15, C.son + 0.5) : 0;
        const sok = (t >= C.yavas + 0.5 && t < C.kesit) || (t >= C.top && t < 12.5) || kac > 0;
        return <Kedi x={KEDI[0] + 260 * kac} y={KEDI[1] - zipla7(t, [3.3, 11.05], 130, 0.45) - Math.sin(kac * Math.PI) * 90} t={T} s={0.98} hal={sok ? 'sok' : t >= 18.2 && t < 21.9 ? 'mutlu' : 'otur'} bakis={yanik && t > 12.5 ? [0, 0] : [-0.8, 0.1]} isli={yanik ? 1 : 0} golge={kac === 0} />;
      })()}
      <Zemin y={1780} />
      <ellipse cx={p.x} cy={CZ.y + 6} rx={170} ry={24} fill="#000" opacity={0.4} />
      <Cizgi {...p} yanik={yanik} elSag={elBardak ? <g transform="rotate(0)"><BardakD x={10} y={70} s={0.55} aci={atis ? -95 * io(lin(t, 3.0, 3.3)) : 0} dolu={t > 3.15 && t < C.sor ? 0.08 : 0.75} /></g> : undefined} />
      {/* kurum içinde kalan yüz: kapüşon tüter, ağızdan duman puflar */}
      {yanik && <YuzIs x={basKonum(p)[0]} y={basKonum(p)[1]} s={CZ.s} t={T} puf={lin(t, 13.1, 13.65)} />}
      <Vurgu x={TAVA[0]} y={TAVA[1] - 160} u={t >= C.top && t < C.sor ? lin(t, 10.95, 11.5) : 0} r={330} n={18} renk="#FFD25E" />
      {/* saat */}
      {saat && (
        <g transform={`translate(830 720) scale(${ob(lin(t, C.bekle + 0.2, C.bekle + 0.5))})`}>
          <circle cx={5} cy={7} r={80} fill="#120818" opacity={0.45} /><path d="M-52 58 l-16 24 M52 58 l16 24" stroke={INK} strokeWidth={13} strokeLinecap="round" />{[-1, 1].map((g) => <path key={g} d={`M${g * 22} -78 q${g * 12} -30 ${g * 42} 2 Z`} fill="#D8A03A" stroke={INK} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${Math.sin(t * 40) * 2})`} />)}<circle r={80} fill="#D8483A" stroke={INK} strokeWidth={6} /><circle r={66} fill="#FFF4DC" stroke={INK} strokeWidth={4} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0 -59 v${i % 3 ? 6 : 11}`} stroke={INK} strokeWidth={i % 3 ? 3 : 5} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}<path d="M-66 -22 A70 70 0 0 1 -24 -66" stroke="#FFB0A0" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={`M0 0 L${Math.sin(t * 6) * 52} ${-Math.cos(t * 6) * 52}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d={`M0 0 L${Math.sin(t * 0.5) * 34} ${-Math.cos(t * 0.5) * 34}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M-14 -82 h28" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      {/* çıkış işareti */}
      {t >= 22.0 && t < C.son && (
        <g transform={`translate(110 620) scale(${ob(lin(t, 22.0, 22.3))})`}>
          <rect x={-90} y={-48} width={180} height={96} rx={12} fill="#1FA463" stroke={INK} strokeWidth={5} />
          <text x={0} y={16} textAnchor="middle" fontFamily={fontDuz} fontSize={46} fill="#fff">EXIT</text>
        </g>
      )}
      {donuk && <rect x={40} y={40} width={1000} height={1840} fill="none" stroke={KREM} strokeWidth={8} strokeDasharray="34 22" />}
    </Sahne>
  );
};

/* ---------------- S4: tava kesiti ---------------- */
const Kesit: React.FC<{ T: number }> = ({ T }) => {
  const t = T - C.kesit;
  const ust = 860, dip = 1200;
  const kiyas = io(lin(T, 8.1, 8.45));
  const kup = io(lin(T, 8.75, 10.1));
  const patla = lin(T, 7.45, 8.3);
  const N = 7;
  const sar = T > 6.85 && T < 8.2 ? 7 : 0;
  const yuzey = Array.from({ length: 41 }, (_, i) => `L${120 + i * 20.5} ${ust + Math.sin(i * 0.6 + T * 3) * 7 + (sar ? Math.sin(i * 1.9 + T * 26) * 16 * patla : 0)}`).join(' ');
  return (
    <Sahne ad="" ton="sicak" zaman={T} u={lin(T, C.kesit, C.top)} ox={540} oy={900} sars={sar}>
      <Toz t={T} renk="#FFB066" />
      <defs>
        <linearGradient id="o6-yag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFD45E" /><stop offset="0.5" stopColor="#F2A02E" /><stop offset="1" stopColor="#C85A1C" /></linearGradient>
        <radialGradient id="o6-buh" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#C9CDEB" /></radialGradient>
        {/* tavanın içi, üstü açık: buhar yandan ve dipten taşmaz */}
        <clipPath id="o6-ic"><path d={`M-200 0 H1280 V800 H964 L902 ${dip} Q530 ${dip + 42} 158 ${dip} L96 800 H-200 Z`} /></clipPath>
      </defs>
      <g opacity={1 - kiyas}>
        <CanliAlev x={530} y={ust + 14} t={T} w={680} h={260 + 160 * patla} n={13} />
        {/* sap, gövde, kenar kalınlığı */}
        <path d="M950 850 L1110 800 V860 L955 915 Z" fill="#2A2A33" stroke={INK} strokeWidth={6} />
        <path d="M80 800 H980 L925 1235 Q530 1300 135 1235 Z" fill="#3A3A46" stroke={INK} strokeWidth={8} />
        <path d="M116 850 L158 1200 M108 1000 l12 100" stroke="#6E7288" strokeWidth={9} strokeLinecap="round" opacity={0.8} /><path d="M150 1226 Q530 1284 910 1226" stroke="#FF8A3A" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75} />
        <circle cx={986} cy={866} r={9} fill="#D5DAE4" stroke={INK} strokeWidth={4} /><circle cx={1024} cy={856} r={9} fill="#D5DAE4" stroke={INK} strokeWidth={4} /><path d="M1000 842 L1100 812" stroke="#6E7288" strokeWidth={8} strokeLinecap="round" />
        <path d="M80 800 H980" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d="M84 800 H976" stroke="#5A5E72" strokeWidth={19} strokeLinecap="round" /><path d="M96 795 H964" stroke="#C3CAD8" strokeWidth={5} strokeLinecap="round" />
        <path d={`M112 ${ust} ${yuzey} L948 ${ust} L902 ${dip} Q530 ${dip + 42} 158 ${dip} Z`} fill="url(#o6-yag)" />
        <path d={`M120 ${ust} ${yuzey}`} stroke="#FFF0A8" strokeWidth={9} fill="none" />
        {/* ısınan yağın dönen akıntıları */}
        {[0, 1, 2, 3].map((k) => <path key={`ak${k}`} d={`M${250 + k * 180} ${dip - 40} q-54 -130 0 -230 q46 -52 78 4 q26 120 -20 200`} stroke="#FFE08A" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="46 34" strokeDashoffset={-T * 130} opacity={0.4} />)}
        <path d={`M150 ${ust + 34} Q530 ${ust + 58} 910 ${ust + 34}`} stroke="#FFF6D0" strokeWidth={6} fill="none" opacity={0.45} />
        <path d="M170 930 q-4 120 22 220" stroke="#FFF0A8" strokeWidth={15} fill="none" strokeLinecap="round" opacity={0.6} />
        {Array.from({ length: 16 }, (_, i) => { const ph = (T * (0.3 + r1(i + 31) * 0.4) + r1(i + 32)) % 1; return <circle key={i} cx={200 + r1(i + 33) * 660} cy={dip - ph * 320} r={4 + r1(i + 34) * 7} fill="#FFF0A8" opacity={0.5 * Math.sin(ph * Math.PI)} />; })}
        {/* ocak alevi altta */}
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${200 + i * 66} 1345 q${-18 + Math.sin(T * 15 + i) * 6} ${-40 - Math.sin(T * 19 + i) * 12} 0 -76 q22 40 0 76 Z`} fill={i % 2 ? '#5BB8FF' : '#8FD3FF'} opacity={0.9} />)}
        {Array.from({ length: 11 }, (_, i) => <path key={`g${i}`} d={`M${202 + i * 66} 1342 q${-7 + Math.sin(T * 17 + i) * 3} -20 0 -36 q9 18 0 36 Z`} fill="#F0FBFF" />)}
        <path d="M150 1352 H910" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d="M150 1352 H910" stroke="#4A4658" strokeWidth={20} strokeLinecap="round" /><path d="M160 1347 H900" stroke="#8E8AA2" strokeWidth={4} strokeLinecap="round" />{Array.from({ length: 11 }, (_, i) => <circle key={`d${i}`} cx={200 + i * 66} cy={1351} r={5} fill={INK} />)}
        {/* damlalar: düşer, batar, dipte buhara patlar */}
        <g clipPath="url(#o6-ic)">
        {Array.from({ length: N }, (_, i) => {
          const x = 235 + i * 98 + (r1(i + 11) - 0.5) * 46;
          const ge = r1(i + 12) * 0.4;
          const dus = lin(T, 4.2 + ge, 4.65 + ge);
          const bat = io(lin(T, 4.7 + ge, 6.2 + ge));
          const buh = lin(T, 6.8 + ge * 0.7, 7.15 + ge * 0.7);
          if (dus <= 0) return null;
          const yb = dip - 34 - r1(i + 13) * 30;
          const y = dus < 1 ? 380 + (ust - 380) * dus * dus : ust + (yb - ust) * bat;
          const r = 25 + r1(i + 14) * 10;
          if (buh <= 0) return (
            <g key={i}>
              {dus >= 1 && bat < 0.25 && <ellipse cx={x} cy={ust} rx={30 + 200 * bat} ry={8 + 26 * bat} fill="none" stroke="#FFF0A8" strokeWidth={7} opacity={1 - bat * 4} />}
              {bat > 0.05 && bat < 0.95 && [0, 1].map((k) => <circle key={k} cx={x + (k ? 16 : -14)} cy={y - 60 - k * 26 - Math.sin(T * 9 + k) * 8} r={6} fill="#FFF0A8" opacity={0.8} />)}
              <Damla x={x + Math.sin(T * 7 + i) * 8 * bat} y={y} r={r * 1.35 * (T > 6.5 ? 1 + 0.14 * Math.sin(T * 44) : 1)} />
              {/* damlanın yüzü: önce şaşkın, ısındıkça panikte */}
              <g transform={`translate(${x + Math.sin(T * 7 + i) * 8 * bat} ${y - 5})`}><path d="M-13 -9 q-3 9 1 17" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" /><circle cx={-5} cy={0} r={3.6} fill={INK} /><circle cx={6} cy={0} r={3.6} fill={INK} /><ellipse cx={0.5} cy={9} rx={3} ry={T > 6.2 ? 5 : 2.4} fill={INK} /></g>
            </g>
          );
          const yuk = Math.pow(lin(T, 6.95 + ge * 0.7, 7.95 + ge * 0.7), 1.6);
          const R = r + (88 + r1(i + 15) * 44) * ob(buh);
          const Y = yb - (yb - ust + 190) * yuk;
          const kab = Array.from({ length: 7 }, (_, k) => { const a = (k / 7) * Math.PI * 2 + i; return [Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.52, R * (0.42 + 0.08 * Math.sin(T * 17 + k * 2))]; });
          return (
            <g key={i} transform={`translate(${x + Math.sin(T * 15 + i) * 10} ${Y})`} opacity={1 - lin(yuk, 0.85, 1)}>
              {kab.map(([a, c, q], k) => <circle key={k} cx={a} cy={c} r={q + 5} fill={INK} />)}
              {kab.map(([a, c, q], k) => <circle key={`k${k}`} cx={a} cy={c} r={q} fill="url(#o6-buh)" />)}
              <circle r={R * 0.62} fill="#F4F2FF" />
              <path d={`M${-R * 0.4} ${-R * 0.35} q${R * 0.25} ${-R * 0.3} ${R * 0.6} ${-R * 0.12}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
        </g>
        {/* yüzeyden fırlayan yanan yağ */}
        {Array.from({ length: 30 }, (_, i) => {
          const u = lin(T, 7.35 + r1(i + 80) * 0.5, 8.1 + r1(i + 81) * 0.4);
          if (u <= 0 || u >= 1) return null;
          const x0 = 220 + r1(i + 82) * 640;
          return <Damla key={i} x={x0 + (r1(i + 83) - 0.5) * 420 * u} y={ust - 900 * u + 720 * u * u} r={13 + r1(i + 84) * 15} renk={i % 2 ? '#FF8A2E' : '#FFC23A'} />;
        })}
        <Etiket7 x={380} y={1420} s="water is heavier" renk="#8FD3FF" o={tepe(T, 4.6, 4.8, 6.4, 6.6)} />
        <Etiket7 x={690} y={1130} s="oil ~200°C+" renk={SARI} o={tepe(T, 5.6, 5.8, 6.7, 6.9)} boy={40} />
      </g>
      {/* 1 damla → 1.700 kat hacim: küpün kenarı ~12 kat (1.700'ün küp kökü) */}
      {kiyas > 0 && (
        <g opacity={kiyas}>
          <g transform={`translate(150 ${1190 + Math.sin(T * 4) * 6})`}>
            <rect x={-25} y={-25} width={50} height={50} rx={8} fill="#4FA8FF" stroke={INK} strokeWidth={6} /><rect x={-16} y={-17} width={13} height={13} rx={4} fill="#fff" opacity={0.8} />
          </g>
          <Etiket7 x={155} y={1275} s="water" renk="#8FD3FF" o={1} boy={42} />
          {kup > 0.02 && (() => {
            const K = 600 * kup, d = 74 * kup, x0 = 330, y1 = 1215, w = Math.sin(T * 12) * 5 * (1 - lin(T, 10, 10.5));
            return (
              <g>
                <path d={`M${x0} ${y1 - K} l${d} ${-d} h${K} l${-d} ${d} Z`} fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                <path d={`M${x0 + K} ${y1 - K} l${d} ${-d} v${K} l${-d} ${d} Z`} fill="#A9AEDA" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                <rect x={x0} y={y1 - K} width={K} height={K} rx={8} fill="url(#o6-buh)" stroke={INK} strokeWidth={8} />
                {Array.from({ length: 14 }, (_, i) => { const ph = (T * 0.4 + r1(i + 91)) % 1; return <circle key={i} cx={x0 + K * (0.14 + 0.72 * r1(i + 90)) + w} cy={y1 - K * (0.12 + 0.76 * ph)} r={K * (0.05 + 0.05 * r1(i + 92))} fill="#fff" opacity={0.85 * Math.sin(ph * Math.PI)} />; })}
                <text x={x0 + K / 2} y={y1 - K / 2 + 50 * kup} textAnchor="middle" fontFamily={fontDuz} fontSize={150 * kup} fill="#2A2058">×1,700</text>
                <text x={x0 + K / 2} y={y1 - K / 2 + 130 * kup} textAnchor="middle" fontFamily={fontDuz} fontSize={62 * kup} fill="#5A4E92">steam</text>
              </g>
            );
          })()}
        </g>
      )}
      <Sunucu7 T={t} hedef={T > 8.4 ? [745, 1290] : [740, 1330]} hal={T > 6.85 && T < 8.4 ? 'kork' : 'goster'} goz={T > 6.85 ? 'sok' : 'acik'} vur={[1.25, 2.75, 5.0]} />
    </Sahne>
  );
};

const BASLIK: [number, number, string, number][] = [
  [0.95, C.yavas, 'WAIT!', 200],
  [C.yavas + 0.05, C.kesit, 'SLOW-MO', 230],
  [C.kesit + 0.1, 6.8, 'WATER SINKS', 200],
  [6.8, 8.15, 'FLASH!', 200],
  [8.2, C.top, '~1,700× STEAM', 200],
  [11.2, C.sor, 'FIREBALL', 200],
  [14.2, C.coz, 'SO WHAT WORKS?', 200],
  [15.6, C.bekle, 'HEAT OFF.\nLID ON.', 200],
  [C.bekle, C.son, 'LEAVE IT ON.', 200],
];
const KUCUK: [number, number, string][] = [[0.75, C.sor, "DON'T TRY THIS"], [22.0, C.son, 'IF IT SPREADS, GET OUT.']];
const EFEKT: [string, number, number][] = [
  ['y7/alev-topu', 0, 0.6],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/agir-cekim', C.yavas + 0.4, 0.5],
  ['whoosh', C.kesit - 0.08, 0.12],
  ['y7/tislama', 4.4, 0.45], ['y7/kabarcik-pat', 6.85, 0.55], ['y7/tislama', 7.0, 0.5],
  ['pop', 8.6, 0.3],
  ['whoosh', C.top - 0.08, 0.12],
  ['y7/tislama', 10.85, 0.5], ['y7/alev-topu', 11.0, 0.7], ['y7/alarm', 12.3, 0.35],
  ['y7/puf', 13.1, 0.5],
  ['y7/geri-sar', C.sor, 0.55],
  ['y7/dugme-tik', 16.0, 0.6], ['y7/kapak-klank', 17.6, 0.6], ['y7/sonme', 17.7, 0.5],
  ['y7/saat-tik', C.bekle + 0.2, 0.3],
  ['ding', 22.05, 0.2], ['y7/vii', 22.05, 0.3],
];

export const Y7O6: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Mutfak T={Math.max(0, T)} P={11.5 + donarak(T) * 1.4} dev={1.28} />;
  else if (T < C.mutfak) {
    geri = lin(T, C.geri, C.mutfak);
    sahne = <Mutfak T={T} P={11.8 - 10 * geri} />;
  } else if (T < C.kesit) sahne = <Mutfak T={T} />;
  else if (T < C.top) sahne = <Kesit T={T} />;
  else if (T < C.sor) sahne = <Mutfak T={T} />;
  else if (T < 14.3) {
    geri = lin(T, C.sor, 14.3);
    sahne = <Mutfak T={T} P={13.6 - (13.6 - 1.9) * io(geri)} />;
  } else if (T < C.coz) sahne = <Mutfak T={T} P={1.9} donuk />;
  else sahne = <Mutfak T={T} />;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      <AcilisVurgu f={f} cx={608} cy={900} />
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o6/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT} kucuk={KUCUK}
        kesimler={[C.mutfak, C.kesit, C.top, C.coz]} yer={[[C.mutfak, C.kesit, 430, 40], [C.kesit, C.top, 40, 290], [C.top, 27, 430, 40]]} ortam={[['y7/alev-citirti', C.mutfak, 17.9, 0.18]]} />
      {void MERCAN}
    </AbsoluteFill>
  );
};
