import json
import tempfile
import unittest
from pathlib import Path
from agency import (CRITERIA, VIEWS, OUTPUT, digest, doctor, new, read, route,
                    save, upcoming, visual)


class Agency(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.root = Path(t.name)

    def test_roles(self):
        doctor()
        full = route('video','voice',True)
        self.assertEqual(set(full + route('analysis','sfx')), set(OUTPUT))
        self.assertEqual(len(OUTPUT),20)
        self.assertEqual(full.count('visual_quality_director'),2)
        self.assertLess(full.index('visual_quality_director'),full.index('editor'))
        self.assertEqual(full[full.index('editor')+1],'visual_quality_director')
        self.assertNotIn('sound_designer',route('video','silent'))
        self.assertNotIn('editor',route('idea','sfx'))
        self.assertEqual(route('copy','sfx'),['marketing_manager'])

    def test_job(self):
        p = new(self.root,'ok','Çizgi',audio='voice',chosen=True)
        self.assertEqual(upcoming(p)[0],'hook_specialist')
        self.assertNotEqual(new(self.root,'ok','Tekrar'),p)
        self.assertRaises(ValueError,new,self.root,'../ok','Geçersiz')
        (p/'voice').mkdir()
        for f in ['hooks.md','decision.md','script.md','voice/script.txt','voice/direction.md']:
            (p/f).write_text('test')
        self.assertEqual(upcoming(p),('Üçler','voice/take.wav'))

    def test_visual(self):
        p = self.root
        save(p/'shots.json',dict(duration=12,fps=30))
        (p/'final.mp4').write_bytes(b'test fixture')
        r = dict(sha256=digest(p/'final.mp4'),decision='hazır',issues=[],
                 viewed=dict.fromkeys(VIEWS,True),
                 criteria={k:dict(score=4,frame=1,evidence='test') for k in CRITERIA})
        report = p/'visual-final.json'
        save(report,r)
        visual(p,'final')
        for k,v in [('score',3),('frame',360),('evidence','')]:
            bad = json.loads(read(report))
            bad['criteria']['acting'][k] = v
            save(report,bad)
            self.assertRaises(ValueError,visual,p,'final')
            save(report,r)
        r['issues'] = ['açık kusur']
        save(report,r)
        self.assertRaises(ValueError,visual,p,'final')
        r['issues'] = []
        save(report,r)
        (p/'final.mp4').write_bytes(b'new version')
        self.assertRaises(ValueError,visual,p,'final')
