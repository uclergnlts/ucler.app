/**
 * S-48 (sessiz) v3: havuza düşen telefon. Pirinç suyu çekmez, silika jel çeker. Konuşma YOK. Tek sahne + tek kamera.
 * Kaynak: Apple destek sayfası (Şubat 2024): ıslak iPhone'u pirince koymayın, küçük pirinç parçaları telefona zarar verebilir;
 * konnektör aşağı bakacak şekilde avuca hafifçe vurun, kuru ve hava alan bir yerde bırakın.
 * Arka planlar: mevcut Nano Banana çizimleri b16 banyo, b07 mutfak, b08 masa, b09 yatak odası penceresi.
 * DÖNGÜ: son çekim banyo sahnesinin T=-3.8..0 aralığı, ilk çekim T=0..3.4. Aynı fonksiyon, kesintisiz zaman: ek yeri görünmez.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { fontDuz } from '../../fonts';
import { clamp, INK } from '../../kit';
import { Cizgi, CizgiProps, FPS, HEAD, pop, SDefs } from '../ortak';
import { Carpi, Kronometre, Onay, rnd } from '../parca';
import { Arka } from '../yb/ortak-yb';

export const S48_SURE = 26.4;
export const S48_FRAMES = Math.round(S48_SURE * FPS);

const io = Easing.inOut(Easing.cubic);
/** Anahtar kareler arası yumuşak geçiş: k = [[t, v], ...] */
const kf = (t: number, k: [number, number][]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [t0, v0] = k[i];
    const [t1, v1] = k[i + 1];
    if (t <= t1) return v0 + (v1 - v0) * io((t - t0) / Math.max(1e-6, t1 - t0));
  }
  return k[k.length - 1][1];
};
const kf2 = (t: number, k: [number, [number, number]][]): [number, number] => [kf(t, k.map(([a, v]) => [a, v[0]])), kf(t, k.map(([a, v]) => [a, v[1]]))];
const lin = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));

/* ---------------- parçalar ---------------- */

type Ekran = 'acik' | 'bozuk' | 'kara' | 'onay';
/** Telefon (önden). Port alt kenarda. */
const Tel: React.FC<{ x?: number; y?: number; s?: number; r?: number; ekran?: Ekran; t?: number; islak?: boolean }> = ({ x = 0, y = 0, s = 1, r = 0, ekran = 'acik', t = 0, islak = false }) => {
  const glitch = ekran === 'bozuk' ? (Math.sin(t * 47) > 0.2 ? 1 : 0.15) : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <rect x={-112} y={-210} width={224} height={420} rx={38} fill="#2A3150" stroke={INK} strokeWidth={12} />
      <rect x={-94} y={-188} width={188} height={376} rx={24} fill={ekran === 'kara' || ekran === 'bozuk' ? '#05060C' : ekran === 'onay' ? '#1E5E3A' : '#3A55D6'} />
      {ekran === 'acik' && (
        <g>
          <rect x={-94} y={-188} width={188} height={376} rx={24} fill="url(#tel-grad)" />
          <text y={-70} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={62} fill="#fff">9:41</text>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-70} y={-10 + i * 52} width={140} height={36} rx={12} fill="#fff" opacity={0.28} />
          ))}
        </g>
      )}
      {ekran === 'bozuk' && (
        <g opacity={glitch}>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={-94} y={-170 + ((i * 83 + Math.floor(t * 12) * 37) % 330)} width={188} height={10 + (i % 3) * 8} fill={i % 2 ? '#FF4AD8' : '#4AF0FF'} opacity={0.75} />
          ))}
        </g>
      )}
      {ekran === 'onay' && <path d="M-44 4 l32 32 l60 -70" stroke="#7CFFA8" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      <rect x={-26} y={-200} width={52} height={12} rx={6} fill={INK} />
      <rect x={-30} y={199} width={60} height={14} rx={6} fill={INK} />
      {islak && (
        <g fill="#BFE6FF" opacity={0.85}>
          <ellipse cx={-60} cy={-120} rx={9} ry={13} />
          <ellipse cx={50} cy={-40} rx={7} ry={10} />
          <ellipse cx={-30} cy={90} rx={10} ry={14} />
          <ellipse cx={70} cy={140} rx={6} ry={9} />
        </g>
      )}
    </g>
  );
};

const TelDefs: React.FC = () => (
  <defs>
    <linearGradient id="tel-grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#7A8CFF" />
      <stop offset="1" stopColor="#FF7AB8" stopOpacity={0.6} />
    </linearGradient>
  </defs>
);

/** Damla (küçük, mavi). */
const Dr: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -18 C7 -8 14 0 14 7 A14 14 0 0 1 -14 7 C-14 0 -7 -8 0 -18 Z" fill="#8FD3FF" stroke={INK} strokeWidth={3} opacity={o} />
);

/** Bir noktadan sürekli damlayan su. */
const Damlama: React.FC<{ x: number; y: number; t: number; n?: number; hiz?: number; boy?: number; s?: number }> = ({ x, y, t, n = 3, hiz = 1.4, boy = 260, s = 1 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const u = (((t * hiz + i / n) % 1) + 1) % 1;
      return <Dr key={i} x={x + (rnd(i + 3) - 0.5) * 30 * s} y={y + u * u * boy} s={0.8 * s} o={1 - u} />;
    })}
  </g>
);

/** Sıçrama: ts anında (x,y) noktasından yukarı fışkıran damlalar + halka. */
const Sicrama: React.FC<{ x: number; y: number; t: number; ts: number; n?: number; g?: number; s?: number; renk?: string; tane?: boolean }> = ({ x, y, t, ts, n = 16, g = 2600, s = 1, renk, tane = false }) => {
  const d = t - ts;
  if (d < 0 || d > 1.2) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (-90 + (rnd(i + 1) - 0.5) * 150) * (Math.PI / 180);
        const v = (520 + rnd(i + 9) * 620) * s;
        const px = x + Math.cos(a) * v * d;
        const py = y + Math.sin(a) * v * d + 0.5 * g * d * d;
        const o = 1 - d / 1.2;
        return tane ? (
          <ellipse key={i} cx={px} cy={py} rx={9 * s} ry={4.5 * s} fill={renk ?? '#F6EBCF'} stroke={INK} strokeWidth={2.5} transform={`rotate(${i * 47 + d * 600} ${px} ${py})`} opacity={o} />
        ) : (
          <Dr key={i} x={px} y={py} s={(0.7 + rnd(i) * 0.7) * s} o={o} />
        );
      })}
      {!tane && <ellipse cx={x} cy={y + 8} rx={40 + d * 300 * s} ry={8 + d * 40 * s} fill="none" stroke="#CFEFFF" strokeWidth={6} opacity={Math.max(0, 1 - d * 1.6)} />}
    </g>
  );
};

/** Pirinç kâsesi. gom: telefonun gömülme oranı 0..1 (telefon dışarıda çizilir, burada ön pirinç tabakası). */
/** Hız çizgileri (koşu). */
const HizCizgi: React.FC<{ x: number; y: number; t: number; o?: number }> = ({ x, y, t, o = 1 }) => (
  <g opacity={o}>
    {[0, 1, 2, 3].map((i) => {
      const u = (t * 3 + i / 4) % 1;
      return <path key={i} d={`M${x - 80 - u * 160} ${y - 300 + i * 90} h${-120 + u * 60}`} stroke="#F1E9D8" strokeWidth={10} strokeLinecap="round" opacity={1 - u} />;
    })}
  </g>
);

