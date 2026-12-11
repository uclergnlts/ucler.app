/**
 * S-53K (komedi): S-53 + koca popo. Açılışta arkası dönük bardağı ocağa koyar (popo sallanır), bardak tutuşunca
 * zıplayıp döner; suyu koyup beklerken popo gerilir, kaynayınca rahatlar; içerken mutlu popo dansı.
 * S-53 (sessiz): kâğıt bardakta su kaynatmak. Boş kâğıt bardak alevde yanar; su dolu bardak yanmaz.
 * Su, ısıyı kâğıttan çeker ve kaynarken 100 °C'de kalır; kâğıt tutuşmak için yaklaşık 230 °C ister.
 * Konuşma YOK, tek sahne (kamp masası) + tek kamera. DÖNGÜ: 19.0 sn'den sonrası t-SURE (yeni boş bardağı ateşe koyar = başlangıç).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, FPS, HEAD, pop, SDefs } from '../ortak';
import { Kronometre, Onay, rnd } from '../parca';
import { arkaOlcek, CizgiArka, popo, POPO_BOY, PopoYan } from '../sessiz/komedi';
import { Toz, Alev, Dr, elKonum, ezilme, Fiskirma, GENIS, ik, io, IsiDalga, kamTransform, kameraYol, kf, lin, Olcer, Poz, yakin, Yazilar, yumusat } from '../sessiz/kit';

export const S53K_SURE = 21.6;
export const S53K_FRAMES = Math.round(S53K_SURE * FPS);
const SURE = S53K_SURE;
const W = (2 * Math.PI) / SURE;
const DONGU = 19.0;
const dt = (t: number) => (t >= DONGU ? t - SURE : t);

const ZEMIN = 1430;
const MASA_Y = 1150;
const X0 = 470;
const S = 0.95;
const OCAK_X = 680;
const AYAK_Y = MASA_Y - 52; // telin üstü (bardak tabanı)
const BH = 40; // bardak boyu
const BW1 = 26; // taban genişliği
const BW2 = 36; // ağız genişliği
const BARDAK: [number, number] = [OCAK_X, AYAK_Y - BH / 2];
const YIGIN_X = 600;
const SISE: [number, number] = [855, MASA_Y - 40];
const KOVA_X = 240;

type P2 = [number, number];
const REST: P2 = [560, 1060];
const YIGIN: P2 = [YIGIN_X, MASA_Y - 66];
const SISE_EL: P2 = [SISE[0] - 6, SISE[1] - 6];
const DOK: P2 = [OCAK_X + 30, AYAK_Y - BH - 40];
const AGIZ: P2 = [540, 965];
const UST: P2 = [450, 830];

const SAG: [number, P2][] = [
  [-2.6, REST], [-2.2, YIGIN], [-2.05, YIGIN], [-1.6, BARDAK], [-1.45, BARDAK], [-1.0, REST],
  [1.2, REST], [1.5, SISE_EL], [1.6, SISE_EL], [1.85, DOK], [2.25, DOK], [2.5, SISE_EL], [2.6, SISE_EL], [2.85, BARDAK], [2.95, BARDAK], [3.15, [590, 1010]], [3.3, UST], [3.5, [560, 1060]],
  [3.8, YIGIN], [3.95, YIGIN], [4.3, BARDAK], [4.4, BARDAK], [4.7, SISE_EL], [4.8, SISE_EL], [5.05, DOK], [5.8, DOK], [6.05, SISE_EL], [6.15, SISE_EL], [6.5, REST],
  [13.4, REST], [13.75, BARDAK], [13.9, BARDAK], [14.3, AGIZ], [16.2, AGIZ], [16.5, [570, 1010]], [16.75, UST], [17.0, [560, 1060]], [19.0, REST],
];
const elHedef = (t: number): P2 => [kf(t, SAG.map(([a, p]) => [a, p[0]])), kf(t, SAG.map(([a, p]) => [a, p[1]]))];

const poz = (t0: number): Poz => {
  const t = dt(t0);
  const [hx, hy] = elHedef(t);
  const base: Poz = { x: X0, y: ZEMIN, s: S, kolSag: ik(X0, ZEMIN, S, hx, hy, 1), kolSol: [-6, -30], golge: true, bakis: [1, 0.6] }; // arka kol önde: popoyu örtmesin
  if (t < -1.0) return { ...base, goz: 'acik', agiz: 'sirit', bakis: [1, 0.5] };
  if (t < 0.9) return { ...base, goz: 'goz-kirp', agiz: 'sirit', bakis: [1, 0.7] };
  if (t < 2.3) return { ...base, goz: 'sok', agiz: 'acik', kas: 'kalkik', egim: -5, bas: -6, kolSol: [60, 50] };
  if (t < 3.5) return { ...base, goz: 'yari', agiz: 'eksi', kas: 'uzgun', bakis: t > 3.0 ? [-0.6, -0.4] : [1, 0.6] };
  if (t < 6.4) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik' };
  if (t < 11.8) return { ...base, goz: 'sikis', agiz: 'duz', kas: 'catik', bas: -4 };
  if (t < 13.4) return { ...base, goz: 'mutlu', agiz: 'kocaman', kas: 'kalkik', bakis: [1, 0.7] };
  if (t < 14.3) return { ...base, goz: 'mutlu', agiz: 'gulus' };
  if (t < 15.0) return { ...base, goz: 'acik', agiz: 'o', bakis: [1, 0.6] };
  if (t < 16.2) return { ...base, goz: 'kapali', agiz: 'o', bas: -8 };
  if (t < 17.2) return { ...base, goz: 'mutlu', agiz: 'gulus', bakis: [-0.6, -0.4] };
  return { ...base, goz: 'goz-kirp', agiz: 'sirit', bakis: [1, 0.4] };
};
const pozY = yumusat(poz, SURE);

/* ---------------- komedi ---------------- */
const ARKA_S53: [number, number, boolean, number?][] = [[-2.45, 0.95, true, 0.07]];
const VURUS: [number, number][] = [[0.93, 0.22], [1.33, 0.2], [11.92, 0.16], [3.32, 0.08]];
const HOP0 = 0.9;
const HOP1 = 1.3;
const hop = (tt: number) => (tt > HOP0 && tt < HOP1 ? -78 * Math.sin((Math.PI * (tt - HOP0)) / (HOP1 - HOP0)) : 0);
const dans = (tt: number) => {
  const zarf = (a: number, b: number, r = 0.25) => Math.min(lin(tt, a, a + r), 1 - lin(tt, b - r, b));
  const d = Math.max(zarf(12.0, 14.2), zarf(16.2, 17.6));
  return d * 0.055 * Math.sin(tt * 2 * Math.PI * 2.6);
};
/** bardağı suyla ateşe koyunca gerilir, kaynayınca bırakır. */
const sikis = (tt: number) => Math.min(lin(tt, 4.4, 4.7), 1 - lin(tt, 11.8, 11.95));

