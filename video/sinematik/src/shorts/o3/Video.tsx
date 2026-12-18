/**
 * O-3 "Put Baking Soda in a Balloon. Then What?" (outlier tarifi, 18 Ara 2026).
 * Storyboard: /mnt/project-files/youtube-yatay/shorts/outlier-4/storyboard.md (v2), kareler o3sb/Storyboard.tsx.
 * Ses: ElevenLabs Jeremy (public/shorts/o3/ses.mp3, "sink?" sonrasına 0,7 sn bekleme eklendi).
 * Koca popo (Üçler 18 Ara): yalnızca Çizgi'nin tam boy göründüğü yerde-balon sahnesinde (S7).
 */
import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Caption } from '../../components/Caption';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, FPS, OFF, SDefs } from '../ortak';
import type { Word } from '../../captions';
import { arkaOlcek, CizgiArka, popo, POPO_BOY, PopoYan } from '../sessiz/komedi';
import { elKonum, lin, Poz } from '../sessiz/kit';
import {
  AGIZ, Arka, Balon, Baslik, Bugu, CizgiArkada, Esyalar, Isik, Kabarcik, Molekul, poz, r1, SISE, Sise, Tasma, Tebesir, Ter,
} from '../o3sb/Storyboard';
import WORDS from './words.json';

const words = WORDS as Word[];
const SES = 22.1;
const KUYRUK = 0.6;
export const O3_FRAMES = Math.round((SES + OFF + KUYRUK) * FPS);