/** Yürüme/koşu bacak ve gövde salınımı. */
const adim = (t: number, hz: number, a: number) => ({ bacak: Math.sin(t * hz * Math.PI * 2) * a, zipla: -Math.abs(Math.sin(t * hz * Math.PI * 2)) * a * 0.6 });

/* =====================================================================
 * v3: tek sahne + tek kamera. Telefon her yerde aynı boyda (130 birim).
 * Pirinç ve silika yakın planları ayrı panel değil: kamera aynı sahnede bardağa/kavanoza yaklaşır.
 * ===================================================================== */

/** Döngüde kesintisiz olsun diye sürekli hareketler 28 sn'nin tam katı periyotla döner. */
const W = (2 * Math.PI) / S48_SURE;
const L = { zemin: 1430, kenar: 600, su: 1446, masaY: 1172, masaX0: 255, masaX1: 622, pirincX: 430, silikaX: 315 };
const BG_HAVUZ: string | null = null; // Nano Banana gelince '37' gibi
const CZ_S = 0.95;
const TEL_BOY = 130; // telefonun uzun kenarı (sahne birimi)
const TEL_S = TEL_BOY / 420; // Tel bileşeni için ölçek
const YAN_S = TEL_BOY / 140; // TelYan için ölçek
const KAP = { w: 96, h: 150 }; // bardak/kavanoz
const KAP_UST = L.masaY - KAP.h;
const KAP_TEL_Y = L.masaY - 8 - TEL_BOY / 2; // kaptaki telefonun merkezi
const KENAR_X = 562; // telefonun bırakıldığı masa ucu

/* ---------------- kamera ---------------- */

type Kam = { z: number; F: [number, number]; S: [number, number] };
const GENIS: Kam = { z: 1.6, F: [480, 1290], S: [480, 1290] };
const yakin = (x: number, z = 6.6): Kam => ({ z, F: [x, KAP_TEL_Y], S: [540, 1080] });
const karis = (a: Kam, b: Kam, u: number): Kam => {
  // yakınlaşmayı logaritmik karıştır: hız sabit hissedilir
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * u);
  const w = (z - a.z) / (b.z - a.z || 1);
  const m = (p: [number, number], q: [number, number]): [number, number] => [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w];
  return { z, F: m(a.F, b.F), S: m(a.S, b.S) };
};
const kamera = (t: number): Kam => {
  const P = yakin(L.pirincX);
  const P2 = yakin(L.pirincX, 7.4);
  const Si = yakin(L.silikaX);
  const Si2 = yakin(L.silikaX, 7.4);
  if (t >= 6.0 && t < 7.0) return karis(GENIS, P, io(lin(t, 6.0, 7.0)));
  if (t >= 7.0 && t < 10.8) return karis(P, P2, io(lin(t, 7.0, 10.8)));
  if (t >= 10.8 && t < 11.6) return karis(P2, GENIS, io(lin(t, 10.8, 11.6)));
  if (t >= 13.9 && t < 14.7) return karis(GENIS, Si, io(lin(t, 13.9, 14.7)));
  if (t >= 14.7 && t < 19.4) return karis(Si, Si2, io(lin(t, 14.7, 19.4)));
  if (t >= 19.4 && t < 20.2) return karis(Si2, GENIS, io(lin(t, 19.4, 20.2)));
  return GENIS;
};

/* ---------------- Çizgi pozu + el konumu ---------------- */

type Poz = CizgiProps & { tut?: boolean };
/** Cizgi bileşenindeki kol hesabının aynısı: sağ elin dünya konumu. */
const elKonum = (p: Poz): [number, number] => {
  const k = p.kolSag ?? [12, 10];
  const r = (d: number) => (d * Math.PI) / 180;
  const hipY = -250;
  const shY = hipY - 210;
  const ex = 58 + Math.sin(r(k[0])) * 112;
  const ey = shY + 14 + Math.cos(r(k[0])) * 112;
  const hx = ex + Math.sin(r(k[0] + k[1])) * 104;
  const hy = ey + Math.cos(r(k[0] + k[1])) * 104;
  const e = r(p.egim ?? 0);
  const dx = hx;
  const dy = hy - hipY;
  const rx = dx * Math.cos(e) - dy * Math.sin(e);
  const ry = dx * Math.sin(e) + dy * Math.cos(e) + hipY;
  const s = p.s ?? 1;
  return [p.x + rx * s, p.y + ry * s];
};

const yurur = (t: number, a: number, b: number, x0: number, x1: number, hz = 1.8, amp = 22) => {
  const k = io(lin(t, a, b));
  const ic = t > a && t < b;
  const w = adim(t - a, hz, amp);
  return { x: x0 + (x1 - x0) * k, y: L.zemin + (ic ? w.zipla : 0), bacak: ic ? w.bacak : 0, kolSol: (ic ? [20 - w.bacak * 1.2, 20] : [12, 10]) as [number, number] };
};

