# Monta a versão do site a partir do HTML completo: index.html leve + telas.json + img/*.webp + sw.js + manifesto + ícones.
import sys,re,json,hashlib,os,shutil,subprocess
src,pub,ver=sys.argv[1],sys.argv[2],sys.argv[3]
h=open(src,encoding='utf8').read()
# 1) telas iniciais para fora
i=h.find('const MN_TELAS=');assert i>0
j=i+len('const MN_TELAS=');dec=json.JSONDecoder();obj,fim=dec.raw_decode(h.replace('<\\/','</',0) if False else h,j)
tel=json.dumps(obj,ensure_ascii=False)
h=h[:j]+'{}'+h[fim:]
# 2) imagens embutidas para fora
os.makedirs(pub+'/img',exist_ok=True);imgs={}
def tira(m):
    b=m.group(2);nome=hashlib.sha1(b.encode()).hexdigest()[:12]+'.webp'
    if nome not in imgs:
        import base64;open(pub+'/img/'+nome,'wb').write(base64.b64decode(b));imgs[nome]=1
    return '/img/'+nome
rx=re.compile(r'data:(image/webp);base64,([A-Za-z0-9+/=]{200,})')
h=rx.sub(tira,h);tel=rx.sub(tira,tel)
open(pub+'/index.html','w',encoding='utf8').write(h)
open(pub+'/telas.json','w',encoding='utf8').write(tel)
# 3) ícones, manifesto e service worker
subprocess.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/icones.py',pub],check=True)
man={'name':'Dreamers','short_name':'Dreamers','description':'RPG de cartas Dreamers: campanha, lutas e avisos.','start_url':'/','scope':'/','display':'standalone','orientation':'any','background_color':'#1D2147','theme_color':'#1D2147','lang':'pt-BR',
 'icons':[{'src':'/icone-192.png','sizes':'192x192','type':'image/png'},{'src':'/icone-512.png','sizes':'512x512','type':'image/png'},{'src':'/icone-maskable-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]}
open(pub+'/manifest.webmanifest','w',encoding='utf8').write(json.dumps(man,ensure_ascii=False,indent=1))
arq=['/','/index.html','/telas.json','/manifest.webmanifest','/icone-96.png','/icone-180.png','/icone-192.png','/icone-512.png','/icone-maskable-512.png']+['/img/'+n for n in sorted(imgs)]
sw=open(os.path.dirname(os.path.abspath(__file__))+'/sw.tpl.js',encoding='utf8').read().replace('%%VER%%',ver).replace('%%ARQ%%',json.dumps(arq))
open(pub+'/sw.js','w',encoding='utf8').write(sw)
print('index',len(h),'telas',len(tel),'imgs',len(imgs))
