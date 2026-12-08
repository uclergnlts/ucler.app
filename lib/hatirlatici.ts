"use client";
// Telefon bildirimi (yalnızca uygulamada): her gün seçilen saatte kısa bir hatırlatma. Sunucu gerekmez; bildirimler
// cihazda önceden kurulur (@capacitor/local-notifications). Uygulama her açıldığında ve günün ilk etkinliğinde önümüzdeki
// 7 gün yeniden kurulur: bugün zaten çalışıldıysa bugünkü bildirim düşer, öğrenci günlerce açmasa da hatırlatma gelir.
// İzin, ilk konu bittikten sonra bir kez istenir; Ayarlar'dan açılıp kapatılır ve saati değiştirilir.
import { Capacitor } from "@capacitor/core";
import { useSyncExternalStore } from "react";
import { cev, DIL_KOK } from "@/lib/dil";
import { aktif, seri, type Puan } from "./puan";
import { gun, KEYS, read, subscribe, write } from "./store";

const ANAHTAR = "tf-hatirlat";
/** acik: hatırlatma açık; saat: 0-23; soruldu: izin bir kez istendi (bir daha kendiliğinden sorulmaz). */
export type Hatirlat = { acik?: boolean; saat?: number; soruldu?: boolean };
const BOS: Hatirlat = {};
export const VARSAYILAN_SAAT = 19;
const ID = [101, 102, 103, 104, 105, 106, 107];

export const hatirlatOku = () => read<Hatirlat>(ANAHTAR, BOS);
export const useHatirlat = () => useSyncExternalStore(subscribe, hatirlatOku, () => BOS);
export const bildirimVar = () => Capacitor.isNativePlatform();

async function eklenti() {
  return (await import("@capacitor/local-notifications")).LocalNotifications;
}

/** k. günün bildirim metni: seri varsa seriyi, yoksa günün sorusunu ya da kısa bir dersi hatırlatır. */
function metin(k: number, n: number) {
  if (n > 0 && k <= 1) return { title: cev("{0} günlük serin seni bekliyor", n + k), body: cev("Bugün tek bir kart okuman serini sürdürmeye yeter.") };
  return k % 2
    ? { title: cev("Günün sorusu hazır"), body: cev("Bir dakikanı al, bugünkü soruyu çöz.") }
    : { title: cev("Beş dakikalık bir ders?"), body: cev("Kaldığın yerden devam et, bir şeyi daha anla.") };
}

/** Önümüzdeki 7 günün bildirimlerini yeniden kurar (kapalıysa hepsini siler). */
export async function hatirlatPlanla() {
  if (!bildirimVar()) return;
  try {
    const LN = await eklenti();
    await LN.cancel({ notifications: ID.map((id) => ({ id })) });
    const h = hatirlatOku();
    if (!h.acik || (await LN.checkPermissions()).display !== "granted") return;
    const p = read<Puan>(KEYS.puan, {}), n = seri(p), bugunBitti = aktif(p.gunler?.[gun()]);
    const saat = h.saat ?? VARSAYILAN_SAAT, simdi = Date.now();
    const liste = ID.flatMap((id, k) => {
      const t = new Date();
      t.setDate(t.getDate() + k);
      t.setHours(saat, 0, 0, 0);
      if (t.getTime() <= simdi + 60_000 || (k === 0 && bugunBitti)) return [];
      return [{ id, ...metin(k, n), schedule: { at: t, allowWhileIdle: true }, extra: { yol: k % 2 && !(n > 0 && k <= 1) ? "/gunun-sorusu/" : "/" } }];
    });
    if (liste.length) await LN.schedule({ notifications: liste });
  } catch {}
}

/** Hatırlatmayı açar (gerekirse izin ister) ya da kapatır. İzin verilmezse false döner ve kapalı kalır. */
export async function hatirlatAyarla(acik: boolean, saat?: number) {
  const eski = hatirlatOku();
  if (acik && bildirimVar()) {
    const LN = await eklenti();
    let izin = (await LN.checkPermissions()).display;
    if (izin !== "granted") izin = (await LN.requestPermissions()).display;
    if (izin !== "granted") { write(ANAHTAR, { ...eski, acik: false, soruldu: true }); return false; }
  }
  write(ANAHTAR, { ...eski, acik, soruldu: true, ...(saat !== undefined ? { saat } : {}) });
  await hatirlatPlanla();
  return true;
}

/** İlk konu bitince bir kez izin ister (uygulamada). */
export async function ilkIzin(bitenKonu: number) {
  if (!bildirimVar() || bitenKonu < 1 || hatirlatOku().soruldu) return;
  await hatirlatAyarla(true);
}

let dinliyor = false;
/** Bildirime dokununca ilgili sayfaya gider. */
export async function bildirimDinle() {
  if (!bildirimVar() || dinliyor) return;
  dinliyor = true;
  try {
    const LN = await eklenti();
    await LN.addListener("localNotificationActionPerformed", (e) => {
      const yol = (e.notification.extra as { yol?: string } | undefined)?.yol;
      // İngilizce kopya /en/ altındadır (next.config basePath).
      const tam = yol && DIL_KOK + yol;
      if (tam && tam !== location.pathname) location.assign(tam);
    });
  } catch {}
}
