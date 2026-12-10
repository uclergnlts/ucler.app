/**
 * S-52K (komedi): S-52 + yandan koca popo. Açılışta popo dansı, kıvılcımda irkilip zıplama + popo sarsıntısı,
 * kaşık beklerken gergin popo sıkışması, kıvılcım çıkmayınca rahatlama, yerken mutlu popo dansı.
 * S-52 (sessiz): mikrodalgada çatal ve kaşık. Mikrodalga metaldeki yükleri iter; yükler sivri uçlarda yığılır,
 * alan orada çok güçlenir ve hava delinir: kıvılcım. Düz, yuvarlak kaşıkta yükler yayılır, genelde kıvılcım olmaz.
 * Mesaj yine de: en iyisi hiç metal koymamak. Konuşma YOK, tek sahne + tek kamera.
 * DÖNGÜ: 23.6 sn'den sonrası t-SURE (çatallı tabağı yine içeri koyar, kapağı kapatır, başlatır = başlangıç).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, FPS, HEAD, pop, SDefs } from '../ortak';
import { Carpi, Onay, rnd } from '../parca';
import { arkaOlcek, CizgiArka, popo, POPO_BOY, PopoYan } from '../sessiz/komedi';
import { elKonum, ezilme, GENIS, ik, io, kamTransform, kameraYol, kf, Kivilcim, lin, MutfakArka, Mutfak, Olcer, Poz, Tezgah, yakin, Yazilar, yumusat } from '../sessiz/kit';

export const S52K_SURE = 25.6;
export const S52K_FRAMES = Math.round(S52K_SURE * FPS);
const SURE = S52K_SURE;
const W = (2 * Math.PI) / SURE;
const DONGU = 23.6;
const dt = (t: number) => (t >= DONGU ? t - SURE : t);

const M: Mutfak = { zemin: 1430, tezgahY: 1150, tezgahX0: 540, tezgahX1: 1100 };
const X0 = 490;
const S = 0.95;
const MW = { x0: 610, x1: 820, y0: 990, y1: M.tezgahY, px1: 660 }; // kasa, panel sol tarafta
const PENC = { x0: 668, x1: 808, y0: 1005, y1: 1136 };
const TABAK: [number, number] = [738, 1122];
const BUTON: [number, number] = [635, 1068];
const KAP: [number, number] = [588, M.tezgahY - 22]; // çatal-kaşık bardağı
const KAPI_X: [number, number] = [672, 1085];

type P2 = [number, number];
const REST: P2 = [560, 1060];
const TAB_EL: P2 = [708, 1114];
const GOGUS: P2 = [610, 1012];
const PLATE: P2 = [650, 1139]; // tezgâhta tabak
const TAB_KOY: P2 = [PLATE[0] - 30, PLATE[1] - 8];
const KASIK_AL: P2 = [PLATE[0] - 18, PLATE[1] - 16];
const KEPCE: P2 = [PLATE[0] - 24, PLATE[1] - 12];
const KALK: P2 = [600, 1060];
const AGIZ_EL: P2 = [538, 948];
const SAG: [number, P2][] = [
  [-2.0, [610, 1080]], [-1.3, TAB_EL], [-1.1, TAB_EL], [-0.9, KAPI_X], [-0.6, KAPI_X], [-0.35, BUTON], [-0.1, BUTON], [0.2, REST],
  [6.3, REST], [6.5, BUTON], [6.65, BUTON], [6.8, KAPI_X], [7.1, KAPI_X], [7.4, TAB_EL], [7.55, TAB_EL], [7.9, [KAP[0] + 8, KAP[1] - 30]], [8.05, [KAP[0] + 8, KAP[1] - 30]],
  [8.25, [KAP[0] + 8, KAP[1] - 34]], [8.6, TAB_EL], [8.75, TAB_EL], [8.95, KAPI_X], [9.1, KAPI_X], [9.3, BUTON], [9.45, BUTON], [9.7, REST],
  [16.7, REST], [16.85, KAPI_X], [17.1, KAPI_X], [17.4, TAB_EL], [17.55, TAB_EL], [17.95, [600, 1060]], [18.4, TAB_KOY], [18.55, TAB_KOY],
  [18.7, KASIK_AL], [18.8, KASIK_AL], [18.95, KEPCE], [19.05, KEPCE], [19.15, KALK], [19.35, AGIZ_EL], [19.75, AGIZ_EL],
  [20.0, KEPCE], [20.2, KEPCE], [20.3, KALK], [20.5, AGIZ_EL], [20.95, AGIZ_EL], [21.25, [KAP[0] + 8, KAP[1] - 30]], [21.35, [KAP[0] + 8, KAP[1] - 30]],
  [21.5, [KAP[0] + 8, KAP[1] - 34]], [21.6, [KAP[0] + 8, KAP[1] - 34]], [21.9, KASIK_AL], [22.0, KASIK_AL], [22.25, TAB_KOY], [22.4, TAB_KOY], [22.9, [600, 1060]], [23.6, [610, 1080]],
];
const SOL: [number, P2][] = [[0, [512, 1112]], [1, [512, 1112]]];
/** Kaşığın açısı: tabakta kepçeler (kâse aşağı), ağza giderken kâse yüze döner. */
const kasikAci = (t: number) => kf(t, [[18.75, -60], [18.95, 15], [19.05, 15], [19.15, 0], [19.35, -150], [19.75, -150], [20.0, 15], [20.2, 15], [20.3, 0], [20.5, -150], [20.95, -150], [21.2, -60]]);
const kasikDolu = (t: number) => (t > 19.0 && t < 19.5) || (t > 20.15 && t < 20.65);
const cigne = (t: number) => (t > 19.45 && t < 20.0) || (t > 20.6 && t < 21.2);
const kfP = (t: number, k: [number, P2][]): P2 => [kf(t, k.map(([a, p]) => [a, p[0]])), kf(t, k.map(([a, p]) => [a, p[1]]))];