/* ---------------- bardak ---------------- */

type BD = { x: number; y: number; r: number; yer: 'el' | 'ocak' | 'ucus' | 'yok'; yanik: number; su: number };
const bardak = (t0: number, p: Poz): BD => {
  const t = dt(t0);
  const [hx, hy] = elKonum(p);
  const el = (yanik: number, su: number, r = 0): BD => ({ x: hx, y: hy - 4, r, yer: 'el', yanik, su });
  const ocak = (yanik: number, su: number): BD => ({ x: BARDAK[0], y: BARDAK[1], r: 0, yer: 'ocak', yanik, su });
  const ucus = (a: number, b: number, yanik: number, su: number): BD => {
    const u = lin(t, a, b);
    const [sx, sy] = elKonum(pozY(a));
    return { x: sx + (KOVA_X - sx) * u, y: sy + (ZEMIN - 150 - sy) * u - 4 * 220 * u * (1 - u), r: -600 * u, yer: 'ucus', yanik, su };
  };
  if (t < -2.05) return { x: 0, y: 0, r: 0, yer: 'yok', yanik: 0, su: 0 };
  if (t < -1.55) return el(0, 0);
  if (t < 2.92) return ocak(lin(t, 0.4, 2.0), t > 1.95 ? 0.15 : 0);
  if (t < 3.3) return el(1, 0.1);
  if (t < 3.7) return ucus(3.3, 3.7, 1, 0.1);
  if (t < 3.95) return { x: 0, y: 0, r: 0, yer: 'yok', yanik: 0, su: 0 };
  if (t < 4.35) return el(0, 0);
  if (t < 13.85) return ocak(0, lin(t, 5.05, 5.75) * 0.8);
  if (t < 16.75) {
    const ic = io(lin(t, 15.0, 15.3)) * (1 - io(lin(t, 16.0, 16.2)));
    return el(0, 0.8 - lin(t, 15.1, 16.0) * 0.4, -60 * ic);
  }
  if (t < 17.15) return ucus(16.75, 17.15, 0, 0.4);
  return { x: 0, y: 0, r: 0, yer: 'yok', yanik: 0, su: 0 };
};

