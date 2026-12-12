/**
 * S-49K (komedi, kısa 17 sn): S-49 + koca popo. Açılışta arkası dönük boş kutuyu omzunun üstünden kovaya atar,
 * kasadan yenisini alır (popo sallanır); her vuruşta ve fışkırmada popo zıplar; içerken mutlu dans. Sonda kaydedilecek bilgi kartı.
 * S-49 (sessiz): çalkalanmış kola kutusu. Üstüne vurmak işe yaramaz, beklemek yarar. Konuşma YOK, tek sahne + tek kamera.
 * Kaynak: Sopron/Güney Danimarka Üniversitesi deneyi (2019, arXiv 1912.01999): çalkalanmış kutuya vurmak köpük kaybını azaltmadı.
 * Çalkalanınca iç duvarlara yapışan kabarcıklar açılınca büyüyüp sıvıyı dışarı iter; beklenince yukarı çıkıp boşluğa katılır.
 * DÖNGÜ: 22.0 sn'den sonrası t-SURE olarak hesaplanır (boş kutuyu atar, kasadan yenisini alır, çalkalamaya başlar = başlangıç).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, FPS, HEAD, pop, SDefs } from '../ortak';
import { Carpi, Kronometre, Onay, rnd } from '../parca';
import { arkaOlcek, CizgiArka, popo, POPO_BOY, PopoYan } from '../sessiz/komedi';
import {
  basKonum, Dr, elKonum, karis, ezilme, GENIS, ik, io, kamTransform, kameraYol, kf, lin, MutfakArka, Mutfak, Olcer, Poz, SahneEtiket, Tezgah, yakin, Yazilar, yumusat,
} from '../sessiz/kit';

const SURE = 25.6;
const W = (2 * Math.PI) / SURE;
const DONGU = 22.0;
const dt = (t: number) => (t >= DONGU ? t - SURE : t);

const M: Mutfak = { zemin: 1430, tezgahY: 1150, tezgahX0: 560, tezgahX1: 1100 };
const X0 = 470;
const S = 0.95;
const KW = 28;
const KH = 50;
const SPOT: [number, number] = [680, M.tezgahY - KH / 2];
const KASA_X = 600;
const KOVA_X = 240;

/* ---------------- el yolu ---------------- */

type P2 = [number, number];
const REST: P2 = [560, 1040];
const REST2: P2 = [545, 1060];
const CHEST: P2 = [590, 1000];
const FACE: P2 = [585, 935];
const CRATE: P2 = [KASA_X, M.tezgahY - 42];
const TOP: P2 = [SPOT[0], SPOT[1] - KH / 2 - 6];
const TOPUP: P2 = [SPOT[0], SPOT[1] - KH / 2 - 34];
const WIND: P2 = [590, 1010];
const OVER: P2 = [450, 830];
const DUSUK: P2 = [560, 1060];
const MOUTH: P2 = [528, 952];
const ARA: P2 = [560, 1000];

const SAG: [number, P2][] = [
  [-3.6, REST], [-3.3, WIND], [-3.15, OVER], [-2.9, DUSUK], [-2.4, CRATE], [-2.0, CHEST],
  [1.2, CHEST], [1.45, FACE], [2.7, FACE], [3.0, REST], [3.4, REST], [3.6, WIND], [3.75, OVER], [4.0, DUSUK], [4.6, CRATE], [4.8, CHEST],
  [5.9, CHEST], [6.35, SPOT], [6.45, SPOT], [6.6, TOPUP], [7.5, TOPUP], [7.9, REST2],
  [10.8, REST2], [11.0, TOP], [11.3, ARA], [12.6, ARA], [12.9, SPOT], [13.05, WIND], [13.2, OVER], [13.45, DUSUK], [14.0, CRATE], [14.2, CHEST],
  [14.9, CHEST], [15.25, SPOT], [15.35, SPOT], [15.7, REST2], [19.9, REST2], [20.15, TOP], [20.35, SPOT], [20.75, MOUTH], [21.7, MOUTH], [22.0, REST],
];
const CALKALA: [number, number][] = [[-1.2, 1.2], [4.8, 5.9], [14.2, 14.9]];
const VURUS = [6.75, 7.05, 7.35];
const SILME: [number, number][] = [[2.7, 3.4], [12.0, 12.6]];

const zarf = (t: number, a: number, b: number, r = 0.12) => Math.min(lin(t, a, a + r), 1 - lin(t, b - r, b));

const elHedef = (t: number): P2 => {
  const x = kf(t, SAG.map(([a, p]) => [a, p[0]]));
  let y = kf(t, SAG.map(([a, p]) => [a, p[1]]));
  let ox = 0;
  for (const [a, b] of CALKALA) {
    const e = zarf(t, a, b);
    if (e > 0) {
      y += Math.sin(2 * Math.PI * 6.5 * t) * 38 * e;
      ox += Math.sin(2 * Math.PI * 3.25 * t) * 10 * e;
    }
  }
  for (const v of VURUS) y += 28 * Math.exp(-(((t - v) / 0.05) ** 2));
  return [x + ox, y];
};

