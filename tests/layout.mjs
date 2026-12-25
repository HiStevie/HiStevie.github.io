import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import path from 'path';
const root=path.resolve(import.meta.dirname,'..');const mt={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2'};
http.createServer((q,r)=>{const f=path.join(root,new URL(q.url,'http://x').pathname);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[f.split('.').pop()]||'text/plain'});r.end(fs.readFileSync(f))}).listen(8124);
fs.mkdirSync('shots',{recursive:true});const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log(e.message));
for(const l of['es','en','sv']){await p.goto('http://localhost:8124/tv.html?peer=1&lang='+l);await p.waitForTimeout(300);
 const o=await p.evaluate(()=>{const c=document.querySelector('.code').getBoundingClientRect(),m=document.querySelector('.url');m.textContent=m.textContent.replace('localhost:8124/','histevie.github.io/sobremesa/');return[c.right,document.documentElement.scrollWidth,document.querySelector('.tablecloth').getBoundingClientRect().bottom]});console.log(l,o);if(l==='sv')await p.screenshot({path:'shots/L0.png'});
 const names=['Stevie','Bartholomeus K','Lucía','Åke','Maximiliano R','Guadalupe','Jo','Fernanda'];
 const res=await p.evaluate(async({l,names})=>{const {GAMES}=await import('./js/games/index.js');const {ctx}=await import('./js/ui.js');const out=[];window.H={};
  for(const g of GAMES){const ps=[...Array(g.max)].map((_,i)=>({pid:'p'+i,name:names[i%8],color:i,on:true}));const G=new g.Cls(ps);const c=ctx(ps);
   const A=(f)=>G.order.forEach((q,i)=>f(q,i));
   if(g.id==='quips')A((q,i)=>G.act(q,{t:'sub',val:'Ett ganska långt svar som nästan fyller hela raden och lite till, tror jag '+i}));
   if(g.id==='scale'){G.act(G.guide,{t:'clue',val:'En ganska lång ledtråd om söndagsmiddagar hos mormor'});A((q,i)=>G.act(q,{t:'guess',val:i*6}))}
   if(g.id==='black'){A(q=>{G.act(q,{t:'add',n:100});G.act(q,{t:'ready'})});for(let k=0;k<2;k++)A(q=>G.act(q,{t:'hit'}));}
   if(g.id==='poker'){for(let k=0;k<60&&G.phase==='play';k++)G.act(G.who,{t:'call'})}
   const snap=()=>{const app=document.querySelector('#app');app.innerHTML=`<header class="bar"><span class="logo">Sobremesa</span></header><section class="stage g-${g.id}">${g.tv(JSON.parse(JSON.stringify(G.tv())),c)}</section>${['trivia','quips','scale'].includes(g.id)?`<footer class="scores">${ps.map(p=>`<span>${c.plate(p.pid)}<b>1200</b></span>`).join('')}</footer>`:''}`;const s=document.querySelector('.stage').getBoundingClientRect();const bad=[...document.querySelectorAll('.stage *')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>s.bottom+1||r.top<s.top-1||r.right>1281||r.left<-1});out.push([g.id,G.phase,bad.length]);H[g.id]=app.innerHTML};snap();}
  return out},{l,names});console.log(JSON.stringify(res));
 if(l==='sv')for(const g of['quips','scale','words','eights','black','poker']){await p.evaluate(g=>document.querySelector('#app').innerHTML=H[g],g);await p.screenshot({path:`shots/L-${g}.png`})}}
await b.close();process.exit()