const poz = (t0: number): Poz => {
  const t = t0 >= 26.0 ? t0 - S48_SURE : t0; // döngü
  const base = { s: CZ_S, golge: true } as const;
  // -2..0.55: telefonu masaya bırakmış, sola yürüyüp çıkar; sonra sesle döner
  if (t < 0.55) {
    // telefonu bırakır bırakmaz kayıp düşer: Çizgi yerinde kalır, eli iner, şaşırır
    const in_ = io(lin(t, -0.4, 0.1));
    const sok = t > 0.12;
    return { ...base, x: 420, y: L.zemin, goz: sok ? 'sok' : 'acik', agiz: sok ? 'o' : 'gulus', kas: sok ? 'kalkik' : 'duz', kolSag: [40 - 28 * in_ + (sok ? 60 * io(lin(t, 0.12, 0.3)) : 0), 50 - 40 * in_], kolSol: [12 + (sok ? 70 * io(lin(t, 0.12, 0.3)) : 0), 10], bakis: [1, 0.4] };
  }
  if (t < 1.35) {
    const w = yurur(t, 0.55, 1.35, 420, 520, 2.2, 22);
    return { ...base, ...w, goz: 'sok', agiz: 'acik', kas: 'kalkik', egim: 12, kolSol: [50 - w.bacak, 70], kolSag: [50 + w.bacak, 70], bakis: [1, 0.3] };
  }
  if (t < 2.55) {
    // havuz kenarına oturur (1.35-1.6), bacakları suya sarkar, öne eğilip uzanır (1.6-1.9), tutar, doğrulur (1.9-2.25), kalkar (2.25-2.55)
    const otur = t > 1.47 && t < 2.4;
    const in_ = io(lin(t, 1.35, 1.55)) * (1 - io(lin(t, 2.3, 2.5)));
    const egil = io(lin(t, 1.55, 1.85)) * (1 - io(lin(t, 1.95, 2.25)));
    const kaldir = io(lin(t, 1.95, 2.3));
    const y = L.zemin + (otur ? 142 * CZ_S : 30 * in_);
    return { ...base, x: 520, y, oturan: otur, golge: !otur, goz: t < 1.95 ? 'sikis' : 'sok', agiz: t < 1.95 ? 'duz' : 'o', kas: 'catik', egim: 42 * egil, kolSag: [20 + 22 * egil + 100 * kaldir, 20 * kaldir], kolSol: [30 + 40 * egil, 30], bakis: [1, 1] };
  }
  if (t < 3.6) {
    const sall = t > 3.0 ? Math.sin((t - 3.0) * 16) * 7 : 0;
    return { ...base, x: 520, y: L.zemin, goz: 'sok', agiz: 'eksi', kas: 'uzgun', kolSag: [122, 30], kolSol: [20, 30], bas: sall, bakis: [0.8, -0.8] };
  }
  if (t < 4.3) {
    const w = yurur(t, 3.6, 4.3, 520, 300, 2.2);
    return { ...base, ...w, goz: 'acik', agiz: 'duz', kas: 'kalkik', kolSag: [110, 40], bakis: [1, 0.2] };
  }
  if (t < 5.4) {
    // telefonu bardağın üstüne getirir (4.3-4.9), bırakır, eli çeker
    const ust = io(lin(t, 4.3, 4.8)) * (1 - io(lin(t, 5.0, 5.4)));
    return { ...base, x: 300, y: L.zemin, goz: 'acik', agiz: 'duz', kolSag: [110 - 10 * ust - 60 * io(lin(t, 5.0, 5.4)), 40 + 10 * ust - 20 * io(lin(t, 5.0, 5.4))], bakis: [1, 0.6] };
  }
  if (t < 5.9) {
    const w = yurur(t, 5.4, 5.9, 300, 150, 1.8);
    return { ...base, ...w, goz: 'mutlu', agiz: 'sirit', kolSag: [12 - w.bacak, 10], bakis: [1, 0.4] };
  }
  if (t < 11.35) {
    const sil = io(lin(t, 5.9, 6.2)) * (1 - io(lin(t, 6.5, 6.8)));
    return { ...base, x: 150, y: L.zemin, goz: 'mutlu', agiz: 'sirit', kolSol: [12 + 140 * sil, 10 + 30 * sil], kolSag: [20, 10], bakis: [1, 0.4], bas: Math.sin(t * 1.5) * 3 };
  }
  if (t < 11.8) {
    const w = yurur(t, 11.35, 11.8, 150, 300, 2.2);
    return { ...base, ...w, goz: 'acik', agiz: 'duz', kolSag: [12 + 88 * io(lin(t, 11.6, 11.8)), 10 + 30 * io(lin(t, 11.6, 11.8))], bakis: [1, 0.6] };
  }
  if (t < 13.0) {
    const kalk = io(lin(t, 12.0, 12.35));
    return { ...base, x: 300, y: L.zemin, goz: t > 12.3 ? 'sok' : 'acik', agiz: t > 12.3 ? 'eksi' : 'duz', kas: t > 12.3 ? 'uzgun' : 'duz', kolSag: [100 + 22 * kalk, 40 - 10 * kalk], bakis: [0.8, t > 12.3 ? -0.8 : 0.6], bas: t > 12.5 ? Math.sin((t - 12.5) * 16) * 6 : 0 };
  }
  if (t < 13.4) {
    const w = yurur(t, 13.0, 13.4, 300, 190, 2.4);
    return { ...base, ...w, goz: 'acik', agiz: 'duz', kas: 'kalkik', kolSag: [122, 30], bakis: [1, 0.2] };
  }
  if (t < 14.05) {
    const ust = io(lin(t, 13.4, 13.6)) * (1 - io(lin(t, 13.75, 14.0)));
    return { ...base, x: 190, y: L.zemin, goz: 'acik', agiz: 'duz', kas: 'kalkik', kolSag: [122 - 30 * ust - 90 * io(lin(t, 13.75, 14.0)), 30], bakis: [1, 0.6] };
  }
  if (t < 14.5) {
    const w = yurur(t, 14.05, 14.5, 190, 70, 1.8);
    return { ...base, ...w, goz: 'acik', agiz: 'duz', kolSag: [12 - w.bacak, 10], bakis: [1, 0.4] };
  }
  if (t < 19.8) return { ...base, x: 70, y: L.zemin, goz: 'acik', agiz: 'duz', kas: 'kalkik', kolSag: [20, 10], bakis: [1, 0.4] };
  if (t < 20.2) {
    const w = yurur(t, 19.8, 20.2, 70, 190, 2.2);
    return { ...base, ...w, goz: 'sok', agiz: 'o', kas: 'kalkik', kolSag: [12 - w.bacak, 10], bakis: [1, 0.6] };
  }
  if (t < 22.0) {
    const z = t > 20.4 && t < 21.8 ? -Math.abs(Math.sin((t - 20.4) * Math.PI * 2)) * 70 : 0;
    const sev = t > 20.4;
    return { ...base, x: 190, y: L.zemin + z, goz: sev ? 'mutlu' : 'sok', agiz: sev ? 'kocaman' : 'o', kas: 'kalkik', kolSol: [sev ? 160 : 20, 10], kolSag: [sev ? 160 : 20, 10], bakis: [1, 0.6], bacak: z < -20 ? 12 : 0 };
  }
  if (t < 24.0) {
    const uz = io(lin(t, 22.0, 22.25)) * (1 - io(lin(t, 22.4, 22.7)));
    const kaldir = io(lin(t, 22.4, 22.7));
    return { ...base, x: 190, y: L.zemin, goz: 'mutlu', agiz: 'gulus', kolSag: [20 + 70 * uz + 50 * kaldir, 20 + 50 * kaldir + Math.sin(t * 9) * 3 * kaldir], bakis: [0.6, 0.3], bas: 8 * kaldir };
  }
  if (t < 25.0) {
    const w = yurur(t, 24.0, 25.0, 190, 420, 1.6);
    return { ...base, ...w, goz: 'mutlu', agiz: 'gulus', kolSag: [120, 50], bakis: [0.6, 0.3], bas: 8 };
  }
  // 25-26: telefonu masa ucuna koyar
  const k = io(lin(t, 25.0, 25.6)) * (1 - io(lin(t, 25.75, 26.0)));
  return { ...base, x: 420, y: L.zemin, goz: 'acik', agiz: 'gulus', kolSag: [120 - 40 * k + -80 * io(lin(t, 25.75, 26.0)), 50 - 35 * k], bakis: [1, 0.5] };
};

/** Pozlar arası geçişler: sayısal alanları zamanda yumuşatır (anahtar kare sıçramalarını ve kollardaki ani dönüşleri yok eder). */
const GENIS_P = [-0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15].map((o) => [o, Math.exp(-(o * o) / 0.006)] as const);
const DAR_P = [-0.034, 0, 0.034].map((o) => [o, Math.exp(-(o * o) / 0.0006)] as const);
const ort = (t: number, f: (q: Poz) => number, P: readonly (readonly [number, number])[]) => {
  let a = 0;
  let w = 0;
  for (const [o, g] of P) {
    a += f(poz(t + o)) * g;
    w += g;
  }
  return a / w;
};
const pozY = (t: number): Poz => {
  const p = poz(t);
  const k = (q: Poz, side: 'kolSag' | 'kolSol', i: 0 | 1) => (q[side] ?? [12, 10])[i];
  const yuru = Math.abs(p.bacak ?? 0) > 0.5;
  const bacak = ort(t, (q) => q.bacak ?? 0, DAR_P);
  return {
    ...p,
    x: ort(t, (q) => q.x, DAR_P),
    y: ort(t, (q) => q.y, DAR_P),
    bacak,
    egim: ort(t, (q) => q.egim ?? 0, GENIS_P),
    bas: ort(t, (q) => q.bas ?? 0, GENIS_P) + (yuru ? Math.sin(t * 22) * 2.5 : 0),
    kolSag: [ort(t, (q) => k(q, 'kolSag', 0), GENIS_P), ort(t, (q) => k(q, 'kolSag', 1), GENIS_P)],
    kolSol: [ort(t, (q) => k(q, 'kolSol', 0), GENIS_P), ort(t, (q) => k(q, 'kolSol', 1), GENIS_P)],
    bakis: [ort(t, (q) => (q.bakis ?? [0, 0])[0], GENIS_P), ort(t, (q) => (q.bakis ?? [0, 0])[1], GENIS_P)],
  };
};