const poz = (t0: number): Poz => {
  const t = dt(t0);
  const [hx, hy] = elHedef(t);
  const kolSag = ik(X0, M.zemin, S, hx, hy, 1);
  let kolSol: [number, number] = [-6, -30]; // arka kol önde: popoyu örtmesin
  for (const [a, b] of SILME) {
    const e = zarf(t, a, b, 0.18);
    if (e > 0) {
      const k = ik(X0, M.zemin, S, 440 + Math.sin(2 * Math.PI * 4 * t) * 26, 905, -1);
      kolSol = [-6 + (k[0] + 6) * e, -30 + (k[1] + 30) * e];
    }
  }
  const base: Poz = { x: X0, y: M.zemin, s: S, kolSag, kolSol, golge: true, bakis: [1, 0.4] };
  const sall = (a: number, b: number) => (t > a && t < b ? Math.sin((t - a) * 14) * 5 : 0);
  if (t < -2.4) return { ...base, goz: 'mutlu', agiz: 'gulus', bakis: [-0.6, -0.4], bas: -4 };
  if (t < -1.2) return { ...base, goz: 'acik', agiz: 'sirit', bakis: [1, 0.3] };
  if (t < 1.25) return { ...base, goz: 'mutlu', agiz: 'sirit', bas: Math.sin(t * 13) * 3 };
  if (t < 1.58) return { ...base, goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [1, -0.2] };
  if (t < 2.7) return { ...base, goz: 'sikis', agiz: 'acik', kas: 'catik', bas: -10 + Math.sin(t * 30) * 2, egim: -6 };
  if (t < 3.4) return { ...base, goz: 'kapali', agiz: 'eksi', kas: 'uzgun', bas: sall(2.7, 3.4) };
  if (t < 4.6) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik', bakis: t < 4.1 ? [-0.6, -0.4] : [1, 0.6] };
  if (t < 4.8) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik' };
  if (t < 5.9) return { ...base, goz: 'mutlu', agiz: 'sirit', bas: Math.sin(t * 13) * 3 };
  if (t < 7.6) return { ...base, goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [1, 0.7], bas: 4 };
  if (t < 10.8) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik', bakis: [1, 0.7], bas: 4 + Math.sin(W * 6 * t) * 2 };
  if (t < 11.08) return { ...base, goz: 'acik', agiz: 'gulus', bakis: [1, 0.7], egim: 4 };
  if (t < 12.0) return { ...base, goz: 'sikis', agiz: 'acik', kas: 'catik', bas: -10 + Math.sin(t * 30) * 2, egim: -6 };
  if (t < 12.6) return { ...base, goz: 'kapali', agiz: 'eksi', kas: 'uzgun', bas: sall(12.0, 12.6) };
  if (t < 14.2) return { ...base, goz: 'yari', agiz: 'eksi', kas: 'catik', bakis: t < 13.5 ? [-0.6, -0.4] : [1, 0.6] };
  if (t < 14.9) return { ...base, goz: 'goz-kirp', agiz: 'sirit', bas: Math.sin(t * 13) * 3 };
  if (t < 19.95) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik', bakis: [1, 0.7], bas: 3 + Math.sin(W * 8 * t) * 3 };
  if (t < 20.3) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik', bakis: [1, 0.7] };
  if (t < 20.75) return { ...base, goz: 'sok', agiz: 'kocaman', kas: 'kalkik', bakis: [1, 0.5] };
  if (t < 21.7) return { ...base, goz: 'kapali', agiz: 'o', bas: -12, egim: -3 };
  return { ...base, goz: 'mutlu', agiz: 'gulus', bakis: [-0.4, 0.2] };
};
const pozY = yumusat(poz, SURE);

/* ---------------- komedi ---------------- */
/** Arka görünüm: içme bitince döner (21.8), döngü başında arkası dönük kutuyu kovaya atar, kasadan yenisini alır, çalkalamadan önce döner. */
const ARKA_S49: [number, number, boolean, number?][] = [[21.8, 22.4, true, 0.08], [-3.9, -1.3, true, 0.08]];
const VURUS_K: [number, number][] = [[1.6, 0.22], [6.75, 0.1], [7.05, 0.1], [7.35, 0.12], [11.08, 0.2], [20.3, 0.1]];
const VURUS_ARKA: [number, number][] = [[-3.15, 0.12], [-2.4, 0.08]];
const HOP0 = 1.55;
const HOP1 = 1.9;
const hop = (tt: number) => (tt > HOP0 && tt < HOP1 ? -60 * Math.sin((Math.PI * (tt - HOP0)) / (HOP1 - HOP0)) : 0);
const dans = (tt: number) => {
  const zarf = (a: number, b: number, r = 0.2) => Math.min(lin(tt, a, a + r), 1 - lin(tt, b - r, b));
  const d = Math.max(zarf(4.8, 5.9), zarf(14.2, 14.9), zarf(20.75, 21.75));
  return d * 0.055 * Math.sin(tt * 2 * Math.PI * 2.6);
};
/** vuruşları izlerken gerilir (popo sıkışır), fışkırınca bırakır. */
const sikis = (tt: number) => Math.min(lin(tt, 7.5, 7.8), 1 - lin(tt, 10.95, 11.1));

