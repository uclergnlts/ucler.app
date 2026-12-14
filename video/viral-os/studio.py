"""Viral OS — yerel üretim kontrolleri."""
import csv, json, sys, subprocess, math
from fractions import Fraction
from pathlib import Path
from statistics import median

def require(test, message):
    if not test:
        raise ValueError(message)

def check(folder, video=False):
    p = Path(folder)
    plan = json.loads((p/'shots.json').read_text(encoding='utf-8'))
    fps = plan['fps']
    require(type(fps) is int and fps>0 and type(plan['audio']) is bool, 'fps veya audio hatalı')
    def frame(t):
        n = Fraction(str(t))*fps
        require(n.denominator==1, f'Kare sınırı dışında {t}')
        return int(n)
    end = 0
    for shot in plan['shots']:
        require(frame(shot['start'])==end and frame(shot['end'])>end and shot['action'].strip(), f'Plan hatası, kare {end}')
        end = frame(shot['end'])
    require(end>0 and end==frame(plan['duration']), 'Plan süresi uyuşmuyor')
    if video:
        file = p/'final.mp4'
        streams = json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_streams','-of','json',str(file)]))['streams']
        videos = [s for s in streams if s['codec_type']=='video']
        audio = [s for s in streams if s['codec_type']=='audio']
        require(len(videos)==1 and len(audio)==int(plan['audio']), 'Akış sayısı hatalı')
        v = videos[0]
        require([v['width'],v['height']]==plan.get('size',[1080,1920]), 'Boyut hatalı')
        require(v['codec_name']=='h264' and v['pix_fmt']=='yuv420p','Video biçimi hatalı')
        require(Fraction(v['avg_frame_rate'])==fps and int(v['nb_read_frames'])==end,'Kare sayısı veya fps hatalı')
        for s in videos+audio:
            require(abs(float(s['duration'])-end/fps)<=max(1/fps,.05),'Akış süresi hatalı')
        if audio:
            require(audio[0]['codec_name']=='aac','AAC bekleniyor')
        subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(file),'-f','null','-'],check=True)
    print('Teknik kontrol geçti' if video else 'Plan geçti',end,'kare')

def stats(file):
    groups,seen = {},set()
    with open(file,encoding='utf-8-sig') as f:
        for row in csv.DictReader(f):
            def num(k):
                val=float(row[k])
                require(math.isfinite(val) and val>=0,k)
                return val
            channel,platform,vid,traffic=[(row.get(k) or '').strip() for k in ('channel','platform','video_id','traffic')]
            h,d=num('period_hours'),num('duration_s')
            require(channel and platform and vid and h>0 and d>0 and traffic in ('organic','paid','mixed','unknown'),'Kimlik, trafik veya süre hatalı')
            uid=(channel,platform,vid,traffic,h)
            require(uid not in seen,'Yinelenen kayıt '+vid)
            seen.add(uid)
            if traffic in ('mixed','unknown'):
                print('Karşılaştırma dışı',vid)
                continue
            key=(channel,platform,traffic,h,int(d//5)*5)
            g=groups.setdefault(key,{'ids':[],'views':[],'watch_pct':[],'shares_1k':[],'saves_1k':[],'followers_1k':[]})
            g['ids'].append(vid)
            if not row['views']: continue
            views=num('views')
            g['views'].append(views)
            if views:
                for k,out in [('avg_watch_s','watch_pct'),('shares','shares_1k'),('saves','saves_1k'),('followers_gained','followers_1k')]:
                    if row[k]: g[out].append(num(k)*(100/d if k=='avg_watch_s' else 1000/views))
    if not groups: print('Karşılaştırılabilir veri yok')
    for key,g in groups.items():
        print(key,g['ids'])
        for name,values in g.items():
            if name!='ids': print(name,len(values),'/',len(g['ids']),round(median(values),3) if values else '—')
    return groups

if __name__=='__main__':
    args=sys.argv[1:]
    if args[:1]==['stats'] and len(args)<=2: stats(args[1] if len(args)==2 else 'metrics.csv')
    elif args[:1]==['check'] and (len(args)==2 or (len(args)==3 and args[2]=='--video')): check(args[1],len(args)==3)
    else: sys.exit('studio.py check KLASÖR [--video] | stats [CSV]')
