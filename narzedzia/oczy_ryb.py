"""Położenie oka: głowy z 2 zdjęć i z modelu na siatce co 10%: python3 narzedzia/oczy_ryb.py <katalog> (najpierw node atlas3d/render_ryby.mjs)"""
import sys
from PIL import Image,ImageDraw,ImageOps
import numpy as np
S=sys.argv[1]   # katalog na plansze gg0–gg3.png
R={'szczupak':['szczupak_bok_podwodny:P','szczupak_miarka:P'],'okon':['okon_bok_podwodny:L','okon_lod:L'],'sandacz':['sandacz_deska:P','sandacz_miarka:L'],'ploc':['ploc_podwodna:L','ploc_mata:P'],'ukleja':['ukl_wegry:L','ukl_stado:P'],'leszcz':['leszcz_mata:L','leszcz_mata4:P'],'karp':['karp_podbierak:P','karp_lustrzen_biale:P'],'lin':['lin_mata2:P','lin_podbierak:P'],'karas':['karas_siatka:P','karas_trawa:P'],'klen':['klen_wanienka:L','klen_kora:P'],'wzdrega':['wzdrega_rosliny:P','wzdrega_taca:L'],'bolen':['bolen_karton:L','bolen_praga1:P'],'brzana':['brzana_biale:L','brzana_mata:P'],'pstrag':['wzory/pstrag_ilustracja:L','pstrag_kropki:P'],'losos':['losos_106:L','losos_108:L'],'sum':['sum_trawa:P','sum_przyneta:L']}
fr={'szczupak':.36,'sandacz':.34,'okon':.36}
def glowa(z,f):
    a=np.array(z)[:,:,3]>128;c=np.nonzero(a.sum(0)>6)[0];x0,x1=c[0],c[-1];w=int((x1-x0)*f);h=a[:,x1-w:x1+1];r=np.nonzero(h.sum(1)>3)[0]
    q=z.crop((x1-w,r[0],x1+1,r[-1]+1));t=Image.new('RGBA',q.size,'#efe8d8');t.alpha_composite(q);return t.convert('RGB')
def siatka(q,W=420,H=330):
    k=min(W/q.width,H/q.height);q=q.resize((int(q.width*k),int(q.height*k)),3);d=ImageDraw.Draw(q)
    for i in range(1,10):
        for v,p in (((q.width*i/10,0,q.width*i/10,q.height),(q.width*i/10+1,0)),((0,q.height*i/10,q.width,q.height*i/10),(1,q.height*i/10))): d.line(v,fill='#ff00ff' if i==5 else '#00c8ff');d.text(p,str(i),fill='red')
    return q
import sys
K=list(R)
for part in range(4):
    G=K[part*5:part*5+5];o=Image.new('RGB',(1300,len(G)*350),'white');d=ImageDraw.Draw(o)
    for i,g in enumerate(G):
        f=fr.get(g,.32)
        for j,p in enumerate(R[g]):
            n,s=p.split(':');z=Image.open(f'assets/ryby/{n}.png').convert('RGBA')
            if s=='L':z=ImageOps.mirror(z)
            o.paste(siatka(glowa(z,f)),(j*433,i*350+16));d.text((j*433+4,i*350+2),n,fill='black')
        c=Image.open(f'atlas3d/out/karta_karta_ryba_{g}.png').convert('RGB').crop((40,140,1330,620));a=np.array(c).astype(int);m=abs(a-a[2,2]).max(2)>12;z=c.convert('RGBA');z.putalpha(Image.fromarray((m*255).astype('uint8')));
        o.paste(siatka(glowa(z,f)),(866,i*350+16));d.text((870,i*350+2),g+' MODEL',fill='black')
    o.save(f'{S}/gg{part}.png')