/* ---------------- kutu durumu ---------------- */

type Yer = 'el' | 'tezgah' | 'ucus' | 'yok';
type KD = { x: number; y: number; r: number; acik: boolean; yer: Yer };
const ucus = (t: number, a: number, b: number, p: Poz): KD => {
  const u = lin(t, a, b);
  const [sx, sy] = elKonum(pozY(a));
  const [ex, ey] = [KOVA_X, M.zemin - 120];
  return { x: sx + (ex - sx) * u, y: sy + (ey - sy) * u - 4 * 240 * u * (1 - u), r: -720 * u, acik: true, yer: 'ucus' };
};
const kutu = (t0: number, p: Poz): KD => {
  const t = dt(t0);
  const [hx, hy] = elKonum(p);
  const el = (acik: boolean, r = -8): KD => ({ x: hx, y: hy - 4, r, acik, yer: 'el' });
  const tez = (acik: boolean): KD => ({ x: SPOT[0], y: SPOT[1], r: 0, acik, yer: 'tezgah' });
  const yok: KD = { x: 0, y: 0, r: 0, acik: false, yer: 'yok' };
  if (t < -3.15) return el(true, -8);
  if (t < -2.7) return ucus(t, -3.15, -2.7, p);
  if (t < -2.4) return yok;
  if (t < 1.25) return el(false);
  if (t < 1.55) return el(false, -8 - 22 * io(lin(t, 1.25, 1.5)));
  if (t < 2.7) return el(true, -30);
  if (t < 3.75) return el(true, -30 + 22 * io(lin(t, 2.7, 3.0)));
  if (t < 4.2) return ucus(t, 3.75, 4.2, p);
  if (t < 4.6) return yok;
  if (t < 6.4) return el(false);
  if (t < 11.05) return tez(false);
  if (t < 12.9) return tez(true);
  if (t < 13.2) return el(true);
  if (t < 13.62) return ucus(t, 13.2, 13.62, p);
  if (t < 14.0) return yok;
  if (t < 15.3) return el(false);
  if (t < 20.25) return tez(false);
  if (t < 20.35) return tez(true);
  const ic = io(lin(t, 20.4, 20.75)) * (1 - io(lin(t, 21.7, 22.0)));
  return el(true, -8 - 110 * ic);
};

/* ---------------- kabarcıklar (kutunun içi) ---------------- */

const KAB = Array.from({ length: 46 }, (_, i) => {
  const duvar = i % 3 !== 0;
  const yan = rnd(i + 2.2) > 0.5 ? 1 : -1;
  return {
    x: duvar ? yan * (10.2 - rnd(i + 7.7) * 1.2) : (rnd(i + 3.1) - 0.5) * 18,
    y: -14 + rnd(i + 5.3) * 36,
    r: 0.7 + rnd(i + 9.9) * 1.3,
    bas: 16.2 + rnd(i + 1.1) * 2.5,
  };
});
const TAPLAR = [6.75, 7.05, 7.35, 8.6, 9.0, 9.4];
const tit = (t: number) => {
  let a = 0;
  for (const v of TAPLAR) {
    const d = t - v;
    if (d > 0 && d < 0.6) a += Math.sin(d * 60) * Math.exp(-d * 9) * 1.1;
  }
  return a;
};