const kaynama = (t: number) => lin(t, 9.2, 10.8) * (t < 13.9 ? 1 : 0);

/** Kâğıt bardak: merkez (0,0). yanik: kararma. su: doluluk. xr: kesit. */
const Bardak: React.FC<{ d: BD; xr: number; t: number; kay: number }> = ({ d, xr, t, kay }) => {
  if (d.yer === 'yok') return null;
  const h = BH / 2;
  const sol = (y: number) => -(BW1 / 2 + ((h - y) / BH) * (BW2 - BW1) / 2);
  const govde = `M${-BW2 / 2} ${-h} L${BW2 / 2} ${-h} L${BW1 / 2} ${h} L${-BW1 / 2} ${h} Z`;
  const suY = h - d.su * BH;
  const id = `bd-${d.yer}`;
  return (
    <g transform={`translate(${d.x} ${d.y}) rotate(${d.r})`}>
      <defs>
        <clipPath id={id}>
          <path d={govde} />
        </clipPath>
      </defs>
      <path d={govde} fill="#F4EEDD" stroke={INK} strokeWidth={1.8} />
      <g clipPath={`url(#${id})`}>
        <rect x={-BW2} y={-h + 10} width={BW2 * 2} height={7} fill="#E8413A" opacity={1 - xr * 0.7} />
        {d.su > 0.01 && (
          <g opacity={0.3 + 0.7 * xr}>
            <rect x={-BW2} y={suY} width={BW2 * 2} height={BH} fill="#7CC8F2" />
            <path d={`M${-BW2} ${suY} ${Array.from({ length: 12 }, (_, i) => `L${-BW2 + i * 6} ${suY + Math.sin(W * 30 * t + i) * (0.3 + kay * 0.8)}`).join(' ')}`} stroke="#E8FBFF" strokeWidth={0.8} fill="none" />
            {kay > 0 &&
              Array.from({ length: 10 }, (_, i) => {
                const u = (t * (1.2 + rnd(i) * 0.8) + rnd(i + 3)) % 1;
                if (rnd(i + 9) > kay) return null;
                return <circle key={i} cx={-10 + rnd(i + 1) * 20} cy={h - 2 - u * (h - suY - 3)} r={0.8 + u * 1.2} fill="none" stroke="#fff" strokeWidth={0.5} opacity={1 - u * 0.5} />;
              })}
          </g>
        )}
        {d.yanik > 0 && <path d={`M${-BW2} ${h - BH * d.yanik * 0.9} q${BW2 * 0.5} ${-6 * d.yanik} ${BW2} 0 t${BW2} 0 V${h + 2} H${-BW2} Z`} fill="#1A120E" opacity={0.9} />}
      </g>
      <path d={govde} fill="none" stroke={INK} strokeWidth={1.8} />
      <ellipse cx={0} cy={-h} rx={BW2 / 2} ry={2} fill="#FFFDF4" stroke={INK} strokeWidth={1.2} />
      {xr > 0.02 && (
        <g opacity={xr}>
          <path d={`M${sol(h - 1) + 1} ${h - 1} H${-sol(h - 1) - 1}`} stroke="#FFB347" strokeWidth={1.4} />
          {/* alevden kâğıda, kâğıttan suya ısı okları */}
          {[-7, 0, 7].map((dx, i) => {
            const u = (t * 1.5 + i / 3) % 1;
            const y0 = h + 12 - u * (d.su > 0.01 ? 22 : 12);
            return <path key={`o${i}`} d={`M${dx} ${y0 + 6} q1.6 -1.5 0 -3 q-1.6 -1.5 0 -3 m-1.8 1 l1.8 -1.8 l1.8 1.8`} stroke="#FF7A2A" strokeWidth={1.1} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI) * 0.95} />;
          })}
          {/* su: konveksiyon — ısınan su ortadan yükselir, kenardan iner */}
          {d.su > 0.5 &&
            Array.from({ length: 22 }, (_, i) => {
              const sx = i % 2 ? 1 : -1;
              const u = (t * 0.5 + i / 22) % 1;
              const yA = h - 4;
              const yU = suY + 5;
              const xs = (BW1 / 2 - 4) * sx;
              const xb = 2 * sx;
              let x: number;
              let y: number;
              let sc: number;
              if (u < 0.4) { const v = u / 0.4; x = xb; y = yA + (yU - yA) * v; sc = 1; }
              else if (u < 0.5) { const v = (u - 0.4) / 0.1; x = xb + (xs - xb) * v; y = yU; sc = 1 - v * 0.5; }
              else if (u < 0.9) { const v = (u - 0.5) / 0.4; x = xs + sx * v * 1.5; y = yU + (yA - yU) * v; sc = 0.5 - v * 0.5; }
              else { const v = (u - 0.9) / 0.1; x = xs + (xb - xs) * v; y = yA; sc = v; }
              return <circle key={`c${i}`} cx={x} cy={y} r={0.9} fill={sc > 0.5 ? '#FF9A3A' : '#E8FBFF'} stroke={INK} strokeWidth={0.25} />;
            })}
          {/* boş bardak: ısı kâğıtta kalır, kızarır */}
          {d.su <= 0.01 && <path d={`M${sol(h - 1) + 1} ${h - 0.5} H${-sol(h - 1) - 1}`} stroke="#FFD24A" strokeWidth={2.2} opacity={0.6 + 0.4 * Math.sin(t * 20)} />}
        </g>
      )}
    </g>
  );
};

