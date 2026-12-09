/** Komedi parçaları (Üçler 8 Ara 2026): arkası dönük Çizgi + dev popo. Sıradaki Reels'lerde kullanılır.
 * v2 (Üçler "popo daha animatik, Çizgi daha 3D, dönerken kağıt gibi"): gölgeli/hacimli çizim, iki yanak ayrı yaylı titreşir,
 * dönüşte kağıt gibi incelmek yerine yarım profilden (don) geçilir.
 */
import React from 'react';
import { HEAD, HOOD, HOOD_D, JEANS } from '../ortak';
import { lin } from './kit';

/** Popo boyu (Üçler 9 Ara: 'çok büyük, biraz küçült'). */
export const POPO_BOY = 0.8;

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
export const CizgiArka: React.FC<{ x: number; y: number; s: number; sx: number; el: [number, number]; kalca: number; sal: number; don?: number; t?: number; vurus?: [number, number][]; titresim?: number; salGec?: number }> = ({
  x, y, s, sx, el, kalca, sal, don = 0, t = 0, vurus = [], titresim = 0, salGec = 0,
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
  const agirlik = Math.sin(t * 2 * Math.PI * 0.45); // ağırlık bir kalçadan ötekine geçer
  const iz = (k: number) =>
    0.022 * Math.sin(t * 2 * Math.PI * 0.9 + k * 1.3) + 0.03 * agirlik * (k ? 1 : -1) + yay(t, vurus, k * 0.75) + 0.008 * salGec * (k ? 1 : -1) + (k ? titresim * 0.035 * Math.sin(t * 190) : titresim * 0.012 * Math.sin(t * 190 + 1));
  const govdeW = 1 - 0.22 * don;
  const yuz = lin(don, 0.3, 0.75);
  const cj = [iz(0), iz(1)];
  const trY = (k: number) => {
    const c = yanak[k];
    const j = cj[k];
    return `translate(${c.cx} ${cy - 9 * j}) scale(${1 + 0.55 * j} ${1 - j}) rotate(${j * 40 * (k ? 1 : -1)}) translate(${-c.cx} ${-cy})`;
  };
  const sira = yanak[0].arka ? [0, 1] : [1, 0];
  const orta = (yanak[0].cx + yanak[1].cx) / 2;
  const mY = (cj[0] + cj[1]) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`}>
      <defs>
        <radialGradient id="pp-yanak" cx="0.36" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#4A5E96" />
          <stop offset="0.55" stopColor={JEANS} />
          <stop offset="1" stopColor="#121931" />
        </radialGradient>
        <pattern id="pp-desen" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <path d="M0 0 V10" stroke="#fff" strokeWidth={1.4} opacity={0.06} />
        </pattern>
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
        {/* bacaklar: üstte kalın uyluk, aşağı incelir */}
        {[-1, 1].map((k) => {
          const ux = k * 62 + 14 * don;
          const ax = k * (36 - 10 * don);
          return (
            <g key={k}>
              <path d={`M${ux - 50} ${hipY + 40} L${ux + 50} ${hipY + 40} L${ax + 22} -14 L${ax - 22} -14 Z`} fill={JEANS} stroke="#0E1426" strokeWidth={3} strokeLinejoin="round" />
              <path d={`M${ux + (k > 0 ? 34 : -34)} ${hipY + 70} L${ax + (k > 0 ? 14 : -14)} -20`} stroke="#121931" strokeWidth={12} strokeLinecap="round" opacity={0.5} />
              <path d={`M${ux - k * 8} ${hipY + 100} L${ax - k * 4} -20`} stroke="#6F86C4" strokeWidth={2.5} strokeDasharray="8 6" opacity={0.55} />
              {/* diz kırışığı */}
              <path d={`M${ax - 16 + k * 6} -150 q14 8 28 0`} stroke="#121931" strokeWidth={4} fill="none" opacity={0.6} />
              <ellipse cx={k * 38 - 18 * don} cy={-8} rx={30 + 14 * don} ry={13} fill="#11131C" />
            </g>
          );
        })}
        {/* popo altında bacaklara düşen gölge */}
        <ellipse cx={20 * don} cy={hipY + 4 + 84 * POPO_BOY} rx={120 * POPO_BOY} ry={20} fill="#05070F" opacity={0.5} />
        {/* DEV POPO: önce iki yanağın dış çizgisi, sonra dolgular (tek parça siluet), sonra ayrıntılar */}
        <g transform={`rotate(${sal + 2.2 * agirlik} 0 ${hipY - 40}) translate(${5 * agirlik + 3 * sal} ${cy + mY - 1.5 * Math.abs(sal)}) scale(${kalca * POPO_BOY} ${kalca * POPO_BOY}) translate(0 ${-cy})`}>
          {sira.map((k) => (
            <g key={`d${k}`} transform={trY(k)}>
              <ellipse cx={yanak[k].cx} cy={cy} rx={yanak[k].rx} ry={yanak[k].ry} fill="none" stroke="#0A0F1E" strokeWidth={8} />
            </g>
          ))}
          {sira.map((k) => (
            <g key={`f${k}`} transform={trY(k)}>
              <ellipse cx={yanak[k].cx} cy={cy} rx={yanak[k].rx} ry={yanak[k].ry} fill="url(#pp-yanak)" />
              <ellipse cx={yanak[k].cx} cy={cy} rx={yanak[k].rx} ry={yanak[k].ry} fill="url(#pp-desen)" />
            </g>
          ))}
          {/* iki yanağın birleştiği yerde derinlik gölgesi + orta dikiş */}
          <path d={`M${orta} ${hipY - 44} q-8 70 2 ${cy - hipY + 70}`} stroke="#0A0F1E" strokeWidth={26} fill="none" opacity={0.28 * (1 - 0.6 * don)} strokeLinecap="round" />
          <path d={`M${orta} ${hipY - 44} q-8 70 2 ${cy - hipY + 70}`} stroke="#0A0F1E" strokeWidth={6} fill="none" opacity={1 - 0.6 * don} strokeLinecap="round" />
          <path d={`M${orta + 6} ${hipY - 44} q-8 70 2 ${cy - hipY + 60}`} stroke="#6F86C4" strokeWidth={2.5} strokeDasharray="8 6" fill="none" opacity={0.5 * (1 - don)} />
          {/* yanak ayrıntıları */}
          {sira.map((k) => {
            const c = yanak[k];
            const sg = k ? 1 : -1;
            return (
              <g key={`a${k}`} transform={trY(k)}>
                {/* parlama */}
                <ellipse cx={c.cx - c.rx * 0.28} cy={cy - c.ry * 0.38} rx={c.rx * 0.4} ry={c.ry * 0.22} fill="#A9BDF0" opacity={0.2} transform={`rotate(-22 ${c.cx - c.rx * 0.28} ${cy - c.ry * 0.38})`} />
                <ellipse cx={c.cx - c.rx * 0.36} cy={cy - c.ry * 0.46} rx={c.rx * 0.12} ry={c.ry * 0.06} fill="#fff" opacity={0.35} transform={`rotate(-22 ${c.cx - c.rx * 0.36} ${cy - c.ry * 0.46})`} />
                {/* alt kıvrım (gülümseme çizgileri) */}
                <path d={`M${c.cx - c.rx * 0.62} ${cy + c.ry * 0.7} Q${c.cx} ${cy + c.ry * 1.02} ${c.cx + c.rx * 0.62} ${cy + c.ry * 0.7}`} stroke="#0A0F1E" strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />
                <path d={`M${c.cx - c.rx * 0.3 * sg} ${cy + c.ry * 0.86} q${c.rx * 0.2 * sg} 10 ${c.rx * 0.42 * sg} 4`} stroke="#0A0F1E" strokeWidth={3} fill="none" opacity={0.4} strokeLinecap="round" />
                {/* arka cep: çift dikiş + perçin + cep üstü süs dikişi */}
                <path
                  d={`M${c.cx - c.rx * 0.44} ${cy - c.ry * 0.46} h${c.rx * 0.8} l${-c.rx * 0.06} ${c.ry * 0.62} l${-c.rx * 0.34} ${c.ry * 0.18} l${-c.rx * 0.34} ${-c.ry * 0.18} z`}
                  fill="#2A3760"
                  stroke="#0E1426"
                  strokeWidth={3}
                />
                <path
                  d={`M${c.cx - c.rx * 0.38} ${cy - c.ry * 0.42} h${c.rx * 0.68} l${-c.rx * 0.05} ${c.ry * 0.54} l${-c.rx * 0.29} ${c.ry * 0.15} l${-c.rx * 0.29} ${-c.ry * 0.15} z`}
                  fill="none"
                  stroke="#E8B04C"
                  strokeWidth={2.4}
                  strokeDasharray="7 5"
                  opacity={0.8}
                />
                <path d={`M${c.cx - c.rx * 0.26} ${cy - c.ry * 0.12} q${c.rx * 0.22} ${-c.ry * 0.16} ${c.rx * 0.44} 0`} stroke="#E8B04C" strokeWidth={2.4} fill="none" opacity={0.7} />
                {[c.cx - c.rx * 0.42, c.cx + c.rx * 0.34].map((rx0, i) => (
                  <circle key={i} cx={rx0} cy={cy - c.ry * 0.44} r={4} fill="#D9B46A" stroke="#6B4E1E" strokeWidth={1.5} />
                ))}
                {/* sağ cepte telefon: titreyince yanak da titrer */}
                {k === 1 && (
                  <g transform={`translate(${c.cx - c.rx * 0.08 + titresim * 3 * Math.sin(t * 210)} ${cy - c.ry * 0.25})`}>
                    <rect x={-20} y={-10} width={40} height={30} rx={6} fill="#1B1E2B" stroke="#0A0F1E" strokeWidth={2.5} />
                    <rect x={-14} y={-5} width={28} height={8} rx={2} fill={titresim > 0.05 ? '#7CC7FF' : '#2C3350'} />
                  </g>
                )}
              </g>
            );
          })}
          {/* bel: kemer bandı, kemer köprüleri, deri etiket, boyunduruk dikişi */}
          <path d={`M${-150 + 40 * don} ${hipY - 34} Q${orta} ${hipY - 6} ${160 + 20 * don} ${hipY - 34}`} stroke="#E8B04C" strokeWidth={2.4} fill="none" strokeDasharray="7 5" opacity={0.7} />
          <path d={`M${-156 + 40 * don} ${hipY - 60} Q${orta} ${hipY - 44} ${166 + 20 * don} ${hipY - 60} L${166 + 20 * don} ${hipY - 36} Q${orta} ${hipY - 18} ${-156 + 40 * don} ${hipY - 36} Z`} fill="#1E2A4E" stroke="#0A0F1E" strokeWidth={3} />
          {[-110, -40, 40, 110].map((bx, i) => (
            <rect key={i} x={bx + 30 * don - 6} y={hipY - 62} width={12} height={30} rx={3} fill="#2A3760" stroke="#0A0F1E" strokeWidth={2} />
          ))}
          <rect x={84 + 30 * don} y={hipY - 56} width={46} height={22} rx={3} fill="#A8743A" stroke="#5A3A1A" strokeWidth={2} />
          <path d={`M${90 + 30 * don} ${hipY - 46} h34`} stroke="#5A3A1A" strokeWidth={2} />
        </g>
        {/* telefon titreşim çizgileri */}
        {titresim > 0.05 &&
          [0, 1, 2].map((i) => (
            <path key={`tt${i}`} d={`M${yanak[1].cx + 60 + i * 16} ${cy - 90 - i * 6} l10 -8 l-6 14 l10 -8`} stroke="#7CC7FF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={titresim * (0.5 + 0.5 * Math.sin(t * 60 + i))} />
          ))}
        {/* kapüşonlu sırt */}
        <g transform={`translate(${-12 * don} 0) scale(${govdeW} 1)`}>
          <path d={`M-62 ${shY + 30} q0 -42 40 -42 h44 q40 0 40 42 L66 ${hipY - 56} q0 18 -18 18 h-96 q-18 0 -18 -18 Z`} fill="url(#pp-sirt)" />
          <path d={`M-60 ${hipY - 46} h120`} stroke={HOOD_D} strokeWidth={14} opacity={0.6} />
          {[-36, 0, 36].map((fx, i) => (
            <path key={i} d={`M${fx} ${hipY - 40} q4 -22 -2 -40`} stroke={HOOD_D} strokeWidth={4} fill="none" opacity={0.55} strokeLinecap="round" />
          ))}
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
/** Popo zıplaması (görününce) ve salla=true ise doğal sallanma: yavaş (1.25 Hz), küçük açı, yanaklar 0.09 sn geriden gelir. */
export const popo = (tt: number, a0: number, sal: boolean) => {
  const u = tt - (a0 + 0.08);
  const zipla = u > 0 ? 0.08 * Math.exp(-u * 4.5) * Math.sin(u * 26) : 0;
  const f = 1.25;
  const dalga = (v: number) => (sal && v > 0.25 ? 4.5 * Math.sin((v - 0.25) * 2 * Math.PI * f) * lin(v, 0.25, 0.9) : 0);
  return { kalca: 1 + zipla, sal: dalga(u), salGec: dalga(u - 0.09) };
};

/** Yan görünüm popo (Cizgi kalcaEk ile, yerel koordinat, yüz +x'e bakar): dönüşte popo kaybolmasın diye. */
export const PopoYan: React.FC<{ t: number; vurus?: [number, number][]; olcek?: number; adim?: number }> = ({ t, vurus = [], olcek = POPO_BOY, adim = 0 }) => {
  const hipY = -250;
  const cx = -58;
  const cy = hipY + 6;
  const j = 0.02 * Math.sin(t * 2 * Math.PI * 0.9) + yay(t, vurus, 0.4) + adim;
  return (
    <g transform={`translate(-6 ${hipY}) scale(${olcek}) translate(6 ${-hipY})`}>
      <defs>
        <pattern id="pp-desen" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <path d="M0 0 V10" stroke="#fff" strokeWidth={1.4} opacity={0.06} />
        </pattern>
        <radialGradient id="pp-yan" cx="0.3" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#4A5E96" />
          <stop offset="0.55" stopColor={JEANS} />
          <stop offset="1" stopColor="#121931" />
        </radialGradient>
      </defs>
      <g transform={`translate(${cx} ${cy - 8 * j}) scale(${1 + 0.5 * j} ${1 - j}) translate(${-cx} ${-cy})`}>
        <ellipse cx={cx} cy={cy} rx={102} ry={98} fill="none" stroke="#0A0F1E" strokeWidth={8} />
        <ellipse cx={cx} cy={cy} rx={102} ry={98} fill="url(#pp-yan)" />
        <ellipse cx={cx} cy={cy} rx={102} ry={98} fill="url(#pp-desen)" />
        <ellipse cx={cx - 30} cy={cy - 38} rx={30} ry={18} fill="#A9BDF0" opacity={0.2} transform={`rotate(-25 ${cx - 30} ${cy - 38})`} />
        {/* arka cebin yandan görünen kenarı */}
        <path d={`M${cx - 70} ${cy - 46} q-14 40 -4 74`} stroke="#E8B04C" strokeWidth={2.4} strokeDasharray="7 5" fill="none" opacity={0.75} />
        <path d={`M${cx - 76} ${cy - 46} q-14 40 -4 74`} stroke="#0E1426" strokeWidth={3} fill="none" opacity={0.6} />
        {/* yan dikiş + alt kıvrım */}
        <path d={`M${cx + 40} ${cy - 70} q14 60 -6 ${130}`} stroke="#6F86C4" strokeWidth={2.4} strokeDasharray="8 6" fill="none" opacity={0.5} />
        <path d={`M${cx - 60} ${cy + 60} Q${cx - 10} ${cy + 92} ${cx + 40} ${cy + 70}`} stroke="#0A0F1E" strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" />
      </g>
      {/* kemer bandı + köprü */}
      <path d={`M${cx - 92} ${hipY - 50} Q${cx} ${hipY - 62} ${cx + 110} ${hipY - 50} L${cx + 110} ${hipY - 28} Q${cx} ${hipY - 40} ${cx - 92} ${hipY - 28} Z`} fill="#1E2A4E" stroke="#0A0F1E" strokeWidth={3} />
      <rect x={cx - 62} y={hipY - 56} width={12} height={30} rx={3} fill="#2A3760" stroke="#0A0F1E" strokeWidth={2} />
    </g>
  );
};
