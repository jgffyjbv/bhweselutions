# Hine Ma Tov — traditional melody (ABC "Hine ma tov [Am]", O: Trad Jewish, abc2book/jc collection), own arrangement.
# q=80 → one 16th = 0.1875 s, one 2/4 bar = 1.5 s, two bars = 3 s = one picture.
import json, random
random.seed(7)
SX = 60/80/4
# melody parts: (pickup notes, body bars); note = (midi, 16ths, word-or-None)
A = ([(69,2,'hine')], [
  [(74,2,None),(74,2,'ma'),(74,2,'tov'),(76,1,'uma'),(74,1,None)],
  [(72,2,None),(72,1,'naim'),(71,1,None),(69,4,None)],
  [(72,2,'shevet'),(71,1,None),(69,1,'achim'),(71,2,None),(67,2,'gam')],
  [(69,2,'yachad'),(69,4,None),(None,2,None)]])
B = ([(67,1,'hine'),(66,1,None),(67,1,'ma')], [
  [(69,2,'tov'),(69,2,'hine'),(69,1,None),(67,1,'ma'),(66,1,None),(67,1,None)],
  [(69,6,'tov'),(71,1,None),(72,1,None)],
  [(74,2,None),(72,1,None),(71,1,None),(72,1,None),(71,1,None),(69,1,None),(67,1,None)],
  [(69,4,None),(None,4,None)]])
C = ([(72,1,'hine'),(74,1,None)], [
  [(76,2,None),(76,2,'ma'),(76,2,'tov'),(79,1,'uma'),(76,1,None)],
  [(74,1,None),(72,1,'naim'),(74,4,None),(72,1,None),(74,1,None)],
  [(76,6,None),(79,1,None),(76,1,None)],
  [(74,1,None),(72,1,None),(74,4,None),(72,1,'hine'),(71,1,None)],
  [(72,2,None),(72,2,'ma'),(72,2,'tov'),(74,1,'uma'),(72,1,None)],
  [(71,1,None),(69,1,'naim'),(71,4,None),(69,1,None),(67,1,None)],
  [(69,2,'shevet'),(69,2,'achim'),(69,1,None),(67,1,'gam'),(66,1,None),(67,1,'yachad')],
  [(69,6,None),(None,2,None)]])
CH = {'Am':(45,40,(57,60,64)),'Dm':(50,45,(57,62,65)),'G':(43,50,(55,59,62)),'C':(48,43,(55,60,64)),
      'E7':(40,47,(56,59,62)),'F':(41,48,(57,60,65))}
A_CH = [['Dm'],['Am'],['Am','G'],['Am']]
B_CH = [['Am','G'],['Am'],['Dm','G'],['Am']]
C_CH = [['C'],['G'],['C'],['G','E7'],['Am'],['G'],['F','G'],['Am']]
# section plan: (name, part, chords, melody instruments, tambourine)
PLAN = [('intro',None,[['Am'],['Am','E7']],[],False),
        ('A1',A,A_CH,['clar'],False),('A2',A,A_CH,['vln','clar8'],False),
        ('C1',C,C_CH,['vln','clar8'],True),('C2',C,C_CH,['clar','vln'],True),
        ('A3',A,A_CH,['clar','vln'],True),('A4',A,A_CH,['clar','vln'],True)]
ev = []   # [time_s, dur_s, inst, midi, vel]
def add(t16, d16, inst, n, v, jit=0.006):
    t = t16*SX + (random.uniform(-jit, jit) if jit else 0)
    ev.append([round(max(0,t),4), round(d16*SX,4), inst, n, max(1,min(127,int(v + random.uniform(-5,5))))])
pos = 0; sections = []; words = []
for name, part, chords, mel, tamb in PLAN:
    start = pos
    # accompaniment: oom-pah in eighths, pad holds the harmony
    for b, bar in enumerate(chords):
        bp = pos + b*8
        halves = [(bar[0],0,8)] if len(bar)==1 else [(bar[0],0,4),(bar[1],4,4)]
        for ch, off, ln in halves:
            root, fifth, tri = CH[ch]
            add(bp+off, 1.6, 'bass', root, 78)
            for n in tri: add(bp+off+2, 1.3, 'guit', n, 52)
            if ln == 8:
                add(bp+off+4, 1.6, 'bass', fifth, 70)
                for n in tri: add(bp+off+6, 1.3, 'guit', n, 48)
            for n in tri: add(bp+off, ln-.2, 'pad', n, 34, 0)
        if tamb:
            add(bp+2, 1, 'tamb', 54, 46); add(bp+6, 1, 'tamb', 54, 40)
    # melody: pickup sits before the section's first barline
    if part:
        pick, bars = part
        t = pos - sum(d for _,d,_ in pick)
        for n, d, w in pick + [x for bar in bars for x in bar]:
            if n is not None:
                for ins in mel:
                    if ins == 'clar8': add(t, d*.95, 'clar', n-12, 70)
                    else: add(t, d*.95, ins, n, 92 if ins=='clar' else 84)
            if w: words.append([name, w, round(t*SX,3)])
            t += d
    pos += len(chords)*8
    sections.append([name, round(start*SX,3), round(pos*SX,3)])
# ending: two bars on A minor — the last melody note rings, a rolled chord, bass and pad hold
endp = pos
for k, n in enumerate((45,52,57,60,64,69)): add(endp + k*0.12, 15, 'guit', n, 58, 0)
add(endp, 16, 'bass', 33, 70, 0); add(endp, 16, 'bass', 45, 60, 0)
for n in (57,60,64,69): add(endp, 16, 'pad', n, 40, 0)
add(endp, 15, 'vln', 81, 60, 0); add(endp, 15, 'clar', 69, 62, 0)
pos += 16; sections.append(['end', round(endp*SX,3), round(pos*SX,3)])
ev.sort(key=lambda e: e[0])
json.dump({'events': ev, 'length': round(pos*SX + 1.5, 3),
           'programs': {'clar':71,'vln':40,'guit':24,'bass':32,'pad':48,'tamb':-1}}, open('events.json','w'))
json.dump({'sections': sections, 'words': words, 'length': round(pos*SX,3)}, open('timeline.json','w'), ensure_ascii=False)
print(len(ev), 'events; song', round(pos*SX,2), 's'); print(sections)