/** Bardağı saran alev. */
const BardakAlev: React.FC<{ t: number; g: number }> = ({ t, g }) => {
  if (g <= 0.01) return null;
  return (
    <g opacity={Math.min(1, g * 1.5)}>
      {[-12, 0, 12].map((dx, i) => (
        <Alev key={i} x={BARDAK[0] + dx} y={BARDAK[1] + BH / 2 - 4} t={t + i * 0.37} W={W} s={0.55 + 0.6 * g + (i === 1 ? 0.25 * g : 0)} egik={(i - 1) * 8} />
      ))}
    </g>
  );
};

/* ---------------- dekor: kamp ---------------- */

const Kamp: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="kp-gok" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#141A3E" />
        <stop offset="1" stopColor="#3A2E6A" />
      </linearGradient>
      <radialGradient id="kp-isik" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFB86B" stopOpacity={0.35} />
        <stop offset="1" stopColor="#FFB86B" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-400} y={-100} width={2000} height={ZEMIN + 100} fill="url(#kp-gok)" />
    {Array.from({ length: 34 }, (_, i) => (
      <circle key={i} cx={-200 + rnd(i + 1) * 1400} cy={480 + rnd(i + 2) * 520} r={1.4 + rnd(i + 3) * 2} fill="#FFF4DC" opacity={0.3 + 0.35 * Math.sin(W * (2 + (i % 4)) * t + i)} />
    ))}
    <circle cx={700} cy={800} r={40} fill="#FFF1C9" />
    <circle cx={742} cy={688} r={46} fill="#141A3E" opacity={0.0} />
    {/* uzak tepeler ve ağaçlar */}
    <path d="M-400 1180 q200 -120 400 -30 q200 -110 420 -10 q220 -90 420 10 q160 -60 380 0 V1300 H-400 Z" fill="#241D44" />
    {[[60, 1.0], [880, 1.2], [1000, 0.85]].map(([x, s], i) => (
      <g key={i} transform={`translate(${x} 1300) scale(${s}) rotate(${Math.sin(W * 2 * t + i) * 0.8})`}>
        <path d="M0 -360 L-90 -120 H-50 L-120 40 H120 L50 -120 H90 Z" fill="#182A2A" />
        <rect x={-10} y={40} width={20} height={60} fill="#2A1E18" />
      </g>
    ))}
    {/* çadır */}
    <g transform="translate(150 0)">
      <path d={`M-140 ${ZEMIN} L0 ${ZEMIN - 230} L140 ${ZEMIN} Z`} fill="#E8913A" stroke={INK} strokeWidth={5} />
      <path d={`M-30 ${ZEMIN} L0 ${ZEMIN - 230} L30 ${ZEMIN} Z`} fill="#6A3A1A" />
    </g>
    {/* çim zemin */}
    <rect x={-400} y={ZEMIN - 20} width={2000} height={720} fill="#2E4A3A" />
    {Array.from({ length: 40 }, (_, i) => (
      <path key={i} d={`M${-300 + i * 40} ${ZEMIN - 10} l-4 -14 M${-292 + i * 40} ${ZEMIN - 8} l4 -12`} stroke="#4A7A5A" strokeWidth={3} strokeLinecap="round" transform={`rotate(${Math.sin(W * 3 * t + i) * 2} ${-300 + i * 40} ${ZEMIN - 10})`} />
    ))}
    <ellipse cx={OCAK_X} cy={MASA_Y} rx={260} ry={200} fill="url(#kp-isik)" />
    <Toz t={t} W={W} x0={-100} x1={1200} y0={900} y1={1300} n={14} ates />
  </g>
);

