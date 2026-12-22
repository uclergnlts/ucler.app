/**
 * O-9 "One cut, and you're already crying." — tam animasyon (22 Ara 2026).
 * Bilim (basitleştirilmiş): kesim hücreleri bozar, alliinaz + sülfoksitler buluşur, ikinci enzim uçucu gaz yapar
 * (syn-propanetial-S-oksit; ekranda adı yazılmaz), gözdeki sinirleri uyarır, gözyaşı yıkar.
 * Yardımcılar: keskin bıçak daha az hücre ezer, soğuk soğan tepkimeyi/buharlaşmayı yavaşlatır, gözlük bariyer.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, FPS, OFF } from '../ortak';
import { ik, lin, Poz, yumusat } from '../sessiz/kit';
import { KREM, r1, SARI } from '../y7sb/parcalar';
import { GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, tepe, Toz, Zemin } from './ortak7';
import WORDS from './o9-words.json';

const words = WORDS as Word[];
const SES = 23.6;
export const Y7_O9_FRAMES = 25 * FPS;

const C = { geri: 0.45, mutfak: 0.75, hucre: 2.4, gaz: 6.5, goz: 9.9, sor: 14.6, kiyas: 16.5, soguk: 19.2, gozluk: 21.0, cikar: 23.4 };

const CZ = { x: 230, y: 1878, s: 1.6 };
const kol = (tx: number, ty: number, side: 1 | -1) => ik(CZ.x, CZ.y, CZ.s, tx, ty, side);
const TAHTA: [number, number] = [620, 1300];
const DUZ: [number, number] = [12, 10];
const GOZ = (x: number, y: number, s: number): [number, number][] => [[x - 28 * s, y - 548 * s], [x + 28 * s, y - 548 * s]];
const MAVI = '#7CC8FF';

/** Gözyaşı: damla ya da fıskiye. g: 0 yok, 0-1 damla, >1 fıskiye. */
const Gozyasi: React.FC<{ x: number; y: number; s: number; t: number; g: number; b?: number }> = ({ x, y, s: s0, t, g, b = 1 }) => {
  const s = s0 * b;
  return (
  <g>
    {GOZ(x, y, s0).map(([ex, ey], k) => {
      const yon = k === 0 ? -1 : 1;
      if (g <= 1) {
        return Array.from({ length: 2 }, (_, i) => {
          const ph = (t * 0.9 + i * 0.5 + k * 0.3) % 1;
          return <path key={`${k}${i}`} d={`M${ex} ${ey + 14 * s + ph * 120 * s} q${8 * s} ${12 * s} 0 ${18 * s} q${-8 * s} ${-6 * s} 0 ${-18 * s}`} fill={MAVI} stroke={INK} strokeWidth={2} opacity={g * (1 - ph)} />;
        });
      }
      const guc = Math.min(1, g - 1);
      return Array.from({ length: 14 }, (_, i) => {
        const ph = (t * 1.6 + i / 14) % 1;
        const vx = yon * (260 + 60 * Math.sin(i)) * s * guc;
        const vy = -360 * s * guc;
        const px = ex + vx * ph;
        const py = ey + vy * ph + 900 * s * ph * ph * guc;
        return <circle key={`${k}${i}`} cx={px} cy={py} r={(7 + 4 * r1(i + k * 20)) * s} fill={MAVI} stroke={INK} strokeWidth={1.5} opacity={0.95 - ph * 0.4} />;
      });
    })}
  </g>
  );
};
const Gozluk: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g>
    {GOZ(x, y, s).map(([ex, ey], k) => <ellipse key={k} cx={ex} cy={ey} rx={26 * s} ry={22 * s} fill="#8FE3FF" fillOpacity={0.35} stroke="#2A8FD8" strokeWidth={7 * s} />)}
    <path d={`M${x - 74 * s} ${y - 548 * s} H${x - 54 * s} M${x + 54 * s} ${y - 548 * s} H${x + 74 * s}`} stroke="#2A8FD8" strokeWidth={8 * s} />
  </g>
);