/** Ezilme/uzama (squash & stretch): hazırlık çömelmesi, koşu, sevinç zıplamalarının inişi. */
const ez = (t0: number): [number, number] => {
  const t = t0 >= 26.0 ? t0 - S48_SURE : t0;
  let a = 0;
  const vur = (c: number, g = 1) => {
    const d = t - c;
    if (d > -0.08 && d < 0.25) a = Math.max(a, g * Math.exp(-((d - 0.02) ** 2) / 0.006));
  };
  vur(0.5, 1); // koşmadan önce çömelir
  vur(20.9, 0.9);
  vur(21.4, 0.9);
  vur(21.85, 0.7);
  vur(2.5, 0.5); // doğrulunca
  const sy = 1 - 0.1 * a;
  const sx = 1 + 0.07 * a;
  return [sx, sy];
};

/* ---------------- telefonun durumu ---------------- */

type TD = { x: number; y: number; r: number; yan: number; ekran: Ekran; yer: 'el' | 'masa' | 'dus' | 'su' | 'pirinc' | 'silika' };
let _hs: [number, number] | null = null;
/** Çizgi'nin 1.9 sn'deki eli: telefon suda oraya sürüklenir (yakalama anı birebir). */
const HEDEF_SU = (): [number, number] => {
  if (!_hs) {
    const [x, y] = elKonum(pozY(1.9));
    _hs = [x, Math.max(L.su + 10, y)];
  }
  return _hs;
};
const tel = (t0: number, p: Poz): TD => {
  const t = t0 >= 26.0 ? t0 - S48_SURE : t0;
  const [hx, hy] = elKonum(p);
  const el = (ekran: Ekran, r = -8, yan = 0): TD => ({ x: hx, y: hy - TEL_BOY * 0.32, r, yan, ekran, yer: 'el' });
  if (t < -2.25) return el('acik'); // (25.75 öncesi, aşağıda)
  if (t < 0) {
    // masada, ucuna doğru kayar ve sallanır
    const k = lin(t, -0.4, 0);
    const sal = Math.sin(t * 9) * 1.5 * k;
    const yan = 1 - io(lin(t, -2.25, -2.05)); // ön görünüşten yan görünüşe geçiş
    return { x: KENAR_X + 36 * k * k, y: L.masaY - 10, r: 4 * k * k * k + sal, yan: 1 - yan, ekran: 'acik', yer: 'masa' };
  }
  if (t < 0.62) {
    const k = t / 0.62;
    return { x: KENAR_X + 36 + 64 * k, y: L.masaY - 10 + (L.su - L.masaY + 10) * k * k, r: 4 + 260 * k, yan: 1, ekran: 'acik', yer: 'dus' };
  }
  if (t < 1.9) {
    const k = io(lin(t, 0.62, 1.7));
    const yuz = Math.sin(t * 5) * 3 * (1 - lin(t, 1.6, 1.9));
    const [gx, gy] = HEDEF_SU();
    return { x: 662 + (gx - 662) * k, y: L.su + 14 + (gy - L.su - 14) * k + yuz, r: 264 + 96 * k + Math.sin(t * 4) * 4, yan: 1, ekran: 'kara', yer: 'su' };
  }
  if (t < 2.25) {
    const yan = io(lin(t, 1.9, 2.25));
    const b = io(lin(t, 1.9, 2.1));
    const e = el('bozuk', -8 + 98 * (1 - yan));
    const [gx, gy] = HEDEF_SU();
    return { ...e, x: gx + (e.x - gx) * b, y: gy + (e.y - gy) * b, yan: 1 - yan };
  }
  if (t < 4.85) return el('bozuk');
  if (t < 11.8) {
    const k = io(lin(t, 4.85, 5.3));
    const [ax, ay] = elKonum(pozY(4.85));
    const [sx, sy] = [ax, ay - TEL_BOY * 0.32];
    return { x: sx + (L.pirincX - sx) * k, y: sy + (KAP_TEL_Y - sy) * k, r: -8 * (1 - k), yan: 0, ekran: 'kara', yer: 'pirinc' };
  }
  if (t < 13.65) {
    if (t < 12.0) {
      const k = io(lin(t, 11.8, 12.0));
      return { x: L.pirincX, y: KAP_TEL_Y - 30 * k, r: 0, yan: 0, ekran: 'kara', yer: 'pirinc' };
    }
    const b = io(lin(t, 12.0, 12.22));
    const e = el('bozuk');
    return { ...e, x: L.pirincX + (e.x - L.pirincX) * b, y: KAP_TEL_Y - 30 + (e.y - KAP_TEL_Y + 30) * b, r: e.r * b };
  }
  if (t < 22.2) {
    const k = io(lin(t, 13.65, 14.05));
    const [ax, ay] = elKonum(pozY(13.65));
    const [sx, sy] = [ax, ay - TEL_BOY * 0.32];
    const acik = t > 18.6;
    return { x: sx + (L.silikaX - sx) * k, y: sy + (KAP_TEL_Y - sy) * k, r: -8 * (1 - k), yan: 0, ekran: acik ? 'onay' : 'kara', yer: 'silika' };
  }
  if (t < 25.75) {
    const b = io(lin(t, 22.2, 22.45));
    const e = el('acik');
    return { ...e, x: L.silikaX + (e.x - L.silikaX) * b, y: KAP_TEL_Y + (e.y - KAP_TEL_Y) * b, r: e.r * b };
  }
  // 25.75-26: masaya yatırır
  const k = io(lin(t, 25.75, 26.0));
  const [sx, sy] = [hx, hy - TEL_BOY * 0.32];
  return { x: sx + (KENAR_X - sx) * k, y: sy + (L.masaY - 10 - sy) * k, r: -8 + 98 * k, yan: k, ekran: 'acik', yer: 'masa' };
};

/** Telefon: ön görünüşten (yan=0) yan levhaya (yan=1) yumuşak geçiş. */
const Telefon: React.FC<{ d: TD; t: number; xr?: number }> = ({ d, t }) => {
  if (d.yan >= 0.98) {
    return (
      <g transform={`translate(${d.x} ${d.y}) rotate(${d.r})`}>
        <rect x={-TEL_BOY / 2} y={-10} width={TEL_BOY} height={20} rx={8} fill="#2A3150" stroke={INK} strokeWidth={4} />
        <rect x={-TEL_BOY / 2 + 8} y={-10} width={TEL_BOY - 16} height={4} rx={2} fill={d.ekran === 'acik' ? '#9FB0FF' : '#05060C'} />
      </g>
    );
  }
  return (
    <g transform={`translate(${d.x} ${d.y}) rotate(${d.r})`}>
      <g transform={`scale(1 ${1 - d.yan * 0.7})`}>
        <Tel s={TEL_S} ekran={d.ekran} t={t} islak={d.ekran === 'bozuk'} />
      </g>
    </g>
  );
};

/* ---------------- dekor ---------------- */

