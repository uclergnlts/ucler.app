/**
 * Konuşmasız (sessiz) animasyon Short/Reels kiti. S-48 (havuz-telefon) üzerinden genelleştirildi.
 * Kurallar: tek sahne + tek kamera, nesneler her yerde aynı boyda, yakın plan aynı sahnede kamerayla,
 * tüm sürekli hareketler döngü süresinin tam katı periyotla döner (ek yeri görünmez), yazılar küçük ve okunur.
 */
import React from 'react';
import { Easing } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { CizgiProps, pop } from '../ortak';
import { rnd } from '../parca';

export const io = Easing.inOut(Easing.cubic);
export const lin = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
/** 0..1 arası yumuşak tepe: a'da başlar, b'de 1, c'de başlar düşmeye, d'de 0. */
export const tepe = (t: number, a: number, b: number, c: number, d: number) => io(lin(t, a, b)) * (1 - io(lin(t, c, d)));
export const kf = (t: number, k: [number, number][]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [t0, v0] = k[i];
    const [t1, v1] = k[i + 1];
    if (t <= t1) return v0 + (v1 - v0) * io((t - t0) / Math.max(1e-6, t1 - t0));
  }
  return k[k.length - 1][1];
};

/* ---------------- kamera ---------------- */

export type Kam = { z: number; F: [number, number]; S: [number, number] };
export const GENIS: Kam = { z: 1.6, F: [480, 1290], S: [480, 1290] };
export const yakin = (x: number, y: number, z = 6.4): Kam => ({ z, F: [x, y], S: [540, 1060] });
export const karis = (a: Kam, b: Kam, u: number): Kam => {
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * u);
  const w = Math.abs(b.z - a.z) < 1e-6 ? u : (z - a.z) / (b.z - a.z);
  const m = (p: [number, number], q: [number, number]): [number, number] => [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w];
  return { z, F: m(a.F, b.F), S: m(a.S, b.S) };
};
/** Kamera yolu: [t0, t1, A, B] parçaları; aralık dışında GENIS. */
export const kameraYol = (t: number, yol: [number, number, Kam, Kam][], taban: Kam = GENIS): Kam => {
  for (const [a, b, A, B] of yol) if (t >= a && t < b) return karis(A, B, io(lin(t, a, b)));
  return taban;
};
export const kamTransform = (k: Kam) => `translate(${k.S[0]} ${k.S[1]}) scale(${k.z}) translate(${-k.F[0]} ${-k.F[1]})`;

/* ---------------- Çizgi ---------------- */

export type Poz = CizgiProps;
/** Cizgi bileşenindeki kol hesabının aynısı: elin dünya konumu (side 1 = sağ/ön kol, -1 = sol/arka kol). */
export const elKonum = (p: Poz, side: 1 | -1 = 1): [number, number] => {
  const k = (side === 1 ? p.kolSag : p.kolSol) ?? [12, 10];
  const r = (d: number) => (d * Math.PI) / 180;
  const hipY = p.oturan ? -150 : -250;
  const shY = hipY - 210;
  const ex = side * 58 + side * Math.sin(r(k[0])) * 112;
  const ey = shY + 14 + Math.cos(r(k[0])) * 112;
  const hx = ex + side * Math.sin(r(k[0] + k[1])) * 104;
  const hy = ey + Math.cos(r(k[0] + k[1])) * 104;
  const e = r(p.egim ?? 0);
  const dy = hy - hipY;
  const rx = hx * Math.cos(e) - dy * Math.sin(e);
  const ry = hx * Math.sin(e) + dy * Math.cos(e) + hipY;
  const s = p.s ?? 1;
  return [p.x + rx * s, p.y + ry * s];
};
/**
 * Ters kinematik: gövde (x, y, s, egim=0, oturan değil) için elin dünyada (tx, ty) noktasına gitmesi gereken kol açıları.
 * side 1 = ön (sağ) kol, -1 = arka (sol) kol. Ulaşılamazsa kol hedefe doğru uzanır.
 */
