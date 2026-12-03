/** S-39..S-47 için kodla çizilen küçük parçalar. */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { INK } from '../../kit';

/** Asansör düğmesi. ikon: 'kapat' (▶|◀) ya da 'ac' (◀|▶). bas: 0..1 basılma. */
export const Dugme: React.FC<{ x: number; y: number; s?: number; ikon?: 'kapat' | 'ac'; bas?: number; isik?: number }> = ({ x, y, s = 1, ikon = 'kapat', bas = 0, isik = 0 }) => {
  const k = ikon === 'kapat';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={120} fill="#8C93A8" stroke={INK} strokeWidth={12} />
      <circle r={96 - bas * 6} fill={isik > 0 ? `rgba(255,196,107,${0.5 + 0.5 * isik})` : '#C9D2E3'} stroke={INK} strokeWidth={8} />
      <g fill={INK}>
        {k ? (
          <>
            <path d="M-62 -36 L-14 0 L-62 36 Z" />
            <path d="M62 -36 L14 0 L62 36 Z" />
            <rect x={-4} y={-44} width={8} height={88} />
          </>
        ) : (
          <>
            <path d="M-14 -36 L-62 0 L-14 36 Z" />
            <path d="M14 -36 L62 0 L14 36 Z" />
            <rect x={-4} y={-44} width={8} height={88} />
          </>
        )}
      </g>
    </g>
  );
};

/** İtfaiye kaskı. */
export const Kask: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-170 40 q0 -190 170 -190 q170 0 170 190 z" fill="#E8434F" stroke={INK} strokeWidth={12} />
    <path d="M-230 40 h460 q0 40 -40 40 h-380 q-40 0 -40 -40 z" fill="#C1272D" stroke={INK} strokeWidth={12} />
    <path d="M0 -150 v190" stroke="#C1272D" strokeWidth={30} />
    <path d="M-60 -60 h120 v80 h-120 z" fill="#FFD54A" stroke={INK} strokeWidth={8} />
  </g>
);

/** Anahtar. */
export const Anahtar: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <circle r={60} fill="#FFD54A" stroke={INK} strokeWidth={10} />
    <circle r={22} fill="#0E1022" stroke={INK} strokeWidth={6} />
    <path d="M60 -16 h200 v32 h-40 v36 h-30 v-36 h-40 v28 h-30 v-28 h-60 z" fill="#FFD54A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
  </g>
);

/** Telefon; pil yüzdesi ve renk. */
export const Telefon: React.FC<{ x?: number; y?: number; s?: number; r?: number; yuzde?: string; renk?: string; kapali?: boolean }> = ({ x = 0, y = 0, s = 1, r = 0, yuzde = '20%', renk = '#FFD54A', kapali = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-110} y={-200} width={220} height={400} rx={34} fill="#1B2033" stroke={INK} strokeWidth={12} />
    <rect x={-92} y={-176} width={184} height={352} rx={20} fill={kapali ? '#05060C' : '#14183A'} />
    {!kapali && (
      <>
        <rect x={-50} y={-60} width={100} height={170} rx={14} fill="none" stroke="#F1E9D8" strokeWidth={10} />
        <rect x={-18} y={-78} width={36} height={18} rx={4} fill="#F1E9D8" />
        <rect x={-36} y={110 - 0.25 * 150} width={72} height={0.25 * 150 - 14} rx={6} fill={renk} />
        <text y={160} textAnchor="middle" fontFamily="Manrope Duz" fontWeight={800} fontSize={48} fill={renk}>
          {yuzde}
        </text>
      </>
    )}
  </g>
);