const HavuzArkaKod: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="hv-gok" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1A1440" />
        <stop offset="0.45" stopColor="#4A2A6A" />
        <stop offset="0.75" stopColor="#B4507A" />
        <stop offset="1" stopColor="#FF9A5A" />
      </linearGradient>
      <linearGradient id="hv-su" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5AD8EE" />
        <stop offset="0.35" stopColor="#2A9AD0" />
        <stop offset="1" stopColor="#0F3478" />
      </linearGradient>
      <linearGradient id="hv-zemin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F2D3AE" />
        <stop offset="1" stopColor="#C99E78" />
      </linearGradient>
      <linearGradient id="hv-cit" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4A3164" />
        <stop offset="1" stopColor="#2E1E44" />
      </linearGradient>
      <radialGradient id="hv-gunes" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFE3A0" />
        <stop offset="0.5" stopColor="#FFB86B" stopOpacity={0.5} />
        <stop offset="1" stopColor="#FF8A5A" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="hv-lamba" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFE9B8" stopOpacity={0.9} />
        <stop offset="1" stopColor="#FFE9B8" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-400} y={-100} width={2000} height={L.zemin + 100} fill="url(#hv-gok)" />
    {/* yıldızlar */}
    {Array.from({ length: 28 }, (_, i) => (
      <circle key={i} cx={-200 + rnd(i + 1) * 1400} cy={560 + rnd(i + 2) * 380} r={1.5 + rnd(i + 3) * 2} fill="#FFF4DC" opacity={0.35 + 0.35 * Math.sin(W * (3 + (i % 4)) * t + i)} />
    ))}
    {/* güneş + hale */}
    <circle cx={800} cy={1150} r={320} fill="url(#hv-gunes)" />
    <circle cx={800} cy={1150} r={120} fill="#FFD08A" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={660} y={1160 + i * 26} width={280} height={8 + i * 3} fill="#B4507A" opacity={0.55} />
    ))}
    {/* süzülen bulutlar (28 sn'de tam tur) */}
    {[0, 1, 2].map((i) => {
      const x = -300 + ((i * 520 + t * (1400 / S48_SURE)) % 1400);
      const y = 820 + i * 70;
      return (
        <g key={i} opacity={0.55} transform={`translate(${x} ${y})`}>
          <ellipse cx={0} cy={0} rx={110} ry={22} fill="#F7A6B8" />
          <ellipse cx={40} cy={-14} rx={60} ry={20} fill="#F7A6B8" />
          <ellipse cx={-50} cy={-8} rx={50} ry={16} fill="#E88AA4" />
        </g>
      );
    })}
    {/* uzakta süzülen küçük kuş sürüsü (tam turu döngü süresi, dikiş görünmez) */}
    {[[0, 0, 1], [38, -16, 0.8], [70, 10, 0.7]].map(([dx, dy, sc], i) => {
      const x = 360 + Math.sin(W * t + 0.5) * 230 + dx;
      const y = 985 + dy + Math.sin(W * 2 * t + i) * 8;
      const k = 5 + Math.sin(W * 40 * t + i * 1.7) * 4;
      return (
        <path key={i} transform={`translate(${x} ${y}) scale(${sc})`} d={`M-14 ${-k} Q-7 0 0 2 Q7 0 14 ${-k}`} stroke="#3A2448" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.55} />
      );
    })}
    {/* uzak tepeler (sis katmanları) */}
    <path d="M-400 1200 q160 -90 320 -20 q170 -100 340 -10 q170 -80 340 0 q170 -70 360 -10 q150 -60 340 10 V1300 H-400 Z" fill="#6A3A6E" opacity={0.85} />
    <path d="M-400 1235 q130 -60 260 -10 q140 -70 300 0 q150 -50 320 0 q150 -60 330 0 q150 -50 330 5 V1300 H-400 Z" fill="#45285A" />
    {/* palmiyeler */}
    {[[40, 1.0], [770, 1.15], [960, 0.9]].map(([x, sc], i) => (
      <g key={i} transform={`translate(${x} 1275) scale(${sc}) rotate(${Math.sin(W * 4 * t + i) * 1.5})`}>
        <path d="M0 0 q-24 -220 14 -440" stroke="#2A1E2E" strokeWidth={18} fill="none" strokeLinecap="round" />
        {Array.from({ length: 8 }, (_, j) => (
          <path key={j} d={`M${-6 + j * 2} ${-44 * j - 20} l14 -6`} stroke="#3E2C40" strokeWidth={4} />
        ))}
        {[-160, -120, -70, -20, 30, 80, 130, 170].map((a, j) => (
          <path key={j} transform={`translate(14 -440) rotate(${a + Math.sin(W * 6 * t + j) * 3})`} d="M0 0 q70 -36 150 14 q-20 -4 -40 4 q-20 -14 -40 -2 q-20 -12 -40 0 q-16 -10 -30 -16 z" fill={j % 2 ? '#1E3B34' : '#25483E'} />
        ))}
      </g>
    ))}
    {/* çit */}
    <rect x={-400} y={1268} width={2000} height={L.zemin - 1268} fill="url(#hv-cit)" />
    {Array.from({ length: 24 }, (_, i) => (
      <g key={i}>
        <rect x={-400 + i * 70} y={1262} width={64} height={L.zemin - 1262} rx={4} fill="url(#hv-cit)" stroke="#24173A" strokeWidth={3} />
        <path d={`M${-400 + i * 70 + 8} 1272 v${L.zemin - 1290}`} stroke="#5A3C78" strokeWidth={3} opacity={0.5} />
      </g>
    ))}
    {/* ışık dizisi: parlayan ampuller */}
    <path d="M-400 1140 Q240 1230 1200 1140" stroke="#24173A" strokeWidth={3} fill="none" />
    {Array.from({ length: 16 }, (_, i) => {
      const x = -400 + i * 105;
      const u = (x + 400) / 1600;
      const y = 1140 + 4 * u * (1 - u) * 90 - (x > 900 ? 0 : 0);
      const p = 0.65 + 0.35 * Math.sin(W * 13 * t + i * 1.7);
      return (
        <g key={i}>
          <circle cx={x} cy={y + 10} r={30} fill="url(#hv-lamba)" opacity={0.5 * p} />
          <circle cx={x} cy={y + 10} r={6.5} fill="#FFF1C8" opacity={p} />
          <rect x={x - 2.5} y={y - 1} width={5} height={6} fill="#24173A" />
        </g>
      );
    })}
    {/* saksıda bitki */}
    <g transform="translate(205 1430)">
      <path d="M-34 0 l-8 -70 h84 l-8 70 z" fill="#C9603A" stroke={INK} strokeWidth={4} />
      <rect x={-46} y={-80} width={92} height={14} rx={4} fill="#E07A4E" stroke={INK} strokeWidth={4} />
      {[-60, -30, 0, 30, 60].map((a, j) => (
        <path key={j} transform={`translate(0 -80) rotate(${a + Math.sin(W * 5 * t + j) * 2})`} d="M0 0 q-28 -60 0 -120 q28 60 0 120 z" fill={j % 2 ? '#2F6B4A' : '#3A8558'} stroke="#1E3B34" strokeWidth={2} />
      ))}
    </g>
    {/* zemin: ahşap deck */}
    <rect x={-400} y={L.zemin} width={L.kenar + 400} height={700} fill="url(#hv-zemin)" />
    {Array.from({ length: 14 }, (_, i) => (
      <path key={i} d={`M-400 ${L.zemin + 14 + i * 34} H${L.kenar}`} stroke="#B98E68" strokeWidth={2.5} opacity={0.6} />
    ))}
    <rect x={-400} y={L.zemin} width={L.kenar + 400} height={8} fill="#FFE6C4" opacity={0.6} />
    {/* havuz: kenar taşı, fayans bandı, su */}
    <rect x={L.kenar} y={L.su} width={1000} height={700} fill="url(#hv-su)" />
    <rect x={L.kenar} y={L.zemin} width={1000} height={L.su - L.zemin + 4} fill="#2B6E9A" />
    {Array.from({ length: 30 }, (_, i) => (
      <rect key={i} x={L.kenar + i * 20} y={L.zemin + 2} width={18} height={L.su - L.zemin - 2} fill={i % 2 ? '#3A88B8' : '#2F7AAA'} />
    ))}
    <rect x={L.kenar - 16} y={L.zemin - 12} width={1000} height={20} rx={7} fill="#F6EBCF" stroke="#C9B48A" strokeWidth={2} />
    {/* suya düşen gün batımı yansıması */}
    {Array.from({ length: 7 }, (_, i) => (
      <rect key={i} x={760 + Math.sin(W * 7 * t + i) * 14 - (60 - i * 6)} y={L.su + 30 + i * 34} width={(60 - i * 6) * 2} height={6} rx={3} fill="#FFD08A" opacity={0.55 - i * 0.06} />
    ))}
    {/* merdiven */}
    <path d={`M900 ${L.zemin - 90} q0 -40 40 -40 q40 0 40 40 V${L.su + 260} M960 ${L.zemin - 90} q0 -40 40 -40 q40 0 40 40 V${L.su + 260}`} stroke="#DDE6EE" strokeWidth={10} fill="none" />
    {[60, 140, 220].map((d) => (
      <path key={d} d={`M980 ${L.su + d} h60`} stroke="#DDE6EE" strokeWidth={8} />
    ))}
  </g>
);

