/**
 * S-48 (sessiz) v2: havuza düşen telefon. Pirinç suyu çekmez, silika jel çeker. Konuşma YOK.
 * Kaynak: Apple destek sayfası (Şubat 2024): ıslak iPhone'u pirince koymayın, küçük pirinç parçaları telefona zarar verebilir;
 * konnektör aşağı bakacak şekilde avuca hafifçe vurun, kuru ve hava alan bir yerde bırakın.
 * Arka planlar: mevcut Nano Banana çizimleri b16 banyo, b07 mutfak, b08 masa, b09 yatak odası penceresi.
 * DÖNGÜ: son çekim banyo sahnesinin T=-3.8..0 aralığı, ilk çekim T=0..3.4. Aynı fonksiyon, kesintisiz zaman: ek yeri görünmez.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { fontDuz } from '../../fonts';
import { clamp, INK } from '../../kit';
import { Cizgi, CizgiProps, FPS, HEAD, HOOD, pop } from '../ortak';
import { Carpi, Kronometre, Onay, rnd } from '../parca';
import { Arka, Duz, Panel, Sahne } from '../yb/ortak-yb';

export const S48_SURE = 28.0;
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
const PIRINC = Array.from({ length: 90 }, (_, i) => ({ x: (rnd(i + 0.3) - 0.5) * 2, y: rnd(i + 7.1), r: rnd(i + 2.2) * 180 }));
const KaseArka: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={250} ry={62} fill="#E9DCC0" stroke={INK} strokeWidth={10} />
    <ellipse cx={0} cy={-10} rx={200} ry={70} fill="#F6EBCF" />
  </g>
);
const KaseOn: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* ön tepe: telefonun alt kısmını örter */}
    <path d="M-235 0 Q-120 -60 0 -40 Q120 -60 235 0 Z" fill="#F6EBCF" />
    {PIRINC.map((p, i) => (
      <ellipse key={i} cx={p.x * 215} cy={-38 + p.y * 40 + Math.abs(p.x) * 10} rx={10} ry={5} fill="#FFF7E2" stroke="#C9B48A" strokeWidth={2.5} transform={`rotate(${p.r} ${p.x * 215} ${-38 + p.y * 40 + Math.abs(p.x) * 10})`} />
    ))}
    <path d="M-250 0 Q-240 200 0 210 Q240 200 250 0 Z" fill="#3E6FD6" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-200 60 Q0 100 200 60" stroke="#fff" strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
    <ellipse cx={-150} cy={90} rx={18} ry={44} fill="#fff" opacity={0.22} />
  </g>
);

/** Pirinç kavanozu. */
const Kavanoz: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-70} y={-150} width={140} height={34} rx={10} fill="#C1272D" stroke={INK} strokeWidth={8} />
    <rect x={-80} y={-118} width={160} height={200} rx={34} fill="#DDEBFF" fillOpacity={0.55} stroke={INK} strokeWidth={8} />
    <rect x={-68} y={-70} width={136} height={140} rx={26} fill="#F6EBCF" />
    {Array.from({ length: 22 }, (_, i) => (
      <ellipse key={i} cx={-55 + rnd(i + 1) * 110} cy={-60 + rnd(i + 5) * 120} rx={7} ry={3.5} fill="#FFF7E2" stroke="#C9B48A" strokeWidth={2} />
    ))}
    <rect x={-50} y={-20} width={100} height={44} rx={8} fill="#fff" stroke={INK} strokeWidth={5} />
    <text y={12} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={30} fill={INK}>RICE</text>
  </g>
);

/** Rüzgâr/hava akışı çizgileri. */
const Hava: React.FC<{ t: number; x0: number; y0: number; x1: number; y1: number; o?: number }> = ({ t, x0, y0, x1, y1, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: 6 }, (_, i) => {
      const u = (t * 0.7 + i / 6) % 1;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u + Math.sin(u * 6 + i) * 30 + (i - 2.5) * 40;
      return <path key={i} d={`M${cx - 120} ${cy} q60 -26 120 0 q40 18 70 0`} stroke="#E8F4FF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI) * 0.8} />;
    })}
  </g>
);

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

