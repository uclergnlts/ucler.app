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
import { Cizgi, FPS, OFF } from '../ortak';
import { ik, lin, Poz, yumusat } from '../sessiz/kit';
import { Bardak, Damla, Kapak, KREM, MERCAN, r1, SARI } from '../y7sb/parcalar';
import { CanliAlev, GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, tepe, Toz, Zemin } from './ortak7';
import WORDS from './o6-words.json';

const words = WORDS as Word[];
const SES = 25.25;
export const Y7_O6_FRAMES = 26 * FPS;

const C = { geri: 0.45, mutfak: 0.75, yavas: 2.4, kesit: 4.1, top: 10.8, sor: 13.8, coz: 15.5, bekle: 20.0, son: 24.1 };
const TAVA: [number, number] = [608, 1290];
const DUGME: [number, number] = [545, 1462];
const KANCA: [number, number] = [520, 830];
const BARDAK_YER: [number, number] = [290, 1262];
const CZ = { x: 250, y: 1878, s: 1.5 };
const kol = (tx: number, ty: number, side: 1 | -1 = 1, x = CZ.x, y = CZ.y) => ik(x, y, CZ.s, tx, ty, side);
const DUZ: [number, number] = [12, 10];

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
  const tutus: [number, number] = kol(300, 1180, 1);
  const geride: [number, number] = kol(250, 930, 1);
  // S2 + S6 (donmuş): bardağı geriye kaldırır
  if (T < C.yavas || (T >= C.sor && T < C.coz)) {
    const kalk = T >= C.sor ? 1 : io(lin(T, 1.4, 1.8));
    return { ...b, kolSag: kolKaris(tutus, geride, kalk), kolSol: [20, 30], egim: -4 * kalk };
  }
  // S3: fırlatma (ağır çekim)
  if (T < C.kesit) {
    const at = io(lin(T, 2.85, 3.35));
    const ileri: [number, number] = kol(500, 1080, 1);
    return { ...b, agiz: 'kocaman', kolSag: kolKaris(geride, ileri, at), egim: -4 + 14 * at, kolSol: [30, 40], bakis: [1, 0.6] };
  }
  // S5: alev topu, geriye savrulur
  if (T < C.sor) {
    const sav = io(lin(T, 11.15, 11.45));
    return { ...b, x: CZ.x - 25 * sav, goz: sav > 0.3 ? 'sok' : 'acik', agiz: 'kocaman', kas: 'kalkik', egim: -18 * sav, bakis: [1, -0.6],
      kolSag: kolKaris(kol(500, 1080, 1), [150, 140], sav), kolSol: kolKaris([30, 40], [150, 140], sav) };
  }
  // S7: bardağı bırak, düğmeyi kapat, kapağı al ve kaydır
  if (T < C.bekle) {
    const birak = io(lin(T, 15.55, 15.85));
    const dug = tepe(T, 15.85, 16.05, 16.3, 16.55);
    const al = io(lin(T, 16.55, 16.95));
    const kp = kapakYer(T);
    const kapakEl: [number, number] = kol(kp.x - 45, kp.y - 10, 1);
    const sal = io(lin(T, 17.75, 18.1));
    let sag: [number, number] = kolKaris(geride, kol(BARDAK_YER[0], BARDAK_YER[1] - 70, 1), birak);
    if (dug > 0) sag = kolKaris(sag, kol(DUGME[0], DUGME[1] - 10, 1, CZ.x, CZ.y + 40), dug);
    if (T > 16.4) sag = kolKaris(sag, kapakEl, al);
    if (sal > 0) sag = kolKaris(sag, DUZ, sal);
    return { ...b, agiz: 'duz', kas: 'catik', bakis: [1, dug > 0.3 ? 0.9 : al > 0 && T < 17 ? -0.5 : 0.5], egim: 10 * dug, y: CZ.y + 30 * dug, kolSag: sag, kolSol: DUZ };
  }
  // S8: kollar kavuşturur, bekler; "get out" -> sola gösterir
  if (T < C.son) {
    const kav = io(lin(T, 20.05, 20.4)) * (1 - io(lin(T, 21.8, 22.1)));
    const goster = io(lin(T, 22.0, 22.3)) * (1 - io(lin(T, 23.8, 24.1)));
    const ayak = T < 21.8 ? Math.max(0, Math.sin(T * 9)) * 6 : 0;
    return { ...b, agiz: 'duz', kas: 'duz', goz: 'acik', bakis: goster > 0.5 ? [-1, 0] : [1, 0.5], y: CZ.y - ayak,
      kolSag: kolKaris(DUZ, [70, 120], kav), kolSol: goster > 0.01 ? kolKaris(DUZ, [95, -10], goster) : kolKaris(DUZ, [70, 120], kav), bas: goster * -6 };
  }
  // S9: kameraya döner, sonra bardağa uzanır (döngü)
  const don = io(lin(T, C.son, C.son + 0.25)) * (1 - io(lin(T, 25.2, 25.5)));
  const uzan = io(lin(T, 25.2, 25.75));
  return { ...b, goz: don > 0.5 ? 'mutlu' : 'acik', agiz: don > 0.5 ? 'sirit' : 'o', kas: 'kalkik', bakis: [1 - don, 0.4 - 0.4 * don], kolSag: kolKaris(DUZ, kol(BARDAK_YER[0], BARDAK_YER[1] - 70, 1), uzan) };
};
const cizgiPozY = yumusat(cizgiPoz, 0);