/** Su: kostik ışıklar + yüzey dalgası (sürekli hareket). */
const Su: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {Array.from({ length: 9 }, (_, i) => {
      const x = L.kenar + 30 + ((i * 97 + t * (560 / S48_SURE)) % 560);
      const y = L.su + 60 + (i % 3) * 110;
      return <path key={i} d={`M${x} ${y} q20 -${10 + (i % 2) * 6} 40 0 q20 ${10} 40 0`} stroke="#BFF2FF" strokeWidth={4} fill="none" opacity={0.25 + 0.2 * Math.sin(W * 9 * t + i)} />;
    })}
    <path d={`M${L.kenar} ${L.su} ${Array.from({ length: 30 }, (_, i) => `L${L.kenar + i * 20} ${L.su + Math.sin(W * 13 * t + i * 0.7) * 2.5}`).join(' ')}`} stroke="#E8FBFF" strokeWidth={4} fill="none" opacity={0.85} />
  </g>
);

/** Suya düşüşte genişleyen halkalar. */
const Halka: React.FC<{ x: number; t: number; ts: number }> = ({ x, t, ts }) => (
  <g>
    {[0, 0.25, 0.5].map((g, i) => {
      const d = t - ts - g;
      if (d < 0 || d > 1.6) return null;
      return <ellipse key={i} cx={x} cy={L.su} rx={10 + d * 110} ry={2 + d * 10} fill="none" stroke="#E8FBFF" strokeWidth={4} opacity={1 - d / 1.6} />;
    })}
  </g>
);

const Masa: React.FC = () => (
  <g>
    <path d={`M${L.masaX0 + 40} ${L.masaY + 16} l-14 ${L.zemin - L.masaY - 16} M${L.masaX1 - 50} ${L.masaY + 16} l14 ${L.zemin - L.masaY - 16}`} stroke="#5A3A2A" strokeWidth={14} strokeLinecap="round" />
    <path d={`M${L.masaX0 + 34} ${L.masaY + 110} H${L.masaX1 - 44}`} stroke="#5A3A2A" strokeWidth={8} />
    <rect x={L.masaX0} y={L.masaY} width={L.masaX1 - L.masaX0} height={20} rx={6} fill="#8A5A3A" stroke={INK} strokeWidth={5} />
    <ellipse cx={(L.masaX0 + L.masaX1) / 2} cy={L.zemin + 4} rx={(L.masaX1 - L.masaX0) / 2} ry={10} fill="#000" opacity={0.18} />
  </g>
);

/* ---------------- kaplar (bardak ve kavanoz) ---------------- */

const TANE = Array.from({ length: 120 }, (_, i) => ({ x: rnd(i + 1.3), y: rnd(i + 4.7), r: rnd(i + 9.1) * 180 }));
/** Telefonun içindeki damlalar (telefona göre). */
const DAMLA = [[-14, -34], [12, -12], [-10, 10], [14, 30], [-2, 48]] as const;

const KapArka: React.FC<{ x: number }> = ({ x }) => (
  <rect x={x - KAP.w / 2} y={KAP_UST} width={KAP.w} height={KAP.h} rx={12} fill="#DDEBFF" fillOpacity={0.22} stroke={INK} strokeWidth={4} />
);
const KapCam: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - KAP.w / 2} y={KAP_UST} width={KAP.w} height={KAP.h} rx={12} fill="none" stroke={INK} strokeWidth={4} />
    <rect x={x - KAP.w / 2 + 7} y={KAP_UST + 10} width={7} height={KAP.h - 22} rx={3.5} fill="#fff" opacity={0.35} />
    <ellipse cx={x} cy={L.masaY + 2} rx={KAP.w / 2} ry={5} fill="#000" opacity={0.2} />
  </g>
);

/** Pirinç: xr (0..1) yakın planda röntgen görünümü (pirinç saydamlaşır). */
const PirincOn: React.FC<{ xr: number; t: number }> = ({ xr }) => {
  const x0 = L.pirincX - KAP.w / 2 + 5;
  const w = KAP.w - 10;
  const y0 = KAP_UST + 18;
  const h = KAP.h - 24;
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} rx={8} fill="#F6EBCF" opacity={1 - xr * 0.72} />
      {TANE.map((g, i) => {
        const gx = x0 + 4 + g.x * (w - 8);
        const gy = y0 + 4 + g.y * (h - 8);
        const kenar = Math.abs(gx - L.pirincX) < TEL_S * 112 + 2;
        return <ellipse key={i} cx={gx} cy={gy} rx={4.2} ry={2} fill="#FFF7E2" stroke="#BFA77A" strokeWidth={0.9} opacity={kenar ? 1 - xr * 0.88 : 1 - xr * 0.2} transform={`rotate(${g.r} ${gx} ${gy})`} />;
      })}
    </g>
  );
};