const Masa: React.FC = () => (
  <g>
    <path d={`M600 ${MASA_Y + 14} L585 ${ZEMIN} M880 ${MASA_Y + 14} L895 ${ZEMIN} M600 ${MASA_Y + 14} L895 ${ZEMIN} M880 ${MASA_Y + 14} L585 ${ZEMIN}`} stroke="#8A9AA8" strokeWidth={8} />
    <rect x={570} y={MASA_Y} width={340} height={16} rx={5} fill="#5A7A9A" stroke={INK} strokeWidth={4} />
  </g>
);
const Ocak: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={OCAK_X - 30} y={MASA_Y - 26} width={60} height={26} rx={6} fill="#3A3E55" stroke={INK} strokeWidth={2.5} />
    <rect x={OCAK_X + 22} y={MASA_Y - 16} width={14} height={8} rx={3} fill="#E8413A" stroke={INK} strokeWidth={1.5} />
    <rect x={OCAK_X - 10} y={MASA_Y - 34} width={20} height={8} rx={2} fill="#22242F" />
    {/* tel ayak */}
    <path d={`M${OCAK_X - 28} ${MASA_Y - 26} L${OCAK_X - 22} ${AYAK_Y} H${OCAK_X + 22} L${OCAK_X + 28} ${MASA_Y - 26}`} stroke="#9AA3B8" strokeWidth={2.5} fill="none" />
    <path d={`M${OCAK_X - 22} ${AYAK_Y} H${OCAK_X + 22}`} stroke="#C9CED8" strokeWidth={3} />
    <ellipse cx={OCAK_X} cy={MASA_Y - 2} rx={70} ry={10} fill="#6FA8FF" opacity={0.18 + Math.sin(W * 47 * t) * 0.05} />
    {/* mavi gaz alevi */}
    {[-8, 0, 8].map((dx, i) => (
      <g key={i} transform={`translate(${OCAK_X + dx} ${MASA_Y - 34}) scale(${0.32} ${0.32 * (1 + Math.sin(W * 41 * t + i) * 0.1)})`}>
        <path d="M0 -50 C10 -30 12 -14 10 -2 C8 6 4 8 0 8 C-4 8 -8 6 -10 -2 C-12 -14 -10 -30 0 -50 Z" fill="#4A8BFF" opacity={0.85} />
        <path d="M0 -30 C5 -20 6 -10 5 -2 C4 2 2 4 0 4 C-2 4 -4 2 -5 -2 C-6 -10 -5 -20 0 -30 Z" fill="#BFE6FF" />
      </g>
    ))}
  </g>
);
const Yigin: React.FC = () => (
  <g>
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${YIGIN_X - BW2 / 2} ${MASA_Y - BH - i * 6} L${YIGIN_X + BW2 / 2} ${MASA_Y - BH - i * 6} L${YIGIN_X + BW1 / 2} ${MASA_Y - i * 6} L${YIGIN_X - BW1 / 2} ${MASA_Y - i * 6} Z`} fill="#F4EEDD" stroke={INK} strokeWidth={1.6} />
    ))}
    <rect x={YIGIN_X - BW2 / 2} y={MASA_Y - BH - 18 + 10} width={BW2} height={6} fill="#E8413A" />
  </g>
);
const Sise: React.FC<{ d: { x: number; y: number; r: number } }> = ({ d }) => (
  <g transform={`translate(${d.x} ${d.y}) rotate(${d.r})`}>
    <rect x={-12} y={-34} width={24} height={68} rx={8} fill="#9FDCFF" fillOpacity={0.6} stroke={INK} strokeWidth={2} />
    <rect x={-6} y={-44} width={12} height={10} rx={3} fill="#3A8FE0" stroke={INK} strokeWidth={1.5} />
    <rect x={-12} y={-6} width={24} height={14} fill="#3A8FE0" opacity={0.8} />
  </g>
);
const Kova: React.FC<{ on: boolean }> = ({ on }) =>
  on ? (
    <g>
      <path d={`M${KOVA_X - 58} ${ZEMIN - 150} L${KOVA_X - 48} ${ZEMIN} H${KOVA_X + 48} L${KOVA_X + 58} ${ZEMIN - 150} Z`} fill="#4A5068" stroke={INK} strokeWidth={4} />
      {[-24, 0, 24].map((dx, i) => (
        <path key={i} d={`M${KOVA_X + dx} ${ZEMIN - 135} v120`} stroke="#353A50" strokeWidth={5} strokeLinecap="round" />
      ))}
    </g>
  ) : (
    <ellipse cx={KOVA_X} cy={ZEMIN - 150} rx={58} ry={12} fill="#1E2230" stroke={INK} strokeWidth={4} />
  );

/* ---------------- kamera ---------------- */

const K1 = yakin(BARDAK[0], BARDAK[1] + 8, 8.2);
const K2 = yakin(BARDAK[0], BARDAK[1] + 8, 9.2);
const kamera = (t: number) =>
  kameraYol(t, [
    [5.4, 6.0, GENIS, K1],
    [6.0, 11.2, K1, K2],
    [11.2, 11.8, K2, GENIS],
  ]);

/* ---------------- sahne ---------------- */

const Sahne: React.FC<{ t: number }> = ({ t }) => {
  const tt = dt(t);
  const k = kamera(tt);
  const p = pozY(t);
  const d = bardak(t, p);
  const yakinlik = lin(k.z, 2.2, 6);
  const xr = lin(k.z, 3.5, 7);
  const [hx, hy] = elKonum(p);
  const siseElde = (tt > 1.55 && tt < 2.55) || (tt > 4.75 && tt < 6.1);
  const dok = io(lin(tt, 1.7, 1.85)) * (1 - io(lin(tt, 2.25, 2.4))) + io(lin(tt, 4.95, 5.05)) * (1 - io(lin(tt, 5.8, 5.95)));
  const sise = siseElde ? { x: hx, y: hy - 20, r: -110 * dok } : { x: SISE[0], y: SISE[1], r: 0 };
  const yangin = tt > 0.85 && tt < 2.05 ? Math.min(1, (tt - 0.85) / 0.6) * (1 - lin(tt, 1.85, 2.05)) : 0;
  const kay = kaynama(tt);
  const [ezx, ezy] = ezilme(tt, [[HOP1, 0.9], [11.92, 0.5]]);
  const hopY = hop(tt);
  const ao = arkaOlcek(tt, ARKA_S53);
  const pp0 = popo(tt, ao.a0, ao.sal);
  const sk = sikis(tt);
  const olcek = POPO_BOY * (1 - 0.16 * sk) * (1 + sk * 0.012 * Math.sin(t * 2 * Math.PI * 14));
  const sicaklik = tt < 5 ? 0 : 0.07 + 0.36 * lin(tt, 6.2, 9.4);
  const ISIK_X = 540 - 280 + 560 * 0.78;
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ display: 'block', background: '#0B0D16' }}>
      <SDefs />
      <g transform={kamTransform(k)}>
        <Kamp t={t} />
        <Kova on={false} />
        {d.yer === 'ucus' && <Bardak d={d} xr={0} t={t} kay={0} />}
        <Kova on />
        <Masa />
        <Yigin />
        <Ocak t={t} />
        {ao.yan > 0.001 && (
          <g transform={`translate(0 ${hopY}) translate(${p.x} ${p.y}) scale(${ezx * ao.yan} ${ezy}) translate(${-p.x} ${-p.y})`}>
            <Cizgi {...p} kalcaEk={<PopoYan t={tt} vurus={VURUS} olcek={olcek} adim={dans(tt)} />} />
          </g>
        )}
        {ao.arka > 0.001 && (
          <g transform={`translate(0 ${hopY})`}>
            <CizgiArka x={p.x} y={p.y} s={S} sx={-ao.arka} el={elKonum(p)} kalca={pp0.kalca} sal={pp0.sal} salGec={pp0.salGec} don={ao.don} t={tt} vurus={[[-2.35, 0.1], [0.93, 0.22]]} />
          </g>
        )}
        {hopY < -1 && <ellipse cx={p.x} cy={ZEMIN} rx={90 * (1 + hopY / 300)} ry={10} fill="#000" opacity={0.18} />}
        {sk > 0.05 && [0, 1].map((i) => (
          <path key={`ter${i}`} d={`M${p.x + 30 + i * 34} ${p.y - 600 + i * 14} q-7 12 0 16 q7 -4 0 -16 z`} fill="#8FD3FF" stroke={INK} strokeWidth={1.5} opacity={sk * (0.7 + 0.3 * Math.sin(t * 6 + i))} transform={`translate(0 ${((t * 40 + i * 20) % 30)})`} />
        ))}
        <rect x={-500} y={-200} width={2200} height={2400} fill="#05060C" opacity={yakinlik * 0.5} />
        {d.yer === 'ocak' && <Bardak d={d} xr={xr} t={t} kay={kay} />}
        {d.yer === 'el' && <Bardak d={d} xr={0} t={t} kay={0} />}
        {/* yakın plan: ısı alttan kâğıda, kâğıttan suya */}
        {d.yer === 'ocak' && d.su > 0.5 && (
          <g opacity={xr}>
            <IsiDalga x={BARDAK[0]} y={AYAK_Y + 2} t={t} h={10} n={3} s={0.5} />
            {[-6, 0, 6].map((dx, i) => {
              const u = (t * 0.8 + i / 3) % 1;
              return <path key={i} d={`M${BARDAK[0] + dx} ${BARDAK[1] + BH / 2 - 2 - u * 18} v-3 m-1.5 1.5 l1.5 -1.5 l1.5 1.5`} stroke="#FF9A3A" strokeWidth={0.7} fill="none" opacity={Math.sin(u * Math.PI)} />;
            })}
          </g>
        )}
        <BardakAlev t={t} g={yangin} />
        {/* uçuşan köz parçaları (yanarken) */}
        {tt > 0.7 && tt < 2.6 &&
          Array.from({ length: 14 }, (_, i) => {
            const ts = 0.7 + rnd(i + 3.7) * 1.3;
            const u = (tt - ts) / 1.1;
            if (u < 0 || u > 1) return null;
            const x = BARDAK[0] + (rnd(i + 1.2) - 0.5) * 30 + Math.sin(u * 9 + i) * 10;
            const y = BARDAK[1] - 10 - u * 160;
            return <rect key={`kz${i}`} x={x} y={y} width={3} height={2} rx={0.6} fill={i % 3 ? '#FFB347' : '#3A2A22'} transform={`rotate(${u * 400 + i * 40} ${x} ${y})`} opacity={1 - u} />;
          })}
        {/* söndükten sonra duman */}
        {tt > 1.95 && tt < 4.6 &&
          Array.from({ length: 9 }, (_, i) => {
            const ts = 1.95 + i * 0.22;
            const u = (tt - ts) / 1.8;
            if (u < 0 || u > 1) return null;
            return <circle key={`dm${i}`} cx={BARDAK[0] + Math.sin(u * 5 + i) * 14 + u * 20} cy={BARDAK[1] - 20 - u * 190} r={10 + u * 30} fill="#8A8FA0" opacity={(1 - u) * 0.45} />;
          })}
        {(d.yer === 'el' || siseElde) && <circle cx={hx} cy={hy + hop(tt)} r={15 * S} fill={HEAD} />}
        <Sise d={sise} />
        {dok > 0.3 && (
          <g>
            {[0, 1, 2, 3].map((i) => {
              const u = (t * 3 + i / 4) % 1;
              return <Dr key={i} x={sise.x - 30 + u * -6} y={sise.y - 10 + u * 60} s={0.35} />;
            })}
          </g>
        )}
        <Fiskirma x={BARDAK[0]} y={BARDAK[1]} t={tt} ts={1.95} n={10} s={0.3} />
        {/* duman / buhar */}
        {[0, 1, 2, 3].map((i) => {
          const g = tt > 1.95 && tt < 3.2 ? 1 - lin(tt, 2.6, 3.2) : tt > 0.3 && tt < 0.9 ? lin(tt, 0.3, 0.9) * 0.6 : kay > 0 && d.yer === 'ocak' ? kay * 0.7 : d.yer === 'el' && tt > 14 && tt < 16.6 ? 0.6 : 0;
          if (g <= 0) return null;
          const u = (t * 0.7 + i / 4) % 1;
          const bx = d.yer === 'yok' ? BARDAK[0] : d.x;
          const by = d.yer === 'yok' ? BARDAK[1] : d.y;
          return <path key={i} d={`M${bx - 8 + i * 5} ${by - BH / 2 - 4 - u * 60} q8 -8 0 -16 q-8 -8 0 -16`} stroke={tt > 0.3 && tt < 0.9 ? '#555' : '#E8EEF8'} strokeWidth={3} fill="none" strokeLinecap="round" opacity={g * Math.sin(u * Math.PI) * 0.8} />;
        })}
      </g>
      <rect width={1080} height={1920} fill="url(#s-vig)" opacity={0.55} />
      {(() => {
        const o = lin(tt, 6.3, 6.6) * (1 - lin(tt, 11.0, 11.3));
        return (
          <g>
            <Olcer t={t} o={o} v={sicaklik} etiket="PAPER TEMPERATURE" renk={sicaklik > 0.6 ? '#FF5A4A' : '#3FCB6B'} />
            {o > 0 && (
              <g opacity={o}>
                <path d={`M${ISIK_X} 1690 v52`} stroke="#FF5A4A" strokeWidth={5} />
                <text x={ISIK_X} y={1772} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={24} fill="#FF8A7A">BURNS ~230°C</text>
                <text x={540 - 280 + 560 * 0.33} y={1772} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={24} fill="#8FE0A8" opacity={lin(tt, 8.6, 9.0)}>100°C</text>
              </g>
            )}
          </g>
        );
      })()}
      <g opacity={lin(tt, 6.3, 6.5) * (1 - lin(tt, 10.9, 11.1))}>
        <Kronometre x={860} y={660} s={0.3} v={`${Math.round(lin(tt, 6.4, 10.8) * 4)}m`} a={lin(tt, 6.4, 10.8) * 1440} />
      </g>
      {tt > 10.4 && tt < 11.0 && (
        <g transform={`translate(860 680) scale(${pop(tt, 10.4) * 0.6 * (1 - lin(tt, 10.85, 11.0))})`}>
          <Onay x={0} y={0} />
        </g>
      )}
    </svg>
  );
};

const YAZILAR: [number, number, string][] = [
  [-0.6, 0.9, 'Paper cup over a flame...'],
  [0.95, 2.6, 'Burns, of course.'],
  [3.9, 5.4, 'Now fill it with water.'],
  [6.5, 8.6, 'Water pulls the heat away...'],
  [8.6, 11.0, 'Stuck at 100°C. Paper is safe.'],
  [11.9, 13.4, 'Boiling water. No fire!'],
];

export const S53K: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      <Sahne t={t} />
      <Yazilar t={t} sure={SURE} liste={YAZILAR} />
    </AbsoluteFill>
  );
};

/* ---------------- kısa sürüm (15-18 sn kuralı): eski zamana eşleme + sonda kaydedilecek bilgi ---------------- */
/** [eskiA, eskiB, yeni süre]: kaynama yakın planı hızlanır, içme kısmı atlanır (el iki uçta da ağızda). */
const KISA: [number, number, number][] = [[0, 6.2, 6.2], [6.2, 11.0, 3.4], [11.0, 14.35, 3.35], [16.15, 21.6, 5.45]];
export const S53KK_SURE = KISA.reduce((a, k) => a + k[2], 0);
export const S53KK_FRAMES = Math.round(S53KK_SURE * FPS);
export const kisaEski = (tn: number) => {
  let a0 = 0;
  for (const [a, b, d] of KISA) {
    if (tn < a0 + d) return a + ((tn - a0) / d) * (b - a);
    a0 += d;
  }
  return SURE - 1e-6;
};
const Bilgi: React.FC<{ t: number }> = ({ t }) => {
  const tt = dt(t);
  const o = Math.min(lin(tt, 16.45, 16.75), 1 - lin(tt, 18.75, 18.95));
  if (o <= 0) return null;
  const s = 0.9 + 0.1 * io(lin(tt, 16.45, 16.75));
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      <g opacity={o} transform={`translate(540 370) scale(${s}) translate(-540 -520)`}>
        <rect x={110} y={400} width={860} height={250} rx={34} fill="#FFF8E6" stroke={INK} strokeWidth={5} />
        <text x={540} y={485} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={52} fill="#E8413A">Paper ignites at ~230°C</text>
        <text x={540} y={560} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={52} fill="#1E6FB8">Boiling water stays at 100°C</text>
        <text x={540} y={620} textAnchor="middle" fontFamily={fontDuz} fontWeight={700} fontSize={34} fill={INK}>Water in the cup = no fire.</text>
      </g>
    </svg>
  );
};
export const S53KK: React.FC = () => {
  const t = kisaEski(useCurrentFrame() / FPS);
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      <Sahne t={t} />
      <Yazilar t={t} sure={SURE} liste={YAZILAR} />
      <Bilgi t={t} />
    </AbsoluteFill>
  );
};
