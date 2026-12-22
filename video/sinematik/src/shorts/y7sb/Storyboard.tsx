/**
 * 7 yeni Short'un çizimli storyboard kareleri (22 Ara 2026).
 * inputProps: v = video kodu, k = kare sırası. Metin: /mnt/project-files/youtube-yatay/shorts/yedi-short/storyboard.md
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Cizgi } from '../ortak';
import { basKonum, Poz } from '../sessiz/kit';
import {
  AlevTopu, Alevler, Baslik, Bardak, Bicak, Catal, CizgiArkada, Damla, Dalga, Duman, Etiket, Gaz, GazBulut, GeriSar, Gozluk, Gozyasi,
  H2O, Hareket, KREM, Kabarciklar, Kapak, Kare, Kase, Kavanoz, KucukYazi, Kutu, KutuDik, MERCAN, Ok, Panel, Patlama, poz, r1, SARI, Saat, Yumurta,
} from './parcalar';

type K = React.ReactElement;

/* ---------- O-1 mikrodalga ---------- */
const MW_CX = 300, MW_CY = 1400, MW_KES = 1050;
const mw: (() => K)[] = [
  () => (
    <Kare ad="y7/mw-ic" ust={<GeriSar />}>
      {Array.from({ length: 14 }, (_, i) => <H2O key={i} x={300 + r1(i) * 480} y={700 + r1(i + 9) * 500} aci={r1(i + 4) * 360} s={1.3} sicak />)}
      <Duman x={540} y={1300} s={1.6} o={0.8} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-mutfak" ust={<Baslik s="NO FIRE?" />}>
      <CizgiArkada kesY={MW_KES} p={poz({ goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [1, 0.5], sag: [560, 960] }, MW_CX, MW_CY, 1)} />
      <Duman x={690} y={1010} s={0.5} o={0.7} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-ic" ust={<Baslik s="MAGNETRON" y={220} />}>
      <circle cx={960} cy={1000} r={120} fill={MERCAN} opacity={0.45} />
      <circle cx={960} cy={1000} r={60} fill={SARI} opacity={0.8} />
      {[0, 1, 2].map((i) => <Dalga key={i} x1={180} x2={900} y={820 + i * 160} a={22} L={110} o={0.85 - i * 0.15} />)}
      <Ok x1={880} y1={1300} x2={960} y2={1080} renk={KREM} k={9} />
      <Etiket x={760} y={1360} s="the part that makes the waves" boy={34} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-ic" karart={0.45} ust={<Baslik s={'FIELD FLIPS\n2.45 BILLION×/SEC'} y={200} boy={80} />}>
      <Ok x1={180} y1={1150} x2={180} y2={720} renk={SARI} k={16} />
      <Ok x1={900} y1={720} x2={900} y2={1150} renk={SARI} k={16} />
      {Array.from({ length: 12 }, (_, i) => <H2O key={i} x={300 + (i % 4) * 160} y={760 + Math.floor(i / 4) * 170} aci={(i % 2 ? 160 : -20) + r1(i) * 40} s={1.4} />)}
      {[[380, 840], [620, 1010], [460, 1180]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l30 -20 l-6 30 l36 -16`} stroke={KREM} strokeWidth={6} fill="none" strokeLinecap="round" />)}
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-ic" karart={0.35} ust={<Baslik s={'WEAKER\nWITH DEPTH'} y={220} />}>
      <defs>
        <radialGradient id="mw-kesit" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#F6E7B0" />
          <stop offset="0.55" stopColor="#FFB347" />
          <stop offset="1" stopColor="#E8413A" />
        </radialGradient>
      </defs>
      <ellipse cx={540} cy={1060} rx={330} ry={250} fill="url(#mw-kesit)" stroke={KREM} strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => <Dalga key={i} x1={60} x2={250 + i * 30} y={900 + i * 100} a={18} L={80} o={0.9} />)}
      <Etiket x={300} y={1380} s="HOT" boy={52} renk={MERCAN} />
      <Etiket x={540} y={1080} s="weaker" boy={46} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-kapak" ust={<Baslik s={'THE MESH\nHOLES < WAVES'} y={180} boy={84} />}>
      <path d="M1060 900 C900 860 760 860 640 900" stroke={SARI} strokeWidth={10} fill="none" />
      <Ok x1={640} y1={900} x2={900} y2={1020} renk={SARI} k={10} />
      <Etiket x={860} y={1090} s="12 cm wave: bounces" boy={34} />
      {[0, 1, 2].map((i) => <Ok key={i} x1={700 + i * 60} y1={1250} x2={540 + i * 60} y2={1450} renk="#FFF8D6" k={6} />)}
      <Etiket x={600} y={1530} s="light: gets through" boy={34} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-mutfak" z={[1.35, 620, 980]}>
      <CizgiArkada kesY={MW_KES} p={poz({ goz: 'acik', agiz: 'sirit', kas: 'kalkik', bakis: [1, 0.3], egim: 8, sag: [600, 990] }, 380, MW_CY, 1)} />
    </Kare>
  ),
];

/* ---------- O-2 denizci yağı ---------- */
const deniz: (() => K)[] = [
  () => (
    <Kare ad="y7/deniz-firtina" z={[1.5, 520, 1500]} ust={<GeriSar />}>
      <path d="M0 1350 C200 1200 420 1260 560 1460 C640 1560 760 1600 1080 1500 V1920 H0 Z" fill="#FFF4DC" opacity={0.85} />
      {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={r1(i) * 1080} cy={1250 + r1(i + 5) * 300} r={8 + r1(i + 2) * 20} fill={KREM} opacity={0.9} />)}
    </Kare>
  ),
  () => (
    <Kare ad="y7/deniz-firtina" ust={<Baslik s={'OIL.\nON THE SEA.'} y={250} />}>
      <Cizgi {...poz({ goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [1, 0.6], egim: 6, sag: [620, 1400], sol: [580, 1390] }, 500, 1600, 0.42)} />
      <g transform="translate(630 1410) rotate(40)"><path d="M-30 -40 H30 L24 30 H-24 Z" fill="#8A90A0" stroke="#0E1117" strokeWidth={4} /></g>
      <path d="M670 1440 q20 60 10 120" stroke={SARI} strokeWidth={10} fill="none" strokeLinecap="round" />
    </Kare>
  ),
  () => (
    <Kare ad="y7/deniz-guverte" z={[1.4, 680, 1300]} ust={<Baslik s={'STORM OIL\nBAGS'} y={260} />}>
      <Ok x1={420} y1={1050} x2={560} y2={1200} renk={SARI} />
      {[0, 1, 2, 3].map((i) => <Damla key={i} x={640 + (i % 2) * 110} y={1420 + i * 30} r={10} renk="#C08A2E" />)}
    </Kare>
  ),
  () => (
    <Kare ad="" ust={<Baslik s={'THINNER\nTHAN A HAIR'} y={220} />}>
      <rect x={0} y={0} width={1080} height={1920} fill="#2B2350" />
      {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${r1(i) * 1080} ${r1(i + 3) * 1920} q40 -16 80 0`} stroke="#5B4B8A" strokeWidth={6} fill="none" />)}
      <defs>
        <radialGradient id="sheen" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD25E" stopOpacity={0.7} />
          <stop offset="0.5" stopColor="#7AD0C8" stopOpacity={0.45} />
          <stop offset="0.8" stopColor="#C77ADF" stopOpacity={0.35} />
          <stop offset="1" stopColor="#C77ADF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={540} cy={1100} r={420} fill="url(#sheen)" />
      <Damla x={540} y={1060} r={30} renk="#C08A2E" />
      {[0, 1, 2].map((i) => <circle key={i} cx={540} cy={1100} r={180 + i * 110} fill="none" stroke={KREM} strokeWidth={4} strokeDasharray="14 18" opacity={0.6} />)}
    </Kare>
  ),
  () => (
    <Kare ad="" ust={<Baslik s={'TINY\nRIPPLES DIE'} y={220} />}>
      <rect x={0} y={0} width={540} height={1920} fill="#3B2F6C" />
      <rect x={540} y={0} width={540} height={1920} fill="#2B2350" />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M560 ${600 + i * 70} q30 -20 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0`} stroke="#8FD3FF" strokeWidth={5} fill="none" opacity={0.7} />)}
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M30 ${700 + i * 180} h480`} stroke="#C77ADF" strokeWidth={4} opacity={0.35} />)}
      <Etiket x={270} y={1600} s="OIL FILM" boy={50} renk={SARI} />
      <Etiket x={810} y={1600} s="NO OIL" boy={50} />
      <path d="M540 520 V1700" stroke={KREM} strokeWidth={6} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/gol" ust={<><Baslik s={'1 TEASPOON\n≈ 2,000 m²'} y={200} /><KucukYazi s="Benjamin Franklin's pond test" y={1740} /></>}>
      <rect x={140} y={500} width={420} height={900} rx={40} fill="none" stroke={SARI} strokeWidth={8} strokeDasharray="24 18" />
      <g transform="translate(560 1450) rotate(-30)">
        <ellipse cx={0} cy={0} rx={50} ry={30} fill="#C9CED8" stroke="#0E1117" strokeWidth={4} />
        <rect x={40} y={-10} width={170} height={20} rx={10} fill="#C9CED8" stroke="#0E1117" strokeWidth={4} />
        <ellipse cx={0} cy={-4} rx={34} ry={16} fill="#C08A2E" />
      </g>
    </Kare>
  ),
  () => (
    <Kare ad="y7/deniz-firtina" ust={<Baslik s={'FEWER\nBREAKING WAVES'} y={250} boy={84} />}>
      <rect x={0} y={1150} width={1080} height={770} fill="#2B2350" opacity={0.35} />
      <Cizgi {...poz({ goz: 'mutlu', agiz: 'sirit', bakis: [1, 0], sag: [600, 1340] }, 500, 1600, 0.42)} />
      <Hareket x={400} y={1540} n={3} L={120} />
    </Kare>
  ),
];