/** Silika paketleri + boncuklar (renk değişir: turuncu = kuru, yeşil = suyu çekti). */
const PAKET = [[-34, -42, -8], [34, -40, 9], [-35, 2, 5], [35, 4, -6], [-33, 44, 7], [33, 46, -9]] as const;
const SilikaOn: React.FC<{ dol: number; yak: number }> = ({ dol, yak }) => (
  <g>
    {PAKET.map(([dx, dy, r], i) => {
      const x = L.silikaX + dx;
      const y = KAP_TEL_Y + dy;
      const sis = 1 + Math.min(1, dol * 1.2) * 0.1 * yak;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${sis})`}>
          <rect x={-13} y={-20} width={26} height={40} rx={3} fill="#F7F7F2" stroke={INK} strokeWidth={1.6} />
          <path d="M-13 -15 h26 M-13 15 h26" stroke="#C9C9C0" strokeWidth={1} strokeDasharray="2 2" />
          <text y={-6} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={5.2} fill={INK}>SILICA</text>
          <text y={0} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={5.2} fill={INK}>GEL</text>
          {Array.from({ length: 6 }, (_, j) => {
            const esik = (i * 6 + j) / 36;
            const c = dol > esik ? '#3FCB6B' : '#FF9A3A';
            return <circle key={j} cx={-7 + (j % 3) * 7} cy={6 + Math.floor(j / 3) * 6} r={2.4} fill={c} stroke={INK} strokeWidth={0.6} opacity={yak} />;
          })}
        </g>
      );
    })}
  </g>
);

/** Telefonun röntgen içi: devre kartı + damlalar. buyuk: damla boyu (0..1). */
const TelIci: React.FC<{ x: number; y: number; o: number; buyuk: number; t: number }> = ({ x, y, o, buyuk, t }) => {
  if (o <= 0.01) return null;
  const w = 224 * TEL_S;
  const h = 420 * TEL_S;
  return (
    <g opacity={o}>
      <rect x={x - w / 2 + 3} y={y - h / 2 + 3} width={w - 6} height={h - 6} rx={9} fill="#0E1430" opacity={0.88} />
      <rect x={x - w / 2 + 8} y={y - h / 2 + 14} width={w - 16} height={h * 0.42} rx={4} fill="#1F7A4A" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${x - 22 + i * 14} ${y - h / 2 + 16} v18 h7 v14`} stroke="#E9C46A" strokeWidth={1.4} fill="none" opacity={0.85} />
      ))}
      <rect x={x - 10} y={y - h / 2 + 30} width={20} height={14} rx={2} fill="#11131C" />
      <rect x={x - w / 2 + 10} y={y + 4} width={w - 20} height={h * 0.3} rx={4} fill="#3B3F5C" />
      <rect x={x - 10} y={y + h / 2 - 8} width={20} height={6} rx={2} fill="#C9D2E3" />
      {buyuk > 0.02 &&
        DAMLA.map(([dx, dy], i) => (
          <Dr key={i} x={x + dx + Math.sin(t * 2.3 + i) * 0.8} y={y + dy + Math.cos(t * 2 + i) * 0.8} s={0.42 * buyuk * (0.85 + 0.3 * rnd(i))} />
        ))}
    </g>
  );
};

/** Nem parçacıkları: damladan hedefe akar. geri: pirinçte olduğu gibi yarı yoldan döner. */
const NemAkis: React.FC<{ x: number; y: number; t: number; o: number; hedef: readonly (readonly [number, number])[]; geri?: boolean; n?: number }> = ({ x, y, t, o, hedef, geri = false, n = 3 }) => {
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      {DAMLA.flatMap(([dx, dy], i) =>
        Array.from({ length: n }, (_, j) => {
          const k = (((t * (geri ? 0.55 : 0.9) + j / n + i * 0.17) % 1) + 1) % 1;
          const [hx, hy] = hedef[(i + j) % hedef.length];
          const u = geri ? Math.sin(k * Math.PI) * 0.4 : io(k);
          const sx = x + dx;
          const sy = y + dy;
          const ex = x + hx;
          const ey = y + hy;
          const cx = (sx + ex) / 2 + (j % 2 ? 8 : -8);
          const cy = (sy + ey) / 2 - 10;
          const px = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * cx + u * u * ex;
          const py = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * cy + u * u * ey;
          const r = geri ? 2.0 : 1.9 * (1 - 0.4 * k);
          return <circle key={`${i}-${j}`} cx={px} cy={py} r={r} fill="#8FD3FF" stroke="#2A6FB0" strokeWidth={0.4} opacity={geri ? 0.9 : Math.sin(k * Math.PI)} />;
        }),
      )}
    </g>
  );
};

/* ---------------- sahne ---------------- */

