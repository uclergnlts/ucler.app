/** Y7 tam animasyon Short'ları için ortak parçalar (sahne kabuğu, toz, buhar, zemin, alev, yazı katmanı). */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile } from 'remotion';
import { Caption } from '../../components/Caption';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { FPS, OFF, SDefs } from '../ortak';
import { lin } from '../sessiz/kit';
import { Baslik, KREM, r1 } from '../y7sb/parcalar';

export const io = (u: number) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
export const ob = (u: number) => { const c = 1.70158; const x = u - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
export const tepe = (t: number, a: number, b: number, c: number, d: number) => io(lin(t, a, b)) * (1 - io(lin(t, c, d)));
export const karis = (a: number, b: number, u: number) => a + (b - a) * u;
export const kolKaris = (a: [number, number], b: [number, number], u: number): [number, number] => [karis(a[0], b[0], u), karis(a[1], b[1], u)];

export const Sahne: React.FC<{ ad: string; u: number; ox: number; oy: number; z0?: number; karart?: number; sars?: number; ayna?: boolean; children?: React.ReactNode; on?: React.ReactNode }> = ({ ad, u, ox, oy, z0 = 1, karart = 0, sars = 0, ayna = false, children, on }) => (
  <AbsoluteFill>
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${sars * Math.sin(u * 400)}px, ${sars * Math.cos(u * 330)}px) scale(${z0 * (1 + 0.035 * io(u))})`, transformOrigin: `${ox}px ${oy}px` }}>
      {ad ? <Img src={staticFile(`${ad}.png`)} style={{ position: 'absolute', left: 0, top: -8, width: 1080, height: 1936, objectFit: 'cover', transform: ayna ? 'scaleX(-1)' : undefined }} /> : <div style={{ position: 'absolute', inset: 0, background: '#22184A' }} />}
      {karart > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(14,10,30,${karart})` }} />}
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <SDefs />
        {children}
      </svg>
    </div>
    {on}
  </AbsoluteFill>
);

export const Toz: React.FC<{ t: number; x0?: number; x1?: number; y0?: number; y1?: number; renk?: string; n?: number }> = ({ t, x0 = 100, x1 = 980, y0 = 300, y1 = 1500, renk = '#FFE9BF', n = 26 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const w = x1 - x0, h = y1 - y0;
      const x = x0 + ((r1(i + 300) * w + t * (10 + r1(i + 301) * 18)) % w);
      const y = y0 + ((r1(i + 302) * h - t * (8 + r1(i + 303) * 14) + h * 4) % h);
      return <circle key={i} cx={x} cy={y} r={1.6 + r1(i + 304) * 2.4} fill={renk} opacity={0.25 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2.3 + i))} />;
    })}
  </g>
);

export const Buhar: React.FC<{ x: number; y: number; t: number; s?: number; o?: number; n?: number; renk?: string }> = ({ x, y, t, s = 1, o = 0.7, n = 4, renk = '#FFF6E6' }) => (
  <g opacity={o}>
    {Array.from({ length: n }, (_, i) => {
      const ph = (t * 0.7 + i / n) % 1;
      const yy = y - ph * 260 * s;
      const xx = x + (i - (n - 1) / 2) * 34 * s + Math.sin(t * 3 + i * 2) * 14 * s;
      return <path key={i} d={`M${xx} ${yy} c${-22 * s} ${-30 * s} ${22 * s} ${-50 * s} 0 ${-80 * s} c${-22 * s} ${-30 * s} ${22 * s} ${-50 * s} 0 ${-80 * s}`} stroke={renk} strokeWidth={10 * s} fill="none" strokeLinecap="round" opacity={Math.sin(ph * Math.PI) * 0.8} />;
    })}
  </g>
);

export const Zemin: React.FC<{ y?: number }> = ({ y = 1760 }) => (
  <g>
    <defs>
      <linearGradient id="y7-zemin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1C1430" stopOpacity={0} />
        <stop offset="0.25" stopColor="#1C1430" stopOpacity={0.85} />
        <stop offset="1" stopColor="#120C22" stopOpacity={1} />
      </linearGradient>
    </defs>
    <rect x={0} y={y} width={1080} height={1920 - y} fill="url(#y7-zemin)" />
    <path d={`M0 ${y + 46} H1080`} stroke="#3A2A5C" strokeWidth={4} opacity={0.6} />
  </g>
);