export const ik = (x: number, y: number, s: number, tx: number, ty: number, side: 1 | -1 = 1): [number, number] => {
  const shX = x + side * 58 * s;
  const shY = y + (-460 + 14) * s;
  const L1 = 112 * s;
  const L2 = 104 * s;
  const u = side * (tx - shX);
  const v = ty - shY;
  let D = Math.hypot(u, v);
  D = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 0.5, D));
  let phi = (Math.atan2(u, v) * 180) / Math.PI;
  if (phi < -90) phi += 360;
  const beta = (Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)))) * 180) / Math.PI;
  const a1 = phi - beta;
  const r = (d: number) => (d * Math.PI) / 180;
  const eu = Math.sin(r(a1)) * L1;
  const ev = Math.cos(r(a1)) * L1;
  const tu = (Math.sin(r(phi)) * D);
  const tv = (Math.cos(r(phi)) * D);
  let a2 = (Math.atan2(tu - eu, tv - ev) * 180) / Math.PI;
  while (a2 - a1 < -90) a2 += 360;
  while (a2 - a1 > 270) a2 -= 360;
  return [a1, a2 - a1];
};

/** Başın dünya konumu (yaklaşık, eğim dahil). */
export const basKonum = (p: Poz): [number, number] => {
  const s = p.s ?? 1;
  const hipY = p.oturan ? -150 : -250;
  const hy = hipY - 210 - 92;
  const e = ((p.egim ?? 0) * Math.PI) / 180;
  const dy = hy - hipY;
  return [p.x + -dy * Math.sin(e) * s, p.y + (dy * Math.cos(e) + hipY) * s];
};

export const adim = (t: number, hz: number, a: number) => ({ bacak: Math.sin(t * hz * Math.PI * 2) * a, zipla: -Math.abs(Math.sin(t * hz * Math.PI * 2)) * a * 0.6 });
export const yurur = (t: number, a: number, b: number, x0: number, x1: number, zemin: number, hz = 1.8, amp = 22) => {
  const k = io(lin(t, a, b));
  const ic = t > a && t < b;
  const w = adim(t - a, hz, amp);
  return { x: x0 + (x1 - x0) * k, y: zemin + (ic ? w.zipla : 0), bacak: ic ? w.bacak : 0, kolSol: (ic ? [20 - w.bacak * 1.2, 20] : [12, 10]) as [number, number] };
};

const GENIS_P = [-0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15].map((o) => [o, Math.exp(-(o * o) / 0.006)] as const);
const DAR_P = [-0.034, 0, 0.034].map((o) => [o, Math.exp(-(o * o) / 0.0006)] as const);
/** Poz fonksiyonunu zamanda yumuşatır (anahtar kare sıçramalarını yok eder). */
export const yumusat = (poz: (t: number) => Poz, sure = 0) => {
  const Wd = sure > 0 ? (2 * Math.PI) / sure : 0;
  const ort = (t: number, f: (q: Poz) => number, P: readonly (readonly [number, number])[]) => {
    let a = 0;
    let w = 0;
    for (const [o, g] of P) {
      a += f(poz(t + o)) * g;
      w += g;
    }
    return a / w;
  };
  return (t: number): Poz => {
    const p = poz(t);
    const k = (q: Poz, side: 'kolSag' | 'kolSol', i: 0 | 1) => (q[side] ?? [12, 10])[i];
    const yuru = Math.abs(p.bacak ?? 0) > 0.5;
    return {
      ...p,
      x: ort(t, (q) => q.x, DAR_P),
      y: ort(t, (q) => q.y, DAR_P),
      bacak: ort(t, (q) => q.bacak ?? 0, DAR_P),
      egim: ort(t, (q) => q.egim ?? 0, GENIS_P) + (yuru ? 0 : Math.sin(Wd * 6 * t + 0.7) * 0.9),
      bas: ort(t, (q) => q.bas ?? 0, GENIS_P) + (yuru ? Math.sin(t * 22) * 2.5 : Math.sin(Wd * 9 * t) * 1.6 + Math.sin(Wd * 23 * t + 1) * 0.7),
      kolSag: [ort(t, (q) => k(q, 'kolSag', 0), GENIS_P), ort(t, (q) => k(q, 'kolSag', 1), GENIS_P)],
      kolSol: [ort(t, (q) => k(q, 'kolSol', 0), GENIS_P), ort(t, (q) => k(q, 'kolSol', 1), GENIS_P)],
      bakis: [ort(t, (q) => (q.bakis ?? [0, 0])[0], GENIS_P), ort(t, (q) => (q.bakis ?? [0, 0])[1], GENIS_P)],
    };
  };
};

