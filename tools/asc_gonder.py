"""App Store Connect API ile iOS sürümünü incelemeye gönderir (tarayıcıda giriş gerekmez).

Kullanım (iOS incelemeye gönder iş akışı çalıştırır): python3 tools/asc_gonder.py <sürüm> <build no>
Ortam: ASC_ANAHTAR (.p8 içeriği), ASC_ANAHTAR_ID, ASC_YAYINCI_ID.
Adımlar: sürümü oluşturur (varsa onu kullanır), build'i bağlar, "Bu sürümde yenilikler" metnini
content/surumler.json'daki ilk maddeden doldurur, sonra incelemeye gönderir. Onaydan sonra kendiliğinden yayınlanır.
"""
import json, os, sys, time
import jwt, requests

APP = "6826647393"
API = "https://api.appstoreconnect.apple.com/v1"


def token():
    simdi = int(time.time())
    return jwt.encode(
        {"iss": os.environ["ASC_YAYINCI_ID"], "iat": simdi, "exp": simdi + 1100, "aud": "appstoreconnect-v1"},
        os.environ["ASC_ANAHTAR"], algorithm="ES256", headers={"kid": os.environ["ASC_ANAHTAR_ID"], "typ": "JWT"},
    )


def istek(yontem, yol, **kw):
    r = requests.request(yontem, API + yol, headers={"Authorization": f"Bearer {token()}"}, timeout=60, **kw)
    if r.status_code >= 400:
        print(yontem, yol, r.status_code, r.text)
        r.raise_for_status()
    return r.json() if r.text else {}


def yenilikler(surum):
    veri = json.load(open("content/surumler.json"))
    s = next(x for x in veri["surumler"] if x["surum"] == surum)
    return {"tr": " ".join(s["tr"]["maddeler"]), "en": " ".join(s["en"]["maddeler"])}


def main(surum, build_no):
    # 1. Build hazır mı (işlenmesi bitmiş olmalı)
    b = istek("GET", "/builds", params={"filter[app]": APP, "filter[version]": build_no, "filter[preReleaseVersion.version]": surum})["data"]
    if not b:
        sys.exit(f"build {build_no} ({surum}) bulunamadı")
    build = b[0]
    print("build", build["id"], build["attributes"].get("processingState"))
    if build["attributes"].get("processingState") != "VALID":
        sys.exit("build henüz işlenmedi")

    # 2. Sürüm: varsa düzenlenebilir olanı kullan, yoksa oluştur
    mevcut = istek("GET", f"/apps/{APP}/appStoreVersions", params={"filter[platform]": "IOS", "filter[versionString]": surum})["data"]
    if mevcut:
        v = mevcut[0]
    else:
        v = istek("POST", "/appStoreVersions", json={"data": {"type": "appStoreVersions",
            "attributes": {"platform": "IOS", "versionString": surum, "releaseType": "AFTER_APPROVAL"},
            "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})["data"]
    vid = v["id"]
    print("sürüm", vid, v["attributes"].get("appStoreState"))

    # 3. Build'i bağla
    istek("PATCH", f"/appStoreVersions/{vid}/relationships/build", json={"data": {"type": "builds", "id": build["id"]}})

    # 4. Yenilikler metni
    metin = yenilikler(surum)
    for lok in istek("GET", f"/appStoreVersions/{vid}/appStoreVersionLocalizations")["data"]:
        dil = lok["attributes"]["locale"]
        yazi = metin["tr"] if dil.startswith("tr") else metin["en"]
        istek("PATCH", f"/appStoreVersionLocalizations/{lok['id']}", json={"data": {"type": "appStoreVersionLocalizations",
            "id": lok["id"], "attributes": {"whatsNew": yazi}}})
        print("yenilikler", dil)

    # 5. İncelemeye gönder
    gonderim = istek("POST", "/reviewSubmissions", json={"data": {"type": "reviewSubmissions",
        "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})["data"]
    istek("POST", "/reviewSubmissionItems", json={"data": {"type": "reviewSubmissionItems", "relationships": {
        "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": gonderim["id"]}},
        "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
    sonuc = istek("PATCH", f"/reviewSubmissions/{gonderim['id']}", json={"data": {"type": "reviewSubmissions",
        "id": gonderim["id"], "attributes": {"submitted": True}}})["data"]
    print("incelemeye gönderildi:", sonuc["attributes"].get("state"))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