/** Çizgi'nin üstten inen kolu (yakın çekim): omuz ekranın dışında. */
const Kol: React.FC<{ x: number; y: number; elde?: React.ReactNode }> = ({ x, y, elde }) => (
  <g>
    <path d={`M${x + 260} -120 Q${x + 160} ${y - 300} ${x} ${y}`} stroke={INK} strokeWidth={108} fill="none" strokeLinecap="round" />
    <path d={`M${x + 260} -120 Q${x + 160} ${y - 300} ${x} ${y}`} stroke={HOOD} strokeWidth={90} fill="none" strokeLinecap="round" />
    {elde}
    <circle cx={x} cy={y} r={42} fill={HEAD} stroke={INK} strokeWidth={6} />
  </g>
);

/* ---------------- havuz başı (geniş plan) ---------------- */

// Yerleşim (arka plan buna göre çizilir / uyarlanır)
const L = { zemin: 1430, kenar: 600, su: 1510, dip: 1900, masaY: 1172, masaX0: 285, masaX1: 600, bardakX: 345, kutuX: 455 };
const BG_HAVUZ: string | null = null; // Nano Banana gelince '37' gibi

/** Geçici kodla çizilmiş havuz başı (Nano Banana gelene kadar). */
const HavuzArkaKod: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="hv-gok" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#22184A" />
        <stop offset="0.6" stopColor="#7A3A7A" />
        <stop offset="1" stopColor="#FF7A4A" />
      </linearGradient>
      <linearGradient id="hv-su" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3FC6E8" />
        <stop offset="1" stopColor="#0E3A7A" />
      </linearGradient>
    </defs>
    <rect x={-100} y={-100} width={1300} height={L.zemin + 100} fill="url(#hv-gok)" />
    <circle cx={800} cy={1080} r={120} fill="#FFC46B" opacity={0.85} />
    <rect x={-100} y={1180} width={1300} height={260} fill="#2E1F4F" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <path key={i} d={`M${-40 + i * 180} 1190 q30 -260 -60 -420 M${-40 + i * 180} 1190 q-40 -200 40 -330`} stroke="#1B3A2E" strokeWidth={14} fill="none" opacity={0.7} />
    ))}
    <rect x={-100} y={L.zemin} width={L.kenar + 100} height={600} fill="#E9C9A6" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M${i * 110} ${L.zemin} v600`} stroke="#C9A684" strokeWidth={4} />
    ))}
    <rect x={L.kenar - 30} y={L.zemin - 14} width={540} height={30} rx={10} fill="#F6EBCF" />
    <rect x={L.kenar} y={L.su} width={600} height={500} fill="url(#hv-su)" />
    <rect x={L.kenar} y={L.zemin + 16} width={600} height={L.su - L.zemin - 16} fill="#BFE3F0" opacity={0.5} />
    <rect x={L.kenar - 10} y={L.zemin} width={20} height={600} fill="#9FB8C8" />
  </g>
);

const HavuzArka: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {BG_HAVUZ ? <Arka b={BG_HAVUZ} /> : <HavuzArkaKod />}
    {/* su yüzeyi dalgası */}
    <path d={`M${L.kenar} ${L.su} ${Array.from({ length: 13 }, (_, i) => `L${L.kenar + i * 40} ${L.su + Math.sin(t * 3 + i * 0.9) * 5}`).join(' ')} L1200 ${L.su}`} stroke="#E8FBFF" strokeWidth={6} fill="none" opacity={0.8} />
  </g>
);

/** Masa (yan görünüş). */
const Masa: React.FC = () => (
  <g>
    <rect x={L.masaX0 + 30} y={L.masaY + 20} width={18} height={L.zemin - L.masaY - 20} fill="#5A3A2A" />
    <rect x={L.masaX1 - 50} y={L.masaY + 20} width={18} height={L.zemin - L.masaY - 20} fill="#5A3A2A" />
    <rect x={L.masaX0} y={L.masaY} width={L.masaX1 - L.masaX0} height={26} rx={8} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
  </g>
);

/** Yatan telefon (yandan ince levha). */
const TelYan: React.FC<{ x: number; y: number; r?: number; s?: number; isik?: boolean }> = ({ x, y, r = 0, s = 1, isik = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-70} y={-11} width={140} height={22} rx={9} fill="#2A3150" stroke={INK} strokeWidth={5} />
    <rect x={-60} y={-11} width={120} height={5} rx={2} fill={isik ? '#7A8CFF' : '#05060C'} />
  </g>
);

/** Pirinç dolu bardak (yan). doluluk görüntüsü + içine gömülen telefon için ön katman. */
const BARDAK = { w: 110, h: 170 };
const BardakArka: React.FC = () => (
  <g transform={`translate(${L.bardakX} ${L.masaY})`}>
    <rect x={-BARDAK.w / 2} y={-BARDAK.h} width={BARDAK.w} height={BARDAK.h} rx={14} fill="#DDEBFF" fillOpacity={0.35} stroke={INK} strokeWidth={6} />
  </g>
);
const BardakOn: React.FC = () => (
  <g transform={`translate(${L.bardakX} ${L.masaY})`}>
    <rect x={-BARDAK.w / 2 + 8} y={-BARDAK.h + 30} width={BARDAK.w - 16} height={BARDAK.h - 38} rx={8} fill="#F6EBCF" />
    {Array.from({ length: 26 }, (_, i) => (
      <ellipse key={i} cx={-40 + rnd(i + 1) * 80} cy={-BARDAK.h + 40 + rnd(i + 4) * 120} rx={7} ry={3.5} fill="#FFF7E2" stroke="#C9B48A" strokeWidth={2} />
    ))}
    <rect x={-BARDAK.w / 2} y={-BARDAK.h} width={BARDAK.w} height={BARDAK.h} rx={14} fill="none" stroke={INK} strokeWidth={6} />
    <rect x={-BARDAK.w / 2 + 12} y={-BARDAK.h + 14} width={12} height={BARDAK.h - 30} rx={6} fill="#fff" opacity={0.35} />
  </g>
);

/** Silika jel kutusu (yan). */
const KUTU = { w: 112, h: 80 };
const KutuArka: React.FC = () => (
  <g transform={`translate(${L.kutuX} ${L.masaY})`}>
    <rect x={-KUTU.w / 2} y={-KUTU.h} width={KUTU.w} height={KUTU.h} rx={10} fill="#BFE6FF" fillOpacity={0.3} stroke={INK} strokeWidth={6} />
  </g>
);
const KutuOn: React.FC = () => (
  <g transform={`translate(${L.kutuX} ${L.masaY})`}>
    {[-36, -12, 12, 36].map((x, i) => (
      <rect key={i} x={x - 12} y={-KUTU.h + 22 + (i % 2) * 8} width={24} height={44} rx={5} fill="#F7F7F2" stroke={INK} strokeWidth={3} transform={`rotate(${(i - 1.5) * 12} ${x} ${-KUTU.h + 44})`} />
    ))}
    <rect x={-KUTU.w / 2} y={-KUTU.h} width={KUTU.w} height={KUTU.h} rx={10} fill="none" stroke={INK} strokeWidth={6} />
    <text x={0} y={-KUTU.h - 14} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={24} fill="#FFF4DC" stroke={INK} strokeWidth={5} paintOrder="stroke">SILICA GEL</text>
  </g>
);

/** Kabarcıklar (su altı). */
const Kabarcik: React.FC<{ x: number; y: number; t: number; o?: number }> = ({ x, y, t, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: 8 }, (_, i) => {
      const u = (t * 1.3 + i / 8) % 1;
      return <circle key={i} cx={x + Math.sin(i * 2.1 + t * 4) * 18} cy={y - u * (y - L.su)} r={5 + (i % 3) * 3} fill="none" stroke="#E8FBFF" strokeWidth={3} opacity={1 - u} />;
    })}
  </g>
);

/* Zaman çizelgesi: 28 sn döngü. Geniş plan: 0-6.5, 11.5-14.5, 20-28. Yakın: 6.5-11.5 pirinç, 14.5-20 silika. */
const KENAR_X = L.masaX1 - 34; // telefonun bırakıldığı yer (masa ucu)

/** Telefonun geniş plandaki durumu. */
type TelDurum = { yer: 'masa' | 'dus' | 'su' | 'el' | 'bardak' | 'kutu'; x?: number; y?: number; r?: number };
const telDurum = (t0: number): TelDurum => {
  const t = t0 >= 26.0 ? t0 - 28 : t0; // döngü: -2..0 kayma
  if (t < 0) {
    // masa ucunda yavaşça kayar
    const k = lin(t, -2.0, 0);
    return { yer: "masa", x: KENAR_X + 30 * k * k, y: L.masaY - 15, r: 6 * k * k * k };
  }
  if (t < 0.62) {
    // devrilip düşer
    const k = t / 0.62;
    const x = KENAR_X + 30 + 60 * k;
    const y = L.masaY - 11 + (L.su - L.masaY + 11) * k * k;
    return { yer: 'dus', x, y, r: 6 + 300 * k };
  }
  if (t < 1.9) {
    const k = io(lin(t, 0.62, 1.6));
    return { yer: 'su', x: 660 + 20 * k, y: L.su + 18 + 22 * k, r: 306 + 54 * k };
  }
  if (t < 4.9) return { yer: 'el' };
  if (t < 12.0) {
    const k = io(lin(t, 4.9, 5.4));
    return { yer: 'bardak', x: L.bardakX, y: L.masaY - BARDAK.h - 70 + 150 * k };
  }
  if (t < 13.6) return { yer: 'el' };
  if (t < 22.4) {
    const k = io(lin(t, 13.6, 14.1));
    return { yer: 'kutu', x: L.kutuX, y: L.masaY - KUTU.h - 50 + 70 * k };
  }
  return { yer: 'el' };
};

const CZ_S = 0.95;
/** Çizgi'nin geniş plandaki pozu. */
const cizgiPoz = (t0: number): Partial<CizgiProps> & { x: number; y: number; elTel?: Ekran; islak?: boolean } => {
  const t = t0 >= 27.0 ? t0 - 28 : t0;
  const yurur = (a: number, b: number, x0: number, x1: number, hz = 1.8) => {
    const k = io(lin(t, a, b));
    const w = adim(t, hz, 22);
    return { x: x0 + (x1 - x0) * k, y: L.zemin + (t > a && t < b ? w.zipla : 0), bacak: t > a && t < b ? w.bacak : 0 };
  };
  if (t < 0.55) {
    // -1..0.55: solda durur, telefon kayarken habersiz
    return { x: 30, y: L.zemin, goz: t > 0.25 ? 'sok' : 'acik', agiz: t > 0.25 ? 'o' : 'gulus', kas: t > 0.25 ? 'kalkik' : 'duz', bakis: [1, 0], kolSol: [12, 10], kolSag: [12, 10] };
  }
  if (t < 1.4) {
    const w = yurur(0.55, 1.4, 30, 490, 2.8);
    return { ...w, goz: 'sok', agiz: 'acik', kas: 'kalkik', egim: 14, kolSol: [50 - w.bacak, 60], kolSag: [50 + w.bacak, 60], bakis: [1, 0.3] };
  }
  if (t < 2.4) {
    // eğilip suya uzanır
    const k = io(lin(t, 1.4, 1.8)) * (1 - io(lin(t, 2.05, 2.4)));
    const otur = t > 1.45 && t < 2.3;
    return { x: 490, y: L.zemin, oturan: otur, goz: 'sikis', agiz: 'duz', kas: 'catik', egim: 60 * k, kolSag: [20 + 42 * k, 0], kolSol: [30, 30], bakis: [1, 1], elTel: t > 2.0 ? 'bozuk' : undefined, islak: true };
  }
  if (t < 3.6) {
    return { x: 490, y: L.zemin, goz: 'sok', agiz: 'eksi', kas: 'uzgun', kolSag: [kf(t, [[2.4, 40], [2.8, 135]]), 40], kolSol: [20, 30], bakis: [0.8, -0.6], elTel: 'bozuk', islak: true };
  }
  if (t < 4.6) {
    const w = yurur(3.6, 4.6, 490, 255, 1.8);
    return { ...w, goz: 'acik', agiz: 'duz', kolSag: [60, 60], kolSol: [20 + w.bacak, 10], bakis: [1, 0], elTel: 'bozuk', islak: true };
  }
  if (t < 6.5) {
    const k = io(lin(t, 4.6, 4.9)) * (1 - io(lin(t, 5.4, 5.8)));
    return { x: 255, y: L.zemin, goz: t > 5.6 ? 'mutlu' : 'acik', agiz: t > 5.6 ? 'sirit' : 'duz', kolSag: [60 + 40 * k, 60 - 40 * k], kolSol: [20, 10], bakis: [1, 0.6], elTel: t < 4.9 ? 'bozuk' : undefined, islak: true };
  }
  if (t < 14.5) {
    // 11.5-14.5: bardaktan çıkarır, bakar, kutuya koyar
    if (t < 12.0) return { x: 255, y: L.zemin, goz: 'acik', agiz: 'duz', kolSag: [kf(t, [[11.5, 60], [11.8, 100], [12.0, 120]]), 20], kolSol: [20, 10], bakis: [1, 0.6] };
    if (t < 13.0) return { x: 255, y: L.zemin, goz: 'sok', agiz: 'eksi', kas: 'uzgun', kolSag: [170, 40], kolSol: [20, 10], bas: Math.sin(t * 14) * 8, bakis: [0.8, -0.6], elTel: 'bozuk', islak: true };
    const w = yurur(13.0, 13.4, 255, 350, 2);
    const k = io(lin(t, 13.4, 13.7));
    return { ...w, goz: 'acik', agiz: 'duz', kas: 'kalkik', kolSag: [170 - 60 * k, 40 + 20 * k], kolSol: [20, 10], bakis: [1, 0.6], elTel: t < 13.6 ? 'bozuk' : undefined, islak: true };
  }
  // 20-27: sevinç, telefonu alır, masa ucuna koyar, sola yürür
  if (t < 22.2) {
    const z = t > 20.4 && t < 21.8 ? -Math.abs(Math.sin((t - 20.4) * Math.PI * 2)) * 80 : 0;
    return { x: 350, y: L.zemin + z, goz: 'mutlu', agiz: 'kocaman', kolSol: [t > 20.4 ? 160 : 20, 10], kolSag: [t > 20.4 ? 160 : 20, 10], bakis: [1, 0.6] };
  }
  if (t < 24.0) {
    const k = io(lin(t, 22.2, 22.5));
    return { x: 350, y: L.zemin, goz: 'mutlu', agiz: 'gulus', kolSag: [kf(t, [[22.2, 60], [22.5, 70], [22.9, 60]]), 70], kolSol: [12, 10], bakis: [0.6, 0.4], bas: 8, elTel: t > 22.4 ? 'acik' : undefined, egim: 10 * k * (1 - lin(t, 22.5, 22.9)) };
  }
  if (t < 25.0) {
    const w = yurur(24.0, 25.0, 350, 460, 1.6);
    return { ...w, goz: 'mutlu', agiz: 'gulus', kolSag: [60, 75], kolSol: [12, 10], bakis: [0.6, 0.4], bas: 8, elTel: 'acik' };
  }
  if (t < 26.0) {
    const k = io(lin(t, 25.2, 25.8));
    return { x: 460, y: L.zemin, goz: 'acik', agiz: 'gulus', kolSag: [60 + 40 * k, 75 - 55 * k], kolSol: [12, 10], bakis: [1, 0.5], elTel: t < 25.85 ? 'acik' : undefined };
  }
  // 26-27 (ve -1..0 aralığı yukarıda): sola yürür
  const w = yurur(26.0, 27.0, 460, 30, 1.8);
  return { ...w, goz: 'mutlu', agiz: 'gulus', kolSag: [12 + w.bacak, 10], kolSol: [12 - w.bacak, 10], bakis: [-1, 0] };
};

const Genis: React.FC<{ t: number }> = ({ t }) => {
  const d = telDurum(t);
  const p = cizgiPoz(t);
  const tt = t >= 26 ? t - 28 : t;
  const ekranAcik = t > 20.0 && t < 22.4;
  return (
    <Sahne zoom={[1.6, 1.6]} origin={[480, 1290]} vignette={0.55}>
      <TelDefs />
      <HavuzArka t={t} />
      <Cizgi
        {...(p as CizgiProps)}
        s={CZ_S}
        elSag={p.elTel ? <Tel x={0} y={-50} s={0.5} r={-10} ekran={p.elTel} t={t} islak={p.islak} /> : undefined}
      />
      {p.elTel && p.islak && <Damlama x={p.x + 90} y={L.zemin - 380} t={t} n={3} boy={220} s={0.7} />}
      <Masa />
      <BardakArka />
      <KutuArka />
      {d.yer === 'bardak' && <g clipPath="url(#bardak-ici)"><Tel x={d.x} y={d.y} s={0.3} ekran="kara" /></g>}
      {d.yer === 'kutu' && <Tel x={d.x} y={d.y} s={0.26} r={90} ekran={ekranAcik ? 'onay' : 'kara'} />}
      <defs>
        <clipPath id="bardak-ici">
          <rect x={L.bardakX - 200} y={0} width={400} height={L.masaY - BARDAK.h + 30} />
        </clipPath>
      </defs>
      <BardakOn />
      <KutuOn />
      {ekranAcik && <circle cx={L.kutuX} cy={L.masaY - 60} r={90} fill="#7CFFA8" opacity={0.3 * pop(t, 20.0)} />}
      {(d.yer === 'masa' || d.yer === 'dus') && <TelYan x={d.x!} y={d.y!} r={d.r} s={0.85} />}
      {d.yer === 'su' && (
        <g>
          <TelYan x={d.x!} y={d.y!} r={d.r} s={0.85} isik={false} />
          <Kabarcik x={d.x!} y={d.y!} t={t} />
        </g>
      )}
      <Sicrama x={660} y={L.su} t={tt} ts={0.62} n={22} />
      {t > 20.0 && t < 21.6 && (
        <Duz>
          <g transform={`translate(${L.kutuX} ${L.masaY - 260}) scale(${pop(t, 20.1) * 0.6})`}>
            <Onay x={0} y={0} />
          </g>
        </Duz>
      )}
    </Sahne>
  );
};

/* ---------------- yakın planlar (kamera yaklaşır) ---------------- */

const Nem: React.FC<{ u: number; x0: number; y0: number; x1: number; y1: number; o: number; i: number; geri?: boolean }> = ({ u, x0, y0, x1, y1, o, i, geri }) => {
  const k = (u * 0.9 + i * 0.27) % 1;
  const kk = geri ? Math.sin(k * Math.PI) * 0.45 : k;
  const x = x0 + (x1 - x0) * kk;
  const y = y0 + (y1 - y0) * kk;
  return <path d={`M${x - 26} ${y} q13 -16 26 0 q13 16 26 0`} stroke="#8FD3FF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={o * Math.sin(k * Math.PI)} />;
};

const YakinPirinc: React.FC<{ u: number }> = ({ u }) => {
  const saat = lin(u, 0.4, 3.6);
  const yaklas = io(lin(u, 0, 0.5));
  return (
    <Sahne zoom={[1, 1.04]} vignette={0.7}>
      <TelDefs />
      {BG_HAVUZ ? <Arka b={BG_HAVUZ} karart={0.45} bulanik /> : <g filter="url(#s-blur)"><HavuzArkaKod /></g>}
      <rect x={-200} y={-200} width={1480} height={2320} fill="#05060C" opacity={0.35} />
      <Duz>
        <g transform={`translate(540 1120) scale(${0.85 + 0.15 * yaklas})`}>
          {/* büyük bardak */}
          <rect x={-300} y={-560} width={600} height={900} rx={50} fill="#DDEBFF" fillOpacity={0.25} stroke={INK} strokeWidth={14} />
          <Tel x={0} y={-140} s={1.05} r={-4} ekran="kara" islak />
          {/* telefonun içindeki damlalar (büyüteç) */}
          {[[-50, -260], [40, -120], [-30, 10], [60, 120]].map(([x, y], i) => (
            <Dr key={i} x={x} y={y + Math.sin(u * 3 + i) * 3} s={2.2 - saat * 0.25} />
          ))}
          {/* pirinç: telefonun alt yarısını örter */}
          <rect x={-282} y={-60} width={564} height={384} rx={36} fill="#F6EBCF" />
          {Array.from({ length: 70 }, (_, i) => (
            <ellipse key={i} cx={-260 + rnd(i + 1) * 520} cy={-40 + rnd(i + 3) * 350} rx={22} ry={10} fill="#FFF7E2" stroke="#C9B48A" strokeWidth={4} transform={`rotate(${rnd(i + 8) * 180} ${-260 + rnd(i + 1) * 520} ${-40 + rnd(i + 3) * 350})`} />
          ))}
          {/* nem pirince gidemez: kısa gidip geri döner */}
          {[0, 1, 2, 3].map((i) => (
            <Nem key={i} u={u} i={i} x0={-60 + i * 40} y0={-200 + i * 50} x1={-200 + i * 120} y1={60} o={0.9} geri />
          ))}
          <rect x={-300} y={-560} width={600} height={900} rx={50} fill="none" stroke={INK} strokeWidth={14} />
          <rect x={-260} y={-520} width={26} height={820} rx={13} fill="#fff" opacity={0.25} />
        </g>
        <g opacity={lin(u, 0.4, 0.6) * (1 - lin(u, 3.8, 4.0))}>
          <Kronometre x={830} y={700} s={0.36} v={`${Math.round(saat * 24)}h`} a={saat * 720} />
        </g>
        {u > 3.9 && (
          <g transform={`translate(830 760) scale(${pop(u, 3.9) * 0.7})`}>
            <Carpi x={0} y={0} />
          </g>
        )}
      </Duz>
    </Sahne>
  );
};

const YakinSilika: React.FC<{ u: number }> = ({ u }) => {
  const kuru = lin(u, 0.6, 4.2);
  const yaklas = io(lin(u, 0, 0.5));
  return (
    <Sahne zoom={[1, 1.04]} vignette={0.7}>
      <TelDefs />
      {BG_HAVUZ ? <Arka b={BG_HAVUZ} karart={0.45} bulanik /> : <g filter="url(#s-blur)"><HavuzArkaKod /></g>}
      <rect x={-200} y={-200} width={1480} height={2320} fill="#05060C" opacity={0.35} />
      <Duz>
        <g transform={`translate(540 1120) scale(${0.85 + 0.15 * yaklas})`}>
          {/* kutu (üstten) */}
          <rect x={-420} y={-420} width={840} height={760} rx={60} fill="#BFE6FF" fillOpacity={0.22} stroke={INK} strokeWidth={14} />
          {/* paketler */}
          {[[-310, -270, -12], [310, -270, 10], [-320, 0, 6], [320, 0, -8], [-310, 240, 14], [310, 240, -10], [0, -340, 90], [0, 300, 90]].map(([x, y, r], i) => {
            const sis = 1 + kuru * 0.12;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${sis})`}>
                <rect x={-70} y={-90} width={140} height={180} rx={14} fill="#F7F7F2" stroke={INK} strokeWidth={6} />
                <text y={-40} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={24} fill={INK}>SILICA</text>
                <text y={-12} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={24} fill={INK}>GEL</text>
                {Array.from({ length: 9 }, (_, j) => (
                  <circle key={j} cx={-40 + (j % 3) * 40} cy={20 + Math.floor(j / 3) * 22} r={9} fill={kuru > (j + 1) / 10 ? '#3FCB6B' : '#FF9A3A'} stroke={INK} strokeWidth={2} />
                ))}
              </g>
            );
          })}
          <Tel x={0} y={-20} s={0.95} ekran={u > 4.4 ? 'onay' : 'kara'} />
          {[[-50, -150], [40, -30], [-30, 90], [60, 200]].map(([x, y], i) => (
            <Dr key={i} x={x} y={y - 20} s={2.2 * (1 - kuru)} o={1 - kuru} />
          ))}
          {/* nem paketlere akar */}
          {Array.from({ length: 8 }, (_, i) => {
            const hedef = [[-310, -270], [310, -270], [-320, 0], [320, 0], [-310, 240], [310, 240], [0, -340], [0, 300]][i];
            return <Nem key={i} u={u} i={i} x0={0} y0={-20} x1={hedef[0] * 0.85} y1={hedef[1] * 0.85} o={1 - lin(u, 4.0, 4.4)} />;
          })}
        </g>
        <g opacity={lin(u, 0.4, 0.6) * (1 - lin(u, 4.2, 4.4))}>
          <Kronometre x={860} y={560} s={0.32} v={`${Math.round(lin(u, 0.6, 4.2) * 24)}h`} a={lin(u, 0.6, 4.2) * 720} />
        </g>
        {u > 4.4 && (
          <g transform={`translate(540 520) scale(${pop(u, 4.4) * 0.7})`}>
            <Onay x={0} y={0} />
          </g>
        )}
      </Duz>
    </Sahne>
  );
};