/** Ezilme/uzama: verilen anlarda kısa çömelme. */
export const ezilme = (t: number, anlar: [number, number][]): [number, number] => {
  let a = 0;
  for (const [c, g] of anlar) {
    const d = t - c;
    if (d > -0.08 && d < 0.25) a = Math.max(a, g * Math.exp(-((d - 0.02) ** 2) / 0.006));
  }
  return [1 + 0.07 * a, 1 - 0.1 * a];
};

/* ---------------- küçük parçalar ---------------- */

export const Dr: React.FC<{ x: number; y: number; s?: number; o?: number; renk?: string }> = ({ x, y, s = 1, o = 1, renk = '#8FD3FF' }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -18 C7 -8 14 0 14 7 A14 14 0 0 1 -14 7 C-14 0 -7 -8 0 -18 Z" fill={renk} stroke={INK} strokeWidth={3} opacity={o} />
);

/** ts anında (x,y) noktasından fışkıran parçacıklar. aci: ana yön (derece, -90 yukarı), yay: açılım. */
export const Fiskirma: React.FC<{ x: number; y: number; t: number; ts: number; n?: number; g?: number; s?: number; renk?: string; aci?: number; yay?: number; hiz?: number; omur?: number; kopuk?: boolean }> = ({
  x, y, t, ts, n = 16, g = 2600, s = 1, renk = '#8FD3FF', aci = -90, yay = 150, hiz = 1, omur = 1.2, kopuk = false,
}) => {
  const d = t - ts;
  if (d < 0 || d > omur) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (aci + (rnd(i + 1) - 0.5) * yay) * (Math.PI / 180);
        const v = (520 + rnd(i + 9) * 620) * s * hiz;
        const px = x + Math.cos(a) * v * d;
        const py = y + Math.sin(a) * v * d + 0.5 * g * d * d;
        const o = 1 - d / omur;
        return kopuk ? (
          <circle key={i} cx={px} cy={py} r={(5 + rnd(i + 4) * 9) * s * (0.6 + d)} fill={renk} stroke={INK} strokeWidth={2} opacity={o} />
        ) : (
          <Dr key={i} x={px} y={py} s={(0.7 + rnd(i) * 0.7) * s} o={o} renk={renk} />
        );
      })}
    </g>
  );
};

/** Kıvılcım (kısa, parlak çizgiler). */
export const Kivilcim: React.FC<{ x: number; y: number; t: number; s?: number; n?: number; o?: number }> = ({ x, y, t, s = 1, n = 7, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: n }, (_, i) => {
      const f = Math.floor(t * 24) + i * 13;
      const a = rnd(f + 0.3) * Math.PI * 2;
      const l = (8 + rnd(f + 1.7) * 22) * s;
      const r0 = 3 * s;
      return (
        <g key={i}>
          <path d={`M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0} l${Math.cos(a) * l} ${Math.sin(a) * l}`} stroke="#FFF6B0" strokeWidth={2.6 * s} strokeLinecap="round" />
          <path d={`M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0} l${Math.cos(a) * l * 0.6} ${Math.sin(a) * l * 0.6}`} stroke="#fff" strokeWidth={1.2 * s} strokeLinecap="round" />
        </g>
      );
    })}
    <circle cx={x} cy={y} r={7 * s} fill="#FFFDE0" opacity={0.9} />
    <circle cx={x} cy={y} r={22 * s} fill="#FFE27A" opacity={0.35} />
  </g>
);

