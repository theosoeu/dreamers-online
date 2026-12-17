import assert from 'node:assert/strict';import {Nucleo} from '../src/nucleo.mjs';
const out=[];const n=new Nucleo('ABC123',{enviar:(c,o)=>out.push([c.id,o]),fechar:()=>{}});
const m=n.novo(),j=n.novo();
n.mensagem(m,JSON.stringify({t:'hello',role:'m',tok:'tokenmestre1'}));n.mensagem(j,JSON.stringify({t:'hello',role:'j',char:'dyuran',tok:'tokenjogador1'}));
for(let i=0;i<10;i++)n.mensagem(j,JSON.stringify({t:'to',data:{x:i}}));
n.mensagem(m,JSON.stringify({t:'to',to:'all',data:{y:1}}));
assert.equal(n.n.entrada,13);assert.ok(n.n.saida>=12);assert.ok(n.n.bytes>100);
console.log('nucleo: contadores OK',JSON.stringify(n.n));