/* ---------- O-5 mikrodalgada yumurta ---------- */
const YM_CX = 300, YM_CY = 1400;
const yumurta: (() => K)[] = [
  () => (
    <Kare ad="y7/mw-mutfak" z={[1.6, 300, 1090]} ust={<><Baslik s="POP!" y={420} boy={130} /><GeriSar /></>}>
      <Patlama x={300} y={1050} r={150} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-mutfak" ust={<><Baslik s="30 SECONDS." /><KucukYazi s="DON'T TRY THIS" /></>}>
      <Kase x={670} y={1050} w={52}><Yumurta x={0} y={-36} r={30} /></Kase>
      <CizgiArkada kesY={MW_KES} p={poz({ goz: 'acik', agiz: 'sirit', kas: 'kalkik', bakis: [1, 0.3], sag: [800, 1000] }, YM_CX, YM_CY, 1)} />
      <Etiket x={890} y={810} s="0:30" boy={40} renk={SARI} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-mutfak" z={[1.4, 340, 1060]} ust={<Baslik s="LOOKS FINE" />}>
      <CizgiArkada kesY={MW_KES} p={poz({ goz: 'mutlu', agiz: 'gulus', bakis: [0.6, 0.8], sag: [430, 1040], sol: [260, 1040] }, YM_CX, YM_CY, 1)} />
      <Kase x={380} y={1090} w={80}><Yumurta x={0} y={-56} r={46} /></Kase>
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-ic" karart={0.55} ust={<Baslik s={'HOTTER THAN BOILING.\nSTILL LIQUID.'} y={200} boy={78} />}>
      <ellipse cx={540} cy={1080} rx={300} ry={380} fill="#FFF8EA" stroke={KREM} strokeWidth={6} />
      <circle cx={540} cy={1130} r={190} fill="#FF8A2E" />
      <circle cx={540} cy={1130} r={120} fill="#E8413A" opacity={0.6} />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={430 + r1(i + 70) * 220} cy={1020 + r1(i + 71) * 220} r={14 + r1(i + 72) * 10} fill="#8FD3FF" stroke="#0E1117" strokeWidth={3} />)}
      <g transform="translate(900 1180)">
        <rect x={-26} y={-330} width={52} height={330} rx={26} fill={KREM} stroke="#0E1117" strokeWidth={4} />
        <rect x={-12} y={-300} width={24} height={290} rx={12} fill="#E8413A" />
        <circle cx={0} cy={20} r={44} fill="#E8413A" stroke="#0E1117" strokeWidth={4} />
        <Etiket x={0} y={-350} s=">100°C" boy={44} renk={SARI} />
      </g>
      <Ok x1={240} y1={1500} x2={440} y2={1230} renk="#8FD3FF" k={9} />
      <Etiket x={240} y={1560} s="water pockets" boy={38} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-mutfak" z={[1.9, 420, 1060]} ust={<Baslik s="ONE POKE…" y={360} />}>
      <CizgiArkada kesY={MW_KES} p={poz({ goz: 'yari', agiz: 'duz', kas: 'catik', bakis: [1, 1], sag: [470, 1010] }, 300, YM_CY, 1)} />
      <Kase x={420} y={1090} w={80}><Yumurta x={0} y={-56} r={46} /></Kase>
      <Catal x={478} y={1000} aci={-150} s={0.7} />
      <Saat x={640} y={880} r={40} ak={1} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-mutfak" z={[1.5, 360, 1040]} ust={<Baslik s="POP!" boy={130} />}>
      <CizgiArkada kesY={MW_KES} p={poz({ goz: 'sok', agiz: 'kocaman', kas: 'kalkik', bakis: [0, -0.5], egim: -14, bas: -10, sag: [560, 760], sol: [80, 800] }, 260, YM_CY, 1)} />
      <Patlama x={430} y={1030} r={110} />
      {[[230, 820], [290, 870], [200, 880]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20 - i * 4} fill="#FFB52E" stroke="#0E1117" strokeWidth={3} />)}
    </Kare>
  ),
  () => (
    <Kare ad="y7/lab" ust={<Baslik s="UP TO 133 dB" y={230} />}>
      <Panel x={190} y={480} w={700} h={460}>
        <path d="M290 860 A250 250 0 0 1 790 860" stroke={KREM} strokeWidth={10} fill="none" />
        {Array.from({ length: 11 }, (_, i) => {
          const a = Math.PI + (i / 10) * Math.PI;
          return <path key={i} d={`M${540 + Math.cos(a) * 250} ${860 + Math.sin(a) * 250} L${540 + Math.cos(a) * 215} ${860 + Math.sin(a) * 215}`} stroke={i > 7 ? MERCAN : KREM} strokeWidth={8} />;
        })}
        <path d="M540 860 L760 690" stroke={MERCAN} strokeWidth={12} strokeLinecap="round" />
        <circle cx={540} cy={860} r={22} fill={KREM} />
        <Etiket x={540} y={920} s="at 30 cm" boy={34} />
      </Panel>
      <Etiket x={540} y={1010} s="nearly 100 eggs tested" boy={40} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/mw-mutfak" ust={<Baslik s="SLICE IT FIRST" />}>
      <CizgiArkada kesY={MW_KES} p={poz({ goz: 'mutlu', agiz: 'sirit', bakis: [1, 0.6], sag: [460, 1030], sol: [210, 900] }, YM_CX, YM_CY, 1)} />
      {[[180, 860], [230, 900]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={12} fill="#FFB52E" />)}
      <ellipse cx={420} cy={1070} rx={110} ry={26} fill="#F4EEDD" stroke="#0E1117" strokeWidth={4} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${370 + i * 50} 1052)`}>
          <ellipse cx={0} cy={0} rx={24} ry={14} fill="#FFF8EA" stroke="#0E1117" strokeWidth={3} />
          <circle cx={0} cy={0} r={8} fill="#FFB52E" />
        </g>
      ))}
    </Kare>
  ),
];

/* ---------- O-6 yanan yağ ---------- */
const TAVA: [number, number] = [600, 1280];
const OC_KES = 1120;
const yag: (() => K)[] = [
  () => (
    <Kare ad="y7/ocak" ust={<GeriSar />}>
      <AlevTopu x={TAVA[0]} y={880} r={300} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/ocak" ust={<><Baslik s="WAIT!" y={200} boy={120} /><KucukYazi s="DON'T TRY THIS" /></>}>
      <CizgiArkada kesY={OC_KES} p={poz({ goz: 'acik', agiz: 'o', kas: 'catik', bakis: [1, 0.6], sag: [330, 780], sol: [80, 1080] }, 200, 1470, 1)} />
      <Bardak x={330} y={800} s={0.8} aci={-20} />
      <Alevler x={TAVA[0]} y={TAVA[1] - 10} w={220} h={280} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/ocak" z={[1.5, 560, 1180]} ust={<Baslik s="SLOW-MO" y={360} />}>
      <Alevler x={TAVA[0]} y={TAVA[1] - 10} w={220} h={220} />
      {Array.from({ length: 9 }, (_, i) => <Damla key={i} x={380 + i * 30 + r1(i) * 20} y={960 + i * 18 + r1(i + 1) * 30} r={14} />)}
    </Kare>
  ),
  () => (
    <Kare ad="" ust={<Baslik s={'WATER SINKS.\n~1,700× STEAM'} y={200} boy={84} />}>
      <rect x={0} y={0} width={1080} height={1920} fill="#22184A" />
      <path d="M140 900 H940 L880 1420 Q540 1500 200 1420 Z" fill="#3A3A44" stroke={KREM} strokeWidth={6} />
      <path d="M170 1000 H910 L870 1380 Q540 1450 210 1380 Z" fill="#FFB347" />
      {Array.from({ length: 6 }, (_, i) => <Damla key={i} x={360 + i * 70} y={1330 + (i % 2) * 20} r={16} />)}
      {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={300 + i * 70} cy={1150 + r1(i) * 120} r={24 + r1(i + 1) * 30} fill="#F4F0FA" stroke="#0E1117" strokeWidth={3} opacity={0.9} />)}
      <Ok x1={540} y1={1000} x2={540} y2={720} renk={KREM} k={14} />
      <Etiket x={540} y={1560} s="oil ~200°C+" boy={42} renk={SARI} />
      <g transform="translate(720 690)">
        <Damla x={0} y={0} r={14} />
        <circle cx={150} cy={-30} r={110} fill="#F4F0FA" opacity={0.85} stroke="#0E1117" strokeWidth={4} />
        <Etiket x={150} y={-20} s="×1,700" boy={44} renk="#22184A" />
      </g>
    </Kare>
  ),
  () => (
    <Kare ad="y7/ocak" ust={<Baslik s="FIREBALL" y={200} />}>
      <CizgiArkada kesY={OC_KES} p={poz({ goz: 'sok', agiz: 'kocaman', kas: 'kalkik', bakis: [1, -0.6], egim: -18, sag: [380, 800], sol: [20, 820] }, 170, 1470, 1)} />
      <path d="M110 880 h60 M210 878 h60" stroke="#1B1B1B" strokeWidth={14} strokeLinecap="round" />
      <AlevTopu x={TAVA[0]} y={930} r={280} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/ocak" karart={0.35} ust={<><Baslik s="SO WHAT WORKS?" y={200} boy={84} /><GeriSar /></>}>
      <CizgiArkada kesY={OC_KES} p={poz({ goz: 'acik', agiz: 'o', kas: 'catik', bakis: [1, 0.6], sag: [330, 780], sol: [80, 1080] }, 200, 1470, 1)} />
      <Bardak x={330} y={800} s={0.8} aci={-20} />
      <Alevler x={TAVA[0]} y={TAVA[1] - 10} w={220} h={280} />
      <rect x={60} y={60} width={960} height={1800} fill="none" stroke={KREM} strokeWidth={6} strokeDasharray="30 20" />
    </Kare>
  ),
  () => (
    <Kare ad="y7/ocak" ust={<Baslik s={'HEAT OFF.\nLID ON.'} y={200} />}>
      <CizgiArkada kesY={OC_KES} p={poz({ goz: 'acik', agiz: 'duz', kas: 'catik', bakis: [1, 0.8], sag: [560, 1180], sol: [300, 1260] }, 250, 1470, 1)} />
      <Kapak x={TAVA[0]} y={TAVA[1] - 20} w={150} aci={-6} />
      <Alevler x={TAVA[0] + 110} y={TAVA[1] - 20} w={50} h={70} />
      <Duman x={TAVA[0] + 40} y={TAVA[1] - 120} s={0.8} o={0.5} />
      <Etiket x={300} y={1600} s="1. knob off" boy={40} renk={SARI} />
      <Etiket x={760} y={1600} s="2. slide lid" boy={40} renk={SARI} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/ocak" ust={<><Baslik s="LEAVE IT ON." y={200} /><KucukYazi s="IF IT SPREADS, GET OUT." /></>}>
      <CizgiArkada kesY={OC_KES} p={poz({ goz: 'mutlu', agiz: 'sirit', bakis: [1, 0.2], sag: [300, 1110] }, 200, 1470, 1)} />
      <Kapak x={TAVA[0]} y={TAVA[1] - 20} w={150} />
      <Duman x={TAVA[0]} y={TAVA[1] - 100} s={0.5} o={0.3} />
      <Saat x={820} y={760} r={64} ak={2} />
    </Kare>
  ),
];

/* ---------- O-7 kutu yarışı ---------- */
// rampa: üst uç ~ (150, 790), alt uç ~ (800, 1190); masa yüzü ~ 1200
const rampaNokta = (u: number): [number, number] => [150 + (800 - 150) * u, 790 + (1190 - 790) * u];
const KR = 44;
const kutuRampa = (u: number, dolu: boolean, dx = 0) => {
  const [x, y] = rampaNokta(u);
  const a = Math.atan2(400, 650);
  return <Kutu x={x + dx + Math.sin(a) * KR} y={y - Math.cos(a) * KR} r={KR} dolu={dolu} aci={u * 400} />;
};
const kutu: (() => K)[] = [
  () => (
    <Kare ad="y7/rampa" z={[1.5, 900, 1150]} ust={<GeriSar />}>
      <path d="M960 1060 V1300" stroke={KREM} strokeWidth={10} strokeDasharray="20 14" />
      <Kutu x={950} y={1150} r={KR} dolu />
      <Hareket x={880} y={1150} L={140} />
      <Kutu x={760} y={1150} r={KR} dolu={false} />
      <Hareket x={690} y={1150} L={110} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/rampa" ust={<Baslik s="WHICH WINS?" y={260} />}>
      <CizgiArkada kesY={1205} p={poz({ goz: 'acik', agiz: 'sirit', kas: 'kalkik', bakis: [-1, 0.2], sag: [1000, 760], sol: [720, 780] }, 880, 1480, 1)} />
      {kutuRampa(0.08, true, -10)}
      {kutuRampa(0.2, false, -10)}
      <Etiket x={170} y={690} s="FULL" boy={36} renk={SARI} />
      <Etiket x={330} y={780} s="EMPTY" boy={36} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/rampa" karart={0.55} ust={<Baslik s="PICK ONE" y={260} />}>
      <Panel x={80} y={560} w={430} h={760}>
        <KutuDik x={295} y={1100} h={300} dolu etiket="FULL" />
      </Panel>
      <Panel x={570} y={560} w={430} h={760}>
        <KutuDik x={785} y={1100} h={300} dolu={false} etiket="EMPTY" />
      </Panel>
      <circle cx={540} cy={1480} r={90} fill={MERCAN} stroke={KREM} strokeWidth={6} />
      <Etiket x={540} y={1515} s="3" boy={100} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/rampa" ust={<Baslik s="FULL WINS" y={260} />}>
      {kutuRampa(0.95, true)}
      <Hareket x={720} y={1130} L={160} aci={32} />
      {kutuRampa(0.62, false)}
      <Hareket x={500} y={1000} L={110} aci={32} />
      <path d="M900 1080 V1250" stroke={KREM} strokeWidth={10} strokeDasharray="20 14" />
    </Kare>
  ),
  () => (
    <Kare ad="y7/rampa" karart={0.6} ust={<Baslik s={"THE SODA\nDOESN'T SPIN"} y={220} />}>
      <g transform="translate(300 900)">
        <circle cx={0} cy={0} r={190} fill="#3A3A44" stroke="#C9CED8" strokeWidth={22} />
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return <Ok key={i} x1={Math.cos(a) * 230} y1={Math.sin(a) * 230} x2={Math.cos(a + 0.9) * 230} y2={Math.sin(a + 0.9) * 230} renk={MERCAN} k={10} />;
        })}
        <Etiket x={0} y={300} s="EMPTY: walls spin" boy={40} />
      </g>
      <g transform="translate(780 900)">
        <circle cx={0} cy={0} r={190} fill="#C0392B" stroke="#C9CED8" strokeWidth={22} />
        <Kabarciklar x={-140} y={-140} w={280} h={280} n={14} r={10} seed={7} />
        <Ok x1={-80} y1={0} x2={120} y2={0} renk={KREM} k={14} />
        <Etiket x={0} y={300} s="FULL: soda slides" boy={40} />
      </g>
      <g transform="translate(150 1380)">
        <rect x={0} y={0} width={340} height={40} rx={20} fill="#3A3A44" /><rect x={0} y={0} width={170} height={40} rx={20} fill={MERCAN} />
        <rect x={0} y={60} width={340} height={40} rx={20} fill="#3A3A44" /><rect x={0} y={60} width={170} height={40} rx={20} fill={SARI} />
        <rect x={480} y={0} width={340} height={40} rx={20} fill="#3A3A44" /><rect x={480} y={0} width={40} height={40} rx={20} fill={MERCAN} />
        <rect x={480} y={60} width={340} height={40} rx={20} fill="#3A3A44" /><rect x={480} y={60} width={300} height={40} rx={20} fill={SARI} />
        <Etiket x={0} y={-24} s="spin" boy={30} anchor="start" renk={MERCAN} /><Etiket x={480} y={-24} s="forward" boy={30} anchor="start" renk={SARI} />
      </g>
    </Kare>
  ),
  () => (
    <Kare ad="y7/rampa" karart={0.45} ust={<Baslik s={"IT'S NOT\nTHE WEIGHT"} y={240} />}>
      <Panel x={160} y={620} w={760} h={560}>
        <path d="M540 700 V1080 M380 1080 H700" stroke={KREM} strokeWidth={10} strokeLinecap="round" />
        <path d="M300 800 H780" stroke={KREM} strokeWidth={10} strokeLinecap="round" />
        <KutuDik x={330} y={800} h={140} dolu={false} etiket="HEAVY" />
        <KutuDik x={750} y={800} h={140} dolu={false} etiket="LIGHT" />
      </Panel>
      <Etiket x={540} y={1300} s="same shape → same speed" boy={44} renk={SARI} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/rampa" ust={<KucukYazi s="Did you guess it?" />}>
      <CizgiArkada kesY={1205} p={poz({ goz: 'mutlu', agiz: 'sirit', bakis: [-1, 0.2], sag: [1000, 760], sol: [720, 780] }, 880, 1480, 1)} />
      {kutuRampa(0.08, true, -10)}
      {kutuRampa(0.2, false, -10)}
    </Kare>
  ),
];

/* ---------- O-8 sirkede yumurta (O-3 mutfağı) ---------- */
const JAR: [number, number] = [640, 1425];
const SK_KES = 1318;
const sirke: (() => K)[] = [
  () => (
    <Kare ad="o3/mutfak" z={[1.5, 540, 1180]} ust={<><Baslik s="BOING" y={360} boy={120} /><GeriSar /></>}>
      <Yumurta x={560} y={1060} r={110} renk="#FFE9C4" saydam />
      <Hareket x={560} y={1260} n={3} L={80} aci={-90} />
      <ellipse cx={560} cy={1430} rx={200} ry={40} fill="#F4EEDD" stroke="#0E1117" strokeWidth={4} />
    </Kare>
  ),
  () => (
    <Kare ad="o3/mutfak" z={[1.5, 540, 1180]} ust={<Baslik s={'2 DAYS\nIN VINEGAR'} />}>
      <CizgiArkada kesY={SK_KES} p={poz({ goz: 'acik', agiz: 'sirit', kas: 'kalkik', bakis: [1, 0.6], sag: [640, 1120] }, 380, 1640, 1)} />
      <Kavanoz x={JAR[0]} y={JAR[1]} h={260} />
      <Yumurta x={640} y={1150} r={36} />
    </Kare>
  ),
  () => (
    <Kare ad="o3/mutfak" z={[2.2, 640, 1280]} ust={<Baslik s="FIZZING?" y={360} />}>
      <Kavanoz x={JAR[0]} y={JAR[1]} h={260}>
        <Yumurta x={0} y={-80} r={44} />
        <Kabarciklar x={-60} y={-180} w={120} h={150} n={22} r={5} seed={3} />
      </Kavanoz>
      <Saat x={820} y={1170} r={40} ak={2} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/kabuk" ust={<Baslik s={'SHELL + ACID\n→ CO₂'} y={240} />}>
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <circle cx={150 + i * 150} cy={900 - (i % 2) * 120} r={44} fill="none" stroke={KREM} strokeWidth={4} />
          <Etiket x={150 + i * 150} y={912 - (i % 2) * 120} s="CO₂" boy={30} />
        </g>
      ))}
      <Etiket x={300} y={1300} s="CaCO₃" boy={56} renk="#22184A" />
      <Ok x1={760} y1={1050} x2={760} y2={1250} renk={MERCAN} k={12} />
      <Etiket x={800} y={1030} s="acid" boy={44} renk={MERCAN} />
    </Kare>
  ),
  () => (
    <Kare ad="o3/mutfak" z={[2.0, 640, 1260]} ust={<Baslik s={'DAY 2:\nNO SHELL'} y={300} />}>
      <Kavanoz x={JAR[0]} y={JAR[1]} h={260} sivi="#EFE0C0">
        <Yumurta x={0} y={-86} r={52} renk="#FFE9C4" saydam />
      </Kavanoz>
      <g transform="translate(830 1160)">
        <rect x={-60} y={-70} width={120} height={130} rx={12} fill={KREM} stroke="#0E1117" strokeWidth={4} />
        <rect x={-60} y={-70} width={120} height={34} rx={12} fill={MERCAN} />
        <Etiket x={0} y={30} s="2" boy={64} renk="#22184A" />
      </g>
    </Kare>
  ),
  () => (
    <Kare ad="o3/mutfak" z={[1.5, 540, 1180]} ust={<Baslik s="IT GREW" />}>
      <CizgiArkada kesY={SK_KES} p={poz({ goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [-0.6, -0.8], sag: [450, 900], sol: [330, 950] }, 400, 1640, 1)} />
      <Yumurta x={440} y={880} r={56} renk="#FFE9C4" saydam />
      <Panel x={620} y={760} w={300} h={300}>
        <path d="M640 910 H900" stroke={KREM} strokeWidth={6} strokeDasharray="12 10" />
        {[0, 1, 2].map((i) => <Ok key={i} x1={690 + i * 80} y1={1010} x2={690 + i * 80} y2={830} renk="#8FD3FF" k={8} />)}
        <Etiket x={770} y={800} s="water in" boy={30} />
      </Panel>
    </Kare>
  ),
  () => (
    <Kare ad="o3/zemin" ust={<Baslik s={'BOING…\nSPLAT'} y={260} />}>
      <Cizgi {...({ x: 420, y: 1840, s: 1.6, goz: 'sok', agiz: 'kocaman', kas: 'kalkik', bakis: [0.3, 1], bas: 10, kolSag: [60, 40], kolSol: [40, 30], golge: true } as Poz)} />
      <g transform="translate(560 1820)">
        <path d="M-120 0 q40 -40 80 -10 q30 -50 70 -6 q50 -20 70 16 z" fill="#FFF8EA" stroke="#0E1117" strokeWidth={4} />
        <circle cx={0} cy={-14} r={34} fill="#FFB52E" stroke="#0E1117" strokeWidth={3} />
      </g>
      <Etiket x={760} y={1500} s="too high!" boy={44} renk={SARI} />
    </Kare>
  ),
  () => (
    <Kare ad="o3/mutfak" z={[1.5, 540, 1180]} ust={<KucukYazi s="DON'T EAT IT" />}>
      <CizgiArkada kesY={SK_KES} p={poz({ goz: 'mutlu', agiz: 'sirit', kas: 'kalkik', bakis: [1, 0.6], sag: [640, 1120] }, 380, 1640, 1)} />
      <Kavanoz x={JAR[0]} y={JAR[1]} h={260} />
      <Yumurta x={640} y={1150} r={36} />
    </Kare>
  ),
];

/* ---------- O-9 soğan ---------- */
const SG_CX = 800, SG_CY = 1560, SG_KES = 1275, SG_S = 1.15;
const SGP = (o: Partial<Poz> & { sag?: [number, number]; sol?: [number, number] }) => poz(o, SG_CX, SG_CY, SG_S);
const sgBas = basKonum({ x: SG_CX, y: SG_CY, s: SG_S });
const sogan: (() => K)[] = [
  () => (
    <Kare ad="y7/sogan-tahta" z={[1.5, 620, 1150]} ust={<GeriSar />}>
      <CizgiArkada kesY={SG_KES} p={SGP({ goz: 'sikis', agiz: 'kocaman', kas: 'uzgun', sag: [620, 1200], sol: [640, 1170] })} />
      <Gozyasi x={sgBas[0]} y={sgBas[1] + 10} s={0.9} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/sogan-tahta" ust={<Baslik s="ONE CUT." y={240} />}>
      <CizgiArkada kesY={SG_KES} p={SGP({ goz: 'sikis', agiz: 'eksi', kas: 'uzgun', bakis: [-1, 1], sag: [610, 1250], sol: [650, 1180] })} />
      <Bicak x={530} y={1268} aci={180} s={0.8} />
      <Damla x={sgBas[0] - 30} y={sgBas[1] + 50} r={14} /><Damla x={sgBas[0] + 30} y={sgBas[1] + 70} r={12} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/sogan-hucre" ust={<Baslik s="CELLS BREAK" y={240} />}>
      <Bicak x={-40} y={1500} aci={-40} s={2.2} />
      <circle cx={600} cy={1000} r={40} fill="#C8F07A" stroke="#0E1117" strokeWidth={4} />
      <circle cx={720} cy={1060} r={34} fill="#C77ADF" stroke="#0E1117" strokeWidth={4} />
      <Ok x1={600} y1={1000} x2={680} y2={1040} renk={KREM} k={7} />
      <Etiket x={660} y={1170} s="two chemicals meet" boy={40} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/sogan-hucre" karart={0.5} ust={<Baslik s="A TEAR GAS" y={240} />}>
      <g transform="translate(540 1300)">
        <rect x={-170} y={-120} width={340} height={240} rx={30} fill="#5B4B8A" stroke={KREM} strokeWidth={6} />
        {[-80, 0, 80].map((x, i) => <circle key={i} cx={x} cy={0} r={34} fill="none" stroke={SARI} strokeWidth={10} strokeDasharray="16 10" />)}
        <Etiket x={0} y={190} s="enzyme" boy={40} />
      </g>
      {[[540, 1040, 1], [470, 880, 0.9], [610, 760, 0.8], [520, 600, 0.7]].map(([x, y, s], i) => <Gaz key={i} x={x} y={y} s={s} />)}
      <Ok x1={760} y1={1100} x2={760} y2={640} renk={KREM} k={10} />
    </Kare>
  ),
  () => (
    <Kare ad="y7/sogan-tahta" z={[1.5, 700, 1100]} ust={<Baslik s="EYES: ALARM!" y={300} />}>
      <CizgiArkada kesY={SG_KES} p={SGP({ goz: 'sikis', agiz: 'kocaman', kas: 'uzgun', sag: [620, 1200], sol: [640, 1170] })} />
      <GazBulut x={sgBas[0]} y={sgBas[1] + 40} r={130} o={0.35} />
      <Gozyasi x={sgBas[0]} y={sgBas[1] + 10} s={0.8} />
      <circle cx={sgBas[0] - 150} cy={sgBas[1] - 140} r={26} fill="#FF3B3B" stroke="#0E1117" strokeWidth={4} />
      <path d={`M${sgBas[0] - 180} ${sgBas[1] - 180} l-20 -20 M${sgBas[0] - 120} ${sgBas[1] - 180} l20 -20 M${sgBas[0] - 150} ${sgBas[1] - 190} v-26`} stroke="#FF3B3B" strokeWidth={6} strokeLinecap="round" />
    </Kare>
  ),
  () => (
    <Kare ad="y7/sogan-tahta" karart={0.55} ust={<Baslik s="WHAT HELPS?" y={240} />}>
      {['COLD ONION?', 'SHARP KNIFE?', 'GOGGLES?'].map((s, i) => (
        <g key={s}>
          <rect x={200} y={640 + i * 220} width={680} height={150} rx={40} fill="#1A1433" stroke={KREM} strokeWidth={5} />
          <Etiket x={540} y={738 + i * 220} s={s} boy={64} />
        </g>
      ))}
      <Saat x={900} y={1440} r={50} ak={1} />
    </Kare>
  ),
  () => (
    <Kare ad="" ust={<Baslik s={'SHARP KNIFE.\nCOLD ONION.'} y={220} />}>
      <rect x={0} y={0} width={540} height={1920} fill="#3B2F6C" />
      <rect x={540} y={0} width={540} height={1920} fill="#2B2350" />
      <path d="M540 520 V1760" stroke={KREM} strokeWidth={6} />
      <Bicak x={170} y={1200} s={0.9} kor />
      <GazBulut x={270} y={980} r={170} o={0.55} />
      <Etiket x={270} y={1360} s="DULL: more gas" boy={40} />
      <Bicak x={710} y={1200} s={0.9} />
      <GazBulut x={810} y={1050} r={70} o={0.55} />
      <Etiket x={810} y={1360} s="SHARP: less" boy={40} renk={SARI} />
      <g transform="translate(540 1580)">
        <rect x={-90} y={-60} width={180} height={150} rx={16} fill="#DDEFF5" stroke="#0E1117" strokeWidth={4} />
        <path d="M-90 -10 H90" stroke="#0E1117" strokeWidth={4} />
        <circle cx={0} cy={40} r={34} fill="#E0A050" stroke="#0E1117" strokeWidth={3} />
        <Etiket x={170} y={20} s="cold" boy={36} renk="#8FD3FF" anchor="start" />
      </g>
    </Kare>
  ),
  () => (
    <Kare ad="y7/sogan-tahta" ust={<KucukYazi s="Which one do you use?" />}>
      <CizgiArkada kesY={SG_KES} p={SGP({ goz: 'mutlu', agiz: 'gulus', bakis: [-1, 1], sag: [610, 1250], sol: [650, 1180] })} />
      <Gozluk x={sgBas[0]} y={sgBas[1] + 4} s={SG_S} />
      <Bicak x={530} y={1268} aci={180} s={0.8} />
    </Kare>
  ),
];

export const VIDEOLAR: Record<string, (() => K)[]> = { mw, deniz, yumurta, yag, kutu, sirke, sogan };

export const Y7Storyboard: React.FC<{ v: string; k: number }> = ({ v, k }) => {
  const liste = VIDEOLAR[v] ?? mw;
  const f = liste[Math.min(k, liste.length - 1)];
  return f();
};

export const Y7_SIRA: [string, number][] = Object.entries(VIDEOLAR).flatMap(([v, l]) => l.map((_, k) => [v, k] as [string, number]));

/** Tüm kareler arka arkaya (görüntü dizisi olarak render için). */
export const Y7Tum: React.FC = () => {
  const f = useCurrentFrame();
  const [v, k] = Y7_SIRA[Math.min(f, Y7_SIRA.length - 1)];
  return <Y7Storyboard v={v} k={k} />;
};