/** Alev (titrer; periyot döngüye bağlı W ile). */
export const Alev: React.FC<{ x: number; y: number; t: number; W: number; s?: number; egik?: number }> = ({ x, y, t, W, s = 1, egik = 0 }) => {
  const f1 = Math.sin(W * 37 * t) * 0.08 + Math.sin(W * 61 * t + 1) * 0.05;
  const f2 = Math.sin(W * 47 * t + 2) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * (1 + f1)}) skewX(${egik + f2})`}>
      <ellipse cx={0} cy={-10} rx={26} ry={34} fill="#FFB347" opacity={0.25} />
      <path d="M0 -62 C14 -40 18 -22 16 -8 C14 4 6 10 0 10 C-6 10 -14 4 -16 -8 C-18 -22 -14 -40 0 -62 Z" fill="#FF9A2E" />
      <path d="M0 -40 C8 -26 10 -16 9 -6 C8 2 4 6 0 6 C-4 6 -8 2 -9 -6 C-10 -16 -8 -26 0 -40 Z" fill="#FFE06B" />
      <ellipse cx={0} cy={2} rx={5} ry={7} fill="#6FB8FF" opacity={0.85} />
    </g>
  );
};

/** Isı okları / dalgalı çizgiler (yukarı akan). */
export const IsiDalga: React.FC<{ x: number; y: number; t: number; h?: number; n?: number; o?: number; renk?: string; s?: number }> = ({ x, y, t, h = 60, n = 3, o = 1, renk = '#FF8A3A', s = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: n }, (_, i) => {
      const u = (t * 0.9 + i / n) % 1;
      const xx = x + (i - (n - 1) / 2) * 12 * s;
      const yy = y - u * h * s;
      return <path key={i} d={`M${xx} ${yy} q${5 * s} ${-6 * s} 0 ${-12 * s} q${-5 * s} ${-6 * s} 0 ${-12 * s}`} stroke={renk} strokeWidth={2.4 * s} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI)} />;
    })}
  </g>
);

/* ---------------- ekran katmanı ---------------- */

/** Yakın plan göstergesi (S-48'deki "WATER INSIDE THE PHONE" çubuğu). */
export const Olcer: React.FC<{ o: number; v: number; etiket: string; renk: string; t: number }> = ({ o, v, etiket, renk, t }) => {
  if (o <= 0.01) return null;
  const w = 560;
  return (
    <g opacity={o} transform="translate(540 1690)">
      <rect x={-w / 2 - 24} y={-62} width={w + 48} height={124} rx={28} fill="#0E1022" opacity={0.85} stroke="#F1E9D8" strokeOpacity={0.25} strokeWidth={3} />
      <text x={-w / 2} y={-18} fontFamily={fontDuz} fontWeight={800} fontSize={30} fill="#F1E9D8">{etiket}</text>
      <rect x={-w / 2} y={4} width={w} height={34} rx={17} fill="#22284A" />
      <rect x={-w / 2} y={4} width={Math.max(0.001, w * Math.max(0, Math.min(1, v)))} height={34} rx={17} fill={renk} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={-w / 2 + ((i * 97 + t * 60) % Math.max(1, w * Math.max(0.02, v)))} cy={21} r={4} fill="#fff" opacity={0.35} />
      ))}
    </g>
  );
};

/** Küçük, okunur İngilizce yazılar. liste: [başla, bitir, metin]. Döngü sonunda negatif zamanlı yazı başa sarar. */
export const Yazilar: React.FC<{ t: number; sure: number; liste: [number, number, string][] }> = ({ t, sure, liste }) => {
  const tt = t > sure - 0.6 ? t - sure : t;
  const y = liste.find(([a, b]) => tt >= a && tt < b);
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

/** Sahne içi küçük etiket (geniş planda okunur). */
export const SahneEtiket: React.FC<{ x: number; y: number; s: string; o?: number; size?: number }> = ({ x, y, s, o = 1, size = 17 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={size} fill="#FFF4DC" stroke={INK} strokeWidth={size / 5} paintOrder="stroke" opacity={o}>
    {s}
  </text>
);

/* ---------------- dekor: mutfak ---------------- */

export type Mutfak = { zemin: number; tezgahY: number; tezgahX0: number; tezgahX1: number };
/** Kodla çizilmiş sıcak gece mutfağı. Sürekli hareketler W periyodunda. */
export const MutfakArka: React.FC<{ t: number; W: number; m: Mutfak; duvar?: string; dolap?: string; pencere?: boolean }> = ({ t, W, m, duvar = '#3B2F5C', dolap = '#5B4B8A', pencere = true }) => (
  <g>
    <defs>
      <linearGradient id="mf-duvar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={duvar} />
        <stop offset="1" stopColor="#2A2244" />
      </linearGradient>
      <linearGradient id="mf-gece" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1C2350" />
        <stop offset="1" stopColor="#5A3E7A" />
      </linearGradient>
      <radialGradient id="mf-lamba" cx="0.5" cy="0" r="1">
        <stop offset="0" stopColor="#FFE2A8" stopOpacity={0.45} />
        <stop offset="1" stopColor="#FFE2A8" stopOpacity={0} />
      </radialGradient>
      <linearGradient id="mf-zemin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6B4A3A" />
        <stop offset="1" stopColor="#3E2A22" />
      </linearGradient>
    </defs>
    <rect x={-400} y={-100} width={2000} height={m.zemin + 100} fill="url(#mf-duvar)" />
    {/* fayans şeridi (tezgah arkası) */}
    {Array.from({ length: 22 }, (_, i) =>
      Array.from({ length: 3 }, (_, j) => (
        <rect key={`${i}-${j}`} x={-200 + i * 64} y={m.tezgahY - 190 + j * 60} width={60} height={56} rx={6} fill="#4A3D72" stroke="#2E2650" strokeWidth={3} opacity={0.9} />
      )),
    )}
    {/* pencere: gece gökyüzü + ay + uzakta kuşlar yok, yıldızlar */}
    {pencere && (
      <g>
        <rect x={170} y={640} width={250} height={300} rx={14} fill="url(#mf-gece)" stroke="#2A2040" strokeWidth={14} />
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx={190 + rnd(i + 2) * 210} cy={660 + rnd(i + 5) * 200} r={1.6 + rnd(i) * 1.6} fill="#FFF4DC" opacity={0.4 + 0.3 * Math.sin(W * (3 + (i % 3)) * t + i)} />
        ))}
        <circle cx={360} cy={700} r={26} fill="#FFF1C9" />
        <circle cx={350} cy={694} r={26} fill="#2A2F62" opacity={0.0} />
        <path d="M170 790 H420 M295 640 V940" stroke="#2A2040" strokeWidth={10} />
        <rect x={160} y={930} width={270} height={18} rx={6} fill="#2A2040" />
        {/* saksı */}
        <path d={`M200 930 l8 -40 h44 l8 40 z`} fill="#C4683E" stroke={INK} strokeWidth={3} />
        {[-30, -10, 12, 30].map((a, i) => (
          <path key={i} d={`M230 892 q${a * 0.6} -40 ${a} -${60 + (i % 2) * 14}`} stroke="#3E8E5A" strokeWidth={7} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(W * 2 * t + i) * 2} 230 892)`} />
        ))}
      </g>
    )}
    {/* üst dolaplar */}
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={500 + i * 150} y={600} width={140} height={250} rx={10} fill={dolap} stroke="#2E2650" strokeWidth={5} />
        <rect x={500 + i * 150 + (i % 2 ? 18 : 108)} y={790} width={14} height={40} rx={6} fill="#D9C9F2" />
      </g>
    ))}
    {/* sarkan lamba (yavaş salınım) */}
    <g transform={`rotate(${Math.sin(W * 2 * t) * 1.2} 470 380)`}>
      <path d="M470 380 V600" stroke="#1C1730" strokeWidth={4} />
      <path d="M420 640 q50 -60 100 0 z" fill="#E9B44C" stroke={INK} strokeWidth={4} />
      <ellipse cx={470} cy={642} rx={50} ry={8} fill="#FFF4C9" />
    </g>
    <path d="M300 642 L640 642 L800 1500 L140 1500 Z" fill="url(#mf-lamba)" opacity={0.5 + Math.sin(W * 37 * t) * 0.03} />
    <Toz t={t} W={W} x0={330} x1={760} y0={680} y1={1380} />
    {/* zemin */}
    <rect x={-400} y={m.zemin} width={2000} height={700} fill="url(#mf-zemin)" />
    {Array.from({ length: 16 }, (_, i) => (
      <path key={i} d={`M${-400 + i * 130} ${m.zemin} l${-60 + i * 8} 700`} stroke="#2E1E18" strokeWidth={3} opacity={0.5} />
    ))}
  </g>
);