/** Titreşen, canlı alev (zamanla dalgalanır). x merkez, y taban. */
export const CanliAlev: React.FC<{ x: number; y: number; t: number; w?: number; h?: number; o?: number; n?: number }> = ({ x, y, t, w = 220, h = 260, o = 1, n = 9 }) => (
  <g opacity={o}>
    <ellipse cx={x} cy={y - h * 0.45} rx={w * 1.2} ry={h * 0.95} fill="#FF9A2E" opacity={0.16 + 0.05 * Math.sin(t * 17)} />
    {Array.from({ length: n }, (_, i) => {
      const u = i / (n - 1) - 0.5;
      const titre = 0.8 + 0.25 * Math.sin(t * (9 + i) + i * 1.7) + 0.1 * Math.sin(t * 23 + i);
      const hh = h * (0.5 + 0.5 * (1 - Math.abs(u) * 1.6)) * titre;
      const xx = x + u * w + Math.sin(t * 7 + i) * 6;
      const sal = Math.sin(t * 6 + i * 0.9) * 14;
      return (
        <g key={i}>
          <path d={`M${xx - 34} ${y} C${xx - 46} ${y - hh * 0.5} ${xx - 10 + sal * 0.5} ${y - hh * 0.7} ${xx + sal} ${y - hh} C${xx + 18 + sal * 0.5} ${y - hh * 0.6} ${xx + 46} ${y - hh * 0.45} ${xx + 34} ${y} Z`} fill={i % 2 ? '#FF6A2A' : '#FF8A2E'} />
          <path d={`M${xx - 20} ${y} C${xx - 24} ${y - hh * 0.35} ${xx - 4} ${y - hh * 0.5} ${xx + sal * 0.6} ${y - hh * 0.62} C${xx + 12} ${y - hh * 0.4} ${xx + 26} ${y - hh * 0.3} ${xx + 20} ${y} Z`} fill="#FFD25E" />
        </g>
      );
    })}
    {Array.from({ length: 8 }, (_, i) => {
      const ph = (t * 1.3 + r1(i + 500)) % 1;
      return <circle key={`k${i}`} cx={x + (r1(i + 501) - 0.5) * w * 1.2 + Math.sin(t * 5 + i) * 20} cy={y - h * 0.4 - ph * h * 1.1} r={3 + r1(i + 502) * 4} fill="#FFD25E" opacity={1 - ph} />;
    })}
  </g>
);

/** Geri sarma katmanı. */
export const GeriSarKatman: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    {Array.from({ length: 24 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: ((i * 80 + f * 37) % 1920), height: 6, background: 'rgba(255,255,255,0.18)' }} />)}
    <div style={{ position: 'absolute', left: 60, top: 64, fontFamily: fontDuz, fontSize: 64, color: KREM, background: 'rgba(14,17,23,0.75)', padding: '6px 26px', borderRadius: 16 }}>◀◀</div>
  </AbsoluteFill>
);

/** Başlık + altyazı + logo + ses + efektler. */
export const Katmanlar: React.FC<{
  T: number; f: number; words: Word[]; ses: string; sesSure: number; baslik: [number, number, string, number][]; efekt: [string, number, number][];
  kesimler: number[]; ortam?: [string, number, number, number][]; kucuk?: [number, number, string][];
}> = ({ T, f, words, ses, sesSure, baslik, efekt, kesimler, ortam = [], kucuk = [] }) => {
  const b = baslik.find(([a, z]) => T >= a && T < z);
  const bu = b ? ob(lin(T, b[0], b[0] + 0.22)) : 1;
  const kesim = kesimler.map((c) => tepe(T, c - 0.03, c, c, c + 0.07)).reduce((a, x) => Math.max(a, x), 0);
  const k = kucuk.find(([a, z]) => T >= a && T < z);
  return (
    <>
      {kesim > 0 && <AbsoluteFill style={{ background: '#FFF4DC', opacity: kesim * 0.22 }} />}
      {b && <div style={{ position: 'absolute', inset: 0, transform: `scale(${0.6 + 0.4 * bu})`, transformOrigin: `540px ${b[3] + 60}px` }}><Baslik s={b[2]} y={b[3]} boy={b[2].split('\n').some((l) => l.length > 14) ? 84 : 96} /></div>}
      {k && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center' }}>
          <span style={{ fontFamily: fontDuz, fontSize: 40, color: KREM, background: 'rgba(160,30,30,0.85)', padding: '8px 24px', borderRadius: 14 }}>{k[2]}</span>
        </div>
      )}
      <Sequence from={Math.round(OFF * FPS)} durationInFrames={Math.round((sesSure + 0.1) * FPS)}>
        <div style={{ position: 'absolute', left: 60, right: 60, bottom: 330, display: 'flex', justifyContent: 'center', textAlign: 'center' }}>
          <Caption words={words} color="#fff" accent="#FFD54A" size={70} style={{ fontFamily: fontDuz, transformOrigin: 'center', textShadow: `0 4px 0 ${INK}, 0 0 20px rgba(0,0,0,0.9)`, WebkitTextStroke: `2px ${INK}` }} />
        </div>
      </Sequence>
      <div style={{ position: 'absolute', right: 44, top: 60, fontFamily: fontDuz, fontSize: 40, color: KREM, opacity: 0.85 }}>ucler.</div>
      <Sequence from={Math.round(OFF * FPS)}><Audio src={staticFile(ses)} /></Sequence>
      {ortam.map(([ad, a, z, v], i) => (
        <Sequence key={`o${i}`} from={Math.round((a + OFF) * FPS)} durationInFrames={Math.max(1, Math.round((z - a) * FPS))}>
          <Audio src={staticFile(`sfx/${ad}.mp3`)} loop volume={v} />
        </Sequence>
      ))}
      {efekt.map(([ad, sn, v], i) => (
        <Sequence key={`e${i}`} from={Math.max(0, Math.round((sn + OFF) * FPS))} durationInFrames={FPS * 4}>
          <Audio src={staticFile(`sfx/${ad}.mp3`)} volume={v} />
        </Sequence>
      ))}
      {void f}
    </>
  );
};
