"""Sound cues of the film -> plan/cues.json, at the times the animation uses. usage: sound.py <end seconds>"""
import json, os, sys
END=float(sys.argv[1]); d=dict(duration=END,cues=[],beds=[]); n={}
def c(t,kind,gain=-8,var=None):
    k=n.get(kind,0); n[kind]=k+1; d['cues'].append(dict(t=round(t,3),kind=kind,var=k%9 if var is None else var,gain=gain))
def many(a,b,k,kind,gain):
    for i in range(k): c(a+(b-a)*i/max(1,k-1),kind,gain)
for t in (1.0,2.06,3.8,4.68,6.28,7.0,7.88,9.48,10.9,12.2): c(t,'cut',-12)
c(.02,'pop',-6); many(.1,.9,5,'boing',-16); c(1.02,'riser',-10); c(1.44,'whoosh',-3); c(1.45,'pop',-6); c(1.48,'ding',-9)
c(2.1,'boing',-11); c(2.25,'swish',-10); c(2.5,'boing',-12); c(2.55,'riser',-9)
c(3.05,'hit',0); c(3.05,'thud',-1); c(3.08,'squeak',-9); c(3.32,'creak',-9); c(3.36,'boing',-4); c(3.36,'pop',-8)
many(3.85,4.35,9,'tick',-9); c(4.44,'ding',-1,0); c(4.44,'hit',-4); c(4.72,'thud',-9)
for i in range(3): c(4.84+i*.41-.12 if i else 4.72,'thud',-5); c(4.9+i*.3,'creak',-10)
c(5.52,'pop',0); c(5.53,'whoosh',-3); c(5.55,'hit',-5); many(5.6,6.2,7,'bloop',-12); c(5.6,'boing',-9)
many(6.3,6.9,6,'swish',-8); many(6.34,6.94,6,'squeak',-12)
c(7.0,'whoosh',-3); c(7.18,'squeak',-4); c(7.24,'thud',-6); c(7.32,'whoosh',-5); c(7.55,'bloop',0); c(7.6,'thud',-6); c(7.62,'pop',-7)
many(7.92,8.2,3,'step',-8); c(8.36,'swish',-7); c(8.5,'hit',-3); c(8.51,'ding',-5); c(8.55,'sparkle',-7); c(8.95,'creak',-6); c(9.2,'thud',0); c(9.2,'hit',-3)
c(9.6,'sparkle',-10); c(10.1,'riser',-11); c(10.38,'swish',-6); c(10.5,'hit',-3); c(10.5,'bloop',-2); c(10.64,'boing',-6)
c(11.0,'riser',-9); c(11.42,'whoosh',-5); c(11.56,'hit',0); c(11.56,'thud',-1); c(11.62,'boing',-10)
many(12.25,12.78,6,'step',-9); many(12.25,12.85,3,'tick',-6); c(12.86,'whoosh',-5); c(13.0,'ding',-3,0); c(13.02,'squeak',-6); c(13.12,'boing',-5); c(13.15,'whoosh',-3); c(13.36,'bloop',-1); c(13.38,'thud',-5)
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import re
for f in ('Part2','Part3','Part4'):   # a soft cut on every shot
    a=re.search(r'export const CUT\d = \[([^\]]*)\]',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','friend',f+'.tsx')).read())[1]
    for t in map(float,a.split(',')[:-1]): c(t,'cut',-13)
# --- 13.9 - 37.94
c(13.95,'boing',-6); c(14.45,'boing',-7); c(15.05,'chomp',-4); c(15.06,'whoosh',-3); c(15.3,'sparkle',-10); many(15.9,16.8,4,'creak',-7); c(16.12,'hit',-6)
c(17.0,'whoosh',-5); c(17.08,'thud',0); c(17.08,'squeak',-5); c(17.4,'creak',-7); c(17.7,'pop',-3); c(17.74,'boing',-7); c(18.1,'swish',-10)
c(18.86,'engine',-3); c(18.9,'honk',-6); c(19.74,'thud',-2); c(19.76,'squeak',-6); many(20.27,20.95,3,'tick',-3); c(20.3,'engine',-7); c(21.02,'creak',-6)
c(21.42,'swish',-6); c(21.46,'ding',-6); c(21.74,'step',-3); c(21.74,'thud',-6); c(22.9,'whoosh',-3); c(23.02,'step',-4); many(23.05,23.4,3,'squeak',-8)
c(24.1,'riser',-9); c(24.54,'hit',0); c(24.54,'thud',0); c(24.6,'boing',-6); many(25.1,25.6,3,'ding',-8); c(25.66,'hit',-4); c(26.36,'swish',-5); c(26.42,'bloop',-1); many(26.45,26.7,4,'pop',-8)
many(26.9,27.3,5,'squeak',-11); c(27.5,'bloop',0); c(27.55,'whoosh',-3); c(27.62,'pop',-6); many(27.98,28.18,3,'step',-7); c(28.21,'hit',-2); c(28.32,'whoosh',-5); c(28.52,'thud',0); c(28.54,'boing',-5)
for t in (29.0,29.36,29.76): c(t,'hit',-3); c(t+.02,'pop',-7)
c(30.4,'step',-6); c(30.62,'thud',0); c(30.63,'squeak',-4); c(30.95,'creak',-7); many(31.05,31.7,5,'squeak',-10); c(31.36,'ding',-3); c(31.33,'swish',-7)
c(32.0,'swish',-10); c(32.84,'boing',-5); c(32.84,'pop',-6); c(33.55,'hit',-1); c(33.6,'creak',-7); c(33.62,'sparkle',-8); many(33.95,34.86,5,'pop',-8)
many(35.5,35.95,4,'thud',-3); c(35.95,'hit',-3); c(35.97,'whoosh',-5); c(36.2,'creak',-9); c(37.0,'swish',-6); c(37.05,'squeak',-4); c(37.32,'boing',-5)
# --- 37.94 - 72.72
many(38.0,39.1,4,'boing',-10); c(38.46,'pop',-1); c(38.48,'sparkle',-6); c(38.52,'pop',-4); c(39.78,'swish',-6); c(39.9,'ding',-6); c(40.1,'squeak',-13); c(40.7,'whoosh',-6); many(40.75,41.2,6,'tick',-9); c(41.36,'ding',-5); c(41.38,'whoosh',-7); c(41.5,'thud',-3)
c(41.62,'slurp',0); c(41.98,'slurp',-1); c(42.35,'gulp',-4); c(42.62,'ding',0,0); c(42.62,'hit',-2); c(42.62,'thud',-2); c(43.06,'engine',-3); c(43.2,'squeak',-4); c(43.3,'thud',-4); c(43.65,'creak',-8)
c(43.98,'whoosh',-6); c(44.2,'thud',-3); c(44.22,'squeak',-7); c(44.8,'ding',-8); c(45.08,'ding',-7); c(45.36,'ding',-6)
many(46.15,47.05,4,'thud',-3); many(46.0,47.0,4,'squeak',-8); c(47.5,'riser',-10); c(47.86,'whoosh',-6); c(48.08,'thud',0); c(48.08,'bloop',-3); c(48.12,'boing',-6)
c(48.65,'creak',-10); c(49.14,'whoosh',-2); c(49.24,'hit',0); c(49.26,'pop',-3); c(49.34,'riser',-10); c(50.2,'whoosh',-4); c(50.45,'whoosh',-6); c(50.7,'whoosh',-6); c(50.25,'engine',-9); many(51.05,52.25,9,'bubble',-6); many(51.1,52.2,4,'squeak',-9)
c(52.62,'whoosh',-6); c(52.86,'hit',0); c(52.86,'thud',0); c(53.2,'boing',-5); many(54.0,54.35,6,'tick',-7); c(54.4,'hit',-2); c(54.4,'thud',-3); many(54.84,55.5,4,'swish',-8); c(56.12,'pop',-6); c(57.1,'boing',-9)
many(57.98,58.46,8,'step',-8); c(58.5,'whoosh',-1); c(58.52,'pop',-7); c(59.08,'whoosh',-5); c(59.1,'boing',-7); c(60.42,'tick',-7); c(60.98,'ding',-2,0); c(61.2,'ding',-3,2); c(61.9,'bloop',-1); c(61.95,'squeak',-9); c(62.32,'whoosh',-5); c(62.6,'thud',-1)
many(62.8,63.55,6,'step',-7); many(63.95,65.1,5,'boing',-9); many(64.0,64.6,3,'pop',-6); c(65.56,'swish',-1); c(65.68,'hit',-1); c(65.68,'thud',-2); c(66.3,'riser',-9)
c(67.7,'thud',-1); c(67.72,'squeak',-5); c(68.3,'hit',-4); c(68.7,'hit',-4); c(68.98,'ding',-4); c(68.98,'thud',-4); c(70.4,'ding',-1,0); c(70.4,'pop',-3); c(71.0,'riser',-7); c(71.5,'hit',0); c(71.5,'thud',0); c(71.8,'boing',-6); c(72.1,'squeak',-13)
# --- 72.72 - 113.6
many(72.9,74.1,3,'creak',-7); c(74.75,'thud',-5); c(75.36,'pop',-2); c(75.37,'tick',-1); c(75.36,'ding',-9); many(76.3,76.9,3,'step',-7); c(77.18,'thud',0); c(77.2,'boing',0); c(77.22,'whoosh',-4)
many(77.9,78.6,8,'squeak',-10); c(78.72,'pop',0); c(78.73,'sparkle',-4); c(78.78,'boing',-7); c(79.72,'honk',-3); c(80.38,'honk',-2); c(80.88,'honk',-1); c(81.34,'honk',0)
c(82.3,'whoosh',-3); c(82.58,'gulp',0); c(82.58,'thud',-4); c(83.0,'creak',-9); many(83.9,85.7,6,'boing',-11); c(83.95,'engine',-10); c(84.56,'chomp',-6); c(85.24,'tick',-6); c(85.3,'bubble',-7); many(85.85,86.75,6,'bubble',-9); c(86.88,'slurp',0); c(87.05,'boing',-6)
c(87.52,'engine',-4); many(87.6,88.4,4,'boing',-11); c(89.04,'squeak',0); c(89.05,'whoosh',-3); c(89.2,'thud',0); c(89.2,'hit',-2); c(89.32,'pop',-6); c(89.62,'swish',-3); c(89.78,'boing',-5); c(90.4,'hit',-3); c(90.95,'swish',-9); c(91.35,'swish',-10); c(91.65,'pop',-7)
c(93.2,'whoosh',-6); c(93.38,'squeak',-4); c(93.38,'pop',-6); many(94.3,95.4,3,'boing',-11); c(95.72,'sparkle',-3); c(98.35,'ding',-3); c(99.4,'whoosh',-5); c(99.44,'hit',-5)
c(100.4,'swish',-5); c(100.72,'swish',-5); c(101.02,'swish',-6); c(101.12,'squeak',-9); c(101.92,'hit',0); c(101.92,'thud',0); c(101.95,'ding',-6); c(102.0,'bubble',-7)
c(103.1,'creak',-6); c(103.32,'swish',-6); c(103.4,'ding',-6); c(103.62,'step',-3); c(103.62,'thud',-6); c(104.0,'pop',-4); many(104.82,105.36,5,'step',-7); c(105.42,'riser',-7); c(105.98,'hit',0); c(105.98,'thud',0); c(106.26,'boing',-5); c(106.26,'sparkle',-5); c(106.26,'pop',-3)
c(106.95,'creak',-3); c(107.05,'whoosh',-5); many(107.1,107.55,7,'thud',-10); c(107.95,'bubble',-2); c(108.3,'bubble',-4); c(108.62,'ding',-2,0); c(108.64,'sparkle',-6); c(109.62,'hit',0); c(109.62,'thud',0); c(109.63,'whoosh',-4); many(109.8,110.2,6,'thud',-9)
c(111.2,'ding',-6); c(112.02,'swish',-4); c(112.32,'bloop',0); c(112.52,'whoosh',0); c(112.56,'thud',0); c(112.62,'hit',-2); many(112.95,113.4,6,'thud',-11)
for a,b,p in ((0,3.8,'park'),(3.8,27.95,'street_night'),(27.95,28.74,'park'),(28.74,31.9,'hallway'),(31.9,36.98,'hallway'),(36.98,42.46,'room_night'),(42.46,72.72,'street_night'),(72.72,79.36,'park'),(79.36,83.9,'street_night'),(83.9,92.5,'busride'),(92.5,94.2,'park'),(94.2,103.08,'room_night'),(103.08,106.66,'park'),(106.66,113.6,'room_night')):
    if a<END: d['beds'].append(dict(t=a,end=min(b,END),place=p))
d['cues']=sorted((x for x in d['cues'] if x['t']<END),key=lambda x:x['t']); json.dump(d,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cues.json'),'w'),indent=1); print(len(d['cues']),'cues')