const kapi = (t: number) => kf(t, [[-2, 1], [-0.9, 1], [-0.6, 0], [6.8, 0], [7.1, 1], [8.75, 1], [9.05, 0], [16.85, 0], [17.1, 1], [23.6, 1]]);
const calisiyor = (t: number) => (t > -0.1 && t < 6.6) || (t > 9.4 && t < 16.6);

const poz = (t0: number): Poz => {
  const t = dt(t0);
  const [hx, hy] = kfP(t, SAG);
  const solAgirlik = 0;
  const [lx, ly] = kfP(t, SOL);
  const ks = ik(X0, M.zemin, S, lx, ly, -1);
  const kolSol: [number, number] = [-6 + (ks[0] + 6) * solAgirlik, -30 + (ks[1] + 30) * solAgirlik]; // arka kol önde: popoyu örtmesin
  const base: Poz = { x: X0, y: M.zemin, s: S, kolSag: ik(X0, M.zemin, S, hx, hy, 1), kolSol, golge: true, bakis: [1, 0.6] };
  if (t < 0) return { ...base, goz: 'goz-kirp', agiz: 'sirit' };
  if (t < 0.85) return { ...base, goz: 'acik', agiz: 'gulus', bakis: [1, 0.7] };
  if (t < 6.4) return { ...base, goz: 'sok', agiz: 'acik', kas: 'kalkik', egim: -6, bas: -6, bakis: [1, 0.7] };
  if (t < 8.0) return { ...base, goz: 'acik', agiz: 'eksi', kas: 'catik', bakis: [1, 0.7] };
  if (t < 9.4) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik', bakis: [1, 0.7] };
  if (t < 10.4) return { ...base, goz: 'sikis', agiz: 'duz', kas: 'catik', egim: -5, bas: -6 };
  if (t < 16.6) return { ...base, goz: 'sok', agiz: 'o', kas: 'kalkik', bakis: [1, 0.7] };
  if (t < 18.0) return { ...base, goz: 'mutlu', agiz: 'gulus', bakis: [1, 0.7] };
  if (t < 21.2 && t > 18.6) {
    const ac = (t > 19.2 && t < 19.45) || (t > 20.35 && t < 20.6);
    if (ac) return { ...base, goz: 'acik', agiz: 'kocaman', kas: 'kalkik', bakis: [0.6, 0.9] };
    if (cigne(t)) return { ...base, goz: 'mutlu', agiz: Math.sin(t * 22) > 0 ? 'o' : 'duz', bas: Math.sin(t * 22) * 2.5 };
    return { ...base, goz: 'acik', agiz: 'sirit', bakis: [0.9, 0.9] };
  }
  if (t < 22.3) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik', bakis: [-0.4, 0.8] };
  return { ...base, goz: 'goz-kirp', agiz: 'sirit', bakis: [1, 0.6] };
};
const pozY = yumusat(poz, SURE);

