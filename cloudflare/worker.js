// ucler.app Worker'ı: statik sayfaları assets sunar; bu dosya yalnız /video/<dosya> ve /v/<dosya> isteklerini karşılar.
// Videolar R2'deki ucler-videolar kovasındadır (wrangler.jsonc → VIDEOLAR). Range desteği video ileri-geri sarma için gerekli.

const ONEK = /^\/(?:video|v)\/([^/]+)$/;

export default {
  /** @param {Request} istek @param {{ VIDEOLAR: any, ASSETS: { fetch: (r: Request) => Promise<Response> } }} env */
  async fetch(istek, env) {
    const url = new URL(istek.url);
    const eslesme = url.pathname.match(ONEK);
    if (!eslesme) return env.ASSETS.fetch(istek);

    let anahtar;
    try {
      anahtar = decodeURIComponent(eslesme[1]);
    } catch {
      return new Response("Bad Request", { status: 400 });
    }
    if (!anahtar || anahtar.includes("..") || anahtar.includes("/")) {
      return new Response("Not Found", { status: 404 });
    }
    if (istek.method !== "GET" && istek.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    if (istek.method === "HEAD") {
      const bas = await env.VIDEOLAR.head(anahtar);
      if (!bas) return new Response(null, { status: 404 });
      const basliklar = basliklarOlustur(bas);
      basliklar.set("Content-Length", String(bas.size));
      return new Response(null, { status: 200, headers: basliklar });
    }

    const nesne = await env.VIDEOLAR.get(anahtar, { range: istek.headers, onlyIf: istek.headers });
    if (nesne === null) return new Response("Not Found", { status: 404 });

    const basliklar = basliklarOlustur(nesne);
    // onlyIf koşulu tutmadıysa gövde gelmez: 304 (If-None-Match / If-Modified-Since) ya da 412.
    if (!("body" in nesne) || !nesne.body) {
      const kosullu = istek.headers.has("if-none-match") || istek.headers.has("if-modified-since");
      return new Response(null, { status: kosullu ? 304 : 412, headers: basliklar });
    }

    const aralik = nesne.range;
    if (aralik && istek.headers.has("range")) {
      const bas = "suffix" in aralik ? nesne.size - aralik.suffix : (aralik.offset ?? 0);
      const uzunluk = "suffix" in aralik ? aralik.suffix : (aralik.length ?? nesne.size - bas);
      basliklar.set("Content-Range", `bytes ${bas}-${bas + uzunluk - 1}/${nesne.size}`);
      basliklar.set("Content-Length", String(uzunluk));
      return new Response(nesne.body, { status: 206, headers: basliklar });
    }
    basliklar.set("Content-Length", String(nesne.size));
    return new Response(nesne.body, { status: 200, headers: basliklar });
  },
};

/** R2 nesnesinin meta verisinden yanıt başlıkları. */
function basliklarOlustur(nesne) {
  const basliklar = new Headers();
  nesne.writeHttpMetadata(basliklar);
  basliklar.set("ETag", nesne.httpEtag);
  basliklar.set("Accept-Ranges", "bytes");
  basliklar.set("Cache-Control", "public, max-age=86400");
  return basliklar;
}
