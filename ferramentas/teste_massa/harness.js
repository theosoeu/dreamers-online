/* Teste em massa: roda uma luta máquina x máquina e devolve estatísticas */
(function(){
const MS=window.MS={};
let rng=Math.random;function seed(s){let a=s>>>0;rng=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
Math.random=()=>rng();
let M=null;           /* luta corrente */
const errs=[];window.addEventListener('error',e=>{if(M)M.err.push({m:String(e.message),c:M.cur,st:(e.error&&e.error.stack||'').split('\n').slice(0,4).join(' | ')})});
window.addEventListener('unhandledrejection',e=>{if(M)M.err.push({m:String(e.reason&&e.reason.message||e.reason),c:M.cur,st:(e.reason&&e.reason.stack||'').split('\n').slice(0,4).join(' | ')})});
const ce=console.error;console.error=function(...a){if(M)M.cerr.push({m:a.map(x=>x&&x.message||String(x)).join(' ').slice(0,200),c:M.cur,st:(a[0]&&a[0].stack||'').split('\n').slice(0,3).join(' | ')});};
/* estado resumido para ver se a carta mudou alguma coisa */
function snap(){try{return JSON.stringify([G.pl.map(q=>[q.hp,q.on,q.es,q.x,q.y,q.hand.length,q.deck.length,(q.used||[]).length,(q.field||[]).length,(q.hid||[]).length,q.face,q.down,q.debt,q.fh,q.tmpArm,q.bonus,q.dealt,Object.keys(q).length]),Object.keys(G.t||{}).length,G.log.length>0?0:0])}catch(e){return ''}}
function snapX(){try{const o={};G.pl.forEach((q,i)=>{for(const k in q){if(k=='c'||k=='log')continue;const v=q[k];if(typeof v=='function')continue;try{o[i+'.'+k]=JSON.stringify(v)}catch(e){}}});for(const k in G){if(k=='pl'||k=='log')continue;try{o['G.'+k]=JSON.stringify(G[k])}catch(e){}}return o}catch(e){return {}}}
function diff(a,b){let n=0;for(const k in b)if(a[k]!==b[k])n++;for(const k in a)if(!(k in b))n++;return n}
const _uc=useCard;useCard=async function(p,idx,ev){
 const h=p&&p.hand&&p.hand[idx];if(!M||!G||!h)return _uc.apply(this,arguments);
 const id=h.id,pi=p.i,prev=M.cur;M.cur=id;const s0=snapX(),hp0=G.pl.map(q=>q.hp),l0=G.log.length;let r,thr=null;
 try{r=await _uc.apply(this,arguments)}catch(e){thr=e;M.err.push({m:'useCard lançou: '+e.message,c:id,st:(e.stack||'').split('\n').slice(0,4).join(' | ')})}
 if(!G){M.cur=prev;if(thr)throw thr;return r}
 const s1=snapX(),d=diff(s0,s1),me=G.pl[pi];
 const sd=pi<2?pi:(G.pl[pi]&&G.pl[1]&&G.pl[pi].tm===G.pl[1].tm?1:0);const rec=M.cards[sd][id]=M.cards[sd][id]||{try:0,ok:0,noop:0,dmgOut:0,dmgIn:0,re:0};
 rec.try++;if(r===true||r===undefined&&d>2)rec.ok++;if(ev)rec.re++;
 /* ignorar mudanças triviais: gastar a carta e Oniro já mexe em ~4 chaves */
 if(r===true&&d<=4)rec.noop++;
 G.pl.forEach((q,i)=>{const dd=hp0[i]-(q.hp||0);if(dd>0){if(i===pi)rec.dmgIn+=dd;else rec.dmgOut+=dd}});
 M.cur=prev;if(thr)throw thr;return r};
const _ask=ask;ask=function(t,s,bs){
 if(!M)return _ask.apply(this,arguments);
 if(t==='Fim da batalha'){M.fimTxt=String(s).replace(/<[^>]+>/g,'');M.done=1;return new Promise(()=>{})}
 const key=String(t).replace(/\d+/g,'#').slice(0,60)+' @'+(M.cur||'-');if(t==='Atenção')M.atencao=String(s).replace(/<[^>]+>/g,'').slice(0,300);M.asks[key]=(M.asks[key]||0)+1;
 const op=(bs||[]).filter(b=>b&&b.v!==undefined);if(!op.length)return Promise.resolve(undefined);
 const i=Math.floor(rng()*op.length);return Promise.resolve(op[i].v)};
if(typeof pickTile=='function'){const _pt=pickTile;pickTile=function(l){if(M&&l&&l.length){return Promise.resolve(l[Math.floor(rng()*l.length)])}return _pt.apply(this,arguments)}}
if(typeof askDiscard=='function'){const _ad=askDiscard;askDiscard=function(){if(M){M.asks['(descarte humano)']=(M.asks['(descarte humano)']||0)+1;return Promise.resolve([])}return _ad.apply(this,arguments)}}
const _mk=mk;mk=function(){const p=_mk.apply(this,arguments);if(M&&p){p.bot=M.bot;if(M.cfg.dev){p._b=M.bot;Object.defineProperty(p,'bot',{get(){return this._dvRes?0:this._b},set(v){this._b=v},configurable:true,enumerable:true})}}return p};
const side=p=>p.i<2?p.i:(G.pl[1]&&p.tm===G.pl[1].tm?1:0);
if(typeof fdTurn=='function'){const _ft=fdTurn;fdTurn=function(p){if(p&&p._dvRes)p._dvRes=0;return _ft.apply(this,arguments)}}
{const _st=startTurn;startTurn=async function(){try{const p=cur();if(M&&M.cfg.dev&&p&&p.can){p._dvRes=1;M.dv[side(p)].res++}}catch(e){}return _st.apply(this,arguments)}}
{const _bp=botPlay;botPlay=async function(p){try{if(M&&M.cfg.dev&&p&&!p.can&&!p._dvUsed&&p.id!='sanah'&&p.hp>0){const d=dvOf(p);if(d){const k=dvCost(d);const fx=DEVFX[p.id],fxx=typeof DEVX!='undefined'&&DEVX[p.id];
  if((k!=null&&p.es>=k&&fx)||(k==null&&fxx&&(p.fru||0)>=3)){p._dvUsed=1;const e=op(p);p.can={n:d.n,c:k,tn:G.tn,tg:(typeof ATKDV!='undefined'&&ATKDV.includes(p.id)&&e)?e.i:null};M.dv[side(p)].canal++;M.dv[side(p)].n=d.n;lg(p.c.nm+' começa a canalizar um devaneio')}}}}catch(e){M&&M.err.push({m:'canalizar: '+e.message,c:'dev'})}return _bp.apply(this,arguments)}}

/* política de descarte da máquina no teste (a máquina do jogo não descarta: a mão entope) */
MS.disc=true;
function inutil(p,h){const k=K[h.id];if(!k)return true;if(h.lock)return false;
 if(k.re)return false;
 if(k.pre){try{if(k.pre(p))return true}catch(e){return true}}
 if(/Equipamento/.test(k.kw||'')&&(p.botEq||[]).includes(h.id))return true;
 if(k.c>(p.c.on||0)+2)return true;
 if(h.id=='analisar')return true;
 return false}
const _et=endTurn;endTurn=async function(){
 try{const p=cur();if(M&&MS.disc&&p&&p.bot&&p.hand&&p.hand.length&&!G.busy&&!G.pick&&!G.hide&&!G.shown){
  const keepRe=[];for(let i=p.hand.length-1;i>=0;i--){const h=p.hand[i],k=K[h.id];
   if(k&&k.re){if(keepRe.filter(x=>x==h.id).length>=1){p.hand.splice(i,1);p.dsc.push(h.id);M.disc++}else keepRe.push(h.id);continue}
   if(inutil(p,h)){p.hand.splice(i,1);p.dsc.push(h.id);M.disc++}}}}catch(e){}
 if(M&&G&&(G.rd||0)>MS.cap){M.cap=1;M.done=1;G.shown=1;return}
 return _et.apply(this,arguments)};
MS.cap=60;
MS.ready=true;
MS.start=function(cfg){
 /* cfg: {a,b,deckA,deckB,seed,arena,bot,fi} */
 seed(cfg.seed);
 SV.fi=SV.fi||{};SV.pfi=SV.pfi||{};[cfg.a,cfg.b].forEach(id=>{if(isPes(id)){SV.pfi[id]=JSON.parse(JSON.stringify(cfg.pfi||{hp:30,on:3,es:0,dm:2,esq:20,bl:[40,10],mv:2,an:'r',at:0}));SV.fi[id]={co:0,fo:0,ag:0,st:0,in:0,sa:0}}else{delete SV.pfi[id];SV.fi[id]=cfg.fi||{co:4,fo:4,ag:4,st:4,in:4,sa:4}}});SV.pts=SV.pts||{};[cfg.a,cfg.b].forEach(id=>{if(cfg.es!=null)SV.pts[id]=cfg.es;else delete SV.pts[id]});SV.fard=SV.fard||{};[cfg.a,cfg.b].forEach(id=>{const L=cfg.fard&&cfg.fard[id];if(L){if(NPC.includes(id))(SV.nf=SV.nf||{})[id]=L.slice();else{SV.fard[id]=L.slice(1);if(SV.nf)delete SV.nf[id]}}else{delete SV.fard[id];if(SV.nf)delete SV.nf[id]}});SV.deck=SV.deck||{};(cfg.semDeck||[]).forEach(id=>delete SV.deck[id]);try{fiAll()}catch(e){}
 SV.deck=SV.deck||{};if(cfg.deckA)SV.deck[cfg.a]=cfg.deckA;
 M={cfg,cur:null,err:[],cerr:[],asks:{},cards:[{},{}],done:0,disc:0,cap:0,dv:[{canal:0,res:0,ok:0},{canal:0,res:0,ok:0}],bot:cfg.bot||2,t0:performance.now()};
 /* o mesmo personagem nos dois lados usa o mesmo baralho salvo: aceitável */
 if(cfg.deckB&&cfg.b!==cfg.a)SV.deck[cfg.b]=cfg.deckB;
 if(typeof setup=='function'){G=null;setup()}
 const s=(i,v)=>{const e=document.getElementById(i);if(!e)return;if(e.tagName=='SELECT'&&![...e.options].some(o=>o.value==v))e.add(new Option(v,v));e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};
 s('np','2');s('s0',cfg.a);s('s1',cfg.b);s('t0','1');s('t1','2');s('ar',String(cfg.arena||6));s('ini',cfg.ini==null?'-1':String(cfg.ini));s('botd',String(cfg.bot||2));BOT=cfg.bot||2;
 document.getElementById('go').click();
 return true};
MS.poll=function(){
 if(!M)return {st:'nada'};
 if(G&&G.log&&G.pl&&!G.log.__fd){G.log.__fd=1;const nomes=[];G.pl.slice(0,2).forEach((p,s)=>(p.fardos||[]).forEach(f=>{const n=String(f.n||'');if(n.length>3)nomes.push([s,n,n.toLowerCase()])}));M.fdOn=G.pl.slice(0,2).map(p=>(p.fardos||[]).map(f=>f.n));M.fd={};const u=G.log.unshift;G.log.unshift=function(...a){try{a.forEach(t=>{const tl=String(t).toLowerCase();nomes.forEach(([s,n,l])=>{if(tl.includes(l)){const k=s+'|'+n;M.fd[k]=(M.fd[k]||0)+1}});if(tl.includes('conclui a canaliza')){G.pl.slice(0,2).forEach((p,s)=>{if(tl.startsWith(String(p.c.nm).toLowerCase()))M.dv[s].ok++})}})}catch(e){}return u.apply(this,a)}}
 const al=G&&G.pl?G.pl.filter(p=>p.hp>0):[];
 return {st:M.done?'fim':'jogando',rd:G&&G.rd,tn:G&&G.tn,hp:G&&G.pl?G.pl.map(p=>p.hp):null,busy:G&&G.busy,cur:G&&G.cur,nl:G&&G.log?G.log.length:0}};
MS.result=function(){
 const o={dv:M.dv,fd:M.fd||{},fdOn:M.fdOn||null,atencao:M.atencao,cfg:M.cfg,done:M.done,cap:M.cap,disc:M.disc,fim:M.fimTxt||null,err:M.err,cerr:M.cerr,asks:M.asks,cards:M.cards,ms:Math.round(performance.now()-M.t0)};
 if(G&&G.pl){o.rd=G.rd;o.tn=G.tn;o.pl=G.pl.map(p=>({i:p.i,id:p.id,hp:p.hp,mhp:p.mhp,tm:p.tm,bot:p.bot,fardos:(p.fardos||[]).map(f=>f.n||f.id||f),hid:(p.hid||[]).length}));
  const tA=G.pl[0].tm,tB=G.pl[1].tm,vA=G.pl.some(p=>p.hp>0&&p.tm===tA),vB=G.pl.some(p=>p.hp>0&&p.tm===tB);o.win=vA&&!vB?0:vB&&!vA?1:(!vA&&!vB?-1:null);o.log=G.log.slice(0,MS.nlog||12)}
 M=null;return o};
MS.stop=function(){const r=M?MS.result():null;return r};
})();