/** Soğan (bütün, yarım, doğranmış). */
const Sogan: React.FC<{ x: number; y: number; kes: number; s?: number; buz?: number }> = ({ x, y, kes, s = 1, buz = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {kes < 0.5 ? (
      <g>
        <path d="M0 -110 C70 -110 100 -50 100 0 C100 60 50 90 0 90 C-50 90 -100 60 -100 0 C-100 -50 -70 -110 0 -110 Z" fill="#D9893A" stroke={INK} strokeWidth={5} />
        <path d="M0 -110 q-6 -24 -22 -34 M0 -110 q8 -22 22 -30" stroke="#A85A20" strokeWidth={6} fill="none" strokeLinecap="round" />
        {[-50, -20, 20, 50].map((d) => <path key={d} d={`M${d * 0.6} -100 Q${d * 1.4} 0 ${d * 0.6} 86`} stroke="#B86A28" strokeWidth={3} fill="none" opacity={0.7} />)}
      </g>
    ) : (
      <g>
        {[-1, 1].map((sg) => (
          <g key={sg} transform={`translate(${sg * 30 * Math.min(1, (kes - 0.5) * 2)} 0)`}>
            <path d={`M0 -110 C${sg * 70} -110 ${sg * 100} -50 ${sg * 100} 0 C${sg * 100} 60 ${sg * 50} 90 0 90 Z`} fill="#F4EAD0" stroke={INK} strokeWidth={5} />
            {[30, 55, 80].map((r) => <path key={r} d={`M0 ${-r} A${r} ${r} 0 0 ${sg > 0 ? 1 : 0} 0 ${r * 0.9}`} fill="none" stroke="#D8C9A0" strokeWidth={4} />)}
          </g>
        ))}
      </g>
    )}
    {buz > 0 && (
      <g opacity={buz}>
        <path d="M-90 -40 q20 -60 80 -70 M40 -100 q50 20 56 70" stroke="#E8F8FF" strokeWidth={10} fill="none" strokeLinecap="round" />
        {[[-70, -90], [80, -70], [-95, 30], [90, 40]].map(([a, b], i) => (
          <g key={i} transform={`translate(${a} ${b})`}>{[0, 60, 120].map((r) => <path key={r} d="M-16 0 H16" stroke="#E8F8FF" strokeWidth={5} transform={`rotate(${r})`} strokeLinecap="round" />)}</g>
        ))}
      </g>
    )}
  </g>
);

/* ---------- mutfak ---------- */
const cizgiPoz = (P: number): Poz => {
  const b: Poz = { x: CZ.x, y: CZ.y, s: CZ.s, goz: 'acik', agiz: 'eksi', kas: 'uzgun', bakis: [1, 0.6], golge: true, nefes: true, kolSag: DUZ, kolSol: DUZ };
  const dogra = (t: number, hiz = 7) => kol(TAHTA[0] - 120, 1130 + 40 * Math.max(0, Math.sin(t * hiz)), 1);
  if (P < C.hucre) return { ...b, kolSag: dogra(P), kolSol: kol(TAHTA[0] - 200, 1200, 1), goz: 'sikis', agiz: 'eksi' };
  // gözlükle mutlu doğrar, sonra gözlüğü çıkarır
  const cik = io(lin(P, C.cikar, C.cikar + 0.35));
  const kolSol: [number, number] = kolKaris(kol(TAHTA[0] - 200, 1200, 1), kol(CZ.x - 10, CZ.y - 548 * CZ.s - 60, 1), tepe(P, C.cikar - 0.1, C.cikar + 0.15, C.cikar + 0.45, C.cikar + 0.7));
  return { ...b, goz: P > C.cikar + 0.5 ? 'sikis' : 'mutlu', agiz: P > C.cikar + 0.5 ? 'eksi' : 'sirit', kas: P > C.cikar + 0.5 ? 'uzgun' : 'kalkik',
    kolSag: kolKaris(dogra(P, 9), DUZ, cik * 0), kolSol, bas: Math.sin(P * 4.5) * 3 * (1 - cik) };
};
const cizgiPozY = yumusat(cizgiPoz, 0);

const Mutfak: React.FC<{ T: number; P?: number; fiskiye?: boolean }> = ({ T, P, fiskiye }) => {
  const t = P ?? T;
  const p = cizgiPozY(t);
  const gozluk = t >= C.gozluk && t < C.cikar + 0.3;
  const yas = fiskiye ? 1.8 : t < C.hucre ? 0.9 : t > C.cikar + 0.5 ? lin(t, C.cikar + 0.5, 24.8) * 1.6 : 0;
  return (
    <Sahne ad="y7/mw-mutfak" u={lin(T, 0, 25)} ox={520} oy={1100}>
      <Toz t={T} x0={80} x1={1000} y0={260} y1={1300} />
      <rect x={533} y={800} width={324} height={336} rx={18} fill="#2A2036" opacity={0.6} />
      <rect x={TAHTA[0] - 150} y={TAHTA[1] - 18} width={300} height={34} rx={12} fill="#C88A4E" stroke={INK} strokeWidth={5} />
      <Sogan x={TAHTA[0] + 20} y={TAHTA[1] - 100} kes={1} s={0.8} />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${TAHTA[0] - 120 + i * 22} ${TAHTA[1] - 26} q8 -14 16 0`} stroke="#F4EAD0" strokeWidth={8} fill="none" />)}
      {/* yükselen gaz */}
      {Array.from({ length: 6 }, (_, i) => {
        const ph = (t * 0.5 + i / 6) % 1;
        return <circle key={i} cx={TAHTA[0] - 20 + Math.sin(t * 2 + i) * 40 - ph * 200} cy={TAHTA[1] - 120 - ph * 380} r={8} fill={SARI} opacity={gozluk ? 0.25 : 0.55 * Math.sin(ph * Math.PI)} />;
      })}
      <Zemin />
      <ellipse cx={p.x} cy={CZ.y + 6} rx={150} ry={22} fill="#000" opacity={0.35} />
      <Cizgi {...p} elSag={<g transform="rotate(-60)"><rect x={-7} y={-6} width={14} height={50} rx={5} fill="#3A2A2A" /><path d="M-8 44 H10 L4 160 Q-4 160 -8 130 Z" fill="#DDE2EA" stroke={INK} strokeWidth={3} /></g>} />
      {gozluk && <Gozluk x={p.x} y={p.y} s={CZ.s} />}
      {t >= C.cikar && t < C.cikar + 0.55 && <g transform={`translate(${p.x - 120} ${CZ.y - 548 * CZ.s - 60})`}><Gozluk x={0} y={548 * CZ.s} s={CZ.s * 0.8} /></g>}
      {yas > 0 && <Gozyasi x={p.x} y={p.y} s={CZ.s} t={T} g={yas} />}
    </Sahne>
  );
};

/* ---------- sunucu ---------- */
const Sunucu: React.FC<{ T: number; hedef: [number, number] }> = ({ T, hedef }) => {
  const SN = { x: 930, y: 1888, s: 0.9 };
  const g = io(lin(T, 0, 0.35));
  return (
    <g>
      <Cizgi x={SN.x} y={SN.y} s={SN.s} goz="sikis" agiz={Math.floor(T * 6) % 3 ? 'o' : 'eksi'} kas="uzgun" bakis={[-1, -0.4]} golge nefes
        kolSol={kolKaris(DUZ, ik(SN.x, SN.y, SN.s, hedef[0], hedef[1], -1), g)} kolSag={DUZ} />
      <Gozyasi x={SN.x} y={SN.y} s={SN.s} t={T} g={0.9} />
    </g>
  );
};

/* ---------- hücreler ---------- */
const Hucre: React.FC<{ T: number }> = ({ T }) => {
  const kes = lin(T, 2.9, 3.6);
  const bx = 540 - 40 + Math.sin(0) * 0;
  const karis = io(lin(T, 5.2, 6.3));
  const cols = 4, rows = 3, W = 220, H = 180, x0 = 100, y0 = 470;
  return (
    <Sahne ad="" u={lin(T, C.hucre, C.gaz)} ox={540} oy={800}>
      <Toz t={T} renk="#C8F0A0" />
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const x = x0 + c * W, y = y0 + r * H;
        const kesik = c === 1 || c === 2; // bıçak ortadan geçer
        const kir = kesik ? kes : 0;
        return (
          <g key={i}>
            <rect x={x + 6} y={y + 6} width={W - 12} height={H - 12} rx={30} fill="#DFF3C8" stroke="#6E9A4A" strokeWidth={kir > 0.5 ? 0 : 6} opacity={0.9} />
            {kir > 0.5 && <path d={`M${x + 6} ${y + 6} h${W * 0.4} l20 30 -24 30 M${x + W - 6} ${y + H - 6} h${-W * 0.4} l-18 -26 22 -28`} stroke="#6E9A4A" strokeWidth={6} fill="none" />}
            {/* iki bölme */}
            <rect x={x + 22} y={y + 24} width={W / 2 - 30} height={H - 48} rx={16} fill="#E9D4FF" stroke="#8A5AC8" strokeWidth={kir > 0.5 ? 0 : 4} opacity={1 - karis * (kesik ? 0.6 : 0)} />
            <rect x={x + W / 2 + 8} y={y + 24} width={W / 2 - 30} height={H - 48} rx={16} fill="#CFF7E0" stroke="#2FA866" strokeWidth={kir > 0.5 ? 0 : 4} opacity={1 - karis * (kesik ? 0.6 : 0)} />
            {Array.from({ length: 5 }, (_, j) => {
              const mx = kesik ? karis * (W / 2 - 40 + Math.sin(T * 3 + j) * 20) : 0;
              return <circle key={j} cx={x + 40 + (j % 3) * 18 + mx} cy={y + 50 + Math.floor(j / 3) * 40 + Math.sin(T * 4 + j) * 3} r={8} fill="#8A5AC8" />;
            })}
            {Array.from({ length: 3 }, (_, j) => {
              const mx = kesik ? -karis * (W / 2 - 40) : 0;
              const cx = x + W / 2 + 40 + (j % 2) * 30 + mx, cy = y + 60 + j * 26;
              return <path key={j} d={`M${cx} ${cy} L${cx + 15} ${cy - 8} A16 16 0 1 0 ${cx + 15} ${cy + 8} Z`} fill="#2FA866" />;
            })}
          </g>
        );
      })}
      {/* bıçak */}
      {T < 4.3 && (
        <g transform={`translate(${bx + 80} ${300 + 900 * io(kes)})`}>
          <path d="M-60 -260 L60 -260 L50 60 Q0 120 -50 60 Z" fill="#DDE2EA" stroke={INK} strokeWidth={6} />
          <path d="M-40 -240 L-30 40" stroke="#fff" strokeWidth={8} opacity={0.6} />
        </g>
      )}
      <g opacity={lin(T, 4.5, 4.9)}>
        <circle cx={160} cy={1100} r={14} fill="#8A5AC8" /><text x={186} y={1112} fontFamily={fontDuz} fontSize={34} fill={KREM}>chemical A</text>
        <path d="M450 1100 L465 1092 A16 16 0 1 0 465 1108 Z" fill="#2FA866" /><text x={490} y={1112} fontFamily={fontDuz} fontSize={34} fill={KREM}>enzyme</text>
      </g>
      <Sunucu T={T - C.hucre} hedef={[700, 1000]} />
    </Sahne>
  );
};

/* ---------- enzim makinesi ---------- */
const Gaz: React.FC<{ T: number }> = ({ T }) => (
  <Sahne ad="" u={lin(T, C.gaz, C.goz)} ox={540} oy={900}>
    <Toz t={T} renk="#FFE58A" />
    <g transform={`translate(420 1000) scale(${ob(lin(T, C.gaz, C.gaz + 0.35))})`}>
      <rect x={-200} y={-150} width={400} height={300} rx={50} fill="#2FA866" stroke={INK} strokeWidth={8} />
      {[-90, 0, 90].map((d, i) => (
        <g key={i} transform={`translate(${d} 0) rotate(${T * 200 * (i % 2 ? -1 : 1)})`}>
          <circle r={44} fill="#7FD9A4" stroke={INK} strokeWidth={5} />
          {[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x={-9} y={-58} width={18} height={18} fill="#7FD9A4" stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />)}
        </g>
      ))}
      <text x={0} y={120} textAnchor="middle" fontFamily={fontDuz} fontSize={36} fill="#fff">2 STEPS</text>
    </g>
    {/* giren mor kimyasallar */}
    {Array.from({ length: 6 }, (_, i) => {
      const ph = ((T - C.gaz) * 0.8 + i / 6) % 1;
      return <circle key={i} cx={-20 + ph * 240} cy={1000 + Math.sin(i * 2) * 60} r={14} fill="#8A5AC8" opacity={ph < 0.95 ? 1 : 0} />;
    })}
    {/* çıkan gaz molekülleri */}
    {Array.from({ length: 10 }, (_, i) => {
      const ph = ((T - 7.1) * 0.45 + i / 10) % 1;
      if (T < 7.1) return null;
      const x = 420 + Math.sin(T * 3 + i) * 50 + (r1(i + 50) - 0.5) * 140;
      const y = 830 - ph * 520;
      return (
        <g key={`g${i}`} transform={`translate(${x} ${y}) rotate(${T * 90 + i * 40})`} opacity={Math.sin(ph * Math.PI)}>
          <circle r={18} fill={SARI} stroke={INK} strokeWidth={3} /><circle cx={22} cy={-8} r={11} fill="#FF9A3A" stroke={INK} strokeWidth={3} /><circle cx={-20} cy={10} r={9} fill="#fff" stroke={INK} strokeWidth={3} />
        </g>
      );
    })}
    <path d="M680 760 v-260" stroke={KREM} strokeWidth={10} strokeLinecap="round" opacity={lin(T, 8.4, 8.7)} />
    <path d="M650 530 l30 -40 30 40" stroke={KREM} strokeWidth={10} fill="none" strokeLinecap="round" opacity={lin(T, 8.4, 8.7)} />
    <text x={720} y={640} fontFamily={fontDuz} fontSize={40} fill={KREM} opacity={lin(T, 8.4, 8.7)}>floats up</text>
    <Sunucu T={T - C.gaz} hedef={[620, 1000]} />
  </Sahne>
);

/* ---------- yüz yakın: alarm ve fıskiye ---------- */
const YUZ = { x: 540, s: 3.2, y: 2566 };
const Yuz: React.FC<{ T: number; fiskiye?: boolean }> = ({ T, fiskiye }) => {
  const alarm = T >= 11.25 && T < 12.8;
  const yas = fiskiye ? 1.9 : T < 12.75 ? lin(T, 12.0, 12.7) * 0.9 : 1 + lin(T, 12.75, 13.2);
  const [g1, g2] = GOZ(YUZ.x, YUZ.y, YUZ.s);
  return (
    <Sahne ad="" u={lin(T, C.goz, C.sor)} ox={540} oy={800}>
      <Toz t={T} renk="#FFE58A" />
      <Cizgi x={YUZ.x} y={YUZ.y} s={YUZ.s} goz={fiskiye || T > 11.3 ? 'sikis' : 'acik'} agiz={fiskiye || T > 11.3 ? 'kocaman' : 'o'} kas={fiskiye || T > 11.3 ? 'uzgun' : 'kalkik'} bakis={[0, 0.6]} nefes />
      {/* gaz gözlere süzülür */}
      {!fiskiye && T < 11.6 && Array.from({ length: 10 }, (_, i) => {
        const u = lin(T, 9.95 + i * 0.07, 10.9 + i * 0.07);
        const hedef = i % 2 ? g1 : g2;
        const x0 = 540 + (r1(i + 60) - 0.5) * 700;
        const x = x0 + (hedef[0] - x0) * io(u);
        const y = 1500 + (hedef[1] - 1500) * io(u);
        return <circle key={i} cx={x} cy={y} r={14} fill={SARI} stroke={INK} strokeWidth={3} opacity={u < 1 ? 1 : 0} />;
      })}
      {alarm && [g1, g2].map(([x, y], k) => (
        <g key={k} opacity={Math.floor(T * 8) % 2 ? 1 : 0.4}>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = -Math.PI / 2 + (i - 2) * 0.45 + (k ? 0.4 : -0.4);
            return <path key={i} d={`M${x + Math.cos(a) * 110} ${y + Math.sin(a) * 110} L${x + Math.cos(a) * 170} ${y + Math.sin(a) * 170}`} stroke="#FF3A2A" strokeWidth={14} strokeLinecap="round" />;
          })}
        </g>
      ))}
      {alarm && <rect x={0} y={0} width={1080} height={1920} fill="#FF2A2A" opacity={Math.floor(T * 8) % 2 ? 0.12 : 0} />}
      {yas > 0 && <Gozyasi x={YUZ.x} y={YUZ.y} s={YUZ.s} b={0.55} t={T} g={yas} />}
    </Sahne>
  );
};

/* ---------- soru kartı ---------- */
const Soru: React.FC<{ T: number }> = ({ T }) => {
  const kart = (i: number, ad: string, ic: React.ReactNode) => {
    const g = ob(lin(T, C.sor + 0.1 + i * 0.25, C.sor + 0.4 + i * 0.25));
    return (
      <g key={i} transform={`translate(${200 + i * 340} 900) scale(${g})`}>
        <rect x={-150} y={-180} width={300} height={360} rx={30} fill={KREM} stroke={INK} strokeWidth={6} />
        {ic}
        <text x={0} y={140} textAnchor="middle" fontFamily={fontDuz} fontSize={36} fill={INK}>{ad}</text>
      </g>
    );
  };
  return (
    <Sahne ad="" u={lin(T, C.sor, C.kiyas)} ox={540} oy={900}>
      <Toz t={T} />
      {kart(0, 'SHARP KNIFE?', <g transform="rotate(-30)"><path d="M-14 -120 H14 V-50 H-14 Z" fill="#3A2A2A" /><path d="M-16 -50 H16 L6 90 Q-6 90 -16 50 Z" fill="#DDE2EA" stroke={INK} strokeWidth={4} /></g>)}
      {kart(1, 'COLD ONION?', <Sogan x={0} y={-10} kes={0} s={0.8} buz={1} />)}
      {kart(2, 'GOGGLES?', <g transform="translate(0 -20)"><ellipse cx={-55} cy={0} rx={48} ry={40} fill="#8FE3FF" fillOpacity={0.5} stroke="#2A8FD8" strokeWidth={10} /><ellipse cx={55} cy={0} rx={48} ry={40} fill="#8FE3FF" fillOpacity={0.5} stroke="#2A8FD8" strokeWidth={10} /><path d="M-8 0 H8" stroke="#2A8FD8" strokeWidth={10} /></g>)}
      {Array.from({ length: 2 }, (_, i) => <text key={i} x={540} y={1250} textAnchor="middle" fontFamily={fontDuz} fontSize={70} fill={SARI} opacity={i ? 0 : 0.9}>?</text>)}
    </Sahne>
  );
};

/* ---------- kör vs keskin bıçak, soğuk soğan ---------- */
const Kiyas: React.FC<{ T: number }> = ({ T }) => {
  const soguk = T >= C.soguk;
  const kes = lin(T, soguk ? C.soguk + 0.3 : C.kiyas + 0.4, soguk ? C.soguk + 0.9 : C.kiyas + 1.0);
  const panel = (x: number, ad: string, ezik: number, bulut: number, renk: string, icerik?: React.ReactNode, hucreli = true) => (
    <g transform={`translate(${x} 0)`}>
      <rect x={-250} y={420} width={500} height={880} rx={30} fill={renk} opacity={0.18} />
      <text x={0} y={500} textAnchor="middle" fontFamily={fontDuz} fontSize={50} fill={KREM}>{ad}</text>
      {/* hücre sırası */}
      {hucreli && Array.from({ length: 12 }, (_, i) => {
        const cx = -165 + (i % 4) * 110, cy = 980 + Math.floor(i / 4) * 95;
        const ez = Math.abs(cx) < ezik * 220 && kes > 0.5;
        return <rect key={i} x={cx - 48} y={cy - 40} width={96} height={80} rx={18} fill={ez ? '#C89A6A' : '#DFF3C8'} stroke="#6E9A4A" strokeWidth={4} transform={ez ? `translate(0 ${cy * 0.3 + 10}) scale(1 0.7)` : undefined} />;
      })}
      {icerik}
      {/* gaz bulutu */}
      {Array.from({ length: Math.round(bulut * 14) }, (_, i) => {
        const ph = ((T - C.kiyas) * 0.5 + i / 14) % 1;
        return <circle key={i} cx={(r1(i + 70) - 0.5) * 300 * bulut} cy={(hucreli ? 900 : 760) - ph * 300 * kes} r={14} fill={SARI} stroke={INK} strokeWidth={2} opacity={kes * Math.sin(ph * Math.PI)} />;
      })}
    </g>
  );
  const bicak = (keskin: boolean) => (
    <g transform={`translate(0 ${640 + 280 * io(kes)})`}>
      <path d={keskin ? 'M-8 -160 L8 -160 L4 60 L0 80 L-4 60 Z' : 'M-30 -160 L30 -160 L28 60 Q0 80 -28 60 Z'} fill="#DDE2EA" stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <Sahne ad="" u={lin(T, C.kiyas, C.gozluk)} ox={540} oy={900}>
      <Toz t={T} />
      {!soguk ? (
        <g>
          {panel(285, 'DULL', 1, 1, '#C8584A', bicak(false))}
          {panel(795, 'SHARP', 0.3, 0.35, '#5BD68A', bicak(true))}
        </g>
      ) : (
        <g>
          {panel(285, 'WARM', 0.3, 0.7, '#E8803A', <Sogan x={0} y={900} kes={0} s={1.3} />, false)}
          {panel(795, 'COLD', 0.3, 0.3, '#5BB8FF', <Sogan x={0} y={900} kes={0} s={1.3} buz={1} />, false)}
        </g>
      )}
      <Sunucu T={T - C.kiyas} hedef={[760, 1150]} />
    </Sahne>
  );
};

const BASLIK: [number, number, string, number][] = [
  [0.85, C.hucre, 'ONE CUT.', 200],
  [C.hucre + 0.1, C.gaz, 'CELLS BREAK', 200],
  [C.gaz + 0.1, C.goz, 'A TEAR GAS', 200],
  [11.25, C.sor, 'EYES: ALARM!', 200],
  [C.sor + 0.1, C.kiyas, 'WHAT HELPS?', 200],
  [C.kiyas + 0.1, C.soguk, 'SHARP KNIFE.', 200],
  [C.soguk + 0.1, C.gozluk, 'COLD ONION.', 200],
  [C.gozluk + 0.1, 22.4, 'OR GOGGLES.', 200],
];
const EFEKT: [string, number, number][] = [
  ['y7/fiskiye', 0, 0.5],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/bicak-kirt', 0.9, 0.5], ['y7/bicak-kirt', 1.35, 0.5], ['y7/bicak-kirt', 1.8, 0.5],
  ['whoosh', C.hucre - 0.08, 0.12], ['y7/sik', 2.9, 0.5], ['y7/hucre-kir', 3.3, 0.5],
  ['whoosh', C.gaz - 0.08, 0.12], ['y7/puf', 7.1, 0.5], ['y7/tislama', 7.6, 0.25],
  ['whoosh', C.goz - 0.08, 0.12], ['y7/alarm', 11.25, 0.35], ['y7/fiskiye', 12.75, 0.55], ['y7/wah', 13.3, 0.25],
  ['whoosh', C.sor - 0.08, 0.12], ['y7/saat-tik', C.sor + 0.3, 0.35],
  ['whoosh', C.kiyas - 0.08, 0.12], ['y7/sik', C.kiyas + 0.5, 0.45], ['y7/hucre-kir', C.kiyas + 0.6, 0.3],
  ['y7/buzdolabi', C.soguk + 0.05, 0.45],
  ['whoosh', C.gozluk - 0.08, 0.12], ['y7/bicak-kirt', 21.3, 0.45], ['y7/bicak-kirt', 21.65, 0.45], ['y7/bicak-kirt', 22.0, 0.45], ['y7/bicak-kirt', 22.35, 0.45], ['y7/bicak-kirt', 22.7, 0.45],
  ['y7/fiskiye', 24.2, 0.4],
];

export const Y7O9: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Yuz T={13.2 + Math.max(0, T)} fiskiye />;
  else if (T < C.mutfak) {
    geri = lin(T, C.geri, C.mutfak);
    sahne = <Mutfak T={T} P={C.mutfak + (C.cikar + 1.4 - C.mutfak) * (1 - io(geri))} fiskiye={geri < 0.5} />;
  } else if (T < C.hucre) sahne = <Mutfak T={T} />;
  else if (T < C.gaz) sahne = <Hucre T={T} />;
  else if (T < C.goz) sahne = <Gaz T={T} />;
  else if (T < C.sor) sahne = <Yuz T={T} />;
  else if (T < C.kiyas) sahne = <Soru T={T} />;
  else if (T < C.gozluk) sahne = <Kiyas T={T} />;
  else sahne = <Mutfak T={T} />;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o9/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT}
        kesimler={[C.mutfak, C.hucre, C.gaz, C.goz, C.sor, C.kiyas, C.soguk, C.gozluk]} />
    </AbsoluteFill>
  );
};
