# Cloudflare Workers yayını

2026-12-12: Vercel Hobby takımı kullanım sınırı yüzünden durdurulduğu için ucler.app ücretsiz olarak Cloudflare Workers'a taşınıyor.

## Nasıl çalışır
- `npm run build` çıktısı (`out/`) Workers static assets olarak sunulur. Statik dosya istekleri ücretsiz ve sınırsızdır.
- `/video/<dosya>` ve `/v/<dosya>` istekleri `cloudflare/worker.js` içindeki Worker'a gider. Worker dosyayı R2'deki `ucler-videolar` kovasından okur (Range desteğiyle). Bu, `vercel.json` içindeki r2.dev rewrite'ının yerini alır.
- Ayarlar `wrangler.jsonc` içinde. `vercel.json` geçiş bitene kadar yerinde kalır.

## Üçler'in yapacağı adımlar (sırayla)
1. Cloudflare panelinde **Workers & Pages → Create → Import a repository** ile `uclergnlts/ucler.app` deposunu bağla.
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Branch: önce `claude/cloudflare-workers` ile dene, `*.workers.dev` adresinde siteyi ve bir videoyu kontrol et.
2. Alan adı: Workers özel alan adı için `ucler.app` Cloudflare'de zone olarak eklenmeli (ücretsiz plan). Cloudflare'de **Add a domain → ucler.app** de, mevcut DNS kayıtlarını içeri aldığını kontrol et (özellikle e-posta MX/TXT kayıtları), sonra Squarespace'te nameserver'ları Cloudflare'in verdiği iki adresle değiştir.
3. Zone aktif olunca Worker'da **Settings → Domains & Routes → Add → Custom domain**: `ucler.app` ve `www.ucler.app`.
4. Çalıştığı görülünce dal main'e alınır; Vercel'deki ucler-app projesi kaldırılabilir.

## Sınırlar (ücretsiz plan)
- Worker istekleri (yalnız video yolları): günde 100.000.
- R2: ayda 10 GB depolama, 10 milyon okuma, çıkış trafiği ücretsiz.
- Tek statik dosya en fazla 25 MiB; build'e giren mp4'ler bu sınırın altında.
