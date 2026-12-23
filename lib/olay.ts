// Toplu kullanım verisi (ör. hangi kartlar "Bunu anlamadım" diye işaretleniyor). Kişisel bilgi gönderilmez.
// Umami Cloud (ücretsiz): panel https://cloud.umami.is, olaylar "Events" sekmesinde.
// UMAMI_ID boşken hiçbir şey gönderilmez; doluysa app/layout.tsx Umami betiğini yükler.
export const UMAMI_ID = "62a66252-cdbb-4b30-a6a8-400146fa2e6a";

type Umami = { track: (ad: string, veri?: Record<string, string | number>) => void };

const umami = () => (window as unknown as { umami?: Umami }).umami;
// Umami betiği sayfa etkileşime açıldıktan sonra yüklenir; ondan önce gelen olaylar (ör. günün ilk açılışı) kısa süre bekletilir.
const bekleyen: [string, Record<string, string | number> | undefined][] = [];
let deneme = 0;
function bosalt() {
  const u = umami();
  if (!u) { if (++deneme < 20) setTimeout(bosalt, 500); else bekleyen.length = 0; return; }
  try { for (const [ad, veri] of bekleyen.splice(0)) u.track(ad, veri); } catch {}
}

export function olay(ad: string, veri?: Record<string, string | number>) {
  if (!UMAMI_ID || typeof window === "undefined") return;
  try {
    const u = umami();
    if (u) return u.track(ad, veri);
    if (bekleyen.push([ad, veri]) === 1) { deneme = 0; setTimeout(bosalt, 500); }
  } catch {}
}

/** Olayın geldiği yer: mağaza uygulaması (ios / android) ya da site (web). Hesapsız kullanımı da ayırt etmek için. */
export function ortam(): string {
  try { return (window as unknown as { Capacitor?: { getPlatform?: () => string } }).Capacitor?.getPlatform?.() ?? "web"; } catch { return "web"; }
}
