"use client";
// Puan, günlük giriş, seri ve günlük görevler. Hepsi yalnızca bu cihazda (localStorage) durur.
// Veri gün gün sayaç olarak tutulur; hesap gelince aynı sayaçlar sunucuya taşınabilir ve puan listesi onlardan kurulur.
import { cev, DIL } from "@/lib/dil";
import { olay, ortam } from "@/lib/olay";
import { useSyncExternalStore } from "react";
import { bugunku, gun, KEYS, read, subscribe, write, type Tekrar } from "./store";
import { yeniRozetler } from "./rozet";

/** Bir günde yapılanlar. p: o gün kazanılan puan. */
export type Sayac = "kart" | "adim" | "soru" | "dogru" | "asama" | "konu" | "tekrar" | "oyun" | "video";
export type Gun = Partial<Record<Sayac, number>> & { p?: number; giris?: 1 };
/** seri/seriSon: güncel serinin uzunluğu ve son aktif günü. Gün sayaçları 120 günden sonra silindiği için
 * seri onlardan değil bu iki alandan okunur; böylece 120 günden uzun seri de kesilmez. */
export type Puan = {
  toplam?: number; enUzun?: number; gunler?: Record<string, Gun>; seri?: number; seriSon?: string;
  /** Seri dondurmanın kurtardığı (boş geçen ama seriyi bozmayan) günler. Haftada bir tane hak var. */
  buz?: string[];
  /** Kazanılan rozetler: rozet kimliği -> kazanıldığı gün (lib/rozet.ts). */
  rozet?: Record<string, string>;
};

export type GorevId = "asama" | "kart" | "adim" | "dogru" | "konu" | "tekrar" | "oyun" | "video";
export type Gorev = { id: GorevId; hedef: number };
type GorevKayit = { g?: string; l?: Gorev[]; tamam?: GorevId[]; hepsi?: 1 };

/** Puan tablosu: ne kaç puan getirir. */
export const PUAN = { giris: 5, kart: 1, adim: 3, dogru: 5, asama: 10, konu: 20, tekrar: 5, oyun: 10, video: 3, gorev: 15, hepsi: 20 } as const;

const GOREV_ADI: Record<GorevId, (n: number) => string> = {
  asama: () => cev("Bir aşama bitir"),
  kart: (n) => cev("{0} kart oku", n),
  adim: (n) => cev("{0} etkileşimli görevi çöz", n),
  dogru: (n) => cev("Testte {0} doğru cevap ver", n),
  konu: () => cev("Bir konuyu bitir"),
  tekrar: (n) => (n === 1 ? cev("Tekrardaki soruyu çöz") : cev("Tekrarda {0} soru çöz", n)),
  oyun: () => cev("Bir oyun oyna"),
  video: () => cev("Bir video izle"),
};
export const gorevAdi = (g: Gorev) => GOREV_ADI[g.id](g.hedef);

const EMPTY: Puan = {};
const EMPTY_GOREV: GorevKayit = {};
const puanOku = () => read<Puan>(KEYS.puan, EMPTY);

/** Gün aktif sayılır mı: kart, görev, soru, tekrar, oyun ya da video. Yalnızca girmek seriyi sürdürmez. */
const AKTIF: Sayac[] = ["kart", "adim", "soru", "tekrar", "oyun", "video"];
export const aktif = (g?: Gun) => !!g && AKTIF.some((k) => (g[k] ?? 0) > 0);

/** k. günden (0: bugün, -1: dün) geriye kesintisiz aktif gün sayısı, gün sayaçlarından. */
function sayactanSeri(gunler: Record<string, Gun>, k: number) {
  let n = 0;
  while (aktif(gunler[gun(k)])) { n++; k--; }
  return n;
}

/** seri/seriSon alanları. Bu alanlardan önceki kayıtlarda, gün sayaçları budanmadan önce sayaçlardan kurulur. */
function seriAlani(p: Puan): Pick<Puan, "seri" | "seriSon"> {
  if (p.seriSon) return { seri: p.seri, seriSon: p.seriSon };
  const gunler = p.gunler ?? {}, dun = sayactanSeri(gunler, -1);
  if (aktif(gunler[gun()])) return { seri: dun + 1, seriSon: gun() };
  return dun ? { seri: dun, seriSon: gun(-1) } : {};
}