/** Kutu: merkez (0,0), boy KH. xr: röntgen (0..1), t: zaman (kabarcıklar). */
const Kutu: React.FC<{ d: KD; xr: number; t: number; kab: boolean; calk?: number }> = ({ d, xr, t, kab, calk = 0 }) => {
  if (d.yer === 'yok') return null;
  const tt = dt(t);
  const w = KW / 2;
  const h = KH / 2;
  return (
    <g transform={`translate(${d.x} ${d.y}) rotate(${d.r})`}>
      <rect x={-w} y={-h} width={KW} height={KH} rx={4} fill="#E8413A" stroke={INK} strokeWidth={2.2} opacity={1 - xr * 0.55} />
      {xr < 0.98 && (
        <g opacity={1 - xr}>
          <path d={`M${-w} ${-3} q${w / 2} -6 ${w} 0 t${w} 0 V${10} q${-w / 2} 6 ${-w} 0 t${-w} 0 Z`} fill="#fff" opacity={0.9} />
          <text x={0} y={7} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={9.5} fill="#E8413A">FIZZ</text>
          <rect x={-w + 4} y={-h + 6} width={3} height={KH - 12} rx={1.5} fill="#fff" opacity={0.35} />
          {/* soğuk kutu: buğu damlacıkları + süzülen damla */}
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={`bg${i}`} cx={-w + 2 + rnd(i + 21.4) * (KW - 4)} cy={-h + 5 + rnd(i + 33.1) * (KH - 10)} r={0.45 + rnd(i + 5.5) * 0.6} fill="#FFFFFF" opacity={0.55} />
          ))}
          {[0, 1].map((i) => {
            const u = ((W * (3 + i * 2) * t) / (2 * Math.PI) + i * 0.4) % 1;
            return <path key={`sz${i}`} d={`M${-w + 7 + i * 13} ${-h + 6 + u * (KH - 12)} q0.8 1.6 0 2.4 q-0.8 -0.8 0 -2.4`} fill="#fff" opacity={0.75 * Math.sin(u * Math.PI)} />;
          })}
        </g>
      )}
      {xr > 0.01 && (
        <g opacity={xr}>
          <rect x={-w + 2} y={-h + 2} width={KW - 4} height={KH - 4} rx={3} fill="#24121F" />
          <rect x={-w + 2} y={-h + 9} width={KW - 4} height={KH - 11} rx={3} fill="#8A3E14" />
          <rect x={-w + 2} y={-h + 9} width={KW - 4} height={KH - 11} rx={3} fill="url(#kola-ic)" />
          <path d={`M${-w + 2} ${-h + 9} ${Array.from({ length: 9 }, (_, i) => `L${-w + 2 + i * 3} ${-h + 9 + Math.sin(W * 20 * t + i) * 0.35}`).join(' ')}`} stroke="#E9A46A" strokeWidth={0.6} fill="none" />
          {kab &&
            KAB.map((b, i) => {
              let y = b.y;
              let r = b.r;
              let o = 1;
              const titr = tit(tt) * (0.6 + rnd(i) * 0.8);
              if (tt > 15.0 && tt < 20.3 && tt > b.bas) {
                const u = tt - b.bas;
                y = b.y - (u * 6 + u * u * 14);
                r = b.r * Math.max(0.35, 1 - u * 0.35);
                if (y < -h + 10) {
                  o = Math.max(0, 1 - (-h + 10 - y) / 3);
                  y = Math.max(y, -h + 8);
                }
              }
              if (tt > 15.0 && tt < 20.3 && tt > 19.2) o = 0;
              return <circle key={i} cx={b.x + titr} cy={y} r={r} fill="#FFE9C9" fillOpacity={0.25} stroke="#FFE9C9" strokeWidth={0.45} opacity={o} />;
            })}
          {calk > 0 && <CalkIc t={t} c={calk} w={w} h={h} />}
        </g>
      )}
      <rect x={-w} y={-h} width={KW} height={KH} rx={4} fill="none" stroke={INK} strokeWidth={2.2} />
      <rect x={-w + 1} y={-h} width={KW - 2} height={4} rx={1.5} fill="#C9CED8" stroke={INK} strokeWidth={1} />
      <rect x={-w + 1} y={h - 4} width={KW - 2} height={4} rx={1.5} fill="#C9CED8" stroke={INK} strokeWidth={1} />
      {d.acik && <ellipse cx={-3} cy={-h + 1} rx={4} ry={1.4} fill="#1A0E0A" />}
      <path d={d.acik ? `M1 ${-h} l7 -5` : `M-2 ${-h + 0.5} h9`} stroke="#9EA6B5" strokeWidth={1.8} strokeLinecap="round" />
    </g>
  );
};


