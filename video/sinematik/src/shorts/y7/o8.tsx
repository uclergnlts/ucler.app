/**
 * O-8 "Egg in vinegar. Two days." — tam animasyon (22 Ara 2026).
 * Bilim: 2 CH₃COOH + CaCO₃ → Ca(CH₃COO)₂ + H₂O + CO₂; kabarcık dakikalar içinde, kabuk 1–3 günde (sirke değiştirilerek) gider;
 * yarı geçirgen zar kalır, su içeri geçer (ozmoz), yumurta biraz büyür. Alçaktan zıplar, yüksekten patlar. Yenmez.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, FPS, OFF } from '../ortak';
import { ik, lin, Poz, yumusat } from '../sessiz/kit';
import { KREM, r1, SARI } from '../y7sb/parcalar';
import { GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, tepe, Toz, Zemin } from './ortak7';
import WORDS from './o8-words.json';

const words = WORDS as Word[];
const SES = 20.8;
export const Y7_O8_FRAMES = 22 * FPS;

const C = { geri: 0.45, mutfak: 0.75, saat: 2.5, kabuk: 4.8, takvim: 8.85, isik: 11.4, zar: 13.7, zipla: 16.2, son: 19.55 };
const CZ = { x: 230, y: 1878, s: 1.6 };
const kol = (tx: number, ty: number, side: 1 | -1) => ik(CZ.x, CZ.y, CZ.s, tx, ty, side);
const DUZ: [number, number] = [12, 10];
const JX = 560, JY = 1300; // kavanoz tabanı
const TABAK: [number, number] = [560, 1305];
const AYAK: [number, number] = [292, 1850];

/** Yumurta: kabuklu (0) → çıplak, yarı saydam (1). */
const Yumurta: React.FC<{ x: number; y: number; s?: number; ciplak?: number; ez?: number; parla?: number }> = ({ x, y, s = 1, ciplak = 0, ez = 0, parla = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.1 * ciplak) * (1 + ez * 0.25)} ${s * (1 + 0.1 * ciplak) * (1 - ez * 0.3)})`}>
    {parla > 0 && <circle r={110} fill="#FFE9A8" opacity={0.5 * parla} />}
    <ellipse rx={44} ry={56} fill={ciplak > 0.5 ? '#FFF3D6' : '#FBF6EA'} fillOpacity={1 - 0.45 * ciplak} stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={8} r={22} fill="#FFB52E" opacity={0.15 + 0.75 * ciplak * (0.6 + 0.4 * parla)} />
    <ellipse cx={-14} cy={-22} rx={10} ry={15} fill="#fff" opacity={0.7} />
  </g>
);
const Kavanoz: React.FC<{ x: number; t: number; yum?: React.ReactNode; kabarcik?: number; renk?: string }> = ({ x, t, yum, kabarcik = 0, renk = '#F2D68A' }) => (
  <g>
    <rect x={x - 95} y={JY - 210} width={190} height={210} rx={20} fill={renk} opacity={0.35} />
    {yum}
    {kabarcik > 0 && Array.from({ length: 14 }, (_, i) => {
      const ph = (t * (0.8 + r1(i + 10) * 0.6) + r1(i + 11)) % 1;
      return <circle key={i} cx={x + (r1(i + 12) - 0.5) * 80 + Math.sin(t * 5 + i) * 4} cy={JY - 80 - ph * 120} r={3 + r1(i + 13) * 5} fill="#fff" stroke={INK} strokeWidth={1.5} opacity={kabarcik * (1 - ph)} />;
    })}
    <rect x={x - 100} y={JY - 260} width={200} height={260} rx={24} fill="#DDF2FF" fillOpacity={0.18} stroke={INK} strokeWidth={5} />
    <rect x={x - 106} y={JY - 280} width={212} height={26} rx={10} fill="none" stroke={INK} strokeWidth={5} />
    <path d={`M${x - 80} ${JY - 230} v170`} stroke="#fff" strokeWidth={8} opacity={0.35} strokeLinecap="round" />
  </g>
);

/* ---------- Çizgi ---------- */
const zipY = (P: number): number => {
  // alçaktan bırakma: 16.45'te bırakır, tabağa düşer ve seker
  const t = P - 16.45;
  if (t < 0) return 1150;
  const h0 = 1150, zemin = TABAK[1] - 70;
  const g = 3000;
  let y = h0, v = 0, tt = 0;
  const dt = 1 / 120;
  while (tt < t) { v += g * dt; y += v * dt; if (y > zemin) { y = zemin; v = -v * 0.55; } tt += dt; }
  return y;
};
const cizgiPoz = (P: number): Poz => {
  const b: Poz = { x: CZ.x, y: CZ.y, s: CZ.s, goz: 'acik', agiz: 'sirit', kas: 'kalkik', bakis: [1, 0.5], golge: true, nefes: true, kolSag: DUZ, kolSol: DUZ };
  const ustte = kol(JX - 60, JY - 330, 1);
  if (P < C.takvim) {
    const birak = io(lin(P, 1.05, 1.35));
    return { ...b, kolSag: kolKaris(ustte, kol(JX - 150, 1170, 1), birak), kolSol: P > 3 ? [30, -70] : DUZ, agiz: P > 2.5 ? 'o' : 'sirit' };
  }
  if (P < C.isik) {
    const dok = tepe(P, 9.7, 9.95, 10.4, 10.65);
    return { ...b, kolSag: kolKaris(DUZ, kol(JX - 40, JY - 340, 1), dok), egim: 5 * dok, agiz: P > 10.7 ? 'kocaman' : 'duz' };
  }
  if (P < C.zipla) {
    const kaldir = io(lin(P, C.isik, C.isik + 0.4));
    return { ...b, kolSag: kolKaris(DUZ, kol(420, 860, 1), kaldir), bakis: [1, -0.6], goz: 'acik', agiz: 'o' };
  }
  if (P < C.son) {
    const alcak = kol(TABAK[0] - 70, 1160, 1);
    const yuksek = kol(450, 930, 1);
    const ust = io(lin(P, 17.9, 18.3));
    const splat = P > 18.95;
    return { ...b, kolSag: kolKaris(alcak, yuksek, ust), bakis: P > 18.5 ? [0.3, 1] : [1, 0.6], goz: splat ? 'sikis' : 'mutlu', agiz: splat ? 'eksi' : 'sirit', kas: splat ? 'uzgun' : 'kalkik', egim: splat ? 4 : 0 };
  }
  const silk = P < 20.6 ? Math.sin(P * 30) * 14 : 0;
  const ustte2 = io(lin(P, 20.6, 21.2));
  return { ...b, bacak: silk, kolSag: kolKaris(DUZ, ustte, ustte2), goz: P < 20.4 ? 'sikis' : 'acik', agiz: P < 20.4 ? 'eksi' : 'sirit', kas: 'kalkik', bakis: P < 20.4 ? [0.2, 1] : [1, 0.5] };
};
const cizgiPozY = yumusat(cizgiPoz, 0);

const Mutfak: React.FC<{ T: number; P?: number }> = ({ T, P }) => {
  const t = P ?? T;
  const p = cizgiPozY(t);
  const ciplak = io(lin(t, 10.55, 11.2));
  const zipla = t >= C.zipla && t < C.son;
  const jx = zipla ? 850 : JX;
  const elde = (t >= C.isik && t < C.zipla) ? true : false;
  // kavanozdaki yumurta
  const icYum = (() => {
    if (t < 1.1 || t >= C.son) return null;
    if (t >= 21.25) return null;
    if (elde || zipla) return null;
    const dus = io(lin(t, 1.1, 1.45));
    const y = JY - 330 + (JY - 60 - (JY - 330)) * dus;
    return <Yumurta x={JX} y={y} ciplak={ciplak} />;
  })();
  const kab = t >= 1.5 && t < C.takvim ? lin(t, 2.5, 3.4) : t >= C.takvim && t < 10.5 ? 0.6 : 0;
  const saat = t >= C.saat && t < C.takvim;
  const takvim = t >= C.takvim && t < C.isik;
  const gun = t < 9.3 ? 1 : 2;
  const cevir = tepe(t, 9.15, 9.3, 9.3, 9.45);
  // zıplama yumurtası
  const zY = zipla ? (t < 17.9 ? zipY(t) : null) : null;
  const yuksekU = t >= 18.5 && t < C.son ? lin(t, 18.5, 18.95) : 0;
  const splat = t >= 18.95 && t < 21.0;
  return (
    <Sahne ad="y7/mw-mutfak" u={lin(T, 0, 22)} ox={520} oy={1100}>
      <Toz t={T} x0={80} x1={1000} y0={260} y1={1300} />
      <rect x={533} y={800} width={324} height={336} rx={18} fill="#2A2036" opacity={0.6} />
      {/* duvar saati / takvim */}
      {saat && (
        <g transform={`translate(900 640) scale(${ob(lin(t, C.saat, C.saat + 0.3))})`}>
          <circle r={80} fill="#FFF4DC" stroke={INK} strokeWidth={6} />
          <path d={`M0 0 L${Math.sin(t * 14) * 60} ${-Math.cos(t * 14) * 60}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d={`M0 0 L${Math.sin(t * 1.2) * 40} ${-Math.cos(t * 1.2) * 40}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <text y={120} textAnchor="middle" fontFamily={fontDuz} fontSize={34} fill={KREM}>+15 min</text>
        </g>
      )}
      {takvim && (
        <g transform={`translate(900 640) scale(${ob(lin(t, C.takvim, C.takvim + 0.3))})`}>
          <rect x={-90} y={-100} width={180} height={200} rx={14} fill="#FFF4DC" stroke={INK} strokeWidth={6} />
          <rect x={-90} y={-100} width={180} height={50} rx={14} fill="#E8413A" stroke={INK} strokeWidth={6} />
          <text y={-62} textAnchor="middle" fontFamily={fontDuz} fontSize={32} fill="#fff">DAY</text>
          <text y={60} textAnchor="middle" fontFamily={fontDuz} fontSize={110} fill={INK}>{gun}</text>
          {cevir > 0 && <path d={`M-90 -50 h180 v${150 * (1 - cevir)} h-180 Z`} fill="#FFF4DC" stroke={INK} strokeWidth={4} transform={`scale(1 ${1 - cevir})`} />}
        </g>
      )}
      {/* tabak (zıplama) */}
      {zipla && <ellipse cx={TABAK[0]} cy={TABAK[1]} rx={120} ry={22} fill="#F4F0FA" stroke={INK} strokeWidth={5} />}
      <Kavanoz x={jx} t={t} yum={icYum} kabarcik={kab} />
      {/* sirke dökme */}
      {t >= 9.7 && t < 10.65 && (
        <g transform={`translate(${JX + 40} ${JY - 400}) rotate(${-50 * tepe(t, 9.7, 9.95, 10.4, 10.65)})`}>
          <rect x={-30} y={-110} width={60} height={130} rx={14} fill="#F2D68A" fillOpacity={0.6} stroke={INK} strokeWidth={4} />
          <rect x={-14} y={-140} width={28} height={32} fill="#3A2A2A" />
          <text x={0} y={-30} textAnchor="middle" fontFamily={fontDuz} fontSize={20} fill={INK}>VINEGAR</text>
        </g>
      )}
      {t >= 9.9 && t < 10.5 && <path d={`M${JX - 20} ${JY - 420} q-10 60 -6 140`} stroke="#F2D68A" strokeWidth={10} fill="none" opacity={0.8} />}
      {zY !== null && <Yumurta x={TABAK[0]} y={zY} ciplak={1} ez={zY > TABAK[1] - 75 ? 0.6 : 0} />}
      {null}
      <Zemin />
      <ellipse cx={p.x} cy={CZ.y + 6} rx={150} ry={22} fill="#000" opacity={0.35} />
      <Cizgi {...p} elSag={
        (t < 1.1 && t >= 0) || (t >= 21.0) ? <Yumurta x={0} y={52} /> :
        elde ? <Yumurta x={0} y={-20} ciplak={1} parla={lin(t, C.isik + 0.3, C.isik + 0.8)} /> :
        zipla && (t < 16.45 || (t >= 17.9 && t < 18.5)) ? <Yumurta x={0} y={50} ciplak={1} /> : undefined} />
      {/* yüksekten düşen yumurta */}
      {yuksekU > 0 && yuksekU < 1 && <Yumurta x={450} y={980 + (AYAK[1] - 40 - 980) * yuksekU * yuksekU} ciplak={1} />}
      {splat && (
        <g opacity={1 - lin(t, 20.5, 21.0)}>
          {Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI + (i / 8) * Math.PI;
            const d = 60 + r1(i + 30) * 90;
            return <ellipse key={i} cx={390 + Math.cos(a) * d} cy={AYAK[1] - 10 + Math.sin(a) * d * 0.4} rx={26} ry={14} fill={i % 3 ? '#FFF3D6' : '#FFB52E'} stroke={INK} strokeWidth={2.5} />;
          })}
          <ellipse cx={380} cy={AYAK[1] - 8} rx={130} ry={24} fill="#FFB52E" opacity={0.85} stroke={INK} strokeWidth={3} />
          
        </g>
      )}
    </Sahne>
  );
};

/* ---------- sunucu ---------- */
const Sunucu: React.FC<{ T: number; hedef: [number, number] }> = ({ T, hedef }) => {
  const SN = { x: 930, y: 1888, s: 0.9 };
  const g = io(lin(T, 0, 0.35));
  return <Cizgi x={SN.x} y={SN.y} s={SN.s} goz="acik" agiz={Math.floor(T * 6) % 3 ? 'o' : 'acik'} kas="kalkik" bakis={[-1, -0.4]} golge nefes kolSol={kolKaris(DUZ, ik(SN.x, SN.y, SN.s, hedef[0], hedef[1], -1), g)} kolSag={DUZ} />;
};

/* ---------- kabuk yüzeyi ---------- */
const Kabuk: React.FC<{ T: number }> = ({ T }) => {
  const asit = lin(T, 5.2, 5.8);
  const co2 = lin(T, 7.6, 8.0);
  return (
    <Sahne ad="y7/kabuk" u={lin(T, C.kabuk, C.takvim)} ox={540} oy={1300}>
      <rect x={0} y={0} width={1080} height={1920} fill="#14102A" opacity={0.25} />
      {/* çukurlar büyür */}
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cx={100 + r1(i + 120) * 880} cy={1280 + r1(i + 121) * 400} rx={(20 + r1(i + 122) * 40) * lin(T, 5.6, 8.6)} ry={(10 + r1(i + 122) * 20) * lin(T, 5.6, 8.6)} fill="#2A1840" opacity={0.8} />
      ))}
      {/* asit parçacıkları iner */}
      {Array.from({ length: 16 }, (_, i) => {
        const ph = ((T - 5.0) * 0.6 + r1(i + 130)) % 1;
        const x = 80 + r1(i + 131) * 920;
        return (
          <g key={i} opacity={asit * (ph < 0.9 ? 1 : 0)}>
            <circle cx={x} cy={500 + ph * 760} r={20} fill="#FF5A7A" stroke={INK} strokeWidth={3} />
            <text x={x} y={500 + ph * 760 + 9} textAnchor="middle" fontFamily={fontDuz} fontSize={22} fill="#fff">H⁺</text>
          </g>
        );
      })}
      {/* CO2 kabarcıkları yükselir */}
      {Array.from({ length: 14 }, (_, i) => {
        const ph = ((T - 4.9) * 0.45 + r1(i + 140)) % 1;
        const x = 100 + r1(i + 141) * 880 + Math.sin(T * 2 + i) * 20;
        const r = 26 + r1(i + 142) * 26;
        return (
          <g key={i} opacity={Math.sin(ph * Math.PI) * 0.9}>
            <circle cx={x} cy={1260 - ph * 900} r={r} fill="#DDF2FF" fillOpacity={0.35} stroke="#fff" strokeWidth={4} />
            <text x={x} y={1260 - ph * 900 + 10} textAnchor="middle" fontFamily={fontDuz} fontSize={26} fill="#fff" opacity={co2}>CO₂</text>
          </g>
        );
      })}
      <g opacity={lin(T, 6.0, 6.4)}>
        <rect x={60} y={1380} width={330} height={64} rx={16} fill="#120C22" />
        <text x={225} y={1424} textAnchor="middle" fontFamily={fontDuz} fontSize={38} fill={KREM}>shell: CaCO₃</text>
      </g>
      <Sunucu T={T - C.kabuk} hedef={[700, 1250]} />
    </Sahne>
  );
};

/* ---------- zar ve ozmoz ---------- */
const Zar: React.FC<{ T: number }> = ({ T }) => {
  const u = T - C.zar;
  const buyu = io(lin(T, 15.3, 16.1));
  return (
    <Sahne ad="" u={lin(T, C.zar, C.zipla)} ox={540} oy={800}>
      <Toz t={T} />
      <rect x={0} y={760} width={1080} height={600} fill="#FFB52E" opacity={0.12} />
      <path d={Array.from({ length: 40 }, (_, i) => `${i ? 'L' : 'M'}${i * 28} ${760 + Math.sin(i * 0.8 + T * 2) * 10}`).join(' ')} stroke="#FFF3D6" strokeWidth={14} fill="none" />
      <text x={60} y={720} fontFamily={fontDuz} fontSize={36} fill={KREM}>outside: vinegar (mostly water)</text>
      <text x={60} y={1330} fontFamily={fontDuz} fontSize={36} fill={SARI}>inside: egg (less water)</text>
      <text x={820} y={740} fontFamily={fontDuz} fontSize={30} fill="#FFF3D6">skin</text>
      {Array.from({ length: 14 }, (_, i) => {
        const ph = (u * 0.55 + r1(i + 160)) % 1;
        const x = 80 + r1(i + 161) * 680;
        const y = 420 + ph * 760;
        return <circle key={i} cx={x + Math.sin(T * 3 + i) * 10} cy={y} r={16} fill="#4FA8FF" stroke={INK} strokeWidth={3} opacity={Math.sin(ph * Math.PI)} />;
      })}
      {[0, 1, 2].map((i) => <path key={i} d={`M${220 + i * 220} 620 v240 m-26 -30 l26 30 26 -30`} stroke={KREM} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />)}
      {Array.from({ length: 6 }, (_, i) => <circle key={`s${i}`} cx={150 + i * 120} cy={1050 + Math.sin(T * 2 + i) * 20} r={12} fill={SARI} opacity={0.8} />)}
      <g transform="translate(540 1470)">
        <ellipse rx={60 * (1 + 0.18 * buyu)} ry={76 * (1 + 0.18 * buyu)} fill="#FFF3D6" fillOpacity={0.6} stroke={INK} strokeWidth={4} />
        <ellipse rx={60} ry={76} fill="none" stroke={KREM} strokeWidth={3} strokeDasharray="10 8" opacity={buyu} />
      </g>
      <Sunucu T={u} hedef={[700, 900]} />
    </Sahne>
  );
};

const BASLIK: [number, number, string, number][] = [
  [0.85, C.saat, '2 DAYS IN VINEGAR', 200],
  [C.saat + 0.1, C.kabuk, 'FIZZING?', 200],
  [C.kabuk + 0.1, C.takvim, 'SHELL + ACID → CO₂', 200],
  [C.takvim + 0.1, C.isik, 'DAY 2: NO SHELL', 200],
  [C.isik + 0.1, C.zipla, 'IT GREW', 200],
  [C.zipla + 0.1, 18.95, 'BOING…', 200],
  [18.95, C.son, 'SPLAT', 200],
];
const KUCUK: [number, number, string][] = [[C.son + 0.2, 22, "DON'T EAT IT"]];
const EFEKT: [string, number, number][] = [
  ['y7/boing', 0.02, 0.5],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/blup', 1.42, 0.5],
  ['y7/fisirti', 2.6, 0.4], ['y7/saat-tik', C.saat + 0.2, 0.3],
  ['whoosh', C.kabuk - 0.08, 0.12], ['y7/kitir', 5.4, 0.45], ['y7/fisirti', 6.6, 0.35],
  ['y7/sayfa', 9.25, 0.5], ['y7/dokme', 9.85, 0.45],
  ['y7/vii', 11.5, 0.35],
  ['whoosh', C.zar - 0.08, 0.12], ['y7/vii', 15.3, 0.4],
  ['whoosh', C.zipla - 0.08, 0.12], ['y7/boing', 16.65, 0.5], ['y7/boing', 17.15, 0.35],
  ['y7/splat2', 18.95, 0.6], ['y7/wah', 19.2, 0.3],
  ['y7/blup', 21.5, 0.35],
];

export const Y7O8: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Mutfak T={Math.max(0, T)} P={16.55 + Math.max(0, T) * 0.6} />;
  else if (T < C.mutfak) {
    geri = lin(T, C.geri, C.mutfak);
    sahne = <Mutfak T={T} P={geri < 0.5 ? 16.8 - geri * 0.6 : 0.8} />;
  } else if (T < C.kabuk) sahne = <Mutfak T={T} />;
  else if (T < C.takvim) sahne = <Kabuk T={T} />;
  else if (T < C.zar) sahne = <Mutfak T={T} />;
  else if (T < C.zipla) sahne = <Zar T={T} />;
  else sahne = <Mutfak T={T} />;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o8/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT} kucuk={KUCUK}
        kesimler={[C.mutfak, C.kabuk, C.takvim, C.zar, C.zipla, C.son]} />
    </AbsoluteFill>
  );
};
