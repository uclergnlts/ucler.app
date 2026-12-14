import json, unittest, tempfile
from pathlib import Path
from studio import stats,check
class Studio(unittest.TestCase):
    def test_plan(self):
        p=json.loads(Path('examples/jump/shots.json').read_text())
        with tempfile.TemporaryDirectory() as t:
            for x in (2,1,3,2.01):
                p['shots'][1]['start']=x
                (Path(t)/'shots.json').write_text(json.dumps(p))
                if x==2: check(t)
                else: self.assertRaises(ValueError,check,t)
    def test_analysis(self):
        with tempfile.TemporaryDirectory() as t:
            f=Path(t)/'test.csv'
            line='a,X,Y,24,16,100,20,2,,,organic\n'
            f.write_text(Path('metrics.csv').read_text().splitlines()[0]+'\n'+line+'b,X,Y,24,16,0,0,0,,,organic\nc,X,Y,24,16,200,8,1,,,paid\n')
            g=stats(f)
            self.assertEqual(len(g),2)
            a=g['X','Y','organic',24,15]
            self.assertEqual(a['watch_pct'],[125])
            self.assertEqual(a['shares_1k'],[20])
            self.assertFalse(a['saves_1k'])
            f.write_text(f.read_text()+line)
            self.assertRaises(ValueError,stats,f)
