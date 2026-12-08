"use client";
// Seviye ve rozetler. Seviye toplam puandan hesaplanır, saklanmaz. Rozet bir kez kazanılınca Puan.rozet alanına
// günüyle yazılır (gün sayaçları 120 günde budansa da rozet kalır) ve hesapla eşitlenir (lib/esitle.ts).
import { cev } from "@/lib/dil";
import type { Puan } from "./puan";
import { doneKeys, KEYS, read, type Prog, type Unite } from "./store";

/** Seviye eşikleri: n. seviyeye çıkmak için gereken toplam puan. 10 seviye. */
export const SEVIYE_ESIK = [0, 60, 180, 360, 600, 950, 1400, 2000, 2800, 3800] as const;

/** Toplam puandan seviye (1-10), seviyedeki ilerleme (0-1) ve sonraki eşiğe kalan puan. */
export function seviye(toplam = 0) {
  let n = 1;
  while (n < SEVIYE_ESIK.length && toplam >= SEVIYE_ESIK[n]) n++;
  if (n === SEVIYE_ESIK.length) return { n, oran: 1, kalan: 0 };
  const alt = SEVIYE_ESIK[n - 1], ust = SEVIYE_ESIK[n];
  return { n, oran: (toplam - alt) / (ust - alt), kalan: ust - toplam };
}

type Durum = { puan: Puan; bitti: string[]; prog: Prog; unite: Unite };
export type Rozet = { id: string; ad: () => string; aciklama: () => string; ikon: "kitap" | "seri" | "kupa" | "yildiz" | "check"; kosul: (d: Durum) => boolean };

const tamPuan = (v: string) => { const m = /(\d+)\/(\d+)/.exec(v); return !!m && +m[1] === +m[2] && +m[2] > 0; };

/** On rozet; sıra, profildeki gösterim sırasıdır. */
export const ROZETLER: Rozet[] = [
  { id: "ilk-konu", ikon: "kitap", ad: () => cev("İlk konu"), aciklama: () => cev("Bir konuyu baştan sona bitir"), kosul: (d) => d.bitti.length >= 1 },
  { id: "seri-3", ikon: "seri", ad: () => cev("Üç gün üst üste"), aciklama: () => cev("3 günlük seriye ulaş"), kosul: (d) => (d.puan.enUzun ?? 0) >= 3 },
  { id: "kusursuz", ikon: "check", ad: () => cev("Kusursuz test"), aciklama: () => cev("Bir konunun testinde hepsini doğru yap"), kosul: (d) => d.bitti.some((k) => tamPuan(d.prog[k])) },
  { id: "konu-5", ikon: "kitap", ad: () => cev("Beş konu"), aciklama: () => cev("5 konu bitir"), kosul: (d) => d.bitti.length >= 5 },
  { id: "seri-7", ikon: "seri", ad: () => cev("Bir hafta"), aciklama: () => cev("7 günlük seriye ulaş"), kosul: (d) => (d.puan.enUzun ?? 0) >= 7 },
  { id: "uc-bilim", ikon: "yildiz", ad: () => cev("Üç bilim"), aciklama: () => cev("Fizik, kimya ve biyolojiden birer konu bitir"), kosul: (d) => ["fizik", "kimya", "biyoloji"].every((x) => d.bitti.some((k) => k.startsWith(`${x}.`))) },
  { id: "unite", ikon: "kupa", ad: () => cev("Ünite geçildi"), aciklama: () => cev("Bir ünite testinden 80 ya da üstü al"), kosul: (d) => Object.values(d.unite).some((p) => p >= 80) },
  { id: "puan-1000", ikon: "yildiz", ad: () => cev("Bin puan"), aciklama: () => cev("Toplam 1000 puana ulaş"), kosul: (d) => (d.puan.toplam ?? 0) >= 1000 },
  { id: "konu-20", ikon: "kitap", ad: () => cev("Yirmi konu"), aciklama: () => cev("20 konu bitir"), kosul: (d) => d.bitti.length >= 20 },
  { id: "seri-30", ikon: "seri", ad: () => cev("Bir ay"), aciklama: () => cev("30 günlük seriye ulaş"), kosul: (d) => (d.puan.enUzun ?? 0) >= 30 },
];

function durum(puan: Puan): Durum {
  const prog = read<Prog>(KEYS.prog, {});
  return { puan, prog, bitti: doneKeys(prog).filter((k) => /\//.test(prog[k])), unite: read<Unite>(KEYS.unite, {}) };
}

/** Bu puan kaydıyla koşulu yeni sağlanan (henüz kazanılmamış) rozetler. */
export function yeniRozetler(puan: Puan): Rozet[] {
  const d = durum(puan), var_ = puan.rozet ?? {};
  return ROZETLER.filter((r) => !var_[r.id] && r.kosul(d));
}
