import re,base64,os
os.makedirs('out',exist_ok=True); kit=open('d/kit.js').read()
def b(n):
    for e,m in(('jpg','image/jpeg'),('png','image/png'),('webp','image/webp')):
        p=f'd/{n}.{e}'
        if os.path.exists(p): return f'data:{m};base64,'+base64.b64encode(open(p,'rb').read()).decode()
    raise SystemExit(n)
for f in 'abc':
    if os.path.exists(f'd/{f}.html'):
        t=open(f'd/{f}.html').read().replace('/*KIT*/',kit); t=re.sub(r'%%(\w+)%%',lambda m:b(m[1]),t); open(f'out/{f}.html','w').write(t); print(f,len(t)//1024,'KB')