/** Işıkta süzülen toz zerreleri (döngüye uygun: W'nin katları). ates: ateş böceği gibi parlar. */
export const Toz: React.FC<{ t: number; W: number; x0: number; x1: number; y0: number; y1: number; n?: number; ates?: boolean }> = ({ t, W, x0, x1, y0, y1, n = 26, ates = false }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const k = 1 + (i % 3);
      const u = (rnd(i + 1.7) + (k * W * t) / (2 * Math.PI) * (ates ? 1 : -1)) % 1;
      const uu = u < 0 ? u + 1 : u;
      const x = x0 + rnd(i + 3.3) * (x1 - x0) + Math.sin(W * (4 + (i % 5)) * t + i) * 18;
      const y = y1 - uu * (y1 - y0);
      const o = Math.sin(uu * Math.PI) * (ates ? 0.5 + 0.5 * Math.sin(W * (19 + i % 7) * t + i) : 0.55);
      return <circle key={i} cx={x} cy={y} r={ates ? 3.2 : 1.4 + rnd(i) * 1.4} fill={ates ? '#E9FF8A' : '#FFF1C9'} opacity={o} />;
    })}
  </g>
);

/** Tezgah: üst tabla + alt dolap kapakları. Çizgi'nin önünde değil arkasında çizilir. */
export const Tezgah: React.FC<{ m: Mutfak; renk?: string }> = ({ m, renk = '#7A6AA8' }) => (
  <g>
    <rect x={m.tezgahX0} y={m.tezgahY + 18} width={m.tezgahX1 - m.tezgahX0} height={m.zemin - m.tezgahY - 18} fill={renk} stroke="#2E2650" strokeWidth={5} />
    {Array.from({ length: Math.floor((m.tezgahX1 - m.tezgahX0) / 130) }, (_, i) => (
      <g key={i}>
        <rect x={m.tezgahX0 + 10 + i * 130} y={m.tezgahY + 34} width={118} height={m.zemin - m.tezgahY - 60} rx={8} fill="none" stroke="#2E2650" strokeWidth={4} />
        <rect x={m.tezgahX0 + 10 + i * 130 + 50} y={m.tezgahY + 50} width={18} height={10} rx={4} fill="#D9C9F2" />
      </g>
    ))}
    <rect x={m.tezgahX0 - 12} y={m.tezgahY} width={m.tezgahX1 - m.tezgahX0 + 24} height={22} rx={6} fill="#E8DCC8" stroke={INK} strokeWidth={5} />
  </g>
);
