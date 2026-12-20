import json,collections,math,sys
F=sys.argv[1] if len(sys.argv)>1 else 'res.jsonl'
R=[json.loads(l) for l in open(F) if l.strip()]
PES=['bamba','pereca','ras','llamancia','vizinho','infilino','osquejaforam','folhas','boto','retirantes','fumaca']
def wil(w,n,z=1.96):
  if n==0:return (0,0)
  p=w/n;d=1+z*z/n;c=p+z*z/(2*n);m=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n));return ((c-m)/d,(c+m)/d)
ok=[r for r in R if not r.get('hang') and r.get('pl')]
hang=[r for r in R if r.get('hang')]
print('lutas',len(R),'válidas',len(ok),'travadas',len(hang),'limite de rodadas',sum(1 for r in ok if r.get('cap')))
def score(r,side):
  if r.get('cap') or r.get('win') in (None,-1):
    # desempate por vida proporcional
    p=r['pl'];a=p[0]['hp']/max(1,p[0]['mhp']);b=p[1]['hp']/max(1,p[1]['mhp'])
    return 0.5
  return 1.0 if r['win']==side else 0.0
# personagens
CH=collections.defaultdict(lambda:{'n':0,'w':0,'rd':0,'np':0,'wp':0})
MU=collections.defaultdict(lambda:[0,0])
for r in ok:
  c=r['cfg'];ids=[c['a'],c['b']];t=c.get('tipo')
  for s in (0,1):
    me,ot=ids[s],ids[1-s];sc=score(r,s)
    if t=='H':CH[me]['n']+=1;CH[me]['w']+=sc;CH[me]['rd']+=r.get('rd') or 0;MU[(me,ot)][0]+=sc;MU[(me,ot)][1]+=1
    else:
      if me not in PES:CH[me]['np']+=1;CH[me]['wp']+=sc
      else:CH[me]['np']+=1;CH[me]['wp']+=sc
# cartas
CA=collections.defaultdict(lambda:{'dk':0,'w':0,'try':0,'ok':0,'noop':0,'dmg':0,'re':0,'byc':collections.defaultdict(lambda:[0,0])})
BASE=collections.defaultdict(lambda:[0,0])
for r in ok:
  c=r['cfg']
  if c.get('tipo')!='H':continue
  for s,(id_,dk) in enumerate([(c['a'],c.get('deckA') or {}),(c['b'],c.get('deckB') or {})]):
    sc=score(r,s);BASE[id_][0]+=sc;BASE[id_][1]+=1
    for k in dk:
      a=CA[k];a['dk']+=1;a['w']+=sc;a['byc'][id_][0]+=sc;a['byc'][id_][1]+=1
    for k,v in (r['cards'][s] or {}).items():
      a=CA[k];a['try']+=v['try'];a['ok']+=v['ok'];a['noop']+=v['noop'];a['dmg']+=v['dmgOut'];a['re']+=v['re']
# delta: para cada personagem, WR com a carta - WR sem a carta
def delta(k):
  a=CA[k];num=0;den=0
  for id_,(w,n) in a['byc'].items():
    bw,bn=BASE[id_];sw,sn=bw-w,bn-n
    if n>=5 and sn>=5:
      num+=(w/n-sw/sn)*n;den+=n
  return (num/den if den else None,den)
out={'personagens':{},'cartas':{},'matriz':{},'erros':[],'perguntas':[],'travadas':[]}
for k,v in CH.items():
  lo,hi=wil(v['w'],v['n']) if v['n'] else (0,0)
  out['personagens'][k]={'lutas':v['n'],'vit':round(v['w']/v['n'],3) if v['n'] else None,'ic':[round(lo,3),round(hi,3)],'rodadas':round(v['rd']/v['n'],1) if v['n'] else None,'lutas_pes':v['np'],'vit_pes':round(v['wp']/v['np'],3) if v['np'] else None}
for k,a in CA.items():
  d,dn=delta(k)
  out['cartas'][k]={'baralhos':a['dk'],'jogadas':a['try'],'efetivas':a['ok'],'sem_efeito':a['noop'],'dano':a['dmg'],'reacoes':a['re'],'vit_com':round(a['w']/a['dk'],3) if a['dk'] else None,'delta':round(d,3) if d is not None else None,'delta_n':dn}
for (a,b),(w,n) in MU.items():out['matriz'][a+'|'+b]=[round(w,2),n]
E=collections.Counter();EX={}
for r in R:
  for e in r.get('err',[])+[dict(x,ce=1) for x in r.get('cerr',[])]:
    key=(('console: ' if e.get('ce') else '')+e['m'][:140],e.get('c'));E[key]+=1;EX.setdefault(key,(e.get('st',''),r['cfg']['a'],r['cfg']['b'],r['cfg']['seed']))
for (m,c),v in E.most_common():out['erros'].append({'msg':m,'carta':c,'n':v,'ex':EX[(m,c)]})
A=collections.Counter()
for r in R:
  for k,v in r.get('asks',{}).items():A[k]+=v
out['perguntas']=A.most_common()
T=collections.Counter();TX={}
for r in hang:
  key=((r.get('atencao') or '')[:100],json.dumps(r.get('estado'))[:150],(r.get('log') or [''])[0][:100])
  T[key]+=1;TX.setdefault(key,(r['cfg']['a'],r['cfg']['b'],r['cfg']['seed'],(r.get('log') or [])[:8]))
out['travadas']=[{'k':list(k),'n':v,'ex':TX[k]} for k,v in T.most_common()]
json.dump(out,open('resumo.json','w'),ensure_ascii=False,indent=0)
print('personagens (heróis x heróis):')
for k,v in sorted(out['personagens'].items(),key=lambda x:-(x[1]['vit'] or -1)):print(' ',k,v)
print('erros',len(out['erros']));[print(' ',e['n'],e['carta'],e['msg'][:110]) for e in out['erros'][:20]]
print('perguntas');[print(' ',v,k) for k,v in out['perguntas'][:20]]
print('travadas');[print(' ',t['n'],t['k'],t['ex'][:3]) for t in out['travadas'][:12]]
