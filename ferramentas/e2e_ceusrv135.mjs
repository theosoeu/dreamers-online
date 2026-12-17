// 1.2.135 · servidor: países abertos do céu de nuvens (fat.ceu), ação ceu_lib do Mestre, jogador vê as nuvens do próprio céu
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_135_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const api=(met,path,b,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',b===undefined?'':JSON.stringify(b));
const HM={'X-Mestre':S},D=24*3600e3,w0=900*D+9*3600e3;
const cod=async id=>(await api('POST','/api/acessos/'+id+'/gerar',undefined,HM)).corpo.codigo;
const CD=await cod('dyuran');
for(const id of ['dyuran','kaz'])await api('PUT','/api/campanha/'+id,{dados:{fi:{co:3,ag:3,fo:5,st:3,in:4,sa:4},pts:3}},HM);
await api('PUT','/api/ct/c0',{itens:{time:{base:w0,lastSync:Date.now(),rate:0,log:[]}}},HM);
const fat=(loc)=>({v:{car:{c:{SLT:100},ext:[]},loc,rep:{Salus:50},viag:[],inv:{bag:true,items:[],next:1}}});
await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{dyuran:fat('carcosa'),kaz:fat('begston')}},HM);
const ceu=id=>(M.get('ct:c0:s:'+id)||{v:{}}).v.ceu;
T('o país onde o personagem está entra sozinho (Carcosa → Salus)',JSON.stringify(ceu('dyuran'))==='["salus"]',ceu('dyuran'));
T('Begston → New Regalo',JSON.stringify(ceu('kaz'))==='["nr"]',ceu('kaz'));
let r=await api('POST','/api/ct/c0/acao',{tipo:'ceu_lib',w:'dyuran',ids:['qb','templo','xx']},HM);
T('Mestre abre Quedas Brasis e o Templo (o local atual continua aberto)',r.corpo&&r.corpo.ok&&JSON.stringify(ceu('dyuran').slice().sort())==='["qb","salus","templo"]',[r.corpo,ceu('dyuran')]);
r=await api('POST','/api/ct/c0/acao',{tipo:'ceu_lib',w:'dyuran',ids:[]});
T('sem a senha do Mestre não abre',!(r.corpo&&r.corpo.ok),r.corpo);
// a fatia regravada pelo Mestre sem ceu mantém o que estava
await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{dyuran:fat('carcosa')}},HM);
T('regravar a ficha não apaga os países abertos',JSON.stringify((ceu('dyuran')||[]).slice().sort())==='["qb","salus","templo"]',ceu('dyuran'));
// jogador no navegador
const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:900,height:1100}});const pg=await c.newPage();pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>{window.__syPoll=1500});
await pg.route('https://dreamers.test/**',async q0=>{const q=q0.request(),u=new URL(q.url());if(u.pathname.startsWith('/api/')){const h=q.headers();const rc=await atender(store,S,q.method(),u,n=>n==='CF-Connecting-IP'?'1.1.1.1':(h[n.toLowerCase()]||''),q.postData()||'');return q0.fulfill({status:rc.status||200,contentType:'application/json',body:JSON.stringify(rc.corpo)})}
 return q0.fulfill({status:200,contentType:'text/html',body:HTML})});
await pg.routeWebSocket(/\/ws\//,ws=>{ws.onMessage(m=>{let o;try{o=JSON.parse(m)}catch(e){return}if(o.t==='hello')ws.send(JSON.stringify({t:'welcome',id:1,role:o.role,ips:[]}))})});
await pg.goto('https://dreamers.test/');await pg.waitForTimeout(600);
await pg.click('#lgE');await pg.waitForSelector('#lgc');await pg.fill('#lgc',CD);await pg.click('#ov [data-lg=ok]');await pg.waitForSelector('#ov:not([hidden]) button[data-v="0"]');await pg.click('#ov button[data-v="0"]');await pg.waitForTimeout(800);
await pg.click('#hct');await pg.waitForSelector('#ctroot');
const t0=Date.now();let tem=false;while(Date.now()-t0<15000){tem=await pg.evaluate(()=>{const C=(typeof T135!=='undefined')&&T135.ceuAbertos(SV.me||'dyuran');return C&&C.has('qb')&&C.has('templo')}).catch(()=>false);if(tem)break;await pg.waitForTimeout(400)}
T('o aparelho do jogador recebe os países abertos do servidor',tem);
await pg.evaluate(()=>{document.querySelector('#ctBar [data-ctg=mundo]').click();document.querySelector('#ctSub [data-ctv=map]').click()});await pg.waitForTimeout(800);
T('jogador vê nuvens só nos países fechados',await pg.evaluate(()=>{const sv=document.querySelector('#ctSt svg.ceu');if(!sv)return false;const N=T135.CEU_N;return [...sv.querySelectorAll('[data-ci]')].every(g=>!['salus','qb','templo'].includes(N[+g.dataset.ci][4]))&&!document.querySelector('#ctVp').classList.contains('tplOc')}));
await pg.screenshot({path:'/tmp/ceusrv135.png'});
T('sem erros',errs.length===0,errs);
await b.close();console.log(`ceu servidor 1.2.135: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