/* ---------------- yazılar (küçük, okunur) ---------------- */

const YAZILAR: [number, number, string][] = [
  [-0.6, 2.2, 'Dropped your phone in water?'],
  [3.6, 6.5, "Everyone's first move: rice."],
  [6.5, 9.0, '24 hours in rice...'],
  [9.0, 11.5, 'Rice barely pulls water out.'],
  [11.5, 14.5, 'Try silica gel packets.'],
  [14.5, 17.6, 'Silica gel pulls the water out.'],
  [17.6, 20.0, 'Way better than rice.'],
  [20.0, 22.6, 'Phone saved!'],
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

/* ---------------- kurgu ---------------- */

const CEKIM: { a: number; b: number; C: React.FC<{ t: number }> }[] = [
  { a: 0, b: 6.5, C: ({ t }) => <Genis t={t} /> },
  { a: 6.5, b: 11.5, C: ({ t }) => <YakinPirinc u={t - 6.5} /> },
  { a: 11.5, b: 14.5, C: ({ t }) => <Genis t={t} /> },
  { a: 14.5, b: 20.0, C: ({ t }) => <YakinSilika u={t - 14.5} /> },
  { a: 20.0, b: S48_SURE, C: ({ t }) => <Genis t={t} /> },
];

const Cekim: React.FC<{ a: number; C: React.FC<{ t: number }> }> = ({ a, C }) => {
  const f = useCurrentFrame();
  return <C t={a + f / FPS} />;
};

export const S48: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {CEKIM.map((c, i) => (
        <Sequence key={i} from={Math.round(c.a * FPS)} durationInFrames={Math.round((c.b - c.a) * FPS)} name={`çekim ${i + 1}`}>
          <Cekim a={c.a} C={c.C} />
        </Sequence>
      ))}
      <Yazi t={t} />
    </AbsoluteFill>
  );
};
