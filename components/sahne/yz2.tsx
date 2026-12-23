"use client";
// Yapay Zeka sahneleri: istem kurucu. Görev hep aynıdır ("Fotosentezi anlat."); öğrenci dört anahtarla isteme parça ekler
// (kime, bağlam, biçim, örnek) ve modelin cevabının düzeyi, odağı, biçimi ve üslubu buna göre değişir.
// Cevap gerçek bir modelden gelmez; her parçanın cevapta neyi değiştirdiğini gösteren sabit bir özet tablosudur.
import { cev, DIL, SAYI_YEREL } from "@/lib/dil";
import type { SahneKaydi, SahneProps } from "./ortak";

const PARCA = ["kitle", "baglam", "bicim", "ornek"] as const;
const ekler = () => [
  cev("9. sınıf öğrencisiyim."),
  cev("Yarın sınav var. Işık tepkimelerini karıştırıyorum."),
  cev("5 kısa madde yaz."),
  cev("Üslup örneği: “Kloroplast bir güneş panelidir.”"),
];
// Cevabın dört özelliği: [ad, parça yokken, parça varken]
const ozellik = () => [
  [cev("Düzey§cevap"), cev("belli değil"), cev("9. sınıf")],
  [cev("Odak§cevap"), cev("konunun tamamı"), cev("ışık tepkimeleri")],
  [cev("Biçim§cevap"), cev("uzun paragraf"), cev("5 kısa madde")],
  [cev("Üslup§cevap"), cev("ansiklopedi gibi"), cev("benzetmeli, sade")],
];

const acik = (v: Record<string, number>) => PARCA.map((p) => (v[p] ?? 0) >= 0.5);
export const uyum = (v: Record<string, number>) => 20 + 20 * acik(v).filter(Boolean).length;

const sayi = new Intl.NumberFormat(SAYI_YEREL, { maximumFractionDigits: 0 });
/** Türkçede yüzde işareti önde (%60), İngilizcede sonda (60%). */
const yuzde = (x: number) => (DIL === "en" ? `${sayi.format(x)}%` : `%${sayi.format(x)}`);

function Istem({ v }: SahneProps) {
  const a = acik(v), ek = ekler(), oz = ozellik(), u = uyum(v);
  const satirlar = ek.filter((_, i) => a[i]);
  return (
    <svg viewBox="0 0 340 262" role="img" aria-label={cev("İstem ve modelin cevabının özellikleri")}>
      <text x={12} y={14} fontSize={11} fontWeight={700} fill="var(--muted)">{cev("Senin istemin")}</text>
      <rect x={10} y={20} width={320} height={98} rx={10} fill="var(--panel)" />
      <text x={22} y={40} fontSize={13.5} fontWeight={800} fill="var(--ink)">{cev("Fotosentezi anlat.")}</text>
      {satirlar.map((s, i) => (
        <text key={s} x={22} y={58 + i * 17} fontSize={11} fontWeight={600} fill="var(--ink)">
          <tspan fill="var(--c1)" fontWeight={800}>+ </tspan>{s}
        </text>
      ))}
      {!satirlar.length && <text x={22} y={60} fontSize={11} fill="var(--muted)">{cev("Anahtarları aç, isteme parça ekle.")}</text>}
      <text x={12} y={138} fontSize={11} fontWeight={700} fill="var(--muted)">{cev("Modelin cevabı")}</text>
      {oz.map(([ad, yok, var_], i) => {
        const y = 146 + i * 21;
        return (
          <g key={ad}>
            <circle cx={20} cy={y + 9} r={5} fill={a[i] ? "var(--c3)" : "none"} stroke={a[i] ? "var(--c3)" : "var(--muted)"} strokeWidth={1.5} />
            <text x={34} y={y + 13} fontSize={12} fontWeight={700} fill="var(--muted)">{ad}</text>
            <text x={112} y={y + 13} fontSize={12.5} fontWeight={a[i] ? 800 : 500} fill={a[i] ? "var(--ink)" : "var(--muted)"}>{a[i] ? var_ : yok}</text>
          </g>
        );
      })}
      <text x={12} y={246} fontSize={11} fontWeight={700} fill="var(--muted)">{cev("Sana uygunluk")}</text>
      <rect x={112} y={236} width={170} height={13} rx={6.5} fill="var(--panel)" />
      <rect x={112} y={236} width={(170 * u) / 100} height={13} rx={6.5} fill={u === 100 ? "var(--c3)" : "var(--c1)"} style={{ transition: "width .25s" }} />
      <text x={290} y={247} fontSize={12} fontWeight={800} fill="var(--ink)">{yuzde(u)}</text>
    </svg>
  );
}

export const YZ2: Record<string, SahneKaydi> = {
  "yz-istem": {
    C: Istem,
    olc: (v) => ({ uyum: uyum(v), parca: acik(v).filter(Boolean).length }),
  },
};