/** Çalkalarken kutunun içi: duvarlarda hızla çoğalan kabarcıklar, üstteki gaz sıkışır. c: 0..1 ilerleme, açılınca (tt>1.25) kabarcıklar şişip yukarı koşar. */
const CalkIc: React.FC<{ t: number; c: number; w: number; h: number }> = ({ t, c, w, h }) => {
  const tt = dt(t);
  const ac = lin(tt, 1.25, 1.6);
  const gazY = -h + 9;
  return (
    <g>
      {/* sıvı yüzeyi dalgalanır */}
      <path d={`M${-w + 2} ${gazY} ${Array.from({ length: 13 }, (_, i) => `L${-w + 2 + (i * (2 * w - 4)) / 12} ${gazY + Math.sin(tt * 40 + i * 1.3) * 1.6 * c * (1 - ac)}`).join(' ')}`} stroke="#F3DDB8" strokeWidth={0.9} fill="none" />
      {/* duvarlarda doğan kabarcıklar */}
      {Array.from({ length: 70 }, (_, i) => {
        const dog = rnd(i + 40.5) * 0.85;
        if (c < dog) return null;
        const yas = Math.min(1, (c - dog) * 6);
        const yan = rnd(i + 12.3) > 0.5 ? 1 : -1;
        const duvar = i % 4 !== 0;
        let x = duvar ? yan * (w - 3.2 - rnd(i + 2.9) * 1.5) : (rnd(i + 3.3) - 0.5) * (2 * w - 8);
        let y = gazY + 3 + rnd(i + 8.1) * (2 * h - 14);
        let r = (0.5 + rnd(i + 6.6) * 1.1) * (0.4 + yas * 0.6);
        x += Math.sin(tt * 47 + i) * 0.9 * (1 - ac);
        y += Math.cos(tt * 39 + i * 2) * 0.9 * (1 - ac);
        if (ac > 0) {
          r *= 1 + ac * 2.4;
          y -= ac * ac * (y - gazY + 6) * 1.2;
        }
        return <circle key={i} cx={x} cy={Math.max(gazY - 2, y)} r={r} fill="#FFE9C9" fillOpacity={0.3} stroke="#FFE9C9" strokeWidth={0.4} opacity={1 - lin(ac, 0.7, 1)} />;
      })}
      {/* üstteki gaz: sıkışan moleküller */}
      {Array.from({ length: 6 + Math.round(c * 16) }, (_, i) => {
        const fx = rnd(i + 70.1);
        const ph = rnd(i + 71.7) * 6.28;
        const x = -w + 4 + ((fx + tt * (1.2 + c * 4) * (0.5 + rnd(i + 3))) % 1) * (2 * w - 8);
        const y = -h + 4 + (Math.sin(tt * (8 + c * 30) + ph) * 0.5 + 0.5) * 3.5;
        return <circle key={`g${i}`} cx={x} cy={y} r={0.55} fill="#FFFFFF" opacity={0.9 * (1 - ac)} />;
      })}
      {/* sıkışma okları */}
      <g opacity={lin(c, 0.45, 0.8) * (1 - ac)} stroke="#FF6A4A" strokeWidth={0.7} fill="none" strokeLinecap="round">
        <path d={`M${-w - 5} ${-h + 5.5} h3.5 m-1.3 -1.3 l1.3 1.3 l-1.3 1.3`} />
        <path d={`M${w + 5} ${-h + 5.5} h-3.5 m1.3 -1.3 l-1.3 1.3 l1.3 1.3`} />
        <path d={`M0 ${-h - 5} v3 m-1.3 -1.3 l1.3 1.3 l1.3 -1.3`} />
      </g>
    </g>
  );
};

/** Köpük fışkırması: [ts, te] boyunca sürekli çıkar. */
const Jet: React.FC<{ x: number; y: number; t: number; ts: number; te: number; aci: number; hiz: number; omur: number; n?: number; s?: number }> = ({ x, y, t, ts, te, aci, hiz, omur, n = 70, s = 1 }) => {
  if (t < ts || t > te + omur) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const e = ts + (i / n) * (te - ts);
        const d = t - e;
        if (d < 0 || d > omur) return null;
        const g = 1 - (e - ts) / (te - ts) * 0.55;
        const a = ((aci + (rnd(i + 1) - 0.5) * 26) * Math.PI) / 180;
        const v = hiz * g * (0.8 + rnd(i + 5) * 0.4);
        const px = x + Math.cos(a) * v * d;
        const py = y + Math.sin(a) * v * d + 0.5 * 1800 * d * d;
        const o = 1 - d / omur;
        return i % 3 === 0 ? (
          <Dr key={i} x={px} y={py} s={0.45 * s} o={o} renk="#7A3B16" />
        ) : (
          <circle key={i} cx={px} cy={py} r={(4 + rnd(i + 2) * 6) * s * (0.7 + d * 1.2)} fill="#F3DDB8" stroke={INK} strokeWidth={1.6} opacity={o} />
        );
      })}
    </g>
  );
};

/** Yüzdeki köpük. */
const YuzKopuk: React.FC<{ p: Poz; o: number; t: number }> = ({ p, o, t }) => {
  if (o <= 0.01) return null;
  const [bx, by] = basKonum(p);
  return (
    <g opacity={o}>
      {[[-30, -30, 14], [10, -44, 18], [36, -10, 12], [-12, 20, 11], [30, 30, 9], [-40, 8, 9]].map(([dx, dy, r], i) => (
        <circle key={i} cx={bx + dx * S} cy={by + dy * S} r={r * S} fill="#F3DDB8" stroke={INK} strokeWidth={1.4} />
      ))}
      {[0, 1, 2].map((i) => {
        const u = ((t * 0.8 + i / 3) % 1);
        return <Dr key={i} x={bx + (-30 + i * 30) * S} y={by + (40 + u * 70) * S} s={0.4} o={1 - u} renk="#7A3B16" />;
      })}
    </g>
  );
};

/* ---------------- dekor ---------------- */