const Sahne3: React.FC<{ t: number }> = ({ t }) => {
  const k = kamera(t);
  const p = pozY(t);
  const d = tel(t, p);
  const tt = t >= 26 ? t - S48_SURE : t;
  const yakinlik = lin(k.z, 2.2, 5.5); // 0 geniş .. 1 yakın
  const pirincX = lin(k.z, 3, 6) * (t < 12 ? 1 : 0);
  const silikaX = lin(k.z, 3, 6) * (t > 13 && t < 21 ? 1 : 0);
  // pirinç: damlalar neredeyse hiç küçülmez; silika: 15.0-18.4 arası kaybolur
  const pirincDamla = 1 - lin(t, 7.2, 10.0) * 0.12;
  const silikaDol = lin(t, 15.0, 18.4);
  const silikaDamla = t < 14 ? 1 : 1 - silikaDol;
  const islakDamla = d.ekran === 'bozuk' && (d.yer === 'el');
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ display: 'block', background: '#0B0D16' }}>
      <SDefs />
      <TelDefs />
      <g transform={`translate(${k.S[0]} ${k.S[1]}) scale(${k.z}) translate(${-k.F[0]} ${-k.F[1]})`}>
        {BG_HAVUZ ? <Arka b={BG_HAVUZ} /> : <HavuzArkaKod t={t} />}
        <Su t={t} />
        {/* yakın planda arka plan kararır, odak kaba geçer */}
        <g transform={`translate(${p.x} ${p.y}) scale(${ez(t)[0]} ${ez(t)[1]}) translate(${-p.x} ${-p.y})`}>
          <Cizgi {...p} />
        </g>
        <rect x={-500} y={-200} width={2200} height={2400} fill="#05060C" opacity={yakinlik * 0.6} />
        <Masa />
        <KapArka x={L.silikaX} />
        <KapArka x={L.pirincX} />
        {/* telefon (her durumda aynı boy) */}
        {d.yer === 'su' ? (
          <g>
            <Telefon d={d} t={t} />
            <rect x={L.kenar} y={L.su} width={1000} height={400} fill="#2A8FD0" opacity={0.35} />
          </g>
        ) : (
          <g>
            {d.yer === 'dus' &&
              [0.09, 0.06, 0.03].map((g, i) => {
                const pp = pozY(t - g);
                return (
                  <g key={i} opacity={0.12 + i * 0.08}>
                    <Telefon d={tel(t - g, pp)} t={t} />
                  </g>
                );
              })}
            <Telefon d={d} t={t} />
          </g>
        )}
        {/* kaptaki telefonun röntgen içi */}
        {d.yer === 'pirinc' && <TelIci x={d.x} y={d.y} o={pirincX} buyuk={pirincDamla} t={t} />}
        {d.yer === 'silika' && <TelIci x={d.x} y={d.y} o={silikaX} buyuk={silikaDamla} t={t} />}
        <PirincOn xr={pirincX} t={t} />
        <SilikaOn dol={silikaDol} yak={silikaX} />
        {d.yer === 'pirinc' && (
          <NemAkis x={d.x} y={d.y} t={t} o={pirincX * (t < 10.0 ? 1 : 1 - lin(t, 10.0, 10.4))} geri hedef={[[-42, -20], [42, 0], [-42, 30], [42, 40]]} n={2} />
        )}
        {d.yer === 'silika' && (
          <NemAkis x={d.x} y={d.y} t={t} o={silikaX * lin(t, 14.9, 15.2) * (1 - lin(t, 18.2, 18.6))} hedef={PAKET.map(([dx, dy]) => [dx, dy] as const)} n={4} />
        )}
        <KapCam x={L.silikaX} />
        <KapCam x={L.pirincX} />
        {/* etiketler (geniş planda okunur) */}
        <g opacity={1 - yakinlik}>
          <text x={L.pirincX} y={KAP_UST - 10} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={17} fill="#FFF4DC" stroke={INK} strokeWidth={3.5} paintOrder="stroke">RICE</text>
          <text x={L.silikaX} y={KAP_UST - 10} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={17} fill="#FFF4DC" stroke={INK} strokeWidth={3.5} paintOrder="stroke">SILICA GEL</text>
        </g>
        {/* el tutuyor: başparmak telefonun üstünde */}
        {d.yer === 'el' && <circle cx={elKonum(p)[0]} cy={elKonum(p)[1]} r={17 * CZ_S} fill={HEAD} />}
        {islakDamla && <Damlama x={d.x} y={d.y + TEL_BOY / 2} t={t} n={3} boy={200} s={0.45} />}
        {/* ekran açılınca parıltı */}
        {d.yer === 'silika' && t > 18.6 && <circle cx={d.x} cy={d.y} r={60} fill="#7CFFA8" opacity={0.25 * pop(t, 18.6) * (1 - lin(t, 21.5, 22.2))} />}
        <Sicrama x={662} y={L.su} t={tt} ts={0.62} n={26} s={0.75} />
        <Halka x={662} t={tt} ts={0.62} />
        {d.yer === 'su' && t > 1.0 && <Kabarcik x={d.x} y={d.y} t={t} />}
        {d.yer === 'su' && t > 1.0 && [0, 0.5].map((g, i) => {
          const u = ((t - 1.0) * 0.9 + g) % 1;
          return <ellipse key={i} cx={d.x} cy={L.su} rx={12 + u * 60} ry={2 + u * 5} fill="none" stroke="#E8FBFF" strokeWidth={2.5} opacity={(1 - u) * 0.8} />;
        })}
        <Sicrama x={662} y={L.su} t={tt} ts={1.85} n={10} s={0.35} />
        <Sicrama x={650} y={L.su} t={tt} ts={1.5} n={14} s={0.45} />
        <Halka x={650} t={tt} ts={1.5} />
      </g>
      <rect width={1080} height={1920} fill="url(#s-vig)" opacity={0.55} />
      {/* ekran katmanı: saat, ✗, ✓ */}
      <Olcer t={t} />
      <g opacity={lin(t, 7.2, 7.4) * (1 - lin(t, 9.9, 10.1))}>
        <Kronometre x={860} y={660} s={0.3} v={`${Math.round(lin(t, 7.2, 9.9) * 24)}h`} a={lin(t, 7.2, 9.9) * 720} />
      </g>
      {t > 10.0 && t < 11.2 && (
        <g transform={`translate(860 680) scale(${pop(t, 10.0) * 0.6 * (1 - lin(t, 10.9, 11.2))})`}>
          <Carpi x={0} y={0} />
        </g>
      )}
      <g opacity={lin(t, 15.0, 15.2) * (1 - lin(t, 18.3, 18.5))}>
        <Kronometre x={860} y={660} s={0.3} v={`${Math.round(lin(t, 15.0, 18.4) * 24)}h`} a={lin(t, 15.0, 18.4) * 720} />
      </g>
      {t > 18.8 && t < 19.6 && (
        <g transform={`translate(860 680) scale(${pop(t, 18.8) * 0.6 * (1 - lin(t, 19.4, 19.6))})`}>
          <Onay x={0} y={0} />
        </g>
      )}
    </svg>
  );
};

/** Kabarcıklar (su altı). */
const Kabarcik: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g>
    {Array.from({ length: 6 }, (_, i) => {
      const u = (t * 1.4 + i / 6) % 1;
      return <circle key={i} cx={x + Math.sin(i * 2.1 + t * 4) * 8} cy={y - u * Math.max(0, y - L.su)} r={2 + (i % 3)} fill="none" stroke="#E8FBFF" strokeWidth={1.5} opacity={1 - u} />;
    })}
  </g>
);

/** Yakın planda "telefondaki su" göstergesi: pirinçte neredeyse hiç inmez, silikada sıfıra iner. */
const Olcer: React.FC<{ t: number }> = ({ t }) => {
  let o = 0;
  let v = 1;
  if (t > 6.6 && t < 11.0) {
    o = lin(t, 6.8, 7.1) * (1 - lin(t, 10.7, 11.0));
    v = 1 - lin(t, 7.2, 9.9) * 0.1;
  } else if (t > 14.3 && t < 19.7) {
    o = lin(t, 14.5, 14.8) * (1 - lin(t, 19.3, 19.6));
    v = 1 - lin(t, 15.0, 18.4);
  }
  if (o <= 0) return null;
  const w = 560;
  const renk = v < 0.3 ? '#3FCB6B' : '#4AA8FF';
  return (
    <g opacity={o} transform="translate(540 1690)">
      <rect x={-w / 2 - 24} y={-62} width={w + 48} height={124} rx={28} fill="#0E1022" opacity={0.85} stroke="#F1E9D8" strokeOpacity={0.25} strokeWidth={3} />
      <text x={-w / 2} y={-18} fontFamily={fontDuz} fontWeight={800} fontSize={30} fill="#F1E9D8">WATER INSIDE THE PHONE</text>
      <rect x={-w / 2} y={4} width={w} height={34} rx={17} fill="#22284A" />
      <rect x={-w / 2} y={4} width={Math.max(0.001, w * v)} height={34} rx={17} fill={renk} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={-w / 2 + ((i * 97 + t * 60) % Math.max(1, w * v))} cy={21} r={4} fill="#fff" opacity={0.35} />
      ))}
    </g>
  );
};

/* ---------------- yazılar (küçük, okunur) ---------------- */

const YAZILAR: [number, number, string][] = [
  [-0.6, 2.4, 'Dropped your phone in water?'],
  [3.4, 6.0, "Everyone's first move: rice."],
  [7.0, 8.9, '24 hours in rice...'],
  [8.9, 11.0, 'Rice barely pulls the water out.'],
  [11.6, 13.9, 'Try silica gel packets.'],
  [14.7, 17.0, 'Silica gel pulls the water in.'],
  [17.0, 19.4, 'Way more than rice.'],
  [20.2, 22.4, 'Phone saved!'],
];

const Yazi: React.FC<{ t: number }> = ({ t }) => {
  const tt = t > S48_SURE - 0.6 ? t - S48_SURE : t;
  const y = YAZILAR.find(([a, b]) => tt >= a && tt < b);
  if (!y) return null;
  const [a, b, s] = y;
  const giris = pop(tt, a, 0.28);
  const cikis = 1 - lin(tt, b - 0.15, b);
  const size = 54;
  const w = s.length * size * 0.56 + 70;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center' }}>
      <svg width={w + 20} height={120} style={{ overflow: 'visible', transform: `scale(${giris})`, opacity: cikis }}>
        <rect x={10} y={10} width={w} height={96} rx={30} fill="#FFF4DC" stroke={INK} strokeWidth={7} />
        <text x={10 + w / 2} y={74} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={size} fill={INK}>
          {s}
        </text>
      </svg>
    </div>
  );
};

export const S48: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      <Sahne3 t={t} />
      <Yazi t={t} />
    </AbsoluteFill>
  );
};