const io = (u: number) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
const ob = (u: number) => { const c = 1.70158; const x = u - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
const tepe = (t: number, a: number, b: number, c: number, d: number) => lin(t, a, b) * (1 - lin(t, c, d));

/** Çekimler (ses saniyesi). */
const CEK = { s1: 0, s2: 2.25, s3: 5.2, s4: 7.3, s5: 10.8, s5b: 12.3, s6: 13.95, s7: 17.25, s8: 20.75 };

/** Mutfak sahnesi kapsayıcısı: arka plan 1,5 kat, en fazla %3 yavaş itme. */
const Mutfak: React.FC<{ u: number; ox?: string; children: React.ReactNode; ad?: string; zoom?: number }> = ({ u, ox = '540px 1180px', children, ad = 'mutfak', zoom = 1.5 }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom * (1 + 0.03 * u)})`, transformOrigin: ox }}>
    <Arka ad={ad} />
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <SDefs />
      {children}
    </svg>
  </div>
);

/** Havada süzülen toz (ışık huzmesinde, yavaşça kayar). */
const Toz: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {Array.from({ length: 22 }, (_, i) => {
      const x = 240 + ((r1(i + 200) * 560 + t * (8 + r1(i + 201) * 14)) % 560);
      const y = 480 + ((r1(i + 202) * 800 - t * (6 + r1(i + 203) * 10) + 800) % 800);
      return <circle key={i} cx={x} cy={y} r={1.8 + r1(i + 204) * 2} fill="#FFF1C9" opacity={0.35 + 0.3 * Math.sin(t * 2 + i)} />;
    })}
  </g>
);

/** S1 / S8: şişenin ağzına takılı, sarkan balon (döngü karesi). */
const S1: React.FC<{ t: number; son?: boolean }> = ({ t, son }) => {
  const [ax, ay] = AGIZ;
  const yuz = son && t > 0.1 && t < 1.55;
  const p = poz({ goz: yuz ? 'mutlu' : 'acik', agiz: yuz ? 'sirit' : 'o', kas: 'kalkik', bakis: [1, 0.6], sag: [ax + 30, ay - 20] });
  const sal = son ? 0 : Math.sin(t * 2.4) * 3;
  return (
    <Mutfak u={son ? 0 : lin(t, 0, 2.25)}>
      <Isik />
      <Toz t={son ? 0 : t} />
      <CizgiArkada p={p} />
      <Esyalar huni />
      <Sise />
      <Bugu />
      <g transform={`rotate(${sal} ${ax} ${ay})`}><Balon x={ax} y={ay} tip="sarkik" karbonat /></g>
    </Mutfak>
  );
};

/** S2: huniyle balona karbonat dökülür; "Vinegar"da şişeye bakış. */
const S2: React.FC<{ t: number }> = ({ t }) => {
  const bx = 600, by = 1150;
  const k = lin(t, 0.1, 0.6);
  const kasikY = by - 116 - 40 * (1 - k);
  const egik = 30 * lin(t, 0.5, 0.9);
  const dok = tepe(t, 0.7, 0.9, 1.9, 2.1);
  const sirke = lin(t, 3.89 - 2.25 - 0.1, 3.89 - 2.25 + 0.3);
  const p = poz({ goz: 'acik', agiz: 'sirit', bakis: [1 - sirke * 0.3, 0.8 + sirke * 0.6], sol: [bx - 6, by + 30], sag: [bx + 10, kasikY - 4] });
  return (
    <Mutfak u={lin(t, 0, 2.95)} ox={`${600 + sirke * 40}px ${1180 + sirke * 120}px`}>
      <Isik />
      <Toz t={t + 2} />
      <CizgiArkada p={p} />
      <Esyalar kasik={false} />
      <Sise />
      <Bugu />
      <g transform={`translate(${bx} ${by}) rotate(180)`}>
        <g transform={`scale(${1 + 0.12 * lin(t, 0.8, 2)})`}><Balon x={0} y={0} tip="sarkik" karbonat /></g>
      </g>
      <path d={`M${bx - 40} ${by - 60} L${bx + 40} ${by - 60} L${bx + 8} ${by - 8} V${by + 10} H${bx - 8} V${by - 8} Z`} fill="#C9CED8" stroke={INK} strokeWidth={3} />
      <g transform={`rotate(${egik} ${bx - 20} ${kasikY})`}>
        <path d={`M${bx - 120} ${kasikY + 4} H${bx - 10}`} stroke="#B9874E" strokeWidth={10} strokeLinecap="round" />
        <ellipse cx={bx + 14} cy={kasikY} rx={34} ry={14} fill="#B9874E" stroke={INK} strokeWidth={3} />
        {egik < 20 && <ellipse cx={bx + 14} cy={kasikY - 6} rx={24} ry={8} fill="#FFFDF4" />}
      </g>
      {dok > 0 && Array.from({ length: 18 }, (_, i) => {
        const yy = ((t * 260 + i * 19) % 60);
        return <circle key={i} cx={bx + 2 + ((i * 7) % 12) - 6} cy={by - 92 + yy} r={2.6 + (i % 3)} fill="#FFFDF4" opacity={dok} />;
      })}
      {/* sirke etiketine kısa ışık */}
      <rect x={SISE.x - 46} y={SISE.taban - 126} width={92} height={58} rx={8} fill="none" stroke="#FFC46B" strokeWidth={6} opacity={tepe(t, 1.6, 1.8, 2.6, 2.9)} />
    </Mutfak>
  );
};

/** Balonun şişme oranı (S3-S5). */
const sisme = (T: number) => 0.28 + 0.42 * io(lin(T, 6.4, 7.3)) + 0.3 * io(lin(T, 10.8, 12.0));

/** S3: balon dikilir, toz düşer, köpük yükselir, balon şişmeye başlar. S5a: tam şişer. */
const S3: React.FC<{ T: number; buyuk?: boolean }> = ({ T, buyuk }) => {
  const [ax, ay] = AGIZ;
  const dik = io(lin(T, 5.3, 5.85));
  const kopuk = lin(T, 6.35, 7.2);
  const b = sisme(T);
  const sok = T > 6.4;
  const titre = sok ? Math.sin(T * 60) * 2 * (1 - lin(T, 6.4, 7)) : 0;
  const p = poz({
    goz: sok ? 'sok' : 'acik', agiz: sok ? 'kocaman' : 'o', kas: 'kalkik', bakis: [1, sok ? -0.4 : 0.4], egim: sok ? -6 : 0,
    sag: sok ? [560, 1050] : [ax + 30, ay - 20], sol: sok ? [250, 1080] : undefined,
  });
  const u = buyuk ? lin(T, CEK.s5, CEK.s5b) : lin(T, CEK.s3, CEK.s4);
  return (
    <Mutfak u={u}>
      <Isik />
      <Toz t={T} />
      <g transform={`translate(${titre} 0)`}><CizgiArkada p={p} /></g>
      {sok && <><Ter x={300} y={1010 + ((T * 60) % 30)} /><Ter x={460} y={1030 + ((T * 60 + 12) % 30)} /></>}
      <Esyalar huni />
      <Sise kopuk={kopuk} seviye={0.45 + 0.1 * kopuk} />
      <Bugu />
      {dik < 1 ? (
        <g transform={`rotate(${-150 * dik} ${ax} ${ay})`}><Balon x={ax} y={ay} tip="sarkik" karbonat /></g>
      ) : (
        <Balon x={ax} y={ay} tip="dolu" b={b + 0.015 * Math.sin(T * 30) * kopuk} />
      )}
      {dik > 0.6 && dik < 1 && Array.from({ length: 10 }, (_, i) => <circle key={i} cx={ax - 8 + (i % 4) * 5} cy={ay + 10 + ((T * 400 + i * 17) % 120)} r={3} fill="#FFFDF4" />)}
      {kopuk > 0.5 && <g opacity={lin(T, 6.8, 7.1)}><Tasma /></g>}
    </Mutfak>
  );
};

/** S4: şişenin içi, kabarcıklar yükselir. */
const S4: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: 'absolute', inset: 0 }}>
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + 0.03 * lin(t, 0, 3.5)})`, transformOrigin: '540px 1000px' }}>
      <Arka ad="sise-ici" />
    </div>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(0 ${-((t * 220) % 1500)})`}><Kabarcik /></g>
      <g transform={`translate(0 ${1500 - ((t * 220) % 1500)})`}><Kabarcik /></g>
      {[[280, 820], [760, 560], [520, 330]].map(([x, y], i) => <Molekul key={i} x={x + Math.sin(t * 3 + i) * 20} y={y - t * 90} s={1.1} />)}
    </svg>
  </div>
);

/** S5b: tebeşir kartı, satırlar sırayla gelir. */
const S5b: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + 0.03 * lin(t, 0, 1.65)})`, transformOrigin: '540px 1000px' }}>
    <Arka ad="kart" />
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <clipPath id="tebesir-ac"><rect x={0} y={0} width={1080} height={480 + 1100 * io(lin(t, 0, 0.9))} /></clipPath>
      </defs>
      <g clipPath="url(#tebesir-ac)"><Tebesir /></g>
      <g opacity={tepe(t, 0.45, 0.6, 1.4, 1.6)} transform={`translate(540 1040) scale(${1 + 0.15 * ob(lin(t, 0.45, 0.75))}) translate(-540 -1040)`}>
        <ellipse cx={540} cy={1020} rx={170} ry={90} fill="none" stroke="#FFC46B" strokeWidth={6} />
      </g>
    </svg>
  </div>
);