/* ---------------- komedi ---------------- */
const VURUS: [number, number][] = [[0.88, 0.22], [1.27, 0.2], [12.1, 0.14], [6.5, 0.06], [9.3, 0.06]];
/** Açılış: tabağı koyup başlatırken arkası dönük (popo sallanır), kıvılcımda irkilip döner. */
const ARKA_S52: [number, number, boolean, number?][] = [[-2.15, 1.0, true, 0.07]];
const HOP0 = 0.85;
const HOP1 = 1.25;
const hop = (tt: number) => (tt > HOP0 && tt < HOP1 ? -78 * Math.sin((Math.PI * (tt - HOP0)) / (HOP1 - HOP0)) : 0);
/** popo dansı: açılış (döngü sonu + baş), yemek. */
const dans = (tt: number) => {
  const zarf = (a: number, b: number, r = 0.25) => Math.min(lin(tt, a, a + r), 1 - lin(tt, b - r, b));
  const d = Math.max(zarf(-1.6, 0.85, 0.2), zarf(18.9, 21.3));
  return d * 0.055 * Math.sin(tt * 2 * Math.PI * 2.6);
};
/** kaşığı koyup beklerken gergin sıkışma, kıvılcım çıkmayınca bırakır. */
const sikis = (tt: number) => Math.min(lin(tt, 9.45, 9.75), 1 - lin(tt, 11.95, 12.1));

/* ---------------- tabak, çatal, kaşık ---------------- */

const tabakYer = (t: number, p: Poz): P2 => {
  if (t >= -1.3 && t < 17.55) {
    const don = calisiyor(t) ? Math.sin((t + 0.3) * 2.2) * 4 : 0;
    return [TABAK[0] + don, TABAK[1]];
  }
  if (t >= 18.4 && t < 22.35) return PLATE;
  const [hx, hy] = elKonum(p);
  return [hx + 30, hy + 8];
};
type Uy = 'tabak' | 'sag' | 'sol' | 'kap';
const catalYer = (t: number): Uy => (t < 7.55 ? 'tabak' : t < 8.0 ? 'sag' : t < 21.55 ? 'kap' : t < 21.95 ? 'sag' : 'tabak');
const kasikYer = (t: number): Uy => (t < 8.25 ? 'kap' : t < 8.75 ? 'sag' : t < 18.75 ? 'tabak' : t < 21.3 ? 'sag' : 'kap');

