/** Komedi parçaları (Üçler 8 Ara 2026): arkası dönük Çizgi + dev popo. Sıradaki Reels'lerde kullanılır.
 * v2 (Üçler "popo daha animatik, Çizgi daha 3D, dönerken kağıt gibi"): gölgeli/hacimli çizim, iki yanak ayrı yaylı titreşir,
 * dönüşte kağıt gibi incelmek yerine yarım profilden (don) geçilir.
 */
import React from 'react';
import { HEAD, HOOD, HOOD_D, JEANS } from '../ortak';
import { lin } from './kit';

/** Yay benzeri sönümlü titreşim: darbe anlarından sonra. */
const yay = (t: number, vurus: [number, number][], faz: number) => {
  let j = 0;
  for (const [ti, A] of vurus) {
    const d = t - ti;
    if (d > 0 && d < 2) j += A * Math.exp(-d * 5.5) * Math.sin(d * 27 - faz);
  }
  return j;
};

/**
 * Arkası dönük Çizgi. Yerel: ayak hizası (0,0). Yüzün baktığı taraf yerel -x (uzanan kol da o tarafta).
 * el: uzanan kolun DÜNYA hedefi. don: 0 = tam arka, 1 = neredeyse profil (dönüş ara karesi).
 * kalca: genel popo ölçeği, sal: popo sallanma açısı, t: zaman (sn), vurus: [an, şiddet] darbeleri.
 */
