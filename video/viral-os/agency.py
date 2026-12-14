"""Viral OS için yerel iş planı, devir ve görsel inceleme araçları."""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import tomllib
from fractions import Fraction
from pathlib import Path

from studio import check, require

HOME = Path(__file__).resolve().parent
PROFILES = HOME.parents[1] / '.codex' / 'agents'
OUTPUT = dict(trend_hunter='trends.md', competitor_analyst='patterns.md',
              audience_analyst='audience.md', idea_generator='ideas.md',
              hook_specialist='hooks.md', ceo='decision.md', scriptwriter='script.md',
              voice_artist='voice/script.txt voice/direction.md', director='shots.json',
              art_director='style.md', illustrator='assets/', animator='animation/preview.mp4',
              visual_quality_director='visual-preview.json', sound_designer='sound/',
              editor='final.mp4 render.txt', quality_controller='review.md',
              marketing_manager='copy.md', publisher='release.md',
              data_analyst='analysis.md', learning_agent='proposal.md')
CRITERIA = 'opening acting motion detail clarity continuity'.split()
VIEWS = 'normal muted slow phone full_size loop'.split()
MEDIA = {'preview': 'animation/preview.mp4', 'final': 'final.mp4'}


def read(p):
    return p.read_text(encoding='utf-8').strip()


def save(p, data):
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')