/** Yazıcı. kagit: 0..1 dışarı çıkan kâğıt; hata: kırmızı ışık. */
export const Yazici: React.FC<{ x: number; y: number; s?: number; kagit?: number; hata?: boolean }> = ({ x, y, s = 1, kagit = 0, hata = false }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-130} y={-260 + 120 * (1 - kagit)} width={260} height={140} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
      <rect x={-260} y={-160} width={520} height={240} rx={30} fill="#C9D2E3" stroke={INK} strokeWidth={12} />
      <rect x={-200} y={-110} width={400} height={30} rx={10} fill="#1B2033" />
      <rect x={-220} y={80} width={440} height={60} rx={14} fill="#AEB6CC" stroke={INK} strokeWidth={10} />
      <circle cx={190} cy={10} r={20} fill={hata ? (f % 16 < 9 ? '#FF4A3A' : '#5A1A1A') : '#3FCB6B'} stroke={INK} strokeWidth={6} />
    </g>
  );
};

/** Mürekkep kartuşu; dolu 0..1, cip etiketi. */
export const Kartus: React.FC<{ x: number; y: number; s?: number; dolu: number; cip?: string }> = ({ x, y, s = 1, dolu, cip }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-200} width={220} height={360} rx={24} fill="#F1E9D8" stroke={INK} strokeWidth={12} />
    <rect x={-80} y={-170 + 300 * (1 - dolu)} width={160} height={300 * dolu} rx={10} fill="#3A3FD6" />
    <rect x={-60} y={160} width={120} height={50} rx={8} fill="#3FCB6B" stroke={INK} strokeWidth={8} />
    {cip && (
      <text y={200} textAnchor="middle" fontFamily="Manrope Duz" fontWeight={800} fontSize={30} fill={INK}>
        {cip}
      </text>
    )}
  </g>
);

/** Router + yayılan dalgalar. kalabalik: komşu dalga sayısı. */
export const Router: React.FC<{ x: number; y: number; s?: number; renk?: string; dalga?: number }> = ({ x, y, s = 1, renk = '#FFD54A', dalga = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1, 2].map((i) => {
        const u = ((f / 30) * 0.9 + i / 3) % 1;
        return <circle key={i} r={60 + u * 320} fill="none" stroke={renk} strokeWidth={10} opacity={(1 - u) * dalga} />;
      })}
      <rect x={-150} y={-40} width={300} height={90} rx={20} fill="#1B2033" stroke={INK} strokeWidth={10} />
      <path d="M-100 -40 l-30 -110 M100 -40 l30 -110" stroke="#1B2033" strokeWidth={18} strokeLinecap="round" />
      {[-80, -30, 20, 70].map((cx, i) => (
        <circle key={cx} cx={cx} cy={6} r={10} fill={(f + i * 5) % 20 < 12 ? renk : '#333'} />
      ))}
    </g>
  );
};