/** S6: bağlı balon elde, "float or sink?", saat tıkırdar; sonda bırakılır. */
const S6: React.FC<{ t: number }> = ({ t }) => {
  const birak = lin(t, 3.05, 3.3);
  const hx = 520, hy = 880;
  const p = poz({ goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [0.6 + 0.3 * Math.sin(t * 3), -1 + birak * 1.6], sag: [hx, hy + birak * 40] });
  const by = hy - 10 + 900 * birak * birak;
  const tik = Math.floor(t * 2) % 2;
  return (
    <Mutfak u={lin(t, 0, 3.3)}>
      <Isik />
      <Toz t={t + 9} />
      <CizgiArkada p={p} />
      <Esyalar huni kopukGol />
      <Sise />
      <Bugu />
      <g transform={`rotate(${Math.sin(t * 2.2) * 4 * (1 - birak)} ${hx + 4} ${hy})`}><Balon x={hx + 4} y={by} tip="bagli" b={0.9} /></g>
      {[[300, 760, -12], [740, 700, 14], [700, 980, 8]].map(([x, y, r], i) => {
        const g = ob(lin(t, 0.9 + i * 0.25, 1.2 + i * 0.25));
        return <g key={i} transform={`translate(${x} ${y + Math.sin(t * 3 + i) * 8}) rotate(${r}) scale(${g})`}><text x={0} y={0} fontFamily={fontDuz} fontSize={70} fill="#FFC46B" stroke={INK} strokeWidth={6} paintOrder="stroke">?</text></g>;
      })}
      <g transform={`translate(790 1210) rotate(${tik ? 4 : -4})`}>
        <circle cx={0} cy={0} r={46} fill="#FFF4DC" stroke={INK} strokeWidth={4} />
        <path d={`M0 0 L${Math.sin(t * 4) * 30} ${-Math.cos(t * 4) * 30} M0 0 L20 12`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M-10 -56 h20" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </g>
    </Mutfak>
  );
};

/** S7: yerde. Balon düşer, yere çarpar; Çizgi tam boy, KOCA POPO (yan + eğilip arkası dönük). */
const S7_ARKA: [number, number, boolean, number?][] = [[0.95, 2.35, true, 0.1]];
const S7: React.FC<{ t: number }> = ({ t }) => {
  const x = 380, y = 1840, s = 1.75;
  const yer = 0.32; // balonun yere değdiği an (çekim saniyesi)
  const dus = lin(t, 0, yer);
  const sek = t > yer ? Math.abs(Math.sin((t - yer) * 9)) * 60 * Math.exp(-(t - yer) * 6) : 0;
  const bx = x + 150;
  const byy = t < yer ? 900 + (y + 4 - 900) * dus * dus : y + 4 - sek;
  const ez = t > yer ? 1 + 0.18 * Math.exp(-(t - yer) * 8) * Math.cos((t - yer) * 30) : 1;
  const ao = arkaOlcek(t, S7_ARKA);
  const pp = popo(t, ao.a0, ao.sal);
  const zipla = t > yer ? -26 * Math.exp(-(t - yer) * 7) * Math.abs(Math.sin((t - yer) * 14)) : 0;
  const p: Poz = { x, y, s, goz: t < yer + 0.05 ? 'acik' : 'sok', agiz: 'o', kas: 'kalkik', bakis: [0.6, 0.4 + dus * 0.6], bas: -10, kolSag: [40, 30], kolSol: [-6, -30], golge: true };
  const vurus: [number, number][] = [[yer + 0.02, 0.14], [2.45, 0.08]];
  const terazi = ob(lin(t, 2.2, 2.55));
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + 0.03 * lin(t, 0, 3.5)}) translate(0 ${t > yer ? Math.sin((t - yer) * 50) * 8 * Math.exp(-(t - yer) * 10) : 0}px)`, transformOrigin: '540px 1500px' }}>
        <Arka ad="zemin" />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <SDefs />
          {ao.yan > 0.001 && (
            <g transform={`translate(0 ${zipla}) translate(${x} ${y}) scale(${ao.yan} 1) translate(${-x} ${-y})`}>
              <Cizgi {...p} kalcaEk={<PopoYan t={t} vurus={vurus} olcek={POPO_BOY} />} />
            </g>
          )}
          {ao.arka > 0.001 && (
            <CizgiArka x={x} y={y} s={s} sx={-ao.arka} el={[bx - 40, y - 120]} kalca={pp.kalca} sal={pp.sal} salGec={pp.salGec} don={ao.don} t={t} vurus={vurus} />
          )}
          <g transform={`translate(${bx} ${byy}) scale(${ez} ${2 - ez}) translate(${-bx} ${-byy})`}>
            <Balon x={bx} y={byy} tip="yerde" b={0.95} />
          </g>
          {t > yer && t < yer + 0.5 && (
            <g opacity={1 - lin(t, yer, yer + 0.5)}>
              <path d={`M${bx - 120} ${y - 30} l-30 -20 M${bx + 120} ${y - 30} l30 -20 M${bx} ${y - 250} v-30`} stroke="#FFF4DC" strokeWidth={8} strokeLinecap="round" />
              {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={bx - 110 + r1(i + 140) * 220} cy={y - r1(i + 141) * 40 - (t - yer) * 80} r={4 + r1(i + 142) * 6} fill="#FFF4DC" opacity={0.6} />)}
            </g>
          )}
          <g transform={`translate(880 1020) scale(${0.62 * terazi})`} opacity={terazi > 0 ? 1 : 0}>
            <rect x={-150} y={-120} width={300} height={250} rx={24} fill="#FFF4DC" stroke={INK} strokeWidth={4} />
            <path d="M0 -80 V70 M-100 70 H100" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <g transform={`rotate(${-12 * ob(lin(t, 2.4, 2.8))} 0 -60)`}>
              <path d="M-110 -60 L110 -60" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <path d="M-110 -60 v20 M110 -60 v20" stroke={INK} strokeWidth={3} />
              <path d="M-150 -40 q40 26 80 0 z" fill="#E8413A" stroke={INK} strokeWidth={3} />
              <path d="M70 -40 q40 26 80 0 z" fill="#8FD3FF" stroke={INK} strokeWidth={3} />
            </g>
            <text x={-110} y={30} fontFamily={fontDuz} fontSize={26} textAnchor="middle" fill={INK}>CO₂</text>
            <text x={-110} y={58} fontFamily={fontDuz} fontSize={20} textAnchor="middle" fill={INK}>1.8 g/L</text>
            <text x={110} y={30} fontFamily={fontDuz} fontSize={26} textAnchor="middle" fill={INK}>AIR</text>
            <text x={110} y={58} fontFamily={fontDuz} fontSize={20} textAnchor="middle" fill={INK}>1.2 g/L</text>
          </g>
        </svg>
      </div>
    </div>
  );
};

const BASLIK: [number, number, string, number][] = [
  [CEK.s1, CEK.s2, 'NO BREATH NEEDED', 300],
  [CEK.s2, CEK.s3, '1 TBSP\nBAKING SODA', 300],
  [6.42, CEK.s4, 'WHOOSH', 300],
  [CEK.s4, CEK.s5, 'CO₂', 260],
  [CEK.s5, CEK.s5b, 'UP TO ~4 L\n(IN THEORY)', 300],
  [CEK.s6, CEK.s7, 'FLOAT\nOR SINK?', 150],
  [CEK.s7, CEK.s8, 'IT SINKS', 300],
];


/** Efektler: [dosya, ses saniyesi, kazanç]. */
const EFEKT: [string, number, number][] = [
  ['o3/mers', 0.0, 0.25],
  ['whoosh', CEK.s2 - 0.08, 0.1], ['o3/serpme', 2.95, 0.5],
  ['whoosh', CEK.s3 - 0.08, 0.1], ['o3/kopur', 6.35, 0.55],
  ['whoosh', CEK.s4 - 0.08, 0.12],
  ['o3/sisme', CEK.s5, 0.45],
  ['o3/tebesir', CEK.s5b + 0.05, 0.4],
  ['tick', CEK.s6 + 0.5, 0.25], ['tick', CEK.s6 + 1.0, 0.25], ['tick', CEK.s6 + 1.5, 0.25], ['tick', CEK.s6 + 2.0, 0.25], ['tick', CEK.s6 + 2.5, 0.3], ['tick', CEK.s6 + 3.0, 0.3],
  ['o3/gum', CEK.s7 + 0.3, 0.7], ['o3/popo', CEK.s7 + 0.36, 0.45], ['o3/popo', CEK.s7 + 1.0, 0.35],
  ['ding', 19.45, 0.2],
  ['whoosh', CEK.s8 - 0.08, 0.1],
];

export const O3: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF; // ses saniyesi
  let sahne: React.ReactNode;
  if (T < CEK.s2) sahne = <S1 t={Math.max(0, T)} />;
  else if (T < CEK.s3) sahne = <S2 t={T - CEK.s2} />;
  else if (T < CEK.s4) sahne = <S3 T={T} />;
  else if (T < CEK.s5) sahne = <S4 t={T - CEK.s4} />;
  else if (T < CEK.s5b) sahne = <S3 T={T} buyuk />;
  else if (T < CEK.s6) sahne = <S5b t={T - CEK.s5b} />;
  else if (T < CEK.s7) sahne = <S6 t={T - CEK.s6} />;
  else if (T < CEK.s8) sahne = <S7 t={T - CEK.s7} />;
  else sahne = <S1 t={T - CEK.s8} son />;
  const b = BASLIK.find(([a, z]) => T >= a && T < z);
  const bu = b ? interpolate(T, [b[0], b[0] + 0.18], [0.6, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      {b && <div style={{ position: 'absolute', inset: 0, transform: `scale(${ob(Math.min(1, (bu - 0.6) / 0.4)) * 0.4 + 0.6})`, transformOrigin: `540px ${b[3] + 60}px` }}><Baslik s={b[2]} y={b[3]} /></div>}
      <Sequence from={Math.round(OFF * FPS)} durationInFrames={Math.round((SES + 0.1) * FPS)}>
        <div style={{ position: 'absolute', left: 60, right: 60, bottom: 330, display: 'flex', justifyContent: 'center', textAlign: 'center' }}>
          <Caption words={words} color="#fff" accent="#FFD54A" size={70} style={{ fontFamily: fontDuz, transformOrigin: 'center', textShadow: `0 4px 0 ${INK}, 0 0 20px rgba(0,0,0,0.9)`, WebkitTextStroke: `2px ${INK}` }} />
        </div>
      </Sequence>
      {/* sabit logo katmanı */}
      <div style={{ position: 'absolute', right: 44, top: 60, fontFamily: fontDuz, fontSize: 40, color: '#FFF4DC', opacity: 0.85 }}>ucler.</div>
      <Sequence from={Math.round(OFF * FPS)}>
        <Audio src={staticFile('shorts/o3/ses.mp3')} />
      </Sequence>
      <Audio src={staticFile('sfx/music-happy.mp3')} loop volume={(x) => interpolate(x, [0, 10, O3_FRAMES - 12, O3_FRAMES], [0, 0.05, 0.05, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
      {EFEKT.map(([ad, sn, v], i) => (
        <Sequence key={`e${i}`} from={Math.max(0, Math.round((sn + OFF) * FPS))} durationInFrames={FPS * 4}>
          <Audio src={staticFile(`sfx/${ad}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