export const CizgiArka: React.FC<{ x: number; y: number; s: number; sx: number; el: [number, number]; kalca: number; sal: number; don?: number; t?: number; vurus?: [number, number][] }> = ({
  x, y, s, sx, el, kalca, sal, don = 0, t = 0, vurus = [],
}) => {
  const hipY = -250;
  const shY = hipY - 210;
  const headY = shY - 92;
  const yon = Math.sign(sx || 1);
  const ax = Math.max(0.05, Math.abs(sx));
  const lx = ((el[0] - x) / (s * ax)) * yon;
  const ly = (el[1] - y) / s;
  const omz: [number, number] = [-58 + 22 * don, shY + 14];
  const dirsek: [number, number] = [(omz[0] + lx) / 2 - 10, Math.max(omz[1], ly) + 40];
  // yanaklar: 0 = yüz tarafı (-x), 1 = sırt tarafı (+x). Dönerken ikisi de sırt tarafına kayar, öndeki küçülür.
  const yanak = [
    { cx: -70 + 112 * don, rx: 96 * (1 - 0.42 * don), ry: 92 * (1 - 0.08 * don), arka: don > 0.15 },
    { cx: 70 + 34 * don, rx: 96 * (1 + 0.06 * don), ry: 92, arka: false },
  ];
  const cy = hipY + 4;
  const iz = (k: number) => 0.018 * Math.sin(t * 2 * Math.PI * 0.9 + k * 1.3) + yay(t, vurus, k * 0.75) + 0.006 * sal * (k ? 1 : -1);
  const govdeW = 1 - 0.22 * don;
  const yuz = lin(don, 0.3, 0.75);
  const Yanak = ({ k }: { k: number }) => {
    const c = yanak[k];
    const j = iz(k);
    return (
      <g transform={`translate(${c.cx} ${cy - 8 * j}) scale(${1 + 0.55 * j} ${1 - j}) translate(${-c.cx} ${-cy})`}>
        <ellipse cx={c.cx} cy={cy} rx={c.rx} ry={c.ry} fill="url(#pp-yanak)" stroke="#0E1426" strokeWidth={3} />
        {/* parlama + alt gölge */}
        <ellipse cx={c.cx - c.rx * 0.32} cy={cy - c.ry * 0.42} rx={c.rx * 0.36} ry={c.ry * 0.2} fill="#9FB4E8" opacity={0.18} transform={`rotate(-20 ${c.cx - c.rx * 0.32} ${cy - c.ry * 0.42})`} />
        <path d={`M${c.cx - c.rx * 0.8} ${cy + c.ry * 0.45} Q${c.cx} ${cy + c.ry * 1.05} ${c.cx + c.rx * 0.8} ${cy + c.ry * 0.45}`} stroke="#0B1020" strokeWidth={10} fill="none" opacity={0.35} />
        {/* arka cep (yanağın eğrisine göre kayar) */}
        <path
          d={`M${c.cx - c.rx * 0.42} ${cy - c.ry * 0.48} h${c.rx * 0.74} l${-c.rx * 0.06} ${c.ry * 0.6} q${-c.rx * 0.31} ${c.ry * 0.18} ${-c.rx * 0.62} 0 z`}
          fill="#2E3B62"
          stroke="#5B6FA6"
          strokeWidth={4}
          strokeDasharray="10 7"
        />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`}>
      <defs>
        <radialGradient id="pp-yanak" cx="0.36" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#4A5E96" />
          <stop offset="0.55" stopColor={JEANS} />
          <stop offset="1" stopColor="#121931" />
        </radialGradient>
        <linearGradient id="pp-sirt" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#FFD84A" />
          <stop offset="0.6" stopColor={HOOD} />
          <stop offset="1" stopColor={HOOD_D} />
        </linearGradient>
        <radialGradient id="pp-bas" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#36405F" />
          <stop offset="0.7" stopColor={HEAD} />
          <stop offset="1" stopColor="#0C0F1A" />
        </radialGradient>
      </defs>
      <ellipse cx={20 * don} cy={6} rx={175} ry={22} fill="#000" opacity={0.35} />
      <g filter="url(#s-rim)">
        {/* bacaklar */}
        {[-1, 1].map((k) => (
          <g key={k}>
            <path d={`M${k * 34 + 14 * don} ${hipY + 40} L${k * (36 - 10 * don)} -14`} stroke={JEANS} strokeWidth={42} strokeLinecap="round" />
            <path d={`M${k * 34 + 14 * don + 12} ${hipY + 70} L${k * (36 - 10 * don) + 12} -24`} stroke="#121931" strokeWidth={10} strokeLinecap="round" opacity={0.45} />
            <ellipse cx={k * 38 - 18 * don} cy={-8} rx={30 + 14 * don} ry={13} fill="#11131C" />
          </g>
        ))}
        {/* popo altında bacaklara düşen gölge */}
        <ellipse cx={20 * don} cy={hipY + 96} rx={120} ry={20} fill="#05070F" opacity={0.45} />
        {/* DEV POPO */}
        <g transform={`rotate(${sal} 0 ${hipY - 40}) translate(0 ${cy}) scale(${kalca} ${kalca}) translate(0 ${-cy})`}>
          {yanak[0].arka && <Yanak k={0} />}
          <Yanak k={1} />
          {!yanak[0].arka && <Yanak k={0} />}
          <path d={`M${40 * don} ${hipY - 70} q-6 70 0 150`} stroke="#0B1020" strokeWidth={7} fill="none" strokeLinecap="round" opacity={1 - 0.7 * don} />
        </g>
        {/* kapüşonlu sırt */}
        <g transform={`translate(${-12 * don} 0) scale(${govdeW} 1)`}>
          <path d={`M-62 ${shY + 30} q0 -42 40 -42 h44 q40 0 40 42 L66 ${hipY - 56} q0 18 -18 18 h-96 q-18 0 -18 -18 Z`} fill="url(#pp-sirt)" />
          <path d={`M-60 ${hipY - 46} h120`} stroke={HOOD_D} strokeWidth={14} opacity={0.6} />
          <path d={`M${-40 * don} ${shY + 10} v${hipY - shY - 70}`} stroke={HOOD_D} strokeWidth={4} opacity={0.5} />
          <path d={`M30 ${shY + 40} q20 60 12 ${hipY - shY - 110}`} stroke="#B8860B" strokeWidth={10} fill="none" opacity={0.25} strokeLinecap="round" />
        </g>
        {/* sırttaki kapüşon + baş */}
        <ellipse cx={14 * don} cy={shY + 6} rx={80 - 14 * don} ry={46} fill={HOOD_D} />
        <ellipse cx={14 * don} cy={shY - 2} rx={70 - 14 * don} ry={36} fill={HOOD} />
        <circle cx={0} cy={headY} r={74} fill="url(#pp-bas)" />
        {/* yarım profilde yüz kenarı görünür */}
        {yuz > 0.01 && (
          <g opacity={yuz}>
            <path d={`M${-74} ${headY - 30} A74 74 0 0 0 ${-74} ${headY + 30}`} stroke={HOOD} strokeWidth={16} fill="none" />
            {[-28, 28].map((e) => {
              const ex = e - 74 * (1 - don) - 6;
              return ex > -66 ? <ellipse key={e} cx={ex} cy={headY + 4} rx={12 * (0.5 + 0.5 * don)} ry={17} fill="#fff" /> : null;
            })}
          </g>
        )}
        {/* sağ (serbest) kol: popo yüzünden dışa açık */}
        <path d={`M${58 - 20 * don} ${shY + 14} L${128 - 30 * don} ${shY + 110} L${150 - 34 * don} ${shY + 200}`} stroke="url(#pp-sirt)" strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={150 - 34 * don} cy={shY + 200} r={17} fill={HEAD} />
        {/* uzanan kol */}
        <path d={`M${omz[0]} ${omz[1]} L${dirsek[0]} ${dirsek[1]} L${lx} ${ly}`} stroke={HOOD} strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={lx} cy={ly} r={17} fill={HEAD} />
      </g>
      {/* dönüş hız çizgileri */}
      {don > 0.02 && don < 0.98 &&
        [shY + 60, hipY - 10, hipY + 70].map((yy, i) => (
          <path key={i} d={`M${120 + i * 10} ${yy - 30} q40 30 0 60`} stroke="#FFF4DC" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7 * Math.sin(Math.PI * don)} />
        ))}
    </g>
  );
};

export const ARKA_S50: [number, number, boolean, number?][] = [[6.55, 7.7, false], [14.75, 15.85, true], [-1.3, -0.25, false]];

/**
 * Arka görünüm pencereleri: [a, b, salla, g]. a çevresinde g sürede dönüş: önce yan görünüm 1 -> 0.72 daralır,
 * sonra arka görünüm yarım profilden (don=1) tam arkaya (don=0) açılır. b'de tersi.
 */
export const arkaOlcek = (tt: number, ARKA: [number, number, boolean, number?][]) => {
  let yan = 1;
  let arka = 0;
  let don = 0;
  let a0 = 0;
  let sal = false;
  const ESIK = 0.3;
  for (const [a, b, s, g0 = 0.1] of ARKA) {
    const g = g0 * 2.4;
    const u = lin(tt, a - g / 2, a + g / 2);
    const v = lin(tt, b - g / 2, b + g / 2);
    if (u <= 0 || v >= 1) continue;
    sal = s;
    a0 = a;
    if (u < ESIK) {
      yan = 1 - 0.28 * (u / ESIK);
      continue;
    }
    if (v > 1 - ESIK) {
      yan = 0.72 + 0.28 * ((v - (1 - ESIK)) / ESIK);
      continue;
    }
    yan = 0;
    arka = 1;
    const ui = (u - ESIK) / (1 - ESIK);
    const vi = v / (1 - ESIK);
    don = u < 1 ? 1 - ui : vi > 0 ? vi : 0;
    don = Math.max(0, Math.min(1, don));
    arka = 0.86 + 0.14 * (1 - don);
  }
  return { yan, arka, don, a0, sal };
};
/** Popo zıplaması (görününce) ve salla=true ise ritimli sallanma. */
export const popo = (tt: number, a0: number, sal: boolean) => {
  const u = tt - (a0 + 0.08);
  const zipla = u > 0 ? 0.08 * Math.exp(-u * 4.5) * Math.sin(u * 26) : 0;
  const aci = sal && u > 0.25 ? 9 * Math.sin((u - 0.25) * 2 * Math.PI * 2.2) * lin(u, 0.25, 0.45) : 0;
  return { kalca: 1 + zipla, sal: aci };
};