/** Yükleme çarkı. */
export const Cark: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${f * 12})`}>
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={-10} y={-110} width={20} height={44} rx={10} fill="#F1E9D8" opacity={0.15 + (i / 10) * 0.85} transform={`rotate(${i * 36})`} />
      ))}
    </g>
  );
};

/** Tepsi yemek (uçak). */
export const Tepsi: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-120} width={600} height={240} rx={30} fill="#C9D2E3" stroke={INK} strokeWidth={10} />
    <rect x={-260} y={-90} width={300} height={180} rx={24} fill="#F1E9D8" stroke={INK} strokeWidth={8} />
    <ellipse cx={-160} cy={0} rx={70} ry={45} fill="#E9B95C" />
    <path d="M-60 -20 q40 -30 70 0 q-30 40 -70 0" fill="#7CD66A" />
    <rect x={80} y={-90} width={180} height={80} rx={14} fill="#FFD9A0" stroke={INK} strokeWidth={6} />
    <rect x={80} y={10} width={80} height={80} rx={14} fill="#F1E9D8" stroke={INK} strokeWidth={6} />
  </g>
);

/** Domates suyu bardağı. */
export const Domates: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-80 -140 L80 -140 L60 140 L-60 140 Z" fill="#E8434F" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-80 -140 L80 -140" stroke="#F1E9D8" strokeWidth={14} />
    <path d="M30 -200 l-20 120" stroke="#7CD66A" strokeWidth={14} strokeLinecap="round" />
    <ellipse cx={-30} cy={-60} rx={10} ry={40} fill="#fff" opacity={0.35} />
  </g>
);

/** Dil (tat alma). sonuk 0..1. */
export const Dil: React.FC<{ x: number; y: number; s?: number; sonuk?: number }> = ({ x, y, s = 1, sonuk = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-180 -120 q0 300 180 300 q180 0 180 -300 z" fill={`rgb(${Math.round(255 - sonuk * 90)},${Math.round(138 - sonuk * 20)},${Math.round(154 - sonuk * 10)})`} stroke={INK} strokeWidth={12} />
    <path d="M0 -110 v180" stroke={INK} strokeWidth={8} opacity={0.4} />
    {Array.from({ length: 14 }, (_, i) => (
      <circle key={i} cx={-120 + ((i * 53) % 240)} cy={-60 + ((i * 37) % 180)} r={8} fill="#fff" opacity={0.5 * (1 - sonuk)} />
    ))}
  </g>
);

/** Damla (su). */
export const Damla: React.FC<{ x: number; y: number; s?: number; renk?: string }> = ({ x, y, s = 1, renk = '#4AA8FF' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -120 C40 -60 90 -10 90 40 A90 90 0 0 1 -90 40 C-90 -10 -40 -60 0 -120 Z" fill={renk} stroke={INK} strokeWidth={10} />
    <ellipse cx={-30} cy={20} rx={16} ry={30} fill="#fff" opacity={0.5} />
  </g>
);

/** Böbrek çifti. renk: sağlıklı→solgun. */
export const Bobrek: React.FC<{ x: number; y: number; s?: number; solgun?: number }> = ({ x, y, s = 1, solgun = 0 }) => {
  const c = `rgb(${Math.round(180 - solgun * 60)},${Math.round(60 + solgun * 40)},${Math.round(70 + solgun * 60)})`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${k * 150} 0) scale(${k} 1)`}>
          <path d="M-60 -150 q-110 30 -100 150 q10 130 110 150 q60 10 70 -60 q-40 -90 0 -180 q-10 -70 -80 -60 z" fill={c} stroke={INK} strokeWidth={12} />
        </g>
      ))}
    </g>
  );
};

/** Beyin; sarhos: dönen yıldızlar. */
export const Beyin: React.FC<{ x: number; y: number; s?: number; donme?: number }> = ({ x, y, s = 1, donme = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f / 6) * 6 * donme})`}>
      <path d="M-200 0 q-20 -170 130 -180 q70 -60 150 0 q150 10 130 180 q20 150 -130 160 q-80 50 -150 0 q-150 -10 -130 -160 z" fill="#FF9EB5" stroke={INK} strokeWidth={12} />
      <path d="M0 -170 v330 M-140 -60 q60 30 0 80 M140 -60 q-60 30 0 80 M-100 80 q50 -20 70 30 M100 80 q-50 -20 -70 30" stroke="#D86A8A" strokeWidth={10} fill="none" strokeLinecap="round" />
      {donme > 0 &&
        [0, 1, 2].map((i) => {
          const a = f / 8 + (i * Math.PI * 2) / 3;
          return <path key={i} transform={`translate(${Math.cos(a) * 260} ${-200 + Math.sin(a) * 50})`} d="M0 -30 L9 -9 L30 0 L9 9 L0 30 L-9 9 L-30 0 L-9 -9 Z" fill="#FFD54A" stroke={INK} strokeWidth={5} />;
        })}
    </g>
  );
};

/** Basit sayaç/saat rozeti için büyük yazı kartı. */
export const Rozet: React.FC<{ x: number; y: number; t: string; renk?: string; s?: number }> = ({ x, y, t, renk = '#FFD54A', s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-62} width={340} height={124} rx={62} fill="#0E1022" stroke={renk} strokeWidth={8} />
    <text y={26} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={70} fill={renk}>
      {t}
    </text>
  </g>
);