/** Bir günün haftası: o haftanın pazartesisi (YYYY-AA-GG). */
export function haftaBasi(g: string) {
  const d = new Date(Date.parse(g + "T12:00:00"));
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Seri dondurma: g gününün haftasında hak kullanılmadıysa true. Haftada bir boş gün seriyi bozmaz. */
export const buzHakki = (p: Puan, g = gun(-1)) => !(p.buz ?? []).some((b) => haftaBasi(b) === haftaBasi(g));

/** Seri dün boş geçti ama dondurma onu koruyor: bugün bir şey yapılırsa seri sürer. */
export const buzBekliyor = (p: Puan) => !!p.seriSon && p.seriSon === gun(-2) && (p.seri ?? 0) > 0 && buzHakki(p);

/** Güncel seri. Bugün henüz bir şey yapılmadıysa seri dünden sayılır; dün de boşsa seri bitmiştir
 *  (dondurma hakkı varsa dünkü boşluk affedilir, seri önceki günden sayılır). */
export function seri(p: Puan) {
  if (p.seriSon) return p.seriSon >= gun(-1) || buzBekliyor(p) ? p.seri ?? 0 : 0;
  // seriSon alanından önceki kayıtlar: seriyi gün sayaçlarından hesapla.
  const gunler = p.gunler ?? {};
  return sayactanSeri(gunler, aktif(gunler[gun()]) ? 0 : -1);
}

// Ödül bildirimi (kısa süre görünen "+15 puan" yazısı). Yalnızca bellekte; sayfa yenilenince kaybolur.
export type Odul = { id: number; puan: number; metin: string };
let odulNo = 0;
const odulDinleyici = new Set<(o: Odul) => void>();
export function odulDinle(f: (o: Odul) => void) {
  odulDinleyici.add(f);
  return () => { odulDinleyici.delete(f); };
}
const odulGoster = (puan: number, metin: string) => odulDinleyici.forEach((f) => f({ id: ++odulNo, puan, metin }));

/** Basit, tarihe bağlı karıştırma: aynı gün aynı görevler çıkar. */
function tohum(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 2 ** 32);
}

/** Bugünün üç görevi: biri her zaman konu anlatımından, tekrar sırasında soru varsa biri tekrar, gerisi karışık. */
function gorevSec(g: string): Gorev[] {
  const r = tohum(g);
  const due = bugunku(read<Tekrar>(KEYS.tekrar, {})).length;
  const l: Gorev[] = [r() < 0.5 ? { id: "asama", hedef: 1 } : { id: "kart", hedef: 8 }];
  if (due > 0) l.push({ id: "tekrar", hedef: Math.min(due, 3) });
  const havuz: Gorev[] = [{ id: "adim", hedef: 3 }, { id: "dogru", hedef: 3 }, { id: "konu", hedef: 1 }];
  // "video" görevi Videolar sekmesiyle birlikte havuzdan çıktı (2026-11-24); kart altındaki video yine puan verir.
  while (l.length < 3) l.push(havuz.splice(Math.floor(r() * havuz.length), 1)[0]);
  return l;
}

function gorevOku(): GorevKayit {
  const k = read<GorevKayit>(KEYS.gorev, EMPTY_GOREV);
  if (k.g === gun() && k.l) return k;
  const yeni = { g: gun(), l: gorevSec(gun()), tamam: [] };
  write(KEYS.gorev, yeni);
  return yeni;
}

