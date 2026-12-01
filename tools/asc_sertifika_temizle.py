"""Bulut derlemesinden önce eski Apple geliştirme (Development) sertifikalarını siler.

Neden: xcodebuild -allowProvisioningUpdates her bulut derlemesinde yeni bir geliştirme sertifikası oluşturur.
Hesaptaki sınır dolunca derleme "maximum number of certificates" hatasıyla durur (2026-12-01, 1.3).
Yalnızca DEVELOPMENT / IOS_DEVELOPMENT türleri silinir; App Store dağıtım sertifikalarına dokunulmaz.
Ortam: ASC_ANAHTAR (.p8 içeriği), ASC_ANAHTAR_ID, ASC_YAYINCI_ID. iOS TestFlight iş akışı çalıştırır.
"""
import os, time
import jwt, requests

API = "https://api.appstoreconnect.apple.com/v1"
TURLER = {"DEVELOPMENT", "IOS_DEVELOPMENT"}


def token():
    simdi = int(time.time())
    return jwt.encode(
        {"iss": os.environ["ASC_YAYINCI_ID"], "iat": simdi, "exp": simdi + 1100, "aud": "appstoreconnect-v1"},
        os.environ["ASC_ANAHTAR"], algorithm="ES256", headers={"kid": os.environ["ASC_ANAHTAR_ID"], "typ": "JWT"},
    )


def main():
    h = {"Authorization": f"Bearer {token()}"}
    r = requests.get(API + "/certificates", headers=h, params={"limit": 200}, timeout=60)
    r.raise_for_status()
    silinen = 0
    for c in r.json()["data"]:
        a = c["attributes"]
        if a.get("certificateType") not in TURLER:
            continue
        d = requests.delete(f"{API}/certificates/{c['id']}", headers=h, timeout=60)
        print("sil", a.get("certificateType"), a.get("name"), a.get("expirationDate"), d.status_code)
        silinen += d.status_code < 300
    print(f"{silinen} geliştirme sertifikası silindi")


if __name__ == "__main__":
    main()