const Kasa: React.FC = () => (
  <g>
    {[-30, -10, 10, 30].map((dx, i) => (
      <g key={i}>
        <rect x={KASA_X + dx - 9} y={M.tezgahY - 52} width={18} height={20} rx={3} fill={i % 2 ? '#E8413A' : '#D8352E'} stroke={INK} strokeWidth={1.6} />
        <rect x={KASA_X + dx - 8} y={M.tezgahY - 54} width={16} height={4} rx={1.5} fill="#C9CED8" stroke={INK} strokeWidth={1} />
      </g>
    ))}
    <rect x={KASA_X - 48} y={M.tezgahY - 40} width={96} height={40} rx={4} fill="#C98B4A" stroke={INK} strokeWidth={2.5} />
    <path d={`M${KASA_X - 48} ${M.tezgahY - 26} h96`} stroke="#8A5A2A" strokeWidth={2} />
    <text x={KASA_X} y={M.tezgahY - 8} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={11} fill="#5A3414">FIZZ x24</text>
  </g>
);
const KovaArka: React.FC = () => (
  <g>
    <ellipse cx={KOVA_X} cy={M.zemin - 150} rx={58} ry={12} fill="#1E2230" stroke={INK} strokeWidth={4} />
  </g>
);
const KovaOn: React.FC = () => (
  <g>
    <path d={`M${KOVA_X - 58} ${M.zemin - 150} L${KOVA_X - 48} ${M.zemin} H${KOVA_X + 48} L${KOVA_X + 58} ${M.zemin - 150} Z`} fill="#4A5068" stroke={INK} strokeWidth={4} />
    {[-24, 0, 24].map((dx, i) => (
      <path key={i} d={`M${KOVA_X + dx} ${M.zemin - 135} v120`} stroke="#353A50" strokeWidth={5} strokeLinecap="round" />
    ))}
    <ellipse cx={KOVA_X} cy={M.zemin + 2} rx={60} ry={8} fill="#000" opacity={0.25} />
  </g>
);

/* ---------------- kamera ---------------- */

const KAB_K = yakin(SPOT[0], SPOT[1], 10);
const KAB_K2 = yakin(SPOT[0], SPOT[1] - 2, 11);
/** Çalkalama yakın planı: kamera eli (sallanma olmadan) takip eder. */
const CAL_A = -1.05;
const CAL_B = 1.95;
const calkU = (tt: number) => io(lin(tt, CAL_A, CAL_A + 0.5)) * (1 - io(lin(tt, 1.45, CAL_B)));
const kamera = (t: number) => {
  const tt = dt(t);
  const u = calkU(tt);
  if (u > 0) {
    const hx = kf(tt, SAG.map(([a, q]) => [a, q[0]]));
    const hy = kf(tt, SAG.map(([a, q]) => [a, q[1]]));
    return karis(GENIS, yakin(hx, hy - 34, 10.5), u);
  }
  return kamera0(t);
};
const kamera0 = (t: number) =>
  kameraYol(t, [
    [7.6, 8.3, GENIS, KAB_K],
    [8.3, 10.2, KAB_K, KAB_K2],
    [10.2, 10.8, KAB_K2, GENIS],
    [15.5, 16.1, GENIS, KAB_K],
    [16.1, 19.4, KAB_K, KAB_K2],
    [19.4, 20.0, KAB_K2, GENIS],
  ]);

/* ---------------- sahne ---------------- */

