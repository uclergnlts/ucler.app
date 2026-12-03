/**
 * S-42 "Why printers always break before deadlines". Kaynak: mürekkep püskürtmeli kafada kuruma/tıkanma (HP, Epson destek belgeleri),
 * temizleme döngüleri mürekkep harcar (Consumer Reports 2013: seyrek kullanımda mürekkebin önemli kısmı bakıma gider),
 * kartuş çipi "boş" dediğinde kartuşta mürekkep kalır (TÜV Rheinland/Which? testleri, %8-45). Arka plan: b02 çalışma odası (mevcut).
 */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { clamp, INK } from '../../kit';
import { makeShort, pop } from '../ortak';
import { sahne, Kart, Yazi } from '../seri/kit';
import { Kartus, Yazici } from '../seri/parcalar';
import raw from './words.json';

const WORDS = raw as Word[];

const Kagit: React.FC = () => (
  <g transform="rotate(-12)">
    <rect x={-70} y={-95} width={140} height={190} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M-45 ${-55 + i * 35} h90`} stroke="#AEB6CC" strokeWidth={8} />
    ))}
  </g>
);
const cz = { x: 330, y: 1840, s: 1.3, bakis: [1, 0] as [number, number], kolSag: [70, 50] as [number, number], elSag: <Kagit /> };
const Y: React.FC<{ t: number }> = () => <Yazici x={740} y={1180} s={0.9} hata />;

export const S42_ILK = sahne({ b: '02', zoom: [1.15, 1.25], origin: [540, 1150], cz: { ...cz, goz: 'sikis', agiz: 'kocaman', kas: 'uzgun' }, X: Y, p: { t: 'DEADLINE!', at: -0.4, size: 150, renk: '#FF6B5A' } });
const S2 = sahne({ b: '02', zoom: [1.35, 1.5], origin: [740, 1150], karart: 0.2, shake: 0.1, X: Y, p: { t: 'ERROR', at: 'stops.', size: 150, renk: '#FF4A3A' } });
const S3 = sahne({ b: '02', zoom: [1.25, 1.35], origin: [540, 1150], cz: { ...cz, goz: 'yari', agiz: 'duz', kas: 'catik' }, X: Y, p: { t: 'AGAIN.', size: 150 } });
const S4 = sahne({ b: '02', zoom: [1.2, 1.3], origin: [450, 1150], cz: { ...cz, goz: 'yari', agiz: 'eksi', kas: 'kalkik' }, X: Y, p: { t: 'BAD LUCK?', size: 120 } });
const S5 = sahne({ b: '02', zoom: [1.1, 1.16], origin: [540, 1150], karart: 0.25, shake: 0.05, cz: { ...cz, goz: 'sok', agiz: 'o', kas: 'kalkik' }, X: Y, ustu: { t: 'BAD LUCK', w: 620 }, carpi: 0.12 });
const Takvim: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(540 1120) scale(${pop(t, 0.05)})`}>
    <Kart x={0} y={0} w={760} h={600}>
      <rect x={-380} y={-300} width={760} height={90} rx={28} fill="#E8434F" stroke={INK} strokeWidth={12} />
      {Array.from({ length: 28 }, (_, i) => {
        const x = -300 + (i % 7) * 100;
        const y = -150 + Math.floor(i / 7) * 110;
        const bas = i === 9 || i === 25;
        return (
          <g key={i}>
            <rect x={x - 38} y={y - 38} width={76} height={76} rx={10} fill={bas ? '#FFD54A' : '#E9E1CC'} stroke={INK} strokeWidth={4} />
            {bas && <path d={`M${x - 20} ${y} h40 M${x - 20} ${y - 14} h40 M${x - 20} ${y + 14} h28`} stroke={INK} strokeWidth={6} />}
          </g>
        );
      })}
    </Kart>
  </g>
);
const S6 = sahne({ b: '02', zoom: [1.05, 1.12], karart: 0.55, bulanik: true, XD: Takvim, p: { t: 'ONLY WHEN URGENT', at: 'urgent.', size: 96, y: 680 } });
const Meme: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const k = interpolate(t, [0.6, 2.0], [0, 1], clamp);
  return (
    <g>
      <rect x={140} y={780} width={800} height={180} fill="#C9D2E3" stroke={INK} strokeWidth={10} />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 240 + i * 150;
        return (
          <g key={i}>
            <rect x={x - 22} y={960} width={44} height={70} fill="#8C93A8" stroke={INK} strokeWidth={6} />
            <circle cx={x} cy={1040 + ((f * 4 + i * 30) % 120) * (1 - k)} r={18} fill="#3A3FD6" opacity={1 - k} />
            <circle cx={x} cy={1034} r={22 * k} fill="#1E1F5A" stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};
const S7 = sahne({ b: '02', zoom: [1.05, 1.15], karart: 0.6, bulanik: true, X: Meme, p: { t: 'INK DRIES', at: 'dries', size: 130, renk: '#9FD4FF', y: 640 }, e: { t: 'THINNER THAN A HAIR', at: 'thinner', y: 1300, size: 70 } });
const Harca: React.FC<{ t: number }> = ({ t }) => <Kartus x={540} y={1120} s={1.2} dolu={interpolate(t, [0.1, 1.6], [0.9, 0.45], clamp)} />;
const S8 = sahne({ b: '02', zoom: [1.05, 1.12], karart: 0.55, bulanik: true, X: Harca, p: { t: 'CLEANING = WASTE', at: 'cleaning', size: 100, renk: '#FF8A3D', y: 640 } });
const Bos: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Kartus x={540} y={1120} s={1.2} dolu={0.4} />
    <g transform={`translate(540 1350) scale(${pop(t, 0.2)})`}>
      <rect x={-140} y={-50} width={280} height={100} rx={20} fill="#FF4A3A" stroke={INK} strokeWidth={8} />
      <Yazi y={22} size={60} renk="#fff">EMPTY</Yazi>
    </g>
  </g>
);
const S9 = sahne({ b: '02', zoom: [1.05, 1.12], karart: 0.55, bulanik: true, X: Bos, p: { t: 'CHIP SAYS', at: 'chip', size: 110, y: 640 }, e: { t: 'INK IS LEFT!', at: 'left.', y: 800, size: 96, renk: '#7CE38B' } });
const S10 = sahne({ b: '02', zoom: [1.2, 1.32], origin: [600, 1150], shake: 'fails', cz: { ...cz, goz: 'sikis', agiz: 'eksi', kas: 'uzgun' }, X: Y, p: { t: 'FAILS ON TIME', at: 'fails', size: 120, renk: '#FF6B5A' } });
const S11 = sahne({ b: '02', zoom: [1.3, 1.42], origin: [450, 1150], cz: { ...cz, goz: 'yari', agiz: 'sirit', kas: 'kalkik' }, X: Y, p: { t: 'LAST WORKED?', size: 120 } });

