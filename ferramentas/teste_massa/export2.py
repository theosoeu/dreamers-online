import json,csv,collections,math,os,sys
KI=json.load(open('kinfo.json'));K=KI['K'];PL=KI['PL']
PES=['bamba','pereca','ras','llamancia','vizinho','infilino','osquejaforam','folhas','boto','retirantes','fumaca']
def load(f):return [json.loads(l) for l in open(f) if l.strip()] if os.path.exists(f) else []
R=load('res.jsonl');S=load('sap.jsonl')
def wil(w,n,z=1.96):
  if n==0:return (0,0)
  p=w/n;d=1+z*z/n;c=p+z*z/(2*n);m=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n));return ((c-m)/d,(c+m)/d)
def valid(r):return not r.get('hang') and r.get('pl')
def score(r,s):
  w=r.get('win')
  if r.get('cap') or w in (None,-1):return 0.5
  return 1.0 if w==s else 0.0
def W(name,rows,cols):
  os.makedirs('dados',exist_ok=True)
  with open('dados/'+name,'w',newline='',encoding='utf8') as f:
    w=csv.writer(f);w.writerow(cols);[w.writerow([r.get(c,'') for c in cols]) for r in rows]
def chars(RR):
  C=collections.defaultdict(lambda:[0,0,0,0]);MU=collections.defaultdict(lambda:[0,0])
  for r in RR:
    c=r['cfg']
    if c.get('tipo')!='H' or not valid(r):continue
    for s in (0,1):
      me,ot=[c['a'],c['b']][s],[c['a'],c['b']][1-s];sc=score(r,s)
      C[me][0]+=sc;C[me][1]+=1;C[me][2]+=r.get('rd') or 0;C[me][3]+=1 if r.get('cap') else 0
      MU[(me,ot)][0]+=sc;MU[(me,ot)][1]+=1
  return C,MU
CH,MU=chars(R);CH5,_=chars(S)
# heróis contra pesadelos
HP=collections.defaultdict(lambda:[0,0]);Q=collections.defaultdict(lambda:[0,0,0,0])
for r in R:
  c=r['cfg']
  if c.get('tipo')!='P' or not valid(r):continue
  for s in (0,1):
    id_=[c['a'],c['b']][s];sc=score(r,s)
    if id_ in PES:Q[id_][0]+=sc;Q[id_][1]+=1;Q[id_][2]+=r.get('rd') or 0;Q[id_][3]+=1 if r.get('cap') else 0
    else:HP[id_][0]+=sc;HP[id_][1]+=1
P=[]
for k,(w,n,rd,cp) in CH.items():
  lo,hi=wil(w,n);w5,n5,_,_=CH5.get(k,[0,0,0,0]);hw,hn=HP[k]
  P.append({'id':k,'personagem':PL[k][0],'elemento':PL[k][2],'lutas':n,'vitoria':round(w/n,3),'ic_baixo':round(lo,3),'ic_alto':round(hi,3),'rodadas':round(rd/n,1),'ate_o_limite':cp,
    'lutas_oniro5':n5,'vitoria_oniro5':round(w5/n5,3) if n5 else '','lutas_contra_pesadelos':hn,'vitoria_contra_pesadelos':round(hw/hn,3) if hn else ''})
P.sort(key=lambda r:-r['vitoria'])
W('personagens.csv',P,['id','personagem','elemento','lutas','vitoria','ic_baixo','ic_alto','rodadas','ate_o_limite','lutas_oniro5','vitoria_oniro5','lutas_contra_pesadelos','vitoria_contra_pesadelos'])
PP=[]
for k,(w,n,rd,cp) in Q.items():
  lo,hi=wil(w,n);PP.append({'id':k,'pesadelo':PL[k][0],'lutas':n,'vitoria':round(w/n,3),'ic_baixo':round(lo,3),'ic_alto':round(hi,3),'rodadas':round(rd/n,1),'ate_o_limite':cp})
PP.sort(key=lambda r:-r['vitoria'])
W('pesadelos.csv',PP,['id','pesadelo','lutas','vitoria','ic_baixo','ic_alto','rodadas','ate_o_limite'])
M=[{'personagem':PL[a][0],'oponente':PL[b][0],'vitoria':round(w/n,3),'lutas':n} for (a,b),(w,n) in MU.items()]
W('matriz.csv',M,['personagem','oponente','vitoria','lutas'])
# cartas
def cards(RR,tipos=('H',)):
  A=collections.defaultdict(lambda:{'dk':0,'w':0,'try':0,'ok':0,'byc':collections.defaultdict(lambda:[0,0])});B=collections.defaultdict(lambda:[0,0])
  for r in RR:
    c=r['cfg']
    if c.get('tipo') not in tipos or not valid(r):continue
    for s,(id_,dk) in enumerate([(c['a'],c.get('deckA') or {}),(c['b'],c.get('deckB') or {})]):
      sc=score(r,s);B[id_][0]+=sc;B[id_][1]+=1
      for k in dk:a=A[k];a['dk']+=1;a['w']+=sc;a['byc'][id_][0]+=sc;a['byc'][id_][1]+=1
      for k,v in (r['cards'][s] or {}).items():a=A[k];a['try']+=v['try'];a['ok']+=v['ok']
  return A,B