/** Bardak elde mi, ocağın kenarında mı? */
const elde = (T: number) => T < 15.75 || T >= 25.6;

/* ---------------- mutfak sahnesi ---------------- */
const Mutfak: React.FC<{ T: number; P?: number; donuk?: boolean }> = ({ T, P, donuk }) => {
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
  const topR = 120 + 260 * io(top);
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
      <Toz t={T} x0={200} x1={900} y0={780} y1={1250} renk={alevO > 0.2 ? '#FFB066' : '#FFE9BF'} />
      {/* ateşin duvara ışığı */}
      <ellipse cx={TAVA[0]} cy={TAVA[1] - 200} rx={420} ry={360} fill="#FF7A2A" opacity={0.12 * alevO + 0.05 * alevO * Math.sin(T * 13)} />
      {/* duman dedektörü */}
      <g transform="translate(150 250)">
        <ellipse cx={0} cy={0} rx={56} ry={18} fill="#EDE6F2" stroke={INK} strokeWidth={4} />
        <circle cx={26} cy={2} r={7} fill={alarm ? '#FF3A2A' : '#6A2A2A'} />
        {alarm > 0 && <circle cx={26} cy={2} r={30} fill="#FF3A2A" opacity={0.35} />}
      </g>
      {/* kapak kancası + asılı kapak */}
      <path d={`M${KANCA[0]} ${KANCA[1] - 10} v18 q0 14 12 14`} stroke="#2A2A33" strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* düğme */}
      <g transform={`translate(${DUGME[0]} ${DUGME[1]}) rotate(${dugAci})`}>
        <circle cx={0} cy={0} r={24} fill="#3A2A3A" stroke={INK} strokeWidth={4} />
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
          <circle cx={0} cy={0} r={72} fill="#B8BECC" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={0} r={52} fill="none" stroke="#fff" strokeWidth={4} opacity={0.35} />
          <path d="M-40 -40 q30 -22 60 -8" stroke="#fff" strokeWidth={7} fill="none" opacity={0.5} strokeLinecap="round" />
          <circle cx={0} cy={0} r={18} fill="#2A2A33" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-68} r={9} fill="#2A2A33" />
        </g>
      ) : (
        <Kapak x={kp.x} y={kp.y} w={118} aci={kp.aci} />
      )}
      {/* O2 okları geri seker */}
      {t >= 18.0 && t < 19.9 && [0, 1, 2].map((i) => {
        const ph = ((t - 18.0) * 0.9 + i / 3) % 1;
        const gelx = TAVA[0] - 260 + i * 260;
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
      {gl && <Bardak x={gl[0]} y={gl[1]} s={0.55} dolu={0.2} />}
      {/* fırlatılan su (ağır çekim) */}
      {atis && Array.from({ length: 12 }, (_, i) => {
        const u = lin(t, 3.1 + i * 0.03, 3.95 + i * 0.02);
        if (u <= 0 || u >= 1) return null;
        const x0 = 470, y0 = 1010, x1 = TAVA[0] - 30 + (r1(i + 600) - 0.5) * 140, y1 = TAVA[1] - 20;
        const x = x0 + (x1 - x0) * u;
        const y = y0 + (y1 - y0) * u - 160 * Math.sin(u * Math.PI);
        return <Damla key={i} x={x} y={y} r={16 + r1(i + 601) * 12} />;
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
      <Zemin y={1780} />
      <ellipse cx={p.x} cy={CZ.y + 6} rx={170} ry={24} fill="#000" opacity={0.4} />
      <Cizgi {...p} elSag={elBardak ? <g transform="rotate(0)"><Bardak x={10} y={70} s={0.55} aci={atis ? -95 * io(lin(t, 3.0, 3.3)) : 0} dolu={atis && t > 3.15 ? 0.1 : 0.75} /></g> : undefined} />
      {/* kömür kaşlar + duman */}
      {t >= 11.4 && t < C.sor && (
        <g>
          {[0, 1].map((i) => {
            const ph = ((t - 11.4) * 0.9 + i * 0.5) % 1;
            return <circle key={i} cx={p.x - 60 + i * 80 + Math.sin(t * 3 + i) * 12} cy={CZ.y - 700 * CZ.s - ph * 200} r={18 + ph * 30} fill="#6A6478" opacity={(1 - ph) * 0.6} />;
          })}
        </g>
      )}
      {/* saat */}
      {saat && (
        <g transform={`translate(830 720) scale(${ob(lin(t, C.bekle + 0.2, C.bekle + 0.5))})`}>
          <circle cx={0} cy={0} r={70} fill="#FFF4DC" stroke={INK} strokeWidth={6} />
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
  const yagUst = 1020, dip = 1380;
  const kiyas = lin(T, 8.15, 8.5);
  const kup = io(lin(T, 8.6, 10.0));
  return (
    <Sahne ad="" u={lin(T, C.kesit, C.top)} ox={540} oy={900}>
      <Toz t={T} renk="#FFB066" />
      <g transform="translate(0 -240)">
      {/* tava gövdesi */}
      <g opacity={1 - kiyas * 0.82}>
        <path d="M110 960 H970 L910 1420 Q540 1480 170 1420 Z" fill="#3A3A44" stroke={KREM} strokeWidth={6} />
        <defs>
          <linearGradient id="o6-yag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFC24A" />
            <stop offset="1" stopColor="#E8812A" />
          </linearGradient>
        </defs>
        <path d={`M140 ${yagUst} H940 L895 ${dip} Q540 ${dip + 50} 185 ${dip} Z`} fill="url(#o6-yag)" />
        {/* yağ yüzeyindeki alev */}
        <CanliAlev x={540} y={yagUst + 4} t={T} w={640} h={200} n={13} o={0.95} />
        <text x={760} y={1300} textAnchor="middle" fontFamily={fontDuz} fontSize={40} fill="#7A3A10">OIL ~200°C+</text>
        {/* düşen ve batan damlalar */}
        {Array.from({ length: 6 }, (_, i) => {
          const x = 330 + i * 80;
          const dus = lin(T, 4.2 + i * 0.08, 4.8 + i * 0.08);
          const bat = io(lin(T, 4.9 + i * 0.08, 6.3 + i * 0.06));
          const buh = lin(T, 6.85 + i * 0.05, 7.3 + i * 0.05);
          if (dus <= 0) return null;
          const y = dus < 1 ? 640 + (yagUst - 640) * dus * dus : yagUst + (dip - 30 - yagUst) * bat;
          if (buh <= 0) return <Damla key={i} x={x} y={y} r={18} />;
          const yuk = io(lin(T, 7.0 + i * 0.05, 8.0 + i * 0.05));
          const r = 18 + 80 * Math.sqrt(buh);
          return (
            <g key={i} opacity={1 - lin(T, 7.9 + i * 0.05, 8.2 + i * 0.05)}>
              <circle cx={x + Math.sin(T * 20 + i) * 6} cy={dip - 30 - (dip - 30 - yagUst + 40) * yuk} r={r} fill="#F4F0FA" stroke={INK} strokeWidth={4} opacity={0.92} />
            </g>
          );
        })}
        {/* yüzeyden fırlayan yanan yağ */}
        {Array.from({ length: 18 }, (_, i) => {
          const u = lin(T, 7.55 + r1(i + 80) * 0.4, 8.3 + r1(i + 81) * 0.3);
          if (u <= 0 || u >= 1) return null;
          const x0 = 300 + r1(i + 82) * 480;
          return <circle key={i} cx={x0 + (r1(i + 83) - 0.5) * 300 * u} cy={yagUst - 560 * u + 500 * u * u} r={8 + r1(i + 84) * 8} fill="#FFB347" stroke="#FF5A2A" strokeWidth={3} />;
        })}
        {/* "su yağdan ağır" etiketi */}
        <g opacity={tepe(T, 4.6, 4.9, 6.6, 6.9)}>
          <rect x={210} y={1440} width={660} height={84} rx={18} fill="#120C22" />
          <text x={540} y={1496} textAnchor="middle" fontFamily={fontDuz} fontSize={40} fill="#8FD3FF">water is heavier → sinks</text>
        </g>
      </g>
      {/* 1 damla vs 1.700 kat buhar */}
      {kiyas > 0 && (
        <g opacity={kiyas}>
          <g transform="translate(250 1180)">
            <Damla x={0} y={0} r={34} />
            <text x={0} y={90} textAnchor="middle" fontFamily={fontDuz} fontSize={40} fill={KREM}>1 drop</text>
          </g>
          {kup > 0.03 && <g transform={`translate(650 ${1230 - 175 * kup})`}>
            <rect x={-175 * kup - 2} y={-175 * kup - 2} width={350 * kup + 4} height={350 * kup + 4} rx={30 * kup} fill="#F4F0FA" stroke={INK} strokeWidth={5} opacity={0.92} />
            {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={(r1(i + 90) - 0.5) * 260 * kup} cy={(r1(i + 91) - 0.5) * 260 * kup} r={22 * kup} fill="#fff" opacity={0.6} />)}
            <text x={0} y={16} textAnchor="middle" fontFamily={fontDuz} fontSize={70} fill="#22184A" opacity={lin(T, 9.3, 9.6)}>×1,700</text>
          </g>}
          <text x={650} y={1490} textAnchor="middle" fontFamily={fontDuz} fontSize={40} fill={KREM} opacity={lin(T, 9.4, 9.8)}>steam</text>
        </g>
      )}
      </g>
      {t < 0 && null}
    </Sahne>
  );
};

const BASLIK: [number, number, string, number][] = [
  [0.95, C.yavas, 'WAIT!', 200],
  [C.yavas + 0.05, C.kesit, 'SLOW-MO', 230],
  [C.kesit + 0.1, 8.15, 'WATER SINKS', 200],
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
  ['y7/geri-sar', C.sor, 0.55],
  ['y7/dugme-tik', 16.0, 0.6], ['y7/kapak-klank', 17.6, 0.6], ['y7/sonme', 17.7, 0.5],
  ['y7/saat-tik', C.bekle + 0.2, 0.3],
  ['ding', 22.05, 0.2],
];

export const Y7O6: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Mutfak T={Math.max(0, T)} P={11.45 + Math.max(0, T) * 0.9} />;
  else if (T < C.mutfak) {
    geri = lin(T, C.geri, C.mutfak);
    sahne = <Mutfak T={T} P={11.45 + C.geri * 0.9 * (1 - geri) - 10 * geri} />;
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
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o6/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT} kucuk={KUCUK}
        kesimler={[C.mutfak, C.kesit, C.top, C.coz]} ortam={[['y7/alev-citirti', C.mutfak, 17.9, 0.18]]} />
      {void MERCAN}
    </AbsoluteFill>
  );
};
