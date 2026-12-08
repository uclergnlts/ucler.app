"use client";
// Biyoloji: aşı ve sürü bağışıklığı. 100 kişilik bir toplulukta bir salgın, basit SIR modeliyle hesaplanır
// (S: hastalanabilir, I: hasta, R: iyileşmiş). R₀ hastanın ortalama kaç kişiye bulaştırdığı, asi aşılı oranıdır (%).
// Sahne canlıdır: salgın eğrisi birkaç saniyede baştan sona oynar, kişiler hastalandıkça renklenir.
import { cev } from "@/lib/dil";
import type { SahneKaydi, SahneProps } from "./ortak";

const I0 = 0.002, DT = 0.02, SON = 40;

type Sonuc = { egri: number[]; toplam: number };
const bellek = new Map<string, Sonuc>();
/** Salgın: zaman içinde hasta oranı (eğri, SON birim boyunca 80 nokta) ve sonunda hastalanmış toplam oran (%). */
export function salgin(R0: number, asi: number): Sonuc {
  const k = `${R0}|${asi}`, b = bellek.get(k);
  if (b) return b;
  let S = Math.max(0, 1 - asi / 100 - I0), I = I0, R = 0;
  const egri: number[] = [];
  const adim = Math.round(SON / DT), her = adim / 80;
  for (let n = 0; n < 150 / DT; n++) {
    if (n < adim && n % her === 0) egri.push(I);
    const yeni = R0 * S * I * DT, iy = I * DT;
    S -= yeni; I += yeni - iy; R += iy;
  }
  const s = { egri, toplam: Math.round((R + I) * 1000) / 10 };
  bellek.set(k, s);
  return s;
}

/** 100 kişinin sırası sabit, karışık: aşılılar ve hastalananlar ızgaraya dağılsın. */
const SIRA = (() => {
  const a = Array.from({ length: 100 }, (_, i) => i);
  let h = 12345;
  for (let i = 99; i > 0; i--) { h = (h * 1103515245 + 12345) & 0x7fffffff; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
})();

function Asi({ v, saat = 0 }: SahneProps) {
  const R0 = v.R0 ?? 3, asi = v.asi ?? 0;
  const { egri, toplam } = salgin(R0, asi);
  // Eğri 6 saniyede oynar, sonra 2 saniye bekler ve baştan başlar.
  const t = Math.min(1, (saat % 8) / 6), son = Math.max(1, Math.round(t * (egri.length - 1)));
  const max = Math.max(0.05, ...egri);
  // Şu ana kadar hastalanan oran: eğrinin altındaki alan (iyileşme hızı 1) + şu anki hasta.
  let gecmis = 0;
  for (let i = 0; i < son; i++) gecmis += egri[i] * (SON / egri.length);
  const simdiye = Math.min(toplam, Math.round((gecmis + egri[son]) * 100));
  const nAsi = Math.round(asi), nHasta = Math.min(100 - nAsi, simdiye);
  const asilar = new Set(SIRA.slice(0, nAsi)), hastalar = new Set(SIRA.slice(nAsi, nAsi + nHasta));
  const W = 150;
  return (
    <svg viewBox="0 0 340 236" role="img" aria-label={cev("Aşı oranına göre salgının büyüklüğü")}>
      {SIRA.map((_, i) => {
        const x = 18 + (i % 10) * 14, y = 18 + Math.floor(i / 10) * 14;
        const renk = asilar.has(i) ? "var(--c1)" : hastalar.has(i) ? "var(--c2)" : "var(--panel)";
        return <circle key={i} cx={x} cy={y} r={5.4} fill={renk} stroke={renk === "var(--panel)" ? "var(--muted)" : "none"} strokeWidth={0.8} />;
      })}
      <g fontSize={11} fontWeight={700}>
        <circle cx={22} cy={168} r={5} fill="var(--c1)" /><text x={32} y={172} fill="var(--ink)">{cev("aşılı")}</text>
        <circle cx={22} cy={186} r={5} fill="var(--c2)" /><text x={32} y={190} fill="var(--ink)">{cev("hastalandı")}</text>
        <circle cx={22} cy={204} r={5} fill="var(--panel)" stroke="var(--muted)" /><text x={32} y={208} fill="var(--ink)">{cev("hastalanmadı")}</text>
      </g>
      <g transform="translate(176 14)">
        <text x={0} y={8} fontSize={11} fontWeight={700} fill="var(--muted)">{cev("hasta sayısı")}</text>
        <line x1={0} y1={130} x2={W} y2={130} stroke="var(--ink)" />
        <line x1={0} y1={14} x2={0} y2={130} stroke="var(--ink)" />
        <polyline fill="none" stroke="var(--c2)" strokeWidth={2.2}
          points={egri.slice(0, son + 1).map((y, i) => `${(i / (egri.length - 1)) * W},${130 - (y / max) * 110}`).join(" ")} />
        <text x={W} y={146} fontSize={10.5} fill="var(--muted)" textAnchor="end">{cev("zaman →")}</text>
      </g>
      <rect x={176} y={176} width={150} height={48} rx={10} fill={toplam < 2 ? "color-mix(in srgb, var(--c3) 18%, var(--surface))" : "color-mix(in srgb, var(--c2) 14%, var(--surface))"} />
      <text x={251} y={196} fontSize={11} fontWeight={700} fill="var(--muted)" textAnchor="middle">{cev("toplam hastalanan")}</text>
      <text x={251} y={216} fontSize={16} fontWeight={800} fill="var(--ink)" textAnchor="middle">{cev("100 kişide {0}", Math.round(toplam))}</text>
      <text x={100} y={168} fontSize={11} fill="var(--muted)">{cev("R₀ = {0}", R0)}</text>
    </svg>
  );
}

export const BIYOLOJI15: Record<string, SahneKaydi> = {
  "sim-asi": { C: Asi, canli: true, olc: (v) => ({ salgin: salgin(v.R0 ?? 3, v.asi ?? 0).toplam }) },
};