/** Bugünün sayacına ekler, puanı yazar; tamamlanan görev varsa ödülünü verir. */
export function kaydet(tur: Sayac | "giris", n = 1, puan = 0) {
  const p = puanOku(), g = gun();
  const gunler = { ...(p.gunler ?? {}) };
  const bu: Gun = { ...(gunler[g] ?? {}) };
  if (tur === "giris") bu.giris = 1;
  else bu[tur] = (bu[tur] ?? 0) + n;

  // Görevler
  const gk = gorevOku(), tamam = [...(gk.tamam ?? [])];
  let bonus = 0;
  const yeniTamam: Gorev[] = [];
  for (const gv of gk.l ?? []) {
    if (tamam.includes(gv.id) || (bu[gv.id] ?? 0) < gv.hedef) continue;
    tamam.push(gv.id);
    yeniTamam.push(gv);
    bonus += PUAN.gorev;
  }
  const hepsi = !gk.hepsi && tamam.length === (gk.l ?? []).length;
  if (hepsi) bonus += PUAN.hepsi;
  if (yeniTamam.length) write(KEYS.gorev, { ...gk, tamam, ...(hepsi ? { hepsi: 1 } : {}) });

  const kazanc = puan + bonus;
  bu.p = (bu.p ?? 0) + kazanc;
  gunler[g] = bu;
  // 120 günden eski günler silinir; seri için yeterli, depolamayı şişirmez.
  for (const k of Object.keys(gunler)) if (k < gun(-120)) delete gunler[k];
  const yeni: Puan = { ...p, toplam: (p.toplam ?? 0) + kazanc, gunler, ...seriAlani(p) };
  let buzKullanildi = false;
  if (aktif(bu) && yeni.seriSon !== g) {
    // Günün ilk etkinliği: seri dünden devam ediyorsa bir artar, yoksa 1'den başlar. Dün boş geçtiyse ve bu hafta
    // dondurma kullanılmadıysa dondurma o günü kurtarır, seri yine bir artar.
    buzKullanildi = buzBekliyor(yeni);
    yeni.seri = (yeni.seriSon === gun(-1) || buzKullanildi ? yeni.seri ?? 0 : 0) + 1;
    yeni.seriSon = g;
    if (buzKullanildi) yeni.buz = [...(yeni.buz ?? []), gun(-1)].slice(-8);
  }
  yeni.enUzun = Math.max(p.enUzun ?? 0, seri(yeni));
  const rozetler = yeniRozetler(yeni);
  if (rozetler.length) yeni.rozet = { ...(yeni.rozet ?? {}), ...Object.fromEntries(rozetler.map((r) => [r.id, g])) };
  write(KEYS.puan, yeni);

  if (buzKullanildi) odulGoster(0, cev("Seri dondurma dünü kurtardı, serin sürüyor"));
  rozetler.forEach((r) => odulGoster(0, cev("Yeni rozet: {0}", r.ad())));
  if (tur === "giris") odulGoster(puan, cev("Günlük giriş"));
  yeniTamam.forEach((gv) => odulGoster(PUAN.gorev, cev("Görev tamam: {0}", gorevAdi(gv))));
  if (hepsi) odulGoster(PUAN.hepsi, cev("Bugünün görevlerinin hepsi tamam"));
}

/** Günün ilk açılışında giriş puanı verir. Gün değişmişse yeni görevleri de hazırlar. */
export function girisYap() {
  gorevOku();
  if (puanOku().gunler?.[gun()]?.giris) return;
  kaydet("giris", 1, PUAN.giris);
  // Günde bir kez, hesap açmamış öğrenci için de: kaçıncı günü olduğu (1 = ilk gün) ve ilk günden bu yana geçen gün.
  // Kişisel bilgi yok; geri gelme oranı (1. gün, 7. gün) bu olaydan okunur.
  const gunler = Object.keys(puanOku().gunler ?? {}).sort();
  olay("gun_acilis", { ortam: ortam(), dil: DIL, kacinci: gunler.length, gecen: Math.round((Date.parse(gun()) - Date.parse(gunler[0])) / 864e5) });
}

export const usePuan = () => useSyncExternalStore(subscribe, puanOku, () => EMPTY);
export const useGorev = () =>
  useSyncExternalStore(subscribe, () => read<GorevKayit>(KEYS.gorev, EMPTY_GOREV), () => EMPTY_GOREV);