def digest(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def doctor():
    for role in OUTPUT:
        profile = tomllib.loads(read(PROFILES / (role+'.toml')))
        require(profile['name'] == role and profile['description'].strip()
                and profile['developer_instructions'].strip(), role)
    for name in ['AGENTS.md', 'QUALITY.md', 'channels.md', 'memory/lessons.md']:
        require(read(HOME / name), name)
    print(len(OUTPUT), 'rol doğrulandı.')
    ref = HOME/'references/cizgi-karakter-kodu/src/cizgi'
    print('Çizgi referansı', 'mevcut' if all((ref/f).is_file() for f in
        ('Cizgi.tsx', 'komedi.tsx')) else 'yerel olarak eklenmeli')


def route(mode, audio, research=False, chosen=False):
    if mode == 'analysis':
        return ['data_analyst', 'learning_agent']
    if mode == 'copy':
        return ['marketing_manager']
    if mode == 'voice':
        return ['voice_artist']
    roles = ['trend_hunter', 'competitor_analyst', 'audience_analyst'] if research else []
    if not chosen:
        roles.append('idea_generator')
    roles.extend(['hook_specialist', 'ceo'])
    if mode == 'idea':
        return roles
    roles.append('scriptwriter')
    if audio == 'voice':
        roles.append('voice_artist')
    roles.extend(['director', 'art_director', 'illustrator', 'animator',
                  'visual_quality_director'])
    if audio != 'silent':
        roles.append('sound_designer')
    return roles + ['editor', 'visual_quality_director', 'quality_controller',
                    'marketing_manager', 'publisher']


def steps(job):
    stage = "preview"
    for role in route(**{k: job[k] for k in ('mode','audio','research','chosen')}):
        outputs = OUTPUT[role]
        if role == 'visual_quality_director':
            outputs = f"visual-{stage}.json"
        if role == 'editor':
            stage = 'final'
        yield role, outputs


def new(root, slug, brief, mode='video', audio='sfx', seconds=12, research=False, chosen=False):
    require(re.fullmatch('[a-z0-9]+(?:-[a-z0-9]+)*', slug) and seconds > 0
            and brief.strip(), 'Kısa ad, istek ve süreyi kontrol et.')
    root.mkdir(parents=True, exist_ok=True)
    number = max([int(p.name.split('-')[0]) for p in root.iterdir()
                  if re.match(r'^\d+-', p.name)] or [0])+1
    folder = root/f'{number:03d}-{slug}'
    folder.mkdir()
    job = dict(mode=mode, audio=audio, seconds=seconds, research=research, chosen=chosen)
    save(folder/'job.json', job)
    lines = ['# '+slug, '', brief, '', f'Kanal ucler.app · EN · {mode} · {seconds} sn · {audio}',
             'Durum — açıldı. Paylaşım Üçler’e ait.', '', '## Sorumlu ve teslim', '']
    lines.extend(f'- {role} → {out}' for role, out in steps(job))
    (folder/'brief.md').write_text('\n'.join(lines)+'\n', encoding='utf-8')
    return folder


def frames(folder, stage):
    check(folder)
    plan = json.loads(read(folder/'shots.json'))
    video = folder/MEDIA[stage]
    sha = digest(video)
    fps = plan['fps']
    total = int(Fraction(str(plan['duration']))*fps)
    info = json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames',
        '-select_streams','v:0','-show_streams','-of','json',str(video)]))['streams'][0]
    require(Fraction(info['avg_frame_rate']) == fps and int(info['nb_read_frames']) == total
            and [info['width'],info['height']] == plan.get('size',[1080,1920]),
            'Önizleme veya son sürüm planla uyuşmuyor.')
    ids = {0, 1, total-2, total-1, fps//2}
    for s in plan['shots']:
        a,b = (int(Fraction(str(s[key]))*fps) for key in ('start','end'))
        ids.update([a-1,a,a+1,(a+b)//2,b-1])
    ids = sorted(i for i in ids if 0 <= i < total)
    out = folder/'frames'/stage/sha
    out.mkdir(exist_ok=True, parents=True)
    expr = '+'.join(f'eq(n,{i})' for i in ids)
    subprocess.run(['ffmpeg','-v','error','-xerror','-y','-i',str(video),'-vf',
        "select='"+expr+"'",'-fps_mode','passthrough','-start_number','0',
        str(out/'sample-%06d.png')],check=True)
    for idx, frame in enumerate(ids):
        (out/f'sample-{idx:06d}.png').replace(out/f'frame-{frame:06d}.png')
    form = dict(sha256=sha, decision='eksik', viewed=dict.fromkeys(VIEWS,False),
                criteria={k:dict(score=0,frame=None,evidence='') for k in CRITERIA}, issues=[])
    if not (out/'form.json').exists():
        save(out/'form.json',form)
    print(len(ids), 'kare ve form', out)


def visual(folder, stage):
    r = json.loads(read(folder/f'visual-{stage}.json'))
    require(r['sha256']==digest(folder/MEDIA[stage]), 'Görsel rapor eski sürüme ait.')
    require(r['decision']=='hazır' and r['issues']==[], 'Görsel düzeltme veya inceleme gerekli.')
    require(all(r['viewed'].get(k) is True for k in VIEWS), 'İzleme eksik.')
    plan = json.loads(read(folder/'shots.json'))
    count = Fraction(str(plan['duration']))*plan['fps']
    for k in CRITERIA:
        item = r['criteria'][k]
        require(type(item['score']) is int and 4 <= item['score'] <= 5 and
                type(item['frame']) is int and 0 <= item['frame'] < count
                and isinstance(item['evidence'],str) and item['evidence'].strip(),
                'Puan veya kare kanıtı eksik — '+k)


def exists(p):
    if p.is_dir():
        return any(q.is_file() and q.stat().st_size and not q.name.startswith('.')
                   for q in p.rglob('*'))
    return p.is_file() and p.stat().st_size > 0


def upcoming(folder):
    job = json.loads(read(folder/'job.json'))
    for role, outputs in steps(job):
        for item in outputs.split():
            path = folder/item
            if not exists(path) or item.endswith('/') != path.is_dir():
                return role, outputs
        if role=='voice_artist' and job['mode']=='video':
            take = folder/'voice/take.wav'
            if not take.is_file() or not exists(take):
                return 'Üçler', 'voice/take.wav'
            duration = subprocess.check_output(['ffprobe','-v','error','-select_streams','a:0',
                '-show_entries','stream=duration','-of','csv=p=0',str(take)],text=True)
            require(0 < float(duration) <= job['seconds'], 'Seslendirme süresini kontrol et.')
        if role=='director':
            check(folder)
            plan = json.loads(read(folder/'shots.json'))
            require(Fraction(str(plan['duration'])) == job['seconds'] and
                    plan['audio']==(job['audio']!='silent') and plan['fps']==30 and
                    plan.get('size',[1080,1920])==[1080,1920], 'Plan ile iş tanımı uyuşmuyor.')
        if role=='visual_quality_director':
            visual(folder, 'preview' if 'preview' in outputs else 'final')
        if role=='editor':
            check(folder,True)
        if role=='quality_controller':
            lines = read(folder/'review.md').splitlines()
            require(lines and lines[-1]=='Karar: hazır' and
                    'SHA256: '+digest(folder/'final.mp4') in lines, 'Teknik onay eksik veya eski.')
    return 'Koordinatör', 'Dosyaları incele ve Üçler’e teslim et. Yayın yapılmadı.'


def main():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest='cmd',required=True)
    sub.add_parser('doctor')
    n = sub.add_parser('new')
    n.add_argument('slug')
    n.add_argument('brief')
    n.add_argument('--seconds',type=int,default=12)
    n.add_argument('--mode',choices=['idea','video','voice','analysis','copy'],default='video')
    n.add_argument('--audio',choices=['voice','silent','sfx'],default='sfx')
    n.add_argument('--research',action='store_true')
    n.add_argument('--chosen',action='store_true')
    sub.add_parser('next').add_argument('folder',type=Path)
    f = sub.add_parser('frames')
    f.add_argument('folder',type=Path)
    f.add_argument('stage',choices=MEDIA)
    opts = vars(p.parse_args())
    cmd = opts.pop('cmd')
    if cmd=='doctor':
        doctor()
    elif cmd=='new':
        print(new(HOME/'productions',**opts))
    elif cmd=='next':
        print(*upcoming(**opts),sep=' → ')
    else:
        frames(**opts)


if __name__=='__main__':
    try:
        main()
    except (KeyError, ValueError, OSError, TypeError, AttributeError, IndexError,
            ZeroDivisionError, subprocess.CalledProcessError) as err:
        sys.exit('İş durdu — '+str(err))
