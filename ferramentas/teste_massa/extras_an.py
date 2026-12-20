import json,collections,csv,os
KI=json.load(open('kinfo.json'));PL=KI['PL'];K=KI['K']
def load(f):return [json.loads(l) for l in open(f) if l.strip()] if os.path.exists(f) else []
def valid(r):return not r.get('hang') and r.get('pl')
def sc(r,s):
  w=r.get('win');return 0.5 if (r.get('cap') or w in (None,-1)) else (1.0 if w==s else 0.0)
def W(name,rows,cols):
  with open('dados/'+name,'w',newline='',encoding='utf8') as f:
    w=csv.DictWriter(f,cols,extrasaction='ignore');w.writeheader();[w.writerow(r) for r in rows]
def probs(RR,tag):
  E=collections.Counter();A=collections.Counter();T=collections.Counter();TX={}
  for r in RR:
    for e in r.get('err',[])+r.get('cerr',[]):E[(e['m'][:110],e.get('c'))]+=1
    for k,v in r.get('asks',{}).items():A[k]+=v
    if r.get('hang'):
      c=r['cfg'];k=((r.get('log') or ['?'])[0][:90]);T[k]+=1;TX.setdefault(k,(c['a'],c['b'],c['seed'],(r.get('log') or [])[:6],r.get('dv')))
  print(tag,'lutas',len(RR),'válidas',sum(1 for r in RR if valid(r)),'erros',sum(E.values()),'perguntas',sum(A.values()),'travadas',sum(T.values()))
  for k,v in E.most_common(8):print('  E',v,k)
  for k,v in A.most_common(8):print('  P',v,k)
  for k,v in T.most_common(10):print('  T',v,k,TX[k][:3],TX[k][4]);print('      ',TX[k][3])
# DEVANEIOS
D=load('dev.jsonl');probs(D,'DEVANEIOS')
G=collections.defaultdict(lambda:{'on':[0,0],'off':[0,0],'canal':0,'ok':0,'n':'','hang':0,'lutas_on':0})
for r in D:
  c=r['cfg'];arm='on' if c.get('dev') else 'off'
  for s in (0,1):
    id_=[c['a'],c['b']][s];g=G[id_]
    if arm=='on':
      g['lutas_on']+=1;dv=(r.get('dv') or [{},{}])[s];g['canal']+=dv.get('canal',0);g['ok']+=dv.get('ok',0);g['n']=dv.get('n') or g['n']
      if r.get('hang'):g['hang']+=1
    if valid(r):g[arm][0]+=sc(r,s);g[arm][1]+=1
rows=[]
for id_,g in G.items():
  on=g['on'][0]/g['on'][1] if g['on'][1] else None;off=g['off'][0]/g['off'][1] if g['off'][1] else None
  rows.append({'id':id_,'personagem':PL[id_][0],'devaneio':g['n'] or '—','vitoria_sem':round(off,3) if off is not None else '','vitoria_com':round(on,3) if on is not None else '','diferenca':round(on-off,3) if on is not None and off is not None else '',
   'canalizacoes_por_luta':round(g['canal']/max(1,g['lutas_on']),2),'observacao':('Pede uma escolha na tela que a máquina não sabe fazer: a luta para' if g['hang']>0.2*max(1,g['lutas_on']) else ('Sem devaneio: a diferença mostra só o acaso' if not g['n'] else ('Custa Frustração: o registro não mostra a conclusão' if g['ok']==0 else ''))),'concluidos_por_luta':round(g['ok']/max(1,g['lutas_on']),2),'lutas_travadas':g['hang']})
[r.update(diferenca='',vitoria_com='') for r in rows if r['observacao'].startswith('Pede')]
rows.sort(key=lambda r:-(r['diferenca'] if r['diferenca']!='' else -9))
for r in rows:print(' ',r['personagem'][:16].ljust(16),r['devaneio'][:22].ljust(22),r['vitoria_sem'],r['vitoria_com'],r['diferenca'],r['canalizacoes_por_luta'],r['concluidos_por_luta'],r['lutas_travadas'])
W('devaneios.csv',rows,['id','personagem','devaneio','vitoria_sem','vitoria_com','diferenca','canalizacoes_por_luta','concluidos_por_luta','lutas_travadas','observacao'])
# LIVRE
Lv=load('livre.jsonl');probs(Lv,'LIVRE')
Rm=load('res.jsonl')
base=collections.defaultdict(lambda:[0,0])
for r in Rm:
  c=r['cfg']
  if c.get('tipo')!='H' or not valid(r):continue
  for s in (0,1):base[[c['a'],c['b']][s]][0]+=sc(r,s);base[[c['a'],c['b']][s]][1]+=1
LV=collections.defaultdict(lambda:[0,0]);CA=collections.defaultdict(lambda:collections.defaultdict(lambda:[0,0,0]));BY=collections.defaultdict(lambda:[0,0])
for r in Lv:
  c=r['cfg'];j=(c.get('livre') or [None])[0]
  if not valid(r) or not j:continue
  s=0 if c['a']==j else 1;v=sc(r,s);LV[j][0]+=v;LV[j][1]+=1
  dk=c.get('deckA') if s==0 else c.get('deckB');BY[j][0]+=v;BY[j][1]+=1
  played=(r.get('cards') or [{},{}])[s]
  for k in (dk or {}):a=CA[j][k];a[0]+=v;a[1]+=1;a[2]+=played.get(k,{}).get('ok',0)
rows=[]
for j,(w,n) in LV.items():
  bw,bn=base[j];rows.append({'id':j,'personagem':PL[j][0],'vitoria_pacote':round(bw/bn,3),'vitoria_livre':round(w/n,3),'diferenca':round(w/n-bw/bn,3),'lutas_livre':n})
rows.sort(key=lambda r:-r['diferenca'])
for r in rows:print(' ',r)
W('livre.csv',rows,['id','personagem','vitoria_pacote','vitoria_livre','diferenca','lutas_livre'])
CR=[]
for j,cards in CA.items():
  bw,bn=BY[j]
  for k,(w,n,pl) in cards.items():
    if n<15 or bn-n<15 or k in ('golpear','esquivar','bloquear','mover','sexto','analisar'):continue
    imp=w/n-(bw-w)/(bn-n);own=K[k]['pack']==PL[j][1]
    CR.append({'personagem':PL[j][0],'id':j+'_'+k,'carta':K[k]['n'],'pacote':K[k]['pack'] or '—','de_fora':'não' if own else 'sim','baralhos':n,'jogadas_por_luta':round(pl/n,2),'impacto':round(imp,3)})
CR.sort(key=lambda r:(r['personagem'],-r['impacto']))
W('livre_cartas.csv',CR,['personagem','id','carta','pacote','de_fora','baralhos','jogadas_por_luta','impacto'])
for j in LV:
  L=[r for r in CR if r['personagem']==PL[j][0] and r['de_fora']=='sim']
  print(PL[j][0],'melhores de fora:',[(r['carta'],r['pacote'],r['impacto']) for r in L[:4]],'piores:',[(r['carta'],r['impacto']) for r in L[-3:]])