const short = makeShort({
  kod: 's42',
  logoYok: true,
  words: WORDS,
  voiceLen: 24.45,
  tail: 0.55,
  baslik: ['PRINTER', 'DEADLINE'],
  plan: [
    { w: 'Deadline', C: S42_ILK },
    { w: 'The', C: S2 },
    { w: 'Again.', C: S3 },
    { w: 'Bad', C: S4 },
    { w: 'Wrong.', C: S5 },
    { w: 'You', C: S6 },
    { w: 'Between', C: S7 },
    { w: 'The#2', C: S8 },
    { w: 'and', C: S9 },
    { w: 'So', C: S10 },
    { w: 'When', C: S11 },
    { w: '@END', C: S42_ILK },
  ],
  cues: [
    ['alarm', 'Deadline', 0, 0.08],
    ['buzz', 'stops.', 0, 0.12],
    ['impact', 'Again.', 0, 0.14],
    ['buzz', 'luck?', 0, 0.1],
    ['impact', 'Wrong.', 0, 0.18],
    ['tick', 'urgent.', 0, 0.2],
    ['glass', 'dries', 0, 0.1],
    ['printer', 'cleaning', 0, 0.12],
    ['buzz', 'empty,', 0, 0.1],
    ['ding', 'left.', 0, 0.15],
    ['impact', 'fails', 0, 0.14],
    ['pop', 'When', 0.05, 0.2],
  ],
  muzik: ['music-happy', 0.06],
});

export const S42 = short.Comp;
export const S42_FRAMES = short.frames;
