"""Konuşmasız Short/Reels ses miksi (müzik yok, sadece efekt + oda sesi).

Kullanım: python3 scripts/sessiz_ses.py src/shorts/s49/ses.json /tmp/s49.wav
ses.json: {"sure": 25.6, "oda": 0.05, "olaylar": [[t, "ad", kazanc, {"sure": .., "hz": ..}], ...]}
- Döngü: süreyi aşan ya da negatif olan olaylar başa/sona katlanır, oda sesi dairesel filtrelendiği için ek yeri duyulmaz.
- Efektler: public/sfx/*.mp3 (tick, knock, impact, whoosh, pop, buzz, ding, click, glass, ...) + burada sentezlenenler.
"""
import hashlib
import json
import os
import urllib.request
import subprocess
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(11)
SFX = __file__.rsplit('/', 2)[0] + '/public/sfx/'


def yukle(ad):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', SFX + ad + '.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def band(x, lo, hi):
    """FFT bant geçiren (dairesel)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.clip((f - lo * 0.8) / (lo * 0.2 + 1e-9), 0, 1) * np.clip((hi * 1.25 - f) / (hi * 0.25 + 1e-9), 0, 1)
    return np.fft.irfft(X * m, len(x))


def gurultu(sec):
    return rng.standard_normal(int(SR * sec))


def zarf(n, a=0.01, r=0.3, sus=0.0):
    x = np.arange(n) / SR
    e = np.clip(x / max(a, 1e-4), 0, 1)
    s = int(sus * SR)
    d = np.ones(n)
    d[s:] = np.exp(-(x[s:] - sus) / max(r, 1e-4))
    return e * d


def norm(x, p=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * p


def tisslama(sec=0.8, lo=2500, hi=9000, a=0.005, r=None):
    n = int(SR * sec)
    return norm(band(gurultu(sec), lo, hi) * zarf(n, a, r or sec / 3, sec * 0.2))


def fiskirma(sec=1.0):
    n = int(SR * sec)
    h = band(gurultu(sec), 1500, 9000) * zarf(n, 0.005, sec / 2.5, sec * 0.3)
    g = band(gurultu(sec), 120, 700) * zarf(n, 0.01, sec / 2, sec * 0.3) * (0.6 + 0.4 * np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 9)))
    return norm(h + g * 1.4)


def calkala(sec=1.0, hz=6.5):
    n = int(SR * sec)
    x = np.arange(n) / SR
    s = band(gurultu(sec), 200, 2200) * np.abs(np.sin(np.pi * hz * x)) ** 3
    return norm(s * np.clip(x / 0.08, 0, 1) * np.clip((sec - x) / 0.08, 0, 1))


def ovma(sec=0.7, hz=4):
    n = int(SR * sec)
    x = np.arange(n) / SR
    return norm(band(gurultu(sec), 400, 3000) * (0.3 + 0.7 * np.abs(np.sin(np.pi * hz * x))) * np.clip(x / 0.05, 0, 1) * np.clip((sec - x) / 0.1, 0, 1), 0.5)


def yutkun(f0=260):
    n = int(SR * 0.22)
    x = np.arange(n) / SR
    f = f0 * np.exp(-x * 5)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * zarf(n, 0.01, 0.07)
    return norm(s + 0.2 * band(gurultu(0.22), 200, 1200) * zarf(n, 0.01, 0.05))


def citirti(sec=1.0, yog=60):
    n = int(SR * sec)
    s = np.zeros(n)
    k = int(yog * sec)
    for p in rng.integers(0, n - 400, k):
        L = int(rng.integers(40, 300))
        s[p:p + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(0.3, 1)
    return norm(band(s, 1500, 12000))


def ugultu(sec=1.0, f0=120):
    n = int(SR * sec)
    x = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f0 * k * x) / k for k in (1, 2, 3, 4)) + 0.15 * band(gurultu(sec), 100, 600)
    return norm(s * np.clip(x / 0.15, 0, 1) * np.clip((sec - x) / 0.15, 0, 1), 0.6)


def kaynama(sec=1.0, yog=25):
    n = int(SR * sec)
    s = np.zeros(n)
    for p in rng.integers(0, n - 4000, int(yog * sec)):
        L = int(rng.integers(1500, 4000))
        x = np.arange(L) / SR
        f = rng.uniform(300, 900) * (1 + 3 * x)
        s[p:p + L] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 40) * rng.uniform(0.2, 1)
    return norm(s + 0.15 * band(gurultu(sec), 300, 3000))


def alev(sec=1.0):
    n = int(SR * sec)
    x = np.arange(n) / SR
    b = band(gurultu(sec), 60, 900)
    return norm(b * (0.7 + 0.3 * np.sin(2 * np.pi * 3 * x)) * np.clip(x / 0.2, 0, 1) * np.clip((sec - x) / 0.2, 0, 1), 0.6)


def catlak():
    n = int(SR * 0.5)
    x = np.arange(n) / SR
    s = band(gurultu(0.5), 2000, 14000) * zarf(n, 0.001, 0.05)
    for f in (2800, 4100, 5300):
        s += 0.3 * np.sin(2 * np.pi * f * x) * np.exp(-x * 30)
    return norm(s)


def gicirti(sec=0.5, f0=900):
    n = int(SR * sec)
    x = np.arange(n) / SR
    f = f0 * (1 + 0.15 * np.sin(2 * np.pi * 7 * x)) * (1 + 0.4 * x / sec)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(x / 0.03, 0, 1) * np.clip((sec - x) / 0.05, 0, 1), 0.5)


def adim():
    n = int(SR * 0.12)
    return norm(band(gurultu(0.12), 80, 900) * zarf(n, 0.003, 0.025))


def calkalanma_sivi(sec=1.0, hz=2.0):
    n = int(SR * sec)
    x = np.arange(n) / SR
    return norm(band(gurultu(sec), 150, 1400) * (0.2 + 0.8 * np.abs(np.sin(np.pi * hz * x)) ** 2) * np.clip(x / 0.1, 0, 1) * np.clip((sec - x) / 0.1, 0, 1), 0.6)


def damla():
    n = int(SR * 0.15)
    x = np.arange(n) / SR
    f = 1400 * np.exp(-x * 12) + 500
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * zarf(n, 0.002, 0.03))


SENTEZ = {
    'tisslama': tisslama, 'fiskirma': fiskirma, 'calkala': calkala, 'ovma': ovma, 'yutkun': yutkun, 'citirti': citirti,
    'ugultu': ugultu, 'kaynama': kaynama, 'alev': alev, 'catlak': catlak, 'gicirti': gicirti, 'adim': adim,
    'sivi': calkalanma_sivi, 'damla': damla,
}
_onbellek = {}


EL_DIR = SFX + 'el/'


def el_uret(metin, sec, loop=False, etki=0.55):
    """ElevenLabs ses efekti (önbellekli): public/sfx/el/<hash>.mp3"""
    os.makedirs(EL_DIR, exist_ok=True)
    sec = max(0.5, min(30.0, round(sec, 2)))
    h = hashlib.sha1(f'{metin}|{sec}|{loop}|{etki}'.encode()).hexdigest()[:14]
    yol = EL_DIR + h + '.mp3'
    if not os.path.exists(yol):
        govde = {'text': metin, 'duration_seconds': sec, 'prompt_influence': etki, 'model_id': 'eleven_text_to_sound_v2'}
        if loop:
            govde['loop'] = True
        istek = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation', data=json.dumps(govde).encode(),
                                       headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'})
        for deneme in range(3):
            try:
                with urllib.request.urlopen(istek, timeout=120) as r:
                    open(yol, 'wb').write(r.read())
                break
            except Exception as e:  # noqa
                print('elevenlabs hata', e, metin[:40])
                if deneme == 2:
                    raise
        print('  el:', h, metin[:60])
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', yol, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def el_ses(p):
    x = el_uret(p['p'], p.get('sec', 1.0), etki=p.get('etki', 0.55))
    # baştaki sessizliği kırp (olay zamanı = sesin başladığı an)
    esik = np.max(np.abs(x)) * 0.06
    ilk = int(np.argmax(np.abs(x) > esik))
    x = x[max(0, ilk - int(0.004 * SR)):]
    # baş/son yumuşatma
    n = len(x)
    f = min(n // 4, int(0.012 * SR))
    if f > 0:
        x[:f] *= np.linspace(0, 1, f)
    k = min(n // 3, int(p.get('kuyruk', 0.08) * SR))
    if k > 0:
        x[-k:] *= np.linspace(1, 0, k)
    if 'hiz' in p:
        idx = np.arange(0, len(x) - 1, p['hiz'])
        x = np.interp(idx, np.arange(len(x)), x)
    return x / (np.max(np.abs(x)) + 1e-9) * 0.9


def el_ortam(metin, sure, seviye):
    """Dairesel ortam sesi: sure+2 sn üretilir, fazla kısım başa çapraz geçişle katlanır."""
    ek = 2.0
    x = el_uret(metin, min(30.0, sure + ek), loop=True, etki=0.4)
    n = int(round(sure * SR))
    if len(x) < n:
        x = np.tile(x, int(np.ceil(n / len(x))) + 1)
    m = min(len(x) - n, int(ek * SR))
    y = x[:n].copy()
    if m > 0:
        r = np.linspace(0, 1, m)
        y[:m] = y[:m] * r + x[n:n + m] * (1 - r)
    return y / (np.max(np.abs(y)) + 1e-9) * seviye


def ses(ad, p):
    if ad == 'el':
        return el_ses(p)
    if ad in SENTEZ:
        return SENTEZ[ad](**p)
    if ad not in _onbellek:
        _onbellek[ad] = yukle(ad)
    x = _onbellek[ad]
    if 'hiz' in p:  # basit perde/hız değişimi
        idx = np.arange(0, len(x) - 1, p['hiz'])
        x = np.interp(idx, np.arange(len(x)), x)
    return x


def oda(sec, seviye):
    n = int(SR * sec)
    b = band(rng.standard_normal(n), 40, 500)
    h = band(rng.standard_normal(n), 2000, 6000) * 0.08
    x = np.arange(n) / SR
    # buzdolabı uğultusu: frekans süreye tam bölünsün (dairesel)
    f = round(100 * sec) / sec
    hum = 0.25 * np.sin(2 * np.pi * f * x) + 0.1 * np.sin(2 * np.pi * 2 * f * x)
    return norm(b + h + hum, seviye)


def main(spec_yol, cikti):
    spec = json.load(open(spec_yol))
    sure = spec['sure']
    n = int(round(sure * SR))
    L = np.zeros(n)
    R = np.zeros(n)
    taban = el_ortam(spec['ortam'], sure, spec.get('oda', 0.1)) if 'ortam' in spec else oda(sure, spec.get('oda', 0.04))
    L += taban
    R += np.roll(taban, 3000)
    for o in spec['olaylar']:
        t, ad, g = o[0], o[1], o[2]
        p = o[3] if len(o) > 3 else {}
        pan = p.pop('pan', 0.0)
        x = ses(ad, p) * g
        bas = int(round((t % sure) * SR))
        idx = (bas + np.arange(len(x))) % n
        np.add.at(L, idx, x * (1 - max(0, pan)))
        np.add.at(R, idx, x * (1 + min(0, pan)))
    m = max(np.max(np.abs(L)), np.max(np.abs(R)))
    if m > 0.95:
        L *= 0.95 / m
        R *= 0.95 / m
    st = (np.stack([L, R], 1) * 32767).astype('<i2')
    with wave.open(cikti, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(st.tobytes())
    print('ses', cikti, sure)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