const Catal: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-36 -1.6 H6 L12 -5 V5 L6 1.6 H-36 Z" fill="#D7DCE6" stroke={INK} strokeWidth={1.2} />
    {[-4.5, -1.5, 1.5, 4.5].map((dy, i) => (
      <rect key={i} x={12} y={dy - 0.8} width={16} height={1.6} rx={0.8} fill="#D7DCE6" stroke={INK} strokeWidth={0.7} />
    ))}
  </g>
);
const Kasik: React.FC<{ x: number; y: number; r?: number; s?: number; dolu?: boolean }> = ({ x, y, r = 0, s = 1, dolu = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-36 -1.6 H8 L10 0 L8 1.6 H-36 Z" fill="#D7DCE6" stroke={INK} strokeWidth={1.2} />
    <ellipse cx={19} cy={0} rx={10} ry={6} fill="#D7DCE6" stroke={INK} strokeWidth={1.2} />
    <ellipse cx={17} cy={-2} rx={4} ry={1.6} fill="#fff" opacity={0.7} />
    {dolu && <path d="M11 -1 q8 -9 16 0 z" fill="#E8893A" stroke={INK} strokeWidth={0.9} />}
  </g>
);
const Tabak: React.FC<{ x: number; y: number; buhar?: number; t?: number }> = ({ x, y, buhar = 0, t = 0 }) => (
  <g>
    {buhar > 0.01 &&
      [0, 1, 2].map((i) => {
        const u = (t * 0.8 + i / 3) % 1;
        return <path key={`bh${i}`} d={`M${x - 12 + i * 12} ${y - 10 - u * 40} q4 -5 0 -10 q-4 -5 0 -10`} stroke="#F1E9D8" strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={buhar * Math.sin(u * Math.PI) * 0.6} />;
      })}
    <ellipse cx={x} cy={y + 4} rx={44} ry={7} fill="#F2EEF8" stroke={INK} strokeWidth={2} />
    <path d={`M${x - 30} ${y + 2} q30 -26 60 0 z`} fill="#E8913A" stroke={INK} strokeWidth={1.6} />
    <path d={`M${x - 18} ${y - 6} q6 -4 12 0 M${x + 2} ${y - 9} q6 -4 12 0`} stroke="#C46A2A" strokeWidth={1.4} fill="none" />
  </g>
);

/* ---------------- mikrodalga ---------------- */

const Mikrodalga: React.FC<{ t: number; acik: number; calis: boolean; ic: React.ReactNode; xr: number }> = ({ t, acik, calis, ic, xr }) => (
  <g>
    <rect x={MW.x0} y={MW.y0} width={MW.x1 - MW.x0} height={MW.y1 - MW.y0} rx={10} fill="#D9DCE6" stroke={INK} strokeWidth={3} />
    {/* iç boşluk */}
    <rect x={PENC.x0} y={PENC.y0} width={PENC.x1 - PENC.x0} height={PENC.y1 - PENC.y0} rx={6} fill={calis ? '#5A4A2A' : '#2A2E3E'} />
    {calis && <rect x={PENC.x0} y={PENC.y0} width={PENC.x1 - PENC.x0} height={PENC.y1 - PENC.y0} rx={6} fill="#FFD98A" opacity={0.35} />}
    <ellipse cx={TABAK[0]} cy={PENC.y1 - 6} rx={58} ry={6} fill="#9AA3B8" opacity={0.8} />
    {ic}
    {/* kapak: menteşe sağda; açılınca sağa doğru daralır */}
    <g transform={`translate(${MW.x1} 0) scale(${1 - 0.9 * acik} 1) translate(${-MW.x1} 0)`}>
      <rect x={MW.px1 + 2} y={MW.y0 + 6} width={MW.x1 - MW.px1 - 8} height={MW.y1 - MW.y0 - 12} rx={8} fill="none" stroke="#B9BECB" strokeWidth={4} />
      <rect x={PENC.x0} y={PENC.y0} width={PENC.x1 - PENC.x0} height={PENC.y1 - PENC.y0} rx={6} fill="#10131E" opacity={(0.45 - (calis ? 0.2 : 0)) * (1 - xr)} />
      {Array.from({ length: 7 }, (_, i) =>
        Array.from({ length: 5 }, (_, j) => <circle key={`${i}-${j}`} cx={PENC.x0 + 10 + i * 20} cy={PENC.y0 + 12 + j * 26} r={1.6} fill="#000" opacity={0.25 * (1 - xr)} />),
      )}
      <rect x={PENC.x0 + 4} y={PENC.y0 + 6} width={6} height={PENC.y1 - PENC.y0 - 12} rx={3} fill="#fff" opacity={0.15 * (1 - xr)} />
      <rect x={MW.px1 + 4} y={1040} width={6} height={50} rx={3} fill="#9AA3B8" stroke={INK} strokeWidth={1.5} />
    </g>
    {/* panel */}
    <rect x={MW.x0 + 6} y={MW.y0 + 8} width={MW.px1 - MW.x0 - 6} height={36} rx={4} fill="#1A1C26" />
    <text x={(MW.x0 + MW.px1) / 2 + 3} y={MW.y0 + 33} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={15} fill={calis ? '#7CFFA8' : '#5A6A7A'}>
      {calis ? `0:${String(59 - (Math.floor(t * 2) % 60)).padStart(2, '0')}` : '0:00'}
    </text>
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={BUTON[0]} cy={BUTON[1] + i * 26 - 0} r={8} fill={i === 0 ? '#3FCB6B' : '#C9CED8'} stroke={INK} strokeWidth={1.5} />
    ))}
  </g>
);

