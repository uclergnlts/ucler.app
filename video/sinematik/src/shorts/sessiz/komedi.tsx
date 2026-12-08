/** Komedi parçaları (Üçler 8 Ara 2026): arkası dönük Çizgi + dev popo. S-50K'da denendi, sıradaki Reels'lerde kullanılır. */
import React from 'react';
import { HEAD, HOOD, HOOD_D, JEANS } from '../ortak';
import { lin } from './kit';

/* ---------------- komedi: arkadan Çizgi (dev popo) ---------------- */

/** Arkası dönük Çizgi. Yerel: ayak hizası (0,0). el: sol kolun uzandığı DÜNYA noktası. kalca: popo ölçeği, sal: popo salınım açısı. */
export const CizgiArka: React.FC<{ x: number; y: number; s: number; sx: number; el: [number, number]; kalca: number; sal: number }> = ({ x, y, s, sx, el, kalca, sal }) => {
  const hipY = -250;
  const shY = hipY - 210;
  const headY = shY - 92;
  // sol omuzdan dünya el noktasına (yerel koordinatta)
  const lx = (el[0] - x) / (s * Math.max(0.05, Math.abs(sx))) * Math.sign(sx || 1);
  const ly = (el[1] - y) / s;
  const omz: [number, number] = [-58, shY + 14];
  const dirsek: [number, number] = [(omz[0] + lx) / 2 - 10, Math.max(omz[1], ly) + 40];
  const ky = 1 + 0.06 * Math.sin(sal * 0.4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`}>
      <ellipse cx={0} cy={6} rx={170} ry={22} fill="#000" opacity={0.35} />
      <g filter="url(#s-rim)">
        {/* bacaklar */}
        {[-1, 1].map((k) => (
          <g key={k}>
            <path d={`M${k * 34} ${hipY + 40} L${k * 36} -14`} stroke={JEANS} strokeWidth={42} strokeLinecap="round" />
            <ellipse cx={k * 38} cy={-8} rx={30} ry={13} fill="#11131C" />
          </g>
        ))}
        {/* DEV POPO */}
        <g transform={`rotate(${sal} 0 ${hipY - 40}) translate(0 ${hipY + 4}) scale(${kalca / ky} ${kalca * ky}) translate(0 ${-(hipY + 4)})`}>
          {[-1, 1].map((k) => (
            <g key={k}>
              <ellipse cx={k * 70} cy={hipY + 4} rx={96} ry={92} fill={JEANS} />
              <ellipse cx={k * 52} cy={hipY - 26} rx={42} ry={30} fill="#fff" opacity={0.07} />
              {/* arka cep */}
              <path d={`M${k * 40} ${hipY - 40} h${k * 66} l${-k * 6} 58 q${-k * 27} 16 ${-k * 54} 0 z`} fill="none" stroke="#4A5C8C" strokeWidth={5} strokeDasharray="10 7" />
            </g>
          ))}
          <path d={`M0 ${hipY - 70} q-6 70 0 150`} stroke="#141B30" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        {/* kapüşonlu sırt */}
        <path d={`M-62 ${shY + 30} q0 -42 40 -42 h44 q40 0 40 42 L66 ${hipY - 56} q0 18 -18 18 h-96 q-18 0 -18 -18 Z`} fill={HOOD} />
        <path d={`M-60 ${hipY - 46} h120`} stroke={HOOD_D} strokeWidth={14} opacity={0.6} />
        <path d={`M0 ${shY + 10} v${hipY - shY - 70}`} stroke={HOOD_D} strokeWidth={4} opacity={0.5} />
        {/* sırttaki kapüşon + baş (arkadan) */}
        <ellipse cx={0} cy={shY + 6} rx={80} ry={46} fill={HOOD_D} />
        <ellipse cx={0} cy={shY - 2} rx={70} ry={36} fill={HOOD} />
        <circle cx={0} cy={headY} r={74} fill={HEAD} />
        <ellipse cx={-24} cy={headY - 36} rx={24} ry={12} fill="#fff" opacity={0.08} transform={`rotate(-30 -24 ${headY - 36})`} />
        {/* sağ kol: popo yüzünden dışa açık sarkar */}
        <path d={`M58 ${shY + 14} L128 ${shY + 110} L150 ${shY + 200}`} stroke={HOOD} strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={150} cy={shY + 200} r={17} fill={HEAD} />
        {/* sol kol makineye uzanır */}
        <path d={`M${omz[0]} ${omz[1]} L${dirsek[0]} ${dirsek[1]} L${lx} ${ly}`} stroke={HOOD} strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={lx} cy={ly} r={17} fill={HEAD} />
      </g>
    </g>
  );
};

/** Arka görünüm pencereleri (tt): [a, b, salla]. a-0.1..a yan görünüm daralır, a..a+0.1 arka açılır; b'de tersi. */
export const ARKA_S50: [number, number, boolean][] = [[6.55, 7.7, false], [14.75, 15.85, true], [-1.3, -0.25, false]];
export const arkaOlcek = (tt: number, ARKA: [number, number, boolean, number?][]) => {
  let yan = 1;
  let arka = 0;
  let a0 = 0;
  let sal = false;
  for (const [a, b, s, g = 0.1] of ARKA) {
    yan *= 1 - lin(tt, a - g, a) * (1 - lin(tt, b, b + g));
    const k = lin(tt, a, a + g) * (1 - lin(tt, b - g, b));
    if (k > 0) [arka, a0, sal] = [k, a, s];
  }
  return { yan, arka, a0, sal };
};
/** Popo zıplaması (görününce) ve ikinci seferde ritimli sallanma. */
export const popo = (tt: number, a0: number, sal: boolean) => {
  const u = tt - (a0 + 0.08);
  const zipla = u > 0 ? 0.13 * Math.exp(-u * 4.5) * Math.sin(u * 26) : 0;
  const aci = sal && u > 0.25 ? 9 * Math.sin((u - 0.25) * 2 * Math.PI * 2.2) * lin(u, 0.25, 0.45) : 0;
  return { kalca: 1 + zipla, sal: aci };
};
