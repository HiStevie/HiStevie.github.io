globalThis.location={search:''};globalThis.document={documentElement:{}};
const {GAMES}=await import('../js/games/index.js');const {best,cmp,sidePots}=await import('../js/games/poker.js');
const {T,LANGS,setLang}=await import('../js/i18n.js');const C=await import('../js/content.js');
import assert from 'assert';
for(const[k,v]of Object.entries(T))assert(v.length===3&&v.every(Boolean),k);
for(const q of C.TRIVIA){assert.equal(q.length,5);for(const x of q)if(Array.isArray(x))assert.equal(x.length,3);for(let l=0;l<3;l++)assert.equal(new Set(q.slice(1).map(o=>Array.isArray(o)?o[l]:o)).size,4)}
for(const l of[0,1,2])assert.equal(new Set(C.WORDS.map(w=>w[l])).size,C.WORDS.length,'dup word '+l+C.WORDS.map(w=>w[l]).filter((w,i,a)=>a.indexOf(w)!==i));
console.log('content',C.TRIVIA.length,C.QUIPS.length,C.SCALES.length,C.WORDS.length);
const cd=s=>s.split(' ').map(x=>'23456789TJQKA'.indexOf(x[0])+13*'shcd'.indexOf(x[1]));
const kind=s=>best(cd(s))[0];
assert.equal(kind('As 2s 3s 4s 5s Kd Kh'),8);assert.equal(kind('Ah 2s 3s 4s 5s Kd Kh'),4);assert.equal(kind('Kh Ks Kc 2d 2h 3s 3d'),6);assert.equal(kind('Qh Kh Ah 2s 3s 7d 9d'),0);
assert(cmp(best(cd('As Ks Qs Js 9s 2d 3d')),best(cd('Ah Kh Qh Jh 8h 2d 3d')))>0);assert(cmp(best(cd('2h 2s Kc Kd 5s 5d Ah')),best(cd('2h 2s Kc Kd 5s 5d Qh')))>0);
assert.deepEqual(sidePots([{pid:'a',total:100},{pid:'b',total:300},{pid:'c',total:300},{pid:'d',total:50,folded:true}]),[{amount:350,who:['a','b','c']},{amount:400,who:['b','c']}]);
const dec=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
const acts=h=>[...h.matchAll(/<button([^>]*)>/g)].filter(m=>!/ disabled/.test(m[1])).map(m=>{const s=m[1],q=s.match(/data-act="([^"]*)"/)||s.match(/data-act='([^']*)'/);const a=JSON.parse(dec(q[1]));const f=s.match(/data-from="#(\w+)"/);if(f){if(f[1]==='num'){a.val=String(Math.floor(Math.random()*3000));return a}const r=h.match(new RegExp(`id="${f[1]}" min="(\\d+)" max="(\\d+)"`));a.val=r?+r[1]+Math.floor(Math.random()**3*(+r[2]-r[1]+1)):'zz'+Math.random().toString(36).slice(2,8)}return a});
const pick=a=>a[Math.floor(Math.random()*a.length)];
for(const g of GAMES){let fin=0,steps=0;const N=150;
 for(let k=0;k<N;k++){const n=g.min+Math.floor(Math.random()*(g.max-g.min+1));const ps=[...Array(n)].map((_,i)=>({pid:'p'+i,name:`<b>${i}`,on:Math.random()>.1}));if(!ps.some(p=>p.on))ps[0].on=true;
  const G=new g.Cls(ps);const c={me:null,name:p=>ps.find(x=>x.pid===p)?.name,nameE:p=>'x',plate:()=>'',plates:()=>''};let i=0;
  while(!G.over&&i++<6000){setLang(pick(LANGS));const h=g.tv(JSON.parse(JSON.stringify(G.tv())),c);assert(!/undefined|NaN|\[object|<b>\d+<(?!\/)/.test(h.replace(/<b>\d+<\/b>/g,'')),g.id+h);
   const tot=()=>Object.values(G.score).reduce((a,b)=>a+b,0);
   if(g.id==='poker'){const s=tot()+(G.phase==='play'?Object.values(G.p).reduce((a,x)=>a+x.total,0):0);assert.equal(s,n*1000);assert(Object.values(G.score).every(x=>x>=0))}
   if(g.id==='eights'){assert.equal(G.pile.length+G.disc.length+Object.values(G.hands).flat().length,n>5?104:52)}
   if(g.id==='last')assert.equal(G.pile.length+G.disc.length+Object.values(G.hands).flat().length,n>7?216:108);
   if(g.id==='black')assert(Object.values(G.score).every(x=>x>=0));
   const opts=[];for(const p of ps.filter(p=>p.on)){const cc={...c,me:p.pid};const v=JSON.parse(JSON.stringify(G.phone(p.pid)));const h=g.phone(v,cc);assert(!/undefined|NaN|\[object/.test(h),g.id+h);for(const a of acts(h))opts.push([p.pid,a])}
   if(opts.length&&Math.random()>.03){const[p,a]=pick(opts);G.act(p,a);for(const bad of[{t:'raise',val:'x'},{t:'pick',i:99},{t:'ans',i:{}},{t:'play',c:-4},{t:'vote',i:-1}])if(Math.random()<.02)G.act(p,bad)}else G.timeout();steps++}
  if(G.over)fin++;}
 console.log(g.id,'finished',fin+'/'+N,'avg steps',(steps/N).toFixed(0))}