/** Mikrodalga dalgaları + yükler (yakın plan). sivri: çatal (uçlarda yığılma) / kaşık (yayılma). */
const Fizik: React.FC<{ t: number; o: number; sivri: boolean; yuk: number; x: number; y: number }> = ({ t, o, sivri, yuk, x, y }) => {
  if (o <= 0.01) return null;
  const uclar = [-4.5, -1.5, 1.5, 4.5].map((dy) => [x + 30, y - 14 + dy] as P2);
  const arti = (key: string, px: number, py: number, op = 1) => (
    <text key={key} x={px} y={py + 1.5} fontFamily={fontDuz} fontWeight={800} fontSize={8} fill="#FFE45A" stroke="#3A2A00" strokeWidth={0.8} paintOrder="stroke" textAnchor="middle" opacity={op}>+</text>
  );
  return (
    <g opacity={o}>
      {[0, 1, 2, 3].map((i) => {
        const u = (t * 0.5 + i / 4) % 1;
        const xx = PENC.x0 + 6 + u * (PENC.x1 - PENC.x0 - 12);
        return <path key={i} d={`M${xx} ${PENC.y0 + 8} ${Array.from({ length: 12 }, (_, j) => `q${(j % 2 ? -1 : 1) * 5} 5 0 10`).join(' ')}`} stroke="#8FD3FF" strokeWidth={1.1} fill="none" opacity={0.6 * Math.sin(u * Math.PI)} />;
      })}
      {/* alan çizgileri: çatalda uçlara toplanır, kaşıkta yayılır */}
      {(sivri
        ? Array.from({ length: 8 }, (_, i) => {
            const [ux, uy] = uclar[i % 4];
            const a0 = (-70 + i * 20) * (Math.PI / 180);
            const fx = ux + Math.cos(a0) * 26;
            const fy = uy + Math.sin(a0) * 26;
            return `M${fx} ${fy} Q${(fx + ux) / 2 + 4} ${(fy + uy) / 2} ${ux + 0.5} ${uy}`;
          })
        : Array.from({ length: 10 }, (_, i) => {
            const a0 = (i / 10) * Math.PI * 2;
            const cx = x + 21;
            const cy = y - 14;
            return `M${cx + Math.cos(a0) * 11} ${cy + Math.sin(a0) * 7} L${cx + Math.cos(a0) * 22} ${cy + Math.sin(a0) * 15}`;
          })
      ).map((d, i) => (
        <path key={`f${i}`} d={d} stroke={sivri ? '#FFE45A' : '#8FD3FF'} strokeWidth={0.6} strokeDasharray="1.4 1.2" strokeDashoffset={-t * 12} fill="none" opacity={0.75 * Math.min(1, yuk * 1.5)} />
      ))}
      {/* çatal uçlarında ark (yıldırım) */}
      {sivri && yuk > 0.55 &&
        [0, 1, 2].map((i) => {
          const sd = Math.floor(t * 18) * 7 + i * 13;
          if (rnd(sd) < 0.25) return null;
          const [ux, uy] = uclar[(i + Math.floor(t * 6)) % 4];
          const hx = ux + 10 + rnd(sd + 1) * 10;
          const hy = uy - 12 + rnd(sd + 2) * 24;
          const pts = Array.from({ length: 5 }, (_, j) => {
            const v = j / 4;
            return `${ux + (hx - ux) * v + (j > 0 && j < 4 ? (rnd(sd + j * 3) - 0.5) * 4 : 0)},${uy + (hy - uy) * v + (j > 0 && j < 4 ? (rnd(sd + j * 5) - 0.5) * 5 : 0)}`;
          }).join(' ');
          return (
            <g key={`ark${i}`}>
              <polyline points={pts} stroke="#BFE6FF" strokeWidth={2.2} fill="none" opacity={0.45} />
              <polyline points={pts} stroke="#FFFFFF" strokeWidth={0.7} fill="none" />
            </g>
          );
        })}
      {sivri
        ? uclar.flatMap(([ux, uy], i) =>
            Array.from({ length: 5 }, (_, j) => {
              // yükler sapın boyundan uçlara akar
              const k = Math.max(0, Math.min(1, yuk * 1.3 - j * 0.08));
              const bx = x - 30 + rnd(i * 5 + j) * 40;
              const px = bx + (ux - 1 - j * 1.2 - bx) * k;
              const py = y - 14 + (uy - (y - 14)) * k + (rnd(i * 7 + j) - 0.5) * (1 - k) * 3;
              return arti(`${i}-${j}`, px, py);
            }),
          )
        : Array.from({ length: 18 }, (_, j) => {
            const kase = j < 10;
            const a = (j / 10) * Math.PI * 2;
            const px = kase ? x + 21 + Math.cos(a) * 9 : x - 30 + ((j - 10) / 8) * 36;
            const py = kase ? y - 14 + Math.sin(a) * 5 : y - 14 + (j % 2 ? -1 : 1) * 0.5;
            return arti(`k${j}`, px, py, yuk);
          })}
    </g>
  );
};

