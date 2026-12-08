"use client";
// Yapay Zeka sahneleri: dil modelinin sonraki kelime olasılıkları ve sıcaklık (temperature).
// Model "Gökyüzü bugün ___" cümlesinin devamı için beş aday kelimeye puan (logit) verir; olasılıklar softmax(logit / T) ile
// bulunur. "Üret" her basışta o anki sıcaklıkla bir kelime seçer (sayı tohumlu, aynı sırayla aynı sonuç çıkar).
import { cev, DIL, SAYI_YEREL } from "@/lib/dil";
import type { SahneKaydi, SahneProps } from "./ortak";

const ADAY = () => [cev("mavi§gökyüzü"), cev("bulutlu§gökyüzü"), cev("gri§gökyüzü"), cev("açık§gökyüzü"), cev("yeşil§gökyüzü")];
const LOGIT = [4, 3, 2.4, 2, -0.5];

export function olasiliklar(T: number) {
  const t = Math.max(0.05, T), e = LOGIT.map((l) => Math.exp((l - LOGIT[0]) / t)), s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}

/** n. üretimde seçilen kelime: tohumlu rastgele sayı, birikimli olasılıkla karşılaştırılır. */
function sec(n: number, T: number) {
  let h = Math.imul(n + 1, 2654435761) ^ Math.round(T * 100);
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  const r = h / 2 ** 32, p = olasiliklar(T);
  let top = 0;
  for (let i = 0; i < p.length; i++) { top += p[i]; if (r < top) return i; }
  return 0;
}

const sayi = new Intl.NumberFormat(SAYI_YEREL, { maximumFractionDigits: 0 });
/** Türkçede yüzde işareti önde (%58), İngilizcede sonda (58%). */
const yuzde = (x: number) => (DIL === "en" ? `${sayi.format(x)}%` : `%${sayi.format(x)}`);

function Tahmin({ v }: SahneProps) {
  const T = v.T ?? 1, n = v.n ?? 0, p = olasiliklar(T), ad = ADAY();
  // Son dört üretim, üretildikleri andaki sıcaklıkla seçildi (k1 en eski; -1 boş).
  const gecmis = [v.k1, v.k2, v.k3, v.k4].filter((k): k is number => k !== undefined && k >= 0);
  const max = Math.max(...p);
  return (
    <svg viewBox="0 0 340 250" role="img" aria-label={cev("Sonraki kelimenin olasılıkları")}>
      <rect x={10} y={8} width={320} height={34} rx={8} fill="var(--panel)" />
      <text x={22} y={30} fontSize={14} fontWeight={700} fill="var(--ink)">{cev("Gökyüzü bugün")} <tspan fill="var(--c1)">___</tspan></text>
      {p.map((x, i) => {
        const y = 58 + i * 27, w = Math.max(2, x * 190);
        return (
          <g key={i}>
            <text x={84} y={y + 14} fontSize={12.5} fontWeight={x === max ? 800 : 600} fill="var(--ink)" textAnchor="end">{ad[i]}</text>
            <rect x={92} y={y + 2} width={190} height={16} rx={4} fill="var(--panel)" />
            <rect x={92} y={y + 2} width={w} height={16} rx={4} fill={i === 4 ? "var(--c2)" : "var(--c1)"} opacity={x === max ? 1 : 0.6} style={{ transition: "width .25s" }} />
            <text x={290} y={y + 14} fontSize={12} fontWeight={700} fill="var(--muted)">{yuzde(x * 100)}</text>
          </g>
        );
      })}
      <text x={12} y={208} fontSize={11} fontWeight={700} fill="var(--muted)">{n ? cev("Son üretilenler:") : cev("“Üret”e bas, model bir kelime seçsin.")}</text>
      {gecmis.map((k, i) => (
        <g key={i} transform={`translate(${12 + i * 80} 216)`}>
          <rect width={74} height={24} rx={12} fill={k === 4 ? "color-mix(in srgb, var(--c2) 22%, var(--surface))" : "color-mix(in srgb, var(--c1) 16%, var(--surface))"} />
          <text x={37} y={16} fontSize={12} fontWeight={700} fill="var(--ink)" textAnchor="middle">{ad[k]}</text>
        </g>
      ))}
    </svg>
  );
}

export const YZ1: Record<string, SahneKaydi> = {
  "yz-tahmin": {
    C: Tahmin,
    // "Üret" düğmesi (uret) her basışta üretim sayısını (n) bir artırır.
    // Seçilen kelime k4'e yazılır, eskiler bir sola kayar.
    bagla: (ad, x, v) => {
      if (ad !== "uret") return { ...v, [ad]: x };
      const n = v.n ?? 0, yeni = sec(n, v.T ?? 1);
      return { ...v, uret: 0, n: n + 1, k1: v.k2 ?? -1, k2: v.k3 ?? -1, k3: v.k4 ?? -1, k4: yeni };
    },
    olc: (v) => ({ p1: Math.round(olasiliklar(v.T ?? 1)[0] * 1000) / 10, uretim: v.n ?? 0 }),
  },
};
