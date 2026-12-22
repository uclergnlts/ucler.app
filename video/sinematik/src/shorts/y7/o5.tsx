/**
 * O-5 "Leftover boiled egg. Thirty seconds." — tam animasyon (22 Ara 2026).
 * Güvenlik: DON'T TRY THIS rozeti patlamaya kadar ekranda; doğru davranış: SLICE IT FIRST.
 * Bilim: sarıdaki küçük su cepleri kaynama noktasının üstünde sıvı kalır (aşırı ısınma), dokununca birden kaynar.
 * Ölçüm: Nash & von Blohn (ASA 2017), ~100 yumurta, 30 cm'de 86–133 dB.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, FPS, OFF } from '../ortak';
import { ik, lin, Poz, yumusat } from '../sessiz/kit';
import { KREM, r1, SARI } from '../y7sb/parcalar';
import { Buhar, GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, tepe, Toz, Zemin } from './ortak7';
import WORDS from './o5-words.json';

const words = WORDS as Word[];
const SES = 24.7;
export const Y7_O5_FRAMES = 26 * FPS;

const C = { geri: 0.45, mutfak: 0.75, ding: 2.95, kesit: 4.35, catal: 10.1, pat: 11.95, olcum: 15.15, son: 21.6 };

const CZ = { x: 230, y: 1878, s: 1.6 };
const kol = (tx: number, ty: number, side: 1 | -1) => ik(CZ.x, CZ.y, CZ.s, tx, ty, side);
const ICERI: [number, number] = [695, 1085]; // mikrodalga içi kâse
const TEZGAH: [number, number] = [610, 1300]; // tezgâhtaki kâse
const BAS_Y = CZ.y - 552 * CZ.s;
const DUZ: [number, number] = [12, 10];

/** Kâsenin yeri (P zamanı). */
const kaseYer = (P: number): [number, number] => {
  if (P < C.ding + 0.15) return ICERI;
  const u = io(lin(P, C.ding + 0.15, C.ding + 0.75));
  return [ICERI[0] + (TEZGAH[0] - ICERI[0]) * u, ICERI[1] + (TEZGAH[1] - ICERI[1]) * u - Math.sin(u * Math.PI) * 60];
};

const cizgiPoz = (P: number): Poz => {
  const b: Poz = { x: CZ.x, y: CZ.y, s: CZ.s, goz: 'acik', agiz: 'sirit', kas: 'duz', bakis: [1, 0.3], golge: true, nefes: true, kolSag: DUZ, kolSol: DUZ };
  const goster = kol(530, 960, 1);
  if (P < C.ding) return { ...b, kolSag: kolKaris(DUZ, goster, io(lin(P, 0.8, 1.1))), kas: 'kalkik', agiz: 'sirit' };
  if (P < C.catal) {
    const [kx, ky] = kaseYer(P);
    const al = io(lin(P, C.ding, C.ding + 0.15)) * (1 - io(lin(P, C.ding + 0.8, C.ding + 1.1)));
    const tut = kol(kx - 70, ky - 20, 1);
    return { ...b, kolSag: kolKaris(DUZ, tut, al), agiz: P > C.ding + 1 ? 'gulus' : 'o', kas: 'kalkik', bakis: [1, 0.6], kolSol: P > 3.6 ? [40, -60] : DUZ };
  }
  if (P < C.pat) {
    const yak = io(lin(P, C.catal, C.pat - 0.1));
    const el = kol(TEZGAH[0] - 140 + 30 * yak, 990 + 70 * yak, 1);
    return { ...b, kolSag: el, egim: 7 * yak, goz: 'yari', agiz: 'duz', kas: 'catik', bakis: [1, 1], bas: 6 * yak };
  }
  if (P < C.son) {
    const sav = io(lin(P, C.pat, C.pat + 0.25));
    return { ...b, x: CZ.x - 20 * sav, egim: -12 * sav, goz: 'sok', agiz: 'kocaman', kas: 'kalkik', bakis: [0, -0.2],
      kolSag: kolKaris(kol(TEZGAH[0] - 110, 1060, 1), [140, 120], sav), kolSol: kolKaris(DUZ, [140, 120], sav) };
  }
  // S8: yüzünü siler, yeni yumurtayı dilimler, sonra mikrodalgayı gösterir (döngü)
  const sil = tepe(P, C.son, C.son + 0.2, C.son + 0.6, C.son + 0.8);
  const kes = tepe(P, 22.05, 22.25, 22.55, 22.8);
  const don = io(lin(P, 25.2, 25.7));
  const silEl: [number, number] = kol(CZ.x + 30 + Math.sin(P * 30) * 30, BAS_Y + 20, 1);
  const kesEl: [number, number] = kol(TEZGAH[0] - 120, 1110 + 60 * io(lin(P, 22.2, 22.5)), 1);
  let sag: [number, number] = kolKaris(DUZ, silEl, sil);
  if (kes > 0) sag = kolKaris(sag, kesEl, kes);
  sag = kolKaris(sag, kol(530, 960, 1), don);
  return { ...b, goz: sil > 0.3 ? 'kapali' : P > 23.2 && P < 24.6 ? 'goz-kirp' : 'acik', agiz: P > 22.6 ? 'sirit' : 'duz', kas: 'kalkik', kolSag: sag, bakis: P > 23.2 && P < 24.8 ? [0, 0] : [1, 0.5] };
};
const cizgiPozY = yumusat(cizgiPoz, 0);

