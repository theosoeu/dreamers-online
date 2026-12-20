import json,collections,csv,math
KI=json.load(open('kinfo.json'));PL=KI['PL'];FD=json.load(open('fardos.json'))
R=[json.loads(l) for l in open('fard.jsonl') if l.strip()]
def valid(r):return not r.get('hang') and r.get('pl')
def sc(r,s):
  w=r.get('win');return 0.5 if (r.get('cap') or w in (None,-1)) else (1.0 if w==s else 0.0)
W=collections.defaultdict(lambda:[0,0]);RD=collections.defaultdict(lambda:[0,0])
FA=collections.defaultdict(lambda:[0,0,0])  # fardo: lutas ativo, menções, lutas com menção
E=collections.Counter();A=collections.Counter();T=[]
for r in R:
  c=r['cfg'];L=c.get('nivel')
  for e in r.get('err',[])+r.get('cerr',[]):E[(e['m'][:120],e.get('c'),L)]+=1
  for k,v in r.get('asks',{}).items():A[(k,L)]+=v
  if r.get('hang'):T.append((c['a'],c['b'],L,c['seed'],(r.get('log') or [''])[:3]))
  if not valid(r):continue
  RD[L][0]+=r.get('rd') or 0;RD[L][1]+=1
  for s in (0,1):
    id_=[c['a'],c['b']][s]
    if c.get('tipo')=='H':W[(id_,L)][0]+=sc(r,s);W[(id_,L)][1]+=1
    for n in (r.get('fdOn') or [[],[]])[s]:
      k=(id_,n);m=(r.get('fd') or {}).get(f'{s}|{n}',0);FA[k][0]+=1;FA[k][1]+=m;FA[k][2]+=1 if m else 0
  if c.get('tipo')=='P':
    s=0 if c['a']=='ras' else 1;W[('ras',L)][0]+=sc(r,s);W[('ras',L)][1]+=1
print('lutas',len(R),'válidas',sum(1 for r in R if valid(r)),'travadas',len(T))
print('rodadas por nível',{L:round(a/b,1) for L,(a,b) in sorted(RD.items())})
print('erros',E.most_common(10));print('perguntas',A.most_common(10));print('travadas',T[:8])
tier=[id_ for id_ in FD if len(FD[id_]['f'])==4 and FD[id_]['f'][1][2] is not None]
rows=[]
for id_ in sorted(set(k[0] for k in W)):
  r={'id':id_,'personagem':PL[id_][0],'escada':'sim' if id_ in tier else 'não'}
  for L in (1,2,3,4):
    w,n=W.get((id_,L),(0,0));r[f'nivel{L}']=round(w/n,3) if n else '';r[f'lutas{L}']=n
  rows.append(r)
rows.sort(key=lambda r:-(r['nivel4'] or 0))
for r in rows:print(r['personagem'][:18].ljust(18),r['escada'],r['nivel1'],r['nivel2'],r['nivel3'],r['nivel4'])
with open('dados/niveis.csv','w',newline='',encoding='utf8') as f:
  w=csv.DictWriter(f,['id','personagem','escada','nivel1','nivel2','nivel3','nivel4','lutas1','lutas2','lutas3','lutas4']);w.writeheader();[w.writerow(r) for r in rows]
FR=[]
for (id_,n),(la,men,lm) in FA.items():
  lv=next((i+1 for i,x in enumerate(FD[id_]['f']) if x[1]==n),'')
  esc=id_ in tier
  FR.append({'fardo':n,'dono':PL[id_][0],'nivel':lv if esc else '—','lutas':la,'mencoes_por_luta':round(men/la,2),'lutas_com_mencao':round(lm/la,3)})
FR.sort(key=lambda r:(r['dono'],str(r['nivel'])))
with open('dados/fardos.csv','w',newline='',encoding='utf8') as f:
  w=csv.DictWriter(f,['fardo','dono','nivel','lutas','mencoes_por_luta','lutas_com_mencao']);w.writeheader();[w.writerow(r) for r in FR]
print('fardos nunca no registro:',[ (r['dono'],r['fardo']) for r in FR if r['lutas_com_mencao']==0])
print('raros (<10%):',[ (r['dono'],r['fardo'],r['lutas_com_mencao']) for r in FR if 0<r['lutas_com_mencao']<0.1])