A,B=cards(R);A5,_=cards(S);AP,_=cards(R,('P',))
def delta(a,B):
  num=den=0
  for id_,(w,n) in a['byc'].items():
    bw,bn=B[id_];sw,sn=bw-w,bn-n
    if n>=5 and sn>=5:num+=(w/n-sw/sn)*n;den+=n
  return (num/den if den else None,den)
C=[]
for k in set(A)|set(AP):
  a=A.get(k);ap=AP.get(k);a5=A5.get(k);ki=K.get(k,{'n':k,'pack':'','c':''})
  d,dn=delta(a,B) if a else (None,0)
  C.append({'id':k,'carta':ki['n'],'pacote':ki['pack'] or '—','custo':ki['c'],'baralhos':a['dk'] if a else 0,'jogadas':a['ok'] if a else 0,
   'jogadas_por_baralho':round(a['ok']/a['dk'],2) if a and a['dk'] else '','vitoria_com':round(a['w']/a['dk'],3) if a and a['dk'] else '',
   'impacto':round(d,3) if d is not None else '','impacto_base':dn,
   'baralhos_oniro5':a5['dk'] if a5 else 0,'jogadas_oniro5':a5['ok'] if a5 else 0,'jogadas_por_baralho_oniro5':round(a5['ok']/a5['dk'],2) if a5 and a5['dk'] else '',
   'baralhos_pesadelo':ap['dk'] if ap else 0,'jogadas_pesadelo':ap['ok'] if ap else 0})
C.sort(key=lambda r:(r['impacto']=='', -(r['impacto'] or 0)))
W('cartas.csv',C,['id','carta','pacote','custo','baralhos','jogadas','jogadas_por_baralho','vitoria_com','impacto','impacto_base','baralhos_oniro5','jogadas_oniro5','jogadas_por_baralho_oniro5','baralhos_pesadelo','jogadas_pesadelo'])
# resumo
v=[r for r in R if valid(r)];err=sum(len(r.get('err',[]))+len(r.get('cerr',[])) for r in R)
ask=sum(sum(r.get('asks',{}).values()) for r in R)
rs=[{'metrica':'validas','valor':len(v),'descricao':'Lutas jogadas até o fim (Oniro 3)'},{'metrica':'travadas','valor':len(R)-len(v),'descricao':'Lutas que pararam sem terminar'},
 {'metrica':'erros','valor':err,'descricao':'Erros de código durante as lutas'},{'metrica':'perguntas','valor':ask,'descricao':'Perguntas ao aparelho no turno da máquina'},
 {'metrica':'rodadas','valor':round(sum(r.get('rd') or 0 for r in v)/max(1,len(v)),1),'descricao':'Rodadas por luta, média'},
 {'metrica':'limite','valor':sum(1 for r in v if r.get('cap')),'descricao':'Lutas encerradas em 60 rodadas (empate)'},
 {'metrica':'oniro5','valor':sum(1 for r in S if valid(r)),'descricao':'Lutas extras com fichas de Oniro 5'}]
W('resumo.csv',rs,['metrica','valor','descricao'])
print(rs);print(len(P),len(PP),len(C),len(M))
# diagnóstico
E=collections.Counter();T=collections.Counter();AS=collections.Counter();FL=collections.Counter()
for r in R+S:
  for e in r.get('err',[])+r.get('cerr',[]):E[(e['m'][:120],e.get('c'))]+=1
  for k,x in r.get('asks',{}).items():AS[k]+=x
  if r.get('hang'):T[((r.get('atencao') or '')[:80],(r.get('erroDriver') or '')[:60],(r.get('log') or [''])[0][:80])]+=1
  for s in (0,1):
    for k,x in ((r.get('cards') or [{},{}])[s]).items():FL[k]+=x['try']-x['ok']
print('erros',E.most_common(10));print('perguntas',AS.most_common(10));print('travadas',T.most_common(10));print('falhas',[(K[k]['n'],n) for k,n in FL.most_common(8)])
