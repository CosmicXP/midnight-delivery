'use strict';
const test=require('node:test'),ok=require('node:assert/strict'),C=require('./core');
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
function route(g,goal){
 const seen=new Set([C.key(g.x,g.y)]),q=[{x:g.x,y:g.y,f:undefined}];
 for(let i=0;i<q.length;i++){
   const n=q[i];if(same([n.x,n.y],goal))return n.f;
   for(const [d,[dx,dy]] of Object.entries(C.DIR)){
     const x=n.x+dx,y=n.y+dy,k=C.key(x,y);
     if(seen.has(k)||!C.road(g.s,x,y))continue;
     if(i===0&&(!C.open(g.s,x,y,g.time)||C.vans(g.s,g.time).some(v=>same(v.p,[x,y]))))continue;
     seen.add(k);q.push({x,y,f:n.f??d});
   }
 }
}
function wait(g,n){for(let i=0;i<n;i++)C.tick(g,null);}
function hold(g,d,n,care=false){let ev=[];for(let i=0;i<n;i++)ev.push(...C.tick(g,d,care));return ev;}
test('terrain blocks the outer wall',()=>{
 const g=C.make(C.shifts[0]);hold(g,'left',60);ok.equal(g.x,1);ok.equal(g.y,9);
});
test('pickup and delivery require reaching the marked tiles',()=>{
 const g=C.make(C.shifts[0]);let cues=hold(g,'up',48);
 ok.ok(cues.includes('pickup'));ok.equal(g.cargo,true);ok.equal(g.y,5);
 cues=hold(g,'right',56);ok.ok(cues.includes('drop'));ok.ok(g.finished);ok.equal(g.delivered[0].hp,100);
});
test('careful mode protects glass and takes more time than a fast tile',()=>{
 const t=C.shifts[1],a=C.make(t),b=C.make(t);
 for(const g of [a,b])Object.assign(g,{x:5,y:8,cargo:true});
 C.tick(a,'right'); C.tick(b,'right',true);
 ok.equal(a.hp,72);ok.equal(b.hp,100);ok.ok(b.wait>a.wait);
});
test('traffic lights alternate and block red entry',()=>{
 const t=C.shifts[2],g=C.make(t);Object.assign(g,{x:7,y:6,time:2.8});
 ok.equal(C.open(t,8,6,g.time),false);ok.ok(C.tick(g,'right').includes('red'));ok.equal(g.x,7);
 wait(g,80);ok.ok(C.open(t,8,6,g.time));C.tick(g,'right');ok.equal(g.x,8);
});
test('vehicles change position and a collision damages cargo only once per cooldown',()=>{
 const t=C.shifts[3],g=C.make(t);let p=C.vans(t,0)[0].p;
 ok.notDeepEqual(p,C.vans(t,.5)[0].p);
 Object.assign(g,{x:p[0],y:p[1],cargo:true});ok.ok(C.tick(g,null).includes('van'));ok.equal(g.hp,75);
 C.tick(g,null);ok.equal(g.hp,75);
});
test('driving carefully protects cargo from puddles',()=>{
 const t=C.shifts[4],a=C.make(t),b=C.make(t);
 for(const g of [a,b])Object.assign(g,{x:6,y:8,cargo:true});
 ok.ok(C.tick(a,'right').includes('wet'));C.tick(b,'right',true);
 ok.equal(a.hp,85);ok.equal(b.hp,100);
});
test('clock expiration and a broken parcel stop the shift',()=>{
 const a=C.make(C.shifts[0]),b=C.make(C.shifts[1]);
 a.time=a.s.time-.002;ok.deepEqual(C.tick(a,'up'),['timeout']);ok.ok(a.lost&&!a.finished);
 Object.assign(b,{x:5,y:8,cargo:true,hp:20});C.tick(b,'right');ok.equal(b.hp,0);ok.ok(b.lost&&!b.finished);
 const old=b.time;C.tick(b,'right');ok.equal(b.time,old);
});
for(const t of C.shifts)test(t.name+' is beatable and every stop is reachable',()=>{
 const g=C.make(t);
 for(let n=0;n<Math.ceil(t.time/C.DT)&&!g.finished&&!g.lost;n++){
   const job=C.active(g);
   const d=g.wait<=C.DT+1e-8?route(g,g.cargo?job.drop:job.pick):null;
   C.tick(g,d,true);
 }
 ok.ok(g.finished,JSON.stringify({name:t.name,time:g.time,lost:g.lost,hp:g.hp,index:g.index,position:[g.x,g.y]}));
 ok.equal(g.delivered.length,t.orders.length);ok.ok(C.result(g).points>1000);
});
test('score is never saved for an incomplete shift and old bests survive a weaker clear',()=>{
 const g=C.make(C.shifts[0]),r={score:2400,stars:3,time:1};
 ok.equal(C.save(r,g),r);
 hold(g,'up',48);hold(g,'right',56);ok.ok(g.finished);
 ok.deepEqual(C.save(r,g),r);
});
test('five chapters have 30 distinct route manifests; all markers are on drivable tiles',()=>{
 ok.equal(C.shifts.length,30);ok.equal(C.chapters.length,5);
 const signatures=C.shifts.map(s=>JSON.stringify([s.start,s.orders.map(o=>[o.pick,o.drop]),s.theme,[...s.closed]]));
 ok.equal(new Set(signatures).size,30);
 for(const s of C.shifts){
   const markers=[s.start,...s.orders.flatMap(o=>[o.pick,o.drop]),...[...s.pack].map(i=>[i%C.W,Math.floor(i/C.W)])];
   ok.ok(markers.every(p=>C.road(s,...p)>0),s.name);
 }
});
test('barricades block an otherwise drivable tile',()=>{
 const t=C.shifts[7],g=C.make(t);ok.equal(t.grid[5][10],1);
 Object.assign(g,{x:10,y:4});
 hold(g,'down',50);
 ok.equal(g.y,4);ok.equal(C.road(t,10,5),0);
});
test('a packing bay restores at most 30 condition and can only be used once per parcel',()=>{
 const t=C.shifts[8],g=C.make(t);
 Object.assign(g,{x:9,y:9,cargo:true,hp:45});
 const first=C.tick(g,'right',true);
 ok.ok(first.includes('pack'));ok.equal(g.hp,75);ok.equal(g.packed,true);
 Object.assign(g,{x:9,y:9,wait:0,hp:56});
 ok.ok(!C.tick(g,'right',true).includes('pack'));ok.equal(g.hp,56);
});