/* ---------- parçalar ---------- */
const Yumurta: React.FC<{ x: number; y: number; s?: number; titre?: number }> = ({ x, y, s = 1, titre = 0 }) => (
  <g transform={`translate(${x + Math.sin(titre * 60) * 2 * (titre > 0 ? 1 : 0)} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={40} ry={52} fill="#FBF6EA" stroke={INK} strokeWidth={4} />
    <ellipse cx={-12} cy={-20} rx={10} ry={16} fill="#fff" opacity={0.8} />
  </g>
);
const KaseCiz: React.FC<{ x: number; y: number; yumurta?: boolean; titre?: number }> = ({ x, y, yumurta = true, titre = 0 }) => (
  <g>
    {yumurta && <Yumurta x={x} y={y - 60} s={1.2} titre={titre} />}
    <path d={`M${x - 80} ${y - 40} Q${x - 76} ${y + 16} ${x} ${y + 18} Q${x + 76} ${y + 16} ${x + 80} ${y - 40} Z`} fill="#8FD3FF" opacity={0.55} stroke={INK} strokeWidth={4} />
    <path d={`M${x - 80} ${y - 40} H${x + 80}`} stroke={INK} strokeWidth={4} />
  </g>
);
/** Yüzdeki sarı lekeler. */
const Leke: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <g opacity={o}>
    {[[-50, -30, 26], [30, -50, 20], [52, 18, 18], [-20, 34, 16], [-62, 30, 12], [8, -6, 10]].map(([dx, dy, r], i) => (
      <g key={i}>
        <circle cx={x + dx * s} cy={y + dy * s} r={r * s} fill={i % 2 ? '#FFD54A' : '#FBF6EA'} stroke={INK} strokeWidth={2.5} />
        {i % 2 === 0 && <path d={`M${x + dx * s} ${y + (dy + r) * s} q4 ${18 * s} 0 ${26 * s}`} stroke="#FFD54A" strokeWidth={8 * s} strokeLinecap="round" />}
      </g>
    ))}
  </g>
);
const Patlama: React.FC<{ x: number; y: number; u: number }> = ({ x, y, u }) => (
  <g>
    <circle cx={x} cy={y} r={40 + 300 * io(u)} fill="#FFF6D8" opacity={(1 - u) * 0.8} />
    {Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2 + r1(i + 40) * 0.3;
      const v = 260 + r1(i + 41) * 520;
      const px = x + Math.cos(a) * v * u;
      const py = y + Math.sin(a) * v * u + 400 * u * u;
      return <ellipse key={i} cx={px} cy={py} rx={10 + r1(i + 42) * 16} ry={8 + r1(i + 43) * 10} fill={i % 3 === 0 ? '#FFD54A' : '#FBF6EA'} stroke={INK} strokeWidth={3} transform={`rotate(${a * 57 + u * 300} ${px} ${py})`} opacity={1 - lin(u, 0.8, 1)} />;
    })}
    <text x={x + 120} y={y - 120} fontFamily={fontDuz} fontSize={110 * ob(lin(u, 0, 0.25))} fill={SARI} stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={1 - lin(u, 0.7, 1)}>POP!</text>
  </g>
);

/* ---------- mutfak ---------- */
const Mutfak: React.FC<{ T: number; P?: number }> = ({ T, P }) => {
  const t = P ?? T;
  const p = cizgiPozY(t);
  const calisiyor = t >= 0.9 && t < C.ding;
  const [kx, ky] = kaseYer(t);
  const patU = t >= C.pat && t < C.olcum ? lin(t, C.pat, C.pat + 0.9) : 0;
  const lekeO = t >= C.pat + 0.12 ? 1 - lin(t, C.son + 0.1, C.son + 0.7) : 0;
  const yeniYum = t >= C.son;
  const yarik = io(lin(t, 22.45, 22.75));
  const ding = t > C.ding && t < C.ding + 0.7;
  const catal = t >= C.catal && t < C.pat + 0.2;
  const kesBicak = t >= 21.95 && t < 23.0;
  const sure = calisiyor ? Math.max(0, 30 - Math.floor((t - 0.9) * 14)) : t < 0.9 ? 30 : 0;
  return (
    <Sahne ad="y7/mw-mutfak" u={lin(T, C.mutfak, 26)} ox={520} oy={1100} sars={patU > 0 && patU < 0.3 ? 10 * (1 - patU / 0.3) : 0}>
      <Toz t={T} x0={80} x1={1000} y0={260} y1={1300} />
      {/* mikrodalga içi */}
      <defs><clipPath id="o5-cam"><rect x={533} y={800} width={324} height={336} rx={18} /></clipPath></defs>
      <g clipPath="url(#o5-cam)">
        <rect x={533} y={800} width={324} height={336} fill={calisiyor ? '#FFB45A' : '#2A2036'} opacity={calisiyor ? 0.55 : 0.6} />
        {(t < C.ding + 0.15 || t >= 25.6) && <g transform={`translate(${ICERI[0]} 0) scale(${calisiyor ? Math.cos(t * 2.4) : 1} 1) translate(${-ICERI[0]} 0)`}><KaseCiz x={ICERI[0]} y={ICERI[1]} /></g>}
        <ellipse cx={ICERI[0]} cy={ICERI[1] + 24} rx={130} ry={16} fill="#000" opacity={0.25} />
      </g>
      <rect x={918} y={790} width={104} height={44} rx={6} fill="#120C1E" />
      <text x={970} y={823} textAnchor="middle" fontFamily={fontDuz} fontSize={30} fill={calisiyor ? '#7CF0A0' : '#3E6B4C'}>{`0:${String(sure).padStart(2, '0')}`}</text>
      {ding && (
        <g opacity={1 - lin(t, C.ding + 0.4, C.ding + 0.7)}>
          {[0, 1, 2].map((i) => <path key={i} d={`M${920 + i * 34} 760 l${10 + i * 8} -40`} stroke={SARI} strokeWidth={8} strokeLinecap="round" />)}
          <text x={850} y={720} fontFamily={fontDuz} fontSize={70} fill={SARI} stroke={INK} strokeWidth={8} paintOrder="stroke">DING!</text>
        </g>
      )}
      {/* tezgâhtaki kâse / yumurta */}
      {t >= C.ding + 0.15 && t < C.pat && <KaseCiz x={kx} y={ky} titre={t > C.catal + 1 ? t : 0} />}
      {t >= C.ding + 0.15 && t < C.pat && t > C.ding + 0.8 && <Buhar x={TEZGAH[0]} y={TEZGAH[1] - 120} t={t} s={0.6} o={0.35} n={3} />}
      {t >= C.pat && t < C.son && <KaseCiz x={TEZGAH[0]} y={TEZGAH[1]} yumurta={false} />}
      {/* yeni yumurta, tahta ve dilim */}
      {yeniYum && t < 25.6 && (
        <g>
          <rect x={TEZGAH[0] - 110} y={TEZGAH[1] - 18} width={220} height={26} rx={10} fill="#C88A4E" stroke={INK} strokeWidth={4} />
          {yarik < 0.02 ? <Yumurta x={TEZGAH[0]} y={TEZGAH[1] - 70} /> : (
            <g>
              {[-1, 1].map((sg) => (
                <g key={sg} transform={`translate(${TEZGAH[0] + sg * 26 * yarik} ${TEZGAH[1] - 60}) rotate(${sg * 40 * yarik})`}>
                  <path d={`M0 -52 A40 52 0 0 ${sg > 0 ? 1 : 0} 0 52 Z`} fill="#FBF6EA" stroke={INK} strokeWidth={4} />
                  <path d={`M0 -20 A20 20 0 0 ${sg > 0 ? 1 : 0} 0 20 Z`} fill="#FFC23A" />
                </g>
              ))}
              <Buhar x={TEZGAH[0]} y={TEZGAH[1] - 110} t={t} s={0.5} o={0.5 * yarik} n={3} />
            </g>
          )}
        </g>
      )}
      {patU > 0 && patU < 1 && <Patlama x={TEZGAH[0]} y={TEZGAH[1] - 60} u={patU} />}
      <Zemin />
      <ellipse cx={p.x} cy={CZ.y + 6} rx={150} ry={22} fill="#000" opacity={0.35} />
      <Cizgi {...p}
        elSag={catal ? <g transform="rotate(-35)"><path d="M0 0 V110" stroke="#C9CDD8" strokeWidth={9} strokeLinecap="round" /><path d="M-12 110 V150 M0 110 V156 M12 110 V150" stroke="#C9CDD8" strokeWidth={6} strokeLinecap="round" /></g>
          : kesBicak ? <g transform="rotate(-60)"><rect x={-7} y={-6} width={14} height={50} rx={5} fill="#3A2A2A" /><path d="M-8 44 H10 L4 150 Q-4 150 -8 120 Z" fill="#DDE2EA" stroke={INK} strokeWidth={3} /></g> : undefined} />
      {lekeO > 0 && <Leke x={p.x + 10} y={BAS_Y + 10} s={CZ.s} o={lekeO} />}
      {t >= C.pat + 0.3 && t < C.son && <text x={p.x + 160} y={BAS_Y - 140} fontFamily={fontDuz} fontSize={60} fill={KREM} stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={lin(t, C.pat + 0.3, C.pat + 0.6)} transform={`rotate(-8 ${p.x + 160} ${BAS_Y - 140})`}>SPLAT</text>}
    </Sahne>
  );
};

/* ---------- röntgen kesit ---------- */
const Sunucu: React.FC<{ T: number; hedef: [number, number]; lekeli?: boolean }> = ({ T, hedef, lekeli }) => {
  const SN = { x: 930, y: 1888, s: 0.9 };
  const g = io(lin(T, 0, 0.35));
  return (
    <g>
      <Cizgi x={SN.x} y={SN.y} s={SN.s} goz={lekeli ? 'yari' : 'acik'} agiz={lekeli ? 'eksi' : Math.floor(T * 6) % 3 ? 'o' : 'acik'} kas="kalkik" bakis={[-1, -0.4]} golge nefes
        kolSol={kolKaris(DUZ, ik(SN.x, SN.y, SN.s, hedef[0], hedef[1], -1), g)} kolSag={DUZ} />
      {lekeli && <Leke x={SN.x + 6} y={SN.y - 552 * SN.s + 6} s={SN.s} o={1} />}
    </g>
  );
};
const Kesit: React.FC<{ T: number }> = ({ T }) => {
  const u = T - C.kesit;
  const cx = 420, cy = 840;
  const cep = lin(T, 5.75, 6.4);
  const sicak = lin(T, 7.4, 8.2);
  const sivi = lin(T, 8.8, 9.3);
  const termo = 60 + 50 * io(lin(T, 7.3, 8.3));
  const ty = (v: number) => 1120 - (v / 120) * 560;
  return (
    <Sahne ad="" u={lin(T, C.kesit, C.catal)} ox={540} oy={800}>
      <Toz t={T} renk="#FFD54A" />
      <g transform={`translate(${cx} ${cy}) scale(${ob(lin(T, C.kesit, C.kesit + 0.35))})`}>
        <ellipse rx={280} ry={350} fill="#FBF6EA" stroke={INK} strokeWidth={8} />
        <ellipse rx={280} ry={350} fill="#FF7A3A" opacity={0.12 + 0.2 * sicak} />
        <circle r={180} fill="#FFC23A" stroke={INK} strokeWidth={6} />
        <circle r={180} fill="#FF5A2A" opacity={0.35 * sicak} />
        {Array.from({ length: 14 }, (_, i) => {
          const a = r1(i + 900) * Math.PI * 2;
          const d = 30 + r1(i + 901) * 120;
          const rr = (12 + r1(i + 902) * 14) * io(cep);
          const sal = sivi > 0 ? Math.sin(T * 14 + i) * 4 : 0;
          return (
            <g key={i} transform={`translate(${Math.cos(a) * d + sal} ${Math.sin(a) * d})`}>
              {sicak > 0 && <circle r={rr + 10} fill="#FF3A2A" opacity={0.4 * sicak * (0.7 + 0.3 * Math.sin(T * 9 + i))} />}
              <ellipse rx={rr * (1 + 0.12 * Math.sin(T * 10 + i) * sivi)} ry={rr * (1 - 0.12 * Math.sin(T * 10 + i) * sivi)} fill="#4FA8FF" stroke={INK} strokeWidth={3} />
            </g>
          );
        })}
        <text x={0} y={-220} textAnchor="middle" fontFamily={fontDuz} fontSize={40} fill={INK} opacity={lin(T, 4.9, 5.3)}>YOLK</text>
      </g>
      {/* etiket: su cepleri */}
      <g opacity={cep}>
        <path d={`M${cx - 60} ${cy + 70} L${cx - 150} ${cy + 390}`} stroke={KREM} strokeWidth={5} strokeDasharray="12 10" />
        <rect x={cx - 330} y={cy + 390} width={280} height={60} rx={14} fill="#120C22" />
        <text x={cx - 190} y={cy + 431} textAnchor="middle" fontFamily={fontDuz} fontSize={36} fill="#8FD3FF">water pockets</text>
      </g>
      {/* termometre */}
      <g>
        <rect x={880} y={540} width={60} height={600} rx={30} fill="#1A1430" stroke={KREM} strokeWidth={5} />
        <circle cx={910} cy={1150} r={50} fill="#FF4A3A" stroke={KREM} strokeWidth={5} />
        <rect x={895} y={ty(termo)} width={30} height={1140 - ty(termo)} rx={15} fill="#FF4A3A" />
        <path d={`M860 ${ty(100)} H960`} stroke={SARI} strokeWidth={5} />
        <text x={850} y={ty(100) + 12} textAnchor="end" fontFamily={fontDuz} fontSize={34} fill={SARI}>100°C</text>
        {sicak > 0.5 && <text x={910} y={500} textAnchor="middle" fontFamily={fontDuz} fontSize={40} fill="#FF7A5A">&gt;100°C</text>}
      </g>
      <Sunucu T={u} hedef={[620, 1000]} />
    </Sahne>
  );
};

/* ---------- ölçüm: desibel ---------- */
const Olcum: React.FC<{ T: number }> = ({ T }) => {
  const u = T - C.olcum;
  const pop = (i: number) => C.olcum + 0.5 + i * 0.55;
  const n = 8;
  const db = 60 + 73 * io(lin(T, 18.0, 20.3)) + (T < 18 ? 20 * Math.max(0, Math.sin(T * 8)) : 0);
  const aci = -90 + (Math.min(140, db) / 140) * 180;
  const sayac = Math.min(100, Math.round(lin(T, C.olcum + 0.4, 17.6) * 100));
  return (
    <Sahne ad="" u={lin(T, C.olcum, C.son)} ox={540} oy={800}>
      <Toz t={T} />
      {/* ölçer */}
      <g transform="translate(540 900)">
        <path d="M-300 0 A300 300 0 0 1 300 0" fill="#1A1430" stroke={KREM} strokeWidth={8} />
        <path d={`M${300 * Math.cos(Math.PI * (1 - 90 / 140))} ${-300 * Math.sin(Math.PI * (1 - 90 / 140))} A300 300 0 0 1 300 0`} fill="none" stroke="#FF4A3A" strokeWidth={30} transform="scale(0.93)" />
        {[0, 40, 80, 120].map((v) => {
          const a = Math.PI * (1 - v / 140);
          return <text key={v} x={Math.cos(a) * 240} y={-Math.sin(a) * 240 + 12} textAnchor="middle" fontFamily={fontDuz} fontSize={34} fill={KREM}>{v}</text>;
        })}
        <g transform={`rotate(${aci})`}>
          <path d="M-10 0 L0 -270 L10 0 Z" fill={SARI} stroke={INK} strokeWidth={4} />
        </g>
        <circle r={26} fill={SARI} stroke={INK} strokeWidth={5} />
        <text x={0} y={90} textAnchor="middle" fontFamily={fontDuz} fontSize={80} fill={db > 125 ? '#FF7A5A' : KREM}>{Math.round(db)} dB</text>
        <text x={0} y={140} textAnchor="middle" fontFamily={fontDuz} fontSize={30} fill={KREM} opacity={0.7}>at 30 cm</text>
      </g>
      {/* yumurta sırası */}
      {Array.from({ length: n }, (_, i) => {
        const x = 110 + i * 82;
        const pp = lin(T, pop(i % 5) + (i >= 5 ? 0.25 : 0), pop(i % 5) + (i >= 5 ? 0.25 : 0) + 0.35);
        return (
          <g key={i}>
            {pp < 0.05 ? <Yumurta x={x} y={1215} s={0.7} /> : (
              <g opacity={1 - pp}>
                {Array.from({ length: 8 }, (_, j) => {
                  const a = (j / 8) * Math.PI * 2;
                  return <circle key={j} cx={x + Math.cos(a) * 70 * pp} cy={1215 + Math.sin(a) * 70 * pp} r={8} fill={j % 2 ? '#FFD54A' : '#FBF6EA'} stroke={INK} strokeWidth={2} />;
                })}
              </g>
            )}
          </g>
        );
      })}
      <path d="M50 1255 H760" stroke={KREM} strokeWidth={4} opacity={0.5} />
      <g opacity={lin(T, C.olcum + 0.4, C.olcum + 0.7)}>
        <rect x={60} y={1290} width={330} height={64} rx={16} fill="#120C22" />
        <text x={225} y={1335} textAnchor="middle" fontFamily={fontDuz} fontSize={40} fill={KREM}>eggs: {sayac >= 100 ? '~100' : sayac}</text>
      </g>
      <Sunucu T={u} hedef={[760, 760]} lekeli />
    </Sahne>
  );
};

const BASLIK: [number, number, string, number][] = [
  [0.85, C.ding, '30 SECONDS.', 200],
  [C.ding + 0.1, C.kesit, 'LOOKS FINE', 200],
  [C.kesit + 0.1, 7.4, 'INSIDE THE YOLK', 200],
  [7.4, C.catal, 'HOTTER THAN\nBOILING.\nSTILL LIQUID.', 120],
  [C.catal + 0.1, C.pat, 'ONE POKE…', 200],
  [C.olcum + 0.1, C.son, 'UP TO 133 dB', 200],
  [C.son + 0.35, 26, 'SLICE IT FIRST', 200],
];
const KUCUK: [number, number, string][] = [[0.75, C.pat, "DON'T TRY THIS"]];
const EFEKT: [string, number, number][] = [
  ['y7/yumurta-pat', 0.02, 0.6],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/mw-beep', 0.85, 0.4],
  ['y7/mw-ding', C.ding, 0.5],
  ['whoosh', C.kesit - 0.08, 0.12], ['y7/fokurtu', 5.6, 0.4], ['y7/sicak', 7.4, 0.3],
  ['whoosh', C.catal - 0.08, 0.12], ['y7/saat-tik', C.catal + 0.2, 0.35],
  ['y7/yumurta-pat', C.pat, 0.75], ['y7/splat', C.pat + 0.15, 0.5], ['y7/wah', C.pat + 0.9, 0.3],
  ['whoosh', C.olcum - 0.08, 0.12],
  ['y7/yumurta-pat', C.olcum + 0.5, 0.2], ['y7/yumurta-pat', C.olcum + 1.05, 0.22], ['y7/yumurta-pat', C.olcum + 1.6, 0.25], ['y7/yumurta-pat', C.olcum + 2.15, 0.28],
  ['y7/ibre', 18.0, 0.4],
  ['whoosh', C.son - 0.08, 0.12], ['y7/bicak', 22.3, 0.5], ['y7/mw-beep', 25.6, 0.3],
];

export const Y7O5: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Mutfak T={Math.max(0, T)} P={C.pat + 0.05 + Math.max(0, T) * 0.5} />;
  else if (T < C.mutfak) {
    geri = lin(T, C.geri, C.mutfak);
    sahne = <Mutfak T={T} P={C.pat + 0.28 - (C.pat + 0.28 - 0.95) * io(geri)} />;
  } else if (T < C.kesit) sahne = <Mutfak T={T} />;
  else if (T < C.catal) sahne = <Kesit T={T} />;
  else if (T < C.olcum) sahne = <Mutfak T={T} />;
  else if (T < C.son) sahne = <Olcum T={T} />;
  else sahne = <Mutfak T={T} />;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o5/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT} kucuk={KUCUK}
        kesimler={[C.mutfak, C.kesit, C.catal, C.olcum, C.son]} ortam={[['y7/mw-hum', 0.9, C.ding, 0.15]]} />
    </AbsoluteFill>
  );
};
