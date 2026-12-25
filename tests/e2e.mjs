import {chromium} from 'playwright';import {PeerServer} from 'peer';import http from 'http';import fs from 'fs';import path from 'path';
const root=path.resolve(import.meta.dirname,'..');const mt={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2'};
http.createServer((q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p.endsWith('/'))p+='index.html';p=p.replace('/sobremesa','');const f=path.join(root,p);if(!fs.existsSync(f)){console.log('404',p);r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[f.split('.').pop()]||'text/plain'});r.end(fs.readFileSync(f))}).listen(8123);
PeerServer({port:9123,host:'127.0.0.1',path:'/'});
const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns','--allow-loopback-in-peer-connection','--no-sandbox']});
const errs=[];const watch=(p,n)=>{p.on('pageerror',e=>errs.push(n+' '+e.stack));p.on('console',m=>m.type()==='error'&&errs.push(n+' '+m.text()))};
const tc=await b.newContext({viewport:{width:1280,height:720},locale:'es-MX'});const tv=await tc.newPage();watch(tv,'tv');
await tv.goto('http://localhost:8123/sobremesa/tv.html?peer=9123');await tv.waitForTimeout(1500);
const shot=(p,n)=>p.screenshot({path:`shots/${n}.png`});fs.mkdirSync('shots',{recursive:true});await shot(tv,'tv-empty');
const code=await tv.textContent('.code');const names=['Stevie','Lucía','Åke','Max'];const ph=[];
for(const[i,n]of names.entries()){const c=await b.newContext({viewport:{width:390,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:['sv-SE','es-MX','sv-SE','en-US'][i]});const p=await c.newPage();watch(p,n);await p.goto(`http://localhost:8123/sobremesa/?peer=9123&r=${code}`);if(!i)await shot(p,'ph-door');await p.fill('#name',n);await p.click('form .btn');await p.waitForSelector('.me',{timeout:20000});ph.push(p)}
await tv.waitForTimeout(300);await shot(tv,'tv-lobby');await ph[0].click('[data-pick=scale]');await shot(ph[0],'ph-menu');
const ov=async(n)=>{for(const[p,l]of[[tv,'tv'],...ph.map((p,i)=>[p,'ph'+i])]){const o=await p.evaluate(()=>{const s=document.querySelector('.stage');return[document.documentElement.scrollWidth-innerWidth,s?s.scrollHeight-s.clientHeight:0]});if(o[0]>0||o[1]>1)console.log('OVERFLOW',n,l,o)}};
for(const id of ['trivia','quips','scale','words','eights','black','poker']){
 await ph[0].click(`[data-pick=${id}]`).catch(()=>{});if(!await ph[0].$(`[data-start=${id}]`))await ph[0].click(`[data-pick=${id}]`);await ph[0].click(`[data-start=${id}]`);await tv.waitForSelector('.stage');await tv.waitForTimeout(250);
 const seen=new Set();
 for(let k=0;k<70;k++){await tv.waitForTimeout(60);const html=await tv.evaluate(()=>document.querySelector('.stage')?.innerHTML||'');if(!html)break;
  const ph0=await tv.evaluate(()=>[!!document.querySelector('.band'),!!document.querySelector('.pin'),!!document.querySelector('.notes'),!!document.querySelector('.notes small'),!!document.querySelector('.clue'),!!document.querySelector('.good'),!!document.querySelector('.won'),!!document.querySelector('.sum')].map(Number).join(''));
  if(!seen.has(ph0)||(k===30)){seen.add(ph0);await shot(tv,`tv-${id}-${seen.size}`);for(const i of[0,1])await shot(ph[i],`ph-${id}-${seen.size}-${i}`);await ov(id+k)}
  const p=ph[k%4];for(const f of await p.$$('main input:not([type=range]),main textarea'))await f.fill(id==='quips'?['Un calcetín con opiniones','Tiene hambre otra vez','Ett moln som luktar köttbullar i bilen hela vägen hem','Too many spoons'][k%4]:'sopa').catch(()=>{});
  const bs=await p.$$('main button[data-act]:not([disabled])');if(bs.length){const j=id==='poker'?Math.min(1,bs.length-1):id==='words'&&bs.length>3&&await p.$('.sticky')?(await p.$$('.sticky button')).length>1?bs.length-2:Math.floor(Math.random()*(bs.length-1)):id==='black'?(await p.$('.chips')?((await p.$('[data-act*=ready]:not([disabled])'))?bs.length-1:2):Math.floor(Math.random()*2)):0;await bs[j]?.click({timeout:800}).catch(()=>{})}}
 console.log(id,'states',seen.size,errs.length);
 if(id==='eights'){const p=ph[1];await p.reload();await p.click('form .btn');await p.waitForSelector('.me');console.log('rejoined, hand:',await p.$$eval('.cbtn',x=>x.length), 'players', await tv.$$eval('.seat',x=>x.length))}
 if(await ph[0].$('[data-end]')){await ph[0].click('[data-end]');await ph[0].click('[data-end]')}
 await tv.waitForSelector('.results');await shot(tv,`tv-${id}-res`);await shot(ph[0],`ph-res`);await ph[0].click('[data-m=lobby]');await tv.waitForSelector('.lobby')}
await tv.reload();await tv.waitForTimeout(6000);console.log('after tv reload, players',await tv.$$eval('.place',x=>x.length),'code same',await tv.textContent('.code')===code);
await ph[3].click('[data-leave]');await tv.waitForTimeout(600);console.log('after leave',await tv.$$eval('.place',x=>x.length));
await ph[3].fill('#code','ZZZZ');await ph[3].click('form .btn');await ph[3].waitForSelector('.err',{timeout:20000});console.log('bad code:',await ph[3].textContent('.err'));
console.log('ERR',[...new Set(errs)].slice(0,8));await b.close();process.exit()