/** Çatal-kaşık bardağı. */
const Bardak: React.FC<{ catal: boolean; kasik: boolean }> = ({ catal, kasik }) => (
  <g>
    {catal && <Catal x={KAP[0] - 4} y={KAP[1] - 20} r={-80} s={0.9} />}
    {kasik && <Kasik x={KAP[0] + 5} y={KAP[1] - 20} r={-100} s={0.9} />}
    <rect x={KAP[0] - 14} y={KAP[1] - 20} width={28} height={42} rx={5} fill="#5FB3A6" stroke={INK} strokeWidth={2} />
  </g>
);

/* ---------------- kamera ---------------- */

const K1 = yakin(TABAK[0] + 2, TABAK[1] - 14, 8.6);
const K2 = yakin(TABAK[0] + 2, TABAK[1] - 14, 9.6);
const kamera = (t: number) =>
  kameraYol(t, [
    [1.2, 1.8, GENIS, K1],
    [1.8, 5.8, K1, K2],
    [5.8, 6.4, K2, GENIS],
    [11.4, 12.0, GENIS, K1],
    [12.0, 16.0, K1, K2],
    [16.0, 16.6, K2, GENIS],
  ]);

/* ---------------- sahne ---------------- */

const Sahne: React.FC<{ t: number }> = ({ t }) => {
  const tt = dt(t);
  const k = kamera(tt);
  const p = pozY(t);
  const yakinlik = lin(k.z, 2.2, 6);
  const xr = lin(k.z, 3.5, 6.2);
  const calis = calisiyor(tt);
  const [tx, ty] = tabakYer(tt, p);
  const [sx, sy] = elKonum(p);
  const [lx, ly] = elKonum(p, -1);
  const cY = catalYer(tt);
  const kY = kasikYer(tt);
  const kivilcim = tt > 0.8 && tt < 6.6;
  const icTabak = tt >= -1.3 && tt < 17.55;
  const [ezx, ezy] = ezilme(tt, [[HOP1, 0.9], [10.4, 0.5], [12.1, 0.35]]);
  const hy = hop(tt);
  const ao = arkaOlcek(tt, ARKA_S52);
  const pp0 = popo(tt, ao.a0, ao.sal);
  const sk = sikis(tt);
  const olcek = POPO_BOY * (1 - 0.16 * sk) * (1 + sk * 0.012 * Math.sin(t * 2 * Math.PI * 14));
  const tabakIc = (
    <g>
      {icTabak && <Tabak x={tx} y={ty} t={t} buhar={lin(tt, 11.0, 14.0)} />}
      {icTabak && cY === 'tabak' && <Catal x={tx + 2} y={ty - 14} />}
      {icTabak && kY === 'tabak' && <Kasik x={tx + 2} y={ty - 14} />}
      <Fizik t={t} o={xr * (calis ? 1 : 0)} sivri={tt < 8} yuk={tt < 8 ? lin(tt, 1.9, 4.2) : lin(tt, 12.1, 13.5)} x={tx} y={ty} />
      {kivilcim &&
        [-4.5, 1.5, 4.5].map((dy, i) => {
          const yan = Math.sin(t * 37 + i * 2) > 0.1 ? 1 : 0.25;
          return <Kivilcim key={i} x={tx + 30} y={ty - 14 + dy} t={t + i * 0.3} s={0.45 + xr * 0.0} n={5} o={yan} />;
        })}
      {kivilcim && <circle cx={tx + 30} cy={ty - 14} r={18} fill="#BFE6FF" opacity={0.25 + 0.2 * Math.sin(t * 50)} />}
    </g>
  );
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ display: 'block', background: '#0B0D16' }}>
      <SDefs />
      <g transform={kamTransform(k)}>
        <MutfakArka t={t} W={W} m={M} />
        <Tezgah m={M} />
        <Bardak catal={cY === 'kap'} kasik={kY === 'kap'} />
        <Mikrodalga t={t} acik={kapi(tt)} calis={calis} ic={tabakIc} xr={xr} />
        {kivilcim && <rect x={PENC.x0} y={PENC.y0} width={PENC.x1 - PENC.x0} height={PENC.y1 - PENC.y0} fill="#BFE6FF" opacity={Math.max(0, Math.sin(t * 41)) * 0.18} />}
        {ao.yan > 0.001 && (
          <g transform={`translate(0 ${hy}) translate(${p.x} ${p.y}) scale(${ezx * ao.yan} ${ezy}) translate(${-p.x} ${-p.y})`}>
            <Cizgi {...p} kalcaEk={<PopoYan t={tt} vurus={VURUS} olcek={olcek} adim={dans(tt)} />} />
          </g>
        )}
        {ao.arka > 0.001 && (
          <g transform={`translate(0 ${hy})`}>
            <CizgiArka x={p.x} y={p.y} s={S} sx={-ao.arka} el={elKonum(p)} kalca={pp0.kalca} sal={pp0.sal} salGec={pp0.salGec} don={ao.don} t={tt} vurus={[[-2.05, 0.1], [0.88, 0.22]]} />
          </g>
        )}
        {hy < -1 && <ellipse cx={p.x} cy={M.zemin} rx={90 * (1 + hy / 300)} ry={10} fill="#000" opacity={0.18} />}
        {sk > 0.05 && [0, 1].map((i) => (
          <path key={`ter${i}`} d={`M${p.x + 30 + i * 34} ${p.y - 600 + i * 14} q-7 12 0 16 q7 -4 0 -16 z`} fill="#8FD3FF" stroke={INK} strokeWidth={1.5} opacity={sk * (0.7 + 0.3 * Math.sin(t * 6 + i))} transform={`translate(0 ${((t * 40 + i * 20) % 30)})`} />
        ))}
        {!icTabak && (
          <g>
            <Tabak x={tx} y={ty} t={t} buhar={tt > 17 ? 1 - lin(tt, 21.0, 22.5) : 0} />
            {cY === 'tabak' && <Catal x={tx + 2} y={ty - 14} r={-10} />}
            {kY === 'tabak' && <Kasik x={tx + 2} y={ty - 14} r={-10} />}
          </g>
        )}
        {cY === 'sag' && <Catal x={sx + 4} y={sy - 4} r={-60} />}
        {kY === 'sag' && <Kasik x={sx + 4} y={sy - 4} r={tt > 18 ? kasikAci(tt) : -60} dolu={kasikDolu(tt)} />}
        {cY === 'sol' && <Catal x={lx + 4} y={ly - 4} r={-60} />}
        {kY === 'sol' && <Kasik x={lx + 4} y={ly - 4} r={kasikAci(tt)} dolu={kasikDolu(tt)} />}
        <circle cx={sx} cy={sy + hy} r={15 * S} fill={HEAD} />
        <rect x={-500} y={-200} width={2200} height={2400} fill="#05060C" opacity={yakinlik * 0.0} />
      </g>
      <rect width={1080} height={1920} fill="url(#s-vig)" opacity={0.55} />
      <Olcer
        t={t}
        o={Math.max(lin(tt, 2.0, 2.3) * (1 - lin(tt, 5.6, 5.9)), lin(tt, 12.2, 12.5) * (1 - lin(tt, 15.8, 16.1)))}
        v={tt < 8 ? 0.3 + 0.68 * lin(tt, 2.0, 4.2) : 0.18}
        etiket="CHARGE PILED AT ONE POINT"
        renk={tt < 8 ? '#FF5A4A' : '#3FCB6B'}
      />
      {tt > 5.2 && tt < 5.8 && (
        <g transform={`translate(860 680) scale(${pop(tt, 5.2) * 0.6 * (1 - lin(tt, 5.65, 5.8))})`}>
          <Carpi x={0} y={0} />
        </g>
      )}
      {tt > 15.3 && tt < 15.9 && (
        <g transform={`translate(860 680) scale(${pop(tt, 15.3) * 0.6 * (1 - lin(tt, 15.75, 15.9))})`}>
          <Onay x={0} y={0} />
        </g>
      )}
    </svg>
  );
};

const YAZILAR: [number, number, string][] = [
  [-0.6, 0.85, 'Fork in the microwave...'],
  [0.85, 1.9, 'Sparks!'],
  [2.1, 4.0, 'Waves push charges to the tips.'],
  [4.0, 5.8, 'Sharp tips pile them up: zap.'],
  [8.0, 9.6, 'Now a smooth spoon.'],
  [10.3, 11.6, 'No sparks?'],
  [12.3, 14.2, 'Round edges spread the charge.'],
  [14.2, 16.1, 'Nothing piles up. No spark.'],
  [17.2, 19.6, 'Still, best rule: no metal.'],
];

export const S52K: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      <Sahne t={t} />
      <Yazilar t={t} sure={SURE} liste={YAZILAR} />
    </AbsoluteFill>
  );
};