const Sahne: React.FC<{ t: number }> = ({ t }) => {
  const k = kamera(t);
  const p = pozY(t);
  const tt = dt(t);
  const d0 = kutu(t, p);
  const d = d0.yer === 'el' ? { ...d0, y: d0.y - 20 * calkU(tt) } : d0;
  const yakinlik = lin(k.z, 2.2, 6);
  const xr = lin(k.z, 3.5, 8);
  const [ezx, ezy] = ezilme(tt, [[1.6, 0.8], [11.3, 0.7], [20.3, 0.5]]);
  const kopukYuz = Math.max(tepe2(tt, 1.7, 1.9, 3.0, 3.4), tepe2(tt, 11.35, 11.6, 12.3, 12.6));
  const [ux, uy] = (() => {
    // elde tutulan kutunun üst ağzı (dünya)
    const r = (d.r * Math.PI) / 180;
    return [d.x + Math.sin(r) * (KH / 2), d.y - Math.cos(r) * (KH / 2)];
  })();
  const birikinti = tepe2(tt, 11.4, 11.8, 12.9, 13.4);
  const hopY = hop(tt);
  const ao = arkaOlcek(tt, ARKA_S49);
  const pp0 = popo(tt, ao.a0, ao.sal);
  const sk = sikis(tt);
  const olcek = POPO_BOY * (1 - 0.16 * sk) * (1 + sk * 0.012 * Math.sin(t * 2 * Math.PI * 14));
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ display: 'block', background: '#0B0D16' }}>
      <SDefs />
      <defs>
        <linearGradient id="kola-ic" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity={0.35} />
          <stop offset="0.5" stopColor="#E07A3A" stopOpacity={0.25} />
          <stop offset="1" stopColor="#000" stopOpacity={0.35} />
        </linearGradient>
      </defs>
      <g transform={kamTransform(k)}>
        <MutfakArka t={t} W={W} m={M} />
        <KovaArka />
        {d.yer === 'ucus' && <Kutu d={d} xr={0} t={t} kab={false} />}
        <KovaOn />
        <Tezgah m={M} />
        <Kasa />
        {ao.yan > 0.001 && (
          <g transform={`translate(0 ${hopY}) translate(${p.x} ${p.y}) scale(${ezx * ao.yan} ${ezy}) translate(${-p.x} ${-p.y})`}>
            <Cizgi {...p} kalcaEk={<PopoYan t={tt} vurus={VURUS_K} olcek={olcek} adim={dans(tt)} />} />
          </g>
        )}
        {ao.arka > 0.001 && (
          <g transform={`translate(0 ${hopY})`}>
            <CizgiArka x={p.x} y={p.y} s={S} sx={-ao.arka} el={elKonum(p)} kalca={pp0.kalca} sal={pp0.sal} salGec={pp0.salGec} don={ao.don} t={tt} vurus={VURUS_ARKA} />
          </g>
        )}
        {hopY < -1 && <ellipse cx={p.x} cy={M.zemin} rx={90 * (1 + hopY / 300)} ry={10} fill="#000" opacity={0.18} />}
        {sk > 0.05 && [0, 1].map((i) => (
          <path key={`ter${i}`} d={`M${p.x + 30 + i * 34} ${p.y - 600 + i * 14} q-7 12 0 16 q7 -4 0 -16 z`} fill="#8FD3FF" stroke={INK} strokeWidth={1.5} opacity={sk * (0.7 + 0.3 * Math.sin(t * 6 + i))} transform={`translate(0 ${((t * 40 + i * 20) % 30)})`} />
        ))}
        <YuzKopuk p={p} o={kopukYuz} t={t} />
        <rect x={-500} y={-200} width={2200} height={2400} fill="#05060C" opacity={yakinlik * 0.55} />
        {/* yüzden yere damlayan köpük birikintisi */}
        {(() => {
          const y = Math.max(tepe2(tt, 1.9, 2.4, 3.6, 4.2), tepe2(tt, 11.6, 12.0, 13.4, 14.0) * 0.6);
          return y > 0 ? <ellipse cx={X0 + 70} cy={M.zemin + 3} rx={34 * y} ry={5 * y} fill="#C98A5A" stroke={INK} strokeWidth={1.4} opacity={0.85} /> : null;
        })()}
        {birikinti > 0 && <ellipse cx={SPOT[0] - 10} cy={M.tezgahY + 1} rx={40 * birikinti} ry={4 * birikinti} fill="#F3DDB8" stroke={INK} strokeWidth={1.5} opacity={0.9} />}
        {d.yer === 'tezgah' && <ellipse cx={SPOT[0]} cy={M.tezgahY + 1} rx={KW / 2 + 2} ry={2.5} fill="#000" opacity={0.25} />}
        {(d.yer === 'el' || d.yer === 'tezgah') && <Kutu d={d} xr={d.yer === 'tezgah' ? xr : calkU(tt) > 0 ? xr : 0} t={t} kab={tt > 6.0} calk={calkU(tt) > 0 ? lin(tt, -0.9, 1.1) : 0} />}
        {d.yer === 'el' && ao.arka < 0.5 && <circle cx={elKonum(p)[0]} cy={elKonum(p)[1] + 6} r={15 * S} fill={HEAD} />}
        {/* vuruş halkaları (yakın plan tekrarı) */}
        {[8.6, 9.0, 9.4].map((v, i) => {
          const u = tt - v;
          if (u < 0 || u > 0.5) return null;
          return <ellipse key={i} cx={TOP[0]} cy={SPOT[1] - KH / 2} rx={4 + u * 40} ry={1 + u * 6} fill="none" stroke="#FFF4DC" strokeWidth={0.8} opacity={(1 - u / 0.5) * xr} />;
        })}
        {[8.6, 9.0, 9.4].map((v, i) => {
          const u = tt - v;
          if (u < -0.25 || u > 0.25) return null;
          return <path key={`o${i}`} d={`M${TOP[0]} ${SPOT[1] - KH / 2 - 12 + Math.max(0, -u) * 20} v6 m-3 -3 l3 3 l3 -3`} stroke="#FFF4DC" strokeWidth={1.1} fill="none" strokeLinecap="round" opacity={xr * (1 - Math.abs(u) / 0.25)} />;
        })}
        {/* fışkırmalar */}
        <Jet x={ux} y={uy} t={tt} ts={1.55} te={2.5} aci={-168} hiz={620} omur={0.34} />
        <Jet x={SPOT[0] - 2} y={SPOT[1] - KH / 2} t={tt} ts={11.05} te={12.0} aci={-110} hiz={900} omur={0.72} />
        {tt > 20.25 && tt < 20.9 && (
          <g opacity={1 - lin(tt, 20.4, 20.9)}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${SPOT[0] - 4 + i * 4} ${SPOT[1] - KH / 2 - 6 - (tt - 20.25) * 40} q3 -6 0 -12`} stroke="#F3DDB8" strokeWidth={2} fill="none" strokeLinecap="round" />
            ))}
          </g>
        )}
        <g opacity={1 - yakinlik}>
          <SahneEtiket x={KASA_X} y={M.tezgahY - 64} s="" />
        </g>
      </g>
      <rect width={1080} height={1920} fill="url(#s-vig)" opacity={0.55} />
      <Olcer
        t={t}
        o={Math.max(lin(tt, 8.1, 8.4) * (1 - lin(tt, 10.0, 10.3)), lin(tt, 15.9, 16.2) * (1 - lin(tt, 19.2, 19.5)), tt < 3 ? lin(tt, -0.7, -0.4) * (1 - lin(tt, 1.3, 1.6)) : 0)}
        v={tt < 3 ? 0.25 + 0.72 * lin(tt, -0.9, 1.1) : tt < 13 ? 0.92 - lin(tt, 8.4, 10) * 0.04 : 0.92 - lin(tt, 16.2, 18.9) * 0.87}
        etiket={tt < 3 ? 'PRESSURE IN THE CAN' : 'BUBBLES STUCK IN THE SODA'}
        renk={tt > 13 && tt > 18.0 ? '#3FCB6B' : tt < 3 && lin(tt, -0.9, 1.1) > 0.6 ? '#FF5A4A' : '#FF9A3A'}
      />
      <g opacity={lin(tt, 16.1, 16.3) * (1 - lin(tt, 19.1, 19.3))}>
        <Kronometre x={860} y={660} s={0.3} v={`${Math.round(lin(tt, 16.2, 18.9) * 60)}s`} a={lin(tt, 16.2, 18.9) * 360} />
      </g>
      {tt > 9.8 && tt < 10.3 && (
        <g transform={`translate(860 680) scale(${pop(tt, 9.8) * 0.6 * (1 - lin(tt, 10.15, 10.3))})`}>
          <Carpi x={0} y={0} />
        </g>
      )}
      {tt > 19.0 && tt < 19.5 && (
        <g transform={`translate(860 680) scale(${pop(tt, 19.0) * 0.6 * (1 - lin(tt, 19.35, 19.5))})`}>
          <Onay x={0} y={0} />
        </g>
      )}
    </svg>
  );
};
const tepe2 = (t: number, a: number, b: number, c: number, d: number) => io(lin(t, a, b)) * (1 - io(lin(t, c, d)));

const YAZILAR: [number, number, string][] = [
  [-1.0, 0.2, 'Shaking makes new bubbles...'],
  [0.2, 1.5, '...and squeezes the gas on top.'],
  [1.55, 3.4, '...erupts when opened.'],
  [4.8, 7.5, 'Does tapping the top help?'],
  [8.4, 10.3, 'Tapping: bubbles stay stuck.'],
  [11.05, 12.6, 'Still erupts.'],
  [15.25, 16.9, 'Now just wait.'],
  [16.2, 17.8, 'Bubbles rise to the top...'],
  [17.8, 19.5, '...and join the gas gap.'],
  [20.3, 21.9, 'No mess!'],
];

/* ---------------- kısa sürüm (15-18 sn kuralı) ---------------- */
/** [hamA, hamB, yeni süre] (ham zaman, 0..25.6). Döngü başı (22.0 = arkası dönük) ile başlar, içme sonunda (22.0) biter. */
const KISA: [number, number, number][] = [
  [22.0, 25.6, 3.0], [0, 3.4, 3.0], [3.4, 6.35, 1.2], [6.35, 7.6, 1.25], [7.6, 10.8, 1.6],
  [10.8, 12.6, 1.6], [12.6, 15.5, 1.1], [15.5, 19.4, 1.9], [19.4, 22.0, 2.6],
];
export const S49K_SURE = KISA.reduce((a, k) => a + k[2], 0);
export const S49K_FRAMES = Math.round(S49K_SURE * FPS);
export const S49K_KISA = KISA;
const hamZaman = (tn: number) => {
  let a0 = 0;
  for (const [a, b, d] of KISA) {
    if (tn < a0 + d) return a + ((tn - a0) / d) * (b - a);
    a0 += d;
  }
  return 22.0 - 1e-6;
};
const Bilgi: React.FC<{ t: number }> = ({ t }) => {
  const tt = dt(t);
  const o = tt > 0 ? Math.min(lin(tt, 19.45, 19.75), 1 - lin(tt, 21.75, 21.98)) : 0;
  if (o <= 0) return null;
  const s = 0.9 + 0.1 * io(lin(tt, 19.45, 19.75));
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      <g opacity={o} transform={`translate(540 370) scale(${s}) translate(-540 -520)`}>
        <rect x={110} y={400} width={860} height={250} rx={34} fill="#FFF8E6" stroke={INK} strokeWidth={5} />
        <text x={540} y={485} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={54} fill="#E8413A">Shaken soda? Don't tap it.</text>
        <text x={540} y={560} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={54} fill="#1E8A4A">Wait 60 seconds.</text>
        <text x={540} y={620} textAnchor="middle" fontFamily={fontDuz} fontWeight={700} fontSize={32} fill={INK}>Bubbles float up and join the gas.</text>
      </g>
    </svg>
  );
};

export const S49K: React.FC = () => {
  const t = hamZaman(useCurrentFrame() / FPS);
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      <Sahne t={t} />
      <Yazilar t={t} sure={SURE} liste={YAZILAR} />
      <Bilgi t={t} />
    </AbsoluteFill>
  );
};
