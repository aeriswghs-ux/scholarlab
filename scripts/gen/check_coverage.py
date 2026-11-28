import json, os
ldir = 'src/content/lessons'
lessons = {f[:-4] for f in os.listdir(ldir) if f.endswith('.mdx')}
miss, total = 0, 0
cdir = 'src/content/courses'
for f in sorted(os.listdir(cdir)):
    c = json.load(open(os.path.join(cdir, f), encoding='utf-8'))
    for u in c.get('units', []):
        for t in u.get('topics', []):
            total += 1
            if not (t.get('lesson') and t['lesson'] in lessons):
                miss += 1
                print('MISSING', f, t.get('id'))
print('total topics:', total, 'missing:', miss, 'lessons:', len(lessons))
