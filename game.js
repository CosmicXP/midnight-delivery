(() => {
'use strict';
const C=Courier,$=id=>document.getElementById(id),S=50,NW=950,NH=650;
const main=$('city'),ctx=main.getContext('2d'),cache=document.createElement('canvas'),base=cache.getContext('2d');
cache.width=NW;cache.height=NH;
const themes=[
 {block:'#282231',roof:'#3b3041',edge:'#5d4659',street:'#333844',light:'#ffd59e',tile:'#2b2e3c'},
 {block:'#202737',roof:'#34344a',edge:'#52425a',street:'#303a48',light:'#f6b397',tile:'#272e3d'},
 {block:'#202639',roof:'#2e3954',edge:'#50617c',street:'#30384d',light:'#b6ceff',tile:'#272e42'},
 {block:'#2e2338',roof:'#4b3352',edge:'#754c73',street:'#423849',light:'#fee6a0',tile:'#33263d'},
 {block:'#172b33',roof:'#294653',edge:'#407283',street:'#2e4451',light:'#bef3e4',tile:'#1e3542'},
 {block:'#302229',roof:'#4e353b',edge:'#755047',street:'#47383c',light:'#ffbf8e',tile:'#382731'},
 {block:'#231e3b',roof:'#363359',edge:'#615a8d',street:'#363650',light:'#e5c9ff',tile:'#2d2848'}
];
const K='cosmicxp.midnight.v1',A=K+'.sound';
let records=[],sound=false;
try{
 const old=JSON.parse(localStorage.getItem(K)||'[]');
 if(Array.isArray(old)) records=C.shifts.map((_,i)=>old[i]&&Number.isFinite(old[i].score)&&old[i].score>0?old[i]:null);
 sound=localStorage.getItem(A)==='on';
}catch{}
const store=(key,v)=>{try{localStorage.setItem(key,v);}catch{}};
let chapter=0,level=0,g=C.make(C.shifts[0]),mode='menu',behavior='ready',pausedFrom='ready',last=null,acc=0,msgUntil=0,flash=0,tuned=-1,care=false,audio=null,volume=null,lastBleep=0,redAt=-2;
const held=new Map(),points=new Map(),pending=[];
const bindings={KeyW:'up',ArrowUp:'up',KeyA:'left',ArrowLeft:'left',KeyS:'down',ArrowDown:'down',KeyD:'right',ArrowRight:'right'};
const dirButtons=[...document.querySelectorAll('[data-dir]')];
const fmt=s=>Math.max(0,s).toFixed(1)+'s';
const rect=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);};
function audioReady(){
 if(!sound)return;
 try{
  if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();volume=audio.createGain();volume.gain.value=.46;volume.connect(audio.destination);}
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function tone(f,d=.14,v=.08,w='triangle',delay=0,end=f){
 if(!sound||audio?.state!=='running')return;
 const start=audio.currentTime+delay,o=audio.createOscillator(),a=audio.createGain();o.type=w;o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(end,start+d);a.gain.value=.0001;a.gain.setValueAtTime(.0001,start);
 a.gain.exponentialRampToValueAtTime(v,start+Math.min(.022,d*.3));a.gain.exponentialRampToValueAtTime(.0001,start+d);o.connect(a);a.connect(volume);o.start(start);o.stop(start+d+.014);
}
function sounds(e){
 if(e==='pickup'){tone(587,.16,.12);tone(880,.23,.095,'triangle',.07);}
 if(e==='pack'){tone(494,.12,.10);tone(988,.2,.11,'triangle',.09);}
 if(e==='drop'){[523,659,784].forEach((n,i)=>tone(n,.25,.11,'triangle',i*.07));}
 if(e==='van'||e==='rough'||e==='wet')tone(e==='van'?148:220,.21,.09,'triangle',0,65);
 if(e==='timeout')tone(210,.57,.12,'triangle',0,55);
 if(e==='clear')[392,523,659,784].forEach((n,i)=>tone(n,.37,.14,'sine',i*.12));
}
function scoreMusic(){
 const beat=Math.floor(g.time/.228);if(tuned===beat)return;tuned=beat;
 const seq=[110,110,98,104,87.3,87.3,98,73.4];
 if(beat%2===0)tone(seq[Math.floor(beat/4)%8],.28,.06,'sine');
 if(beat%4===0)tone(80,.11,.08,'sine',0,39);
 if(beat%4===2)tone(159,.053,.032,'triangle',0,85);
 if(beat%8===1||beat%8===5)tone(seq[Math.floor(beat/4)%8]*4,.29,.029,'triangle');
}
function soundLabel(){$('audio').textContent=sound?'Sound on':'Sound off';$('audio').setAttribute('aria-pressed',String(sound));}
$('audio').onclick=()=>{sound=!sound;soundLabel();store(A,sound?'on':'off');if(sound){audioReady();tone(560,.14);}else if(audio)audio.suspend().catch(()=>{});};soundLabel();
function drawCity(){
 let seed=842+g.s.theme*26;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const t=themes[g.s.theme],road=g.s.grid;
 base.fillStyle=t.block;base.fillRect(0,0,NW,NH);
 for(let y=0;y<C.H;y++)for(let x=0;x<C.W;x++){
   const px=x*S,py=y*S,k=road[y][x],i=px+25,j=py+25;
   if(!k){
     if(x===0||x===C.W-1||y===0||y===C.H-1){
       base.fillStyle=t.tile;base.fillRect(px,py,S,S);base.strokeStyle='#c4a6ba13';base.strokeRect(px+4,py+4,42,42);
       for(let n=0;n<2;n++){base.fillStyle='#836f8636';base.fillRect(px+8,py+15+n*20,24,1);}
     }else{
       const a=29+rng()*14,b=30+rng()*13,u=i-a/2,v=j-b/2;
       base.fillStyle='#161523';rect(base,u+3,v+6,a,b,4);base.fill();
       base.fillStyle=t.roof;rect(base,u,v,a,b,3);base.fill();base.strokeStyle=t.edge;base.stroke();
       base.fillStyle='#1e2331';base.fillRect(u+5,v+5,a-10,b-10);base.fillStyle=t.roof;base.fillRect(u+7,v+7,a-14,b-17);
       for(let n=0;n<4;n++){base.fillStyle=rng()>.61?t.light:'#2b283b';base.globalAlpha=.64;base.fillRect(u+3+n*7,v+b-5,3.1,2);}
       base.globalAlpha=1;
     }
     continue;
   }
   base.fillStyle=k===2?'#584036':t.street;base.fillRect(px+.05,py+.05,49.9,49.9);
   if(k===2){
     base.fillStyle='#c893605d';
     for(let n=0;n<3;n++){base.fillRect(px+9+n*12,py+10+(n%2)*19,8,3);base.fillRect(px+8+n*12,py+20+(n%2)*16,7,2);}
   }
   base.strokeStyle=k===2?'#c68b5ca1':'#9f91a35c';base.lineWidth=1;base.beginPath();
   if(!road[y][x-1]){base.moveTo(px+2,py);base.lineTo(px+2,py+S);}
   if(!road[y][x+1]){base.moveTo(px+S-2,py);base.lineTo(px+S-2,py+S);}
   if(!road[y-1]?.[x]){base.moveTo(px,py+2);base.lineTo(px+S,py+2);}
   if(!road[y+1]?.[x]){base.moveTo(px,py+S-2);base.lineTo(px+S,py+S-2);}
   base.stroke();
   if(k===1){
     base.fillStyle='#dbbfd04e';
     if(road[y][x-1]&&road[y][x+1])base.fillRect(i-9,j,18,1);
     if(road[y-1]?.[x]&&road[y+1]?.[x])base.fillRect(i,j-9,1,18);
     if((x+y)%6===2){const l=base.createRadialGradient(px+4,py+4,1,px+4,py+4,28);l.addColorStop(0,'#f4b37342');l.addColorStop(1,'#ffbb8800');base.fillStyle=l;base.fillRect(px-24,py-24,57,57);base.fillStyle='#ffdca7';base.fillRect(px+3,py+3,2,2);}
   }
 }
 for(const n of g.s.closed){
   const x=(n%C.W+.5)*S,y=(Math.floor(n/C.W)+.5)*S;
   base.save();base.translate(x,y);base.rotate(-.42);
   base.fillStyle='#49252f';rect(base,-22,-9,44,18,4);base.fill();
   base.strokeStyle='#ffbba9';base.lineWidth=2;base.stroke();
   for(let j=-16;j<=16;j+=8){base.fillStyle='#ffab96';base.fillRect(j,-6,4,12);}
   base.restore();
 }
 for(const n of g.s.wet){
   const x=(n%C.W+.5)*S,y=(Math.floor(n/C.W)+.5)*S;
   base.fillStyle='#648ca6';base.strokeStyle='#96c9e4';base.beginPath();base.ellipse(x,y,17,10,-.43,0,7);base.fill();base.stroke();
   base.strokeStyle='#d3ecff88';base.beginPath();base.moveTo(x-10,y+4);base.lineTo(x+8,y-5);base.stroke();
 }
 base.font='800 13px ui-monospace,monospace';base.fillStyle='#fff1d2c5';base.fillText(g.s.area+' / COURIER MAP',19,31);
}
function pin(p,color,txt,pulse){
 const x=(p[0]+.5)*S,y=(p[1]+.5)*S;
 ctx.save();ctx.translate(x,y);
 ctx.strokeStyle=color;ctx.globalAlpha=.33;ctx.lineWidth=2;
 ctx.beginPath();ctx.arc(0,0,18+Math.sin(pulse*5)*3,0,2*Math.PI);ctx.stroke();ctx.globalAlpha=1;
 ctx.fillStyle='#291c28';ctx.strokeStyle=color;rect(ctx,-16,-15,32,30,7);ctx.fill();ctx.stroke();
 ctx.fillStyle=color;ctx.font='900 17px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,0,1);ctx.restore();
}
function van(p){
 const x=(p[0]+.5)*S,y=(p[1]+.5)*S;
 ctx.save();ctx.translate(x,y);ctx.fillStyle='#5d2837';ctx.strokeStyle='#ff8d95';ctx.lineWidth=2;
 rect(ctx,-17,-11,34,22,5);ctx.fill();ctx.stroke();
 ctx.fillStyle='#ab5664';ctx.fillRect(-10,-7,16,14);ctx.fillStyle='#ffe0d2';ctx.fillRect(9,-6,4,12);ctx.restore();
}
function courier(x,y){
 ctx.save();ctx.translate(x,y);ctx.rotate({up:-Math.PI/2,down:Math.PI/2,left:Math.PI,right:0}[g.direction]);
 const shine=ctx.createLinearGradient(7,0,43,0);shine.addColorStop(0,'#f9ffe786');shine.addColorStop(1,'#fff1bf00');
 ctx.fillStyle=shine;ctx.beginPath();ctx.moveTo(6,-5);ctx.lineTo(43,-14);ctx.lineTo(43,14);ctx.lineTo(6,5);ctx.fill();
 ctx.fillStyle='#120e1a';rect(ctx,-15,-9,29,18,7);ctx.fill();
 ctx.fillStyle=flash>0?'#ff8b94':'#efeafa';rect(ctx,-12,-7,24,14,6);ctx.fill();
 ctx.fillStyle='#8cb9ff';rect(ctx,1,-6,9,12,4);ctx.fill();
 ctx.fillStyle=g.cargo?'#ffcb83':'#4e4261';rect(ctx,-12,-6,10,12,3);ctx.fill();
 if(isCareful()){ctx.strokeStyle='#9bebbd';ctx.lineWidth=2;rect(ctx,-16,-10,31,20,8);ctx.stroke();}
 ctx.restore();
}
function map(realTime){
 ctx.drawImage(cache,0,0);
 for(const [n] of g.s.gate){
   const x=n%C.W,y=Math.floor(n/C.W),a=(x+.5)*S,b=(y+.5)*S,pass=C.open(g.s,x,y,g.time);
   ctx.save();ctx.fillStyle=pass?'#abd99a':'#ff9999';ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=2;
   ctx.globalAlpha=.6;ctx.strokeRect(x*S+4,y*S+4,42,42);ctx.globalAlpha=1;
   rect(ctx,a-13,b-10,26,20,4);ctx.fill();
   ctx.fillStyle='#232338';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 12px ui-monospace';ctx.fillText(pass?'GO':'STOP',a,b+1);ctx.restore();
 }
 for(const n of g.s.pack){
   const x=(n%C.W+.5)*S,y=(Math.floor(n/C.W)+.5)*S;
   ctx.save();ctx.translate(x,y);
   ctx.globalAlpha=g.cargo&&g.packed?.48:1;ctx.strokeStyle='#92e3ed';ctx.lineWidth=2;ctx.fillStyle='#253743';
   rect(ctx,-15,-13,30,26,6);ctx.fill();ctx.stroke();
   ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(6,0);ctx.moveTo(0,-6);ctx.lineTo(0,6);ctx.stroke();
   ctx.restore();
 }
 for(const v of C.vans(g.s,g.time))van(v.p);
 const job=C.active(g);
 if(job){pin(g.cargo?job.drop:job.pick,g.cargo?'#9bebbd':'#ffcb83',g.cargo?'D':'P',realTime);}
 const alpha=Math.min(1,Math.max(0,(g.time-g.moved+.025)/Math.min(.15,g.stepTime)));
 const u=1-(1-alpha)**2;
 courier((g.px+(g.x-g.px)*u+.5)*S,(g.py+(g.y-g.py)*u+.5)*S);
}
const say=text=>{$('announce').textContent=text;};
function popup(text,sec=1.15){$('alert').textContent=text;$('alert').hidden=false;msgUntil=sec;}
function isCareful(){return care||held.has('ShiftLeft')||held.has('ShiftRight');}
function taskHud(){
 $('level').textContent=String(level+1).padStart(2,'0')+' / '+C.shifts.length;
 $('time').textContent=fmt(g.s.time-g.time);$('time').classList.toggle('low',g.s.time-g.time<7);
 $('orders').textContent=g.delivered.length+' / '+g.s.orders.length;
 $('condition').textContent=g.cargo?g.hp+'%':'—';$('condition').classList.toggle('low',g.cargo&&g.hp<55);
 const job=C.active(g),b=$('badge'),m=$('task');
 b.classList.toggle('drop',mode==='play'&&g.cargo);b.classList.toggle('care',mode==='play'&&isCareful());
 if(mode==='play'&&job){b.textContent=g.cargo?'DROP-OFF':'PICKUP';m.textContent=(g.cargo?'Deliver ':'Collect ')+job.name+(isCareful()?' · Careful on':'');}
 else if(mode==='menu'){b.textContent='DISPATCH';m.textContent='Choose a shift. Finish it to unlock the next.';}
 else if(mode==='results'){b.textContent=g.finished?'COMPLETE':'SHIFT ENDED';m.textContent=g.s.name;}
 $('care').textContent=isCareful()?'Careful on':'Careful off';$('care').setAttribute('aria-pressed',String(isCareful()));
}
function screen(newMode){
 mode=newMode;
 for(const [id,want] of [['menu','menu'],['paused','paused'],['results','results']])$(id).hidden=mode!==want;
 $('overlay').hidden=mode==='play';
 $('pause').disabled=mode!=='play'&&mode!=='paused';
 $('pause').textContent=mode==='paused'?'Resume':'Pause';
 [...dirButtons,$('care')].forEach(b=>b.disabled=mode!=='play');
 taskHud();
}
function clearInput(){held.clear();points.clear();pending.length=0;dirButtons.forEach(x=>x.classList.remove('held'));}
function permitted(i){return i===0||!!records[i-1]||!!records[i];}
const chooser=$('chapter');
C.chapters.forEach((c,i)=>{
 const o=document.createElement('option');o.value=i;o.textContent='0'+(i+1)+' · '+c.name;chooser.append(o);
});
function shiftButtons(){
 $('shifts').replaceChildren();
 chooser.value=chapter;
 const first=chapter*6,pool=C.shifts.slice(first,first+6);
 pool.forEach((s,j)=>{
   const i=first+j,b=document.createElement('button'),label=document.createElement('small'),rec=records[i];
   b.type='button';b.disabled=!permitted(i);b.setAttribute('aria-current',String(i===level));
   label.textContent=String(i+1).padStart(2,'0')+' / '+(rec?'★'.repeat(rec.stars):b.disabled?'LOCKED':'OPEN');
   b.append(label,document.createTextNode(s.name));if(rec)b.title='Best '+rec.score+' points';
   b.onclick=()=>{select(i);$('shifts').children[j].focus();};$('shifts').append(b);
 });
 const here=Math.floor(level/6)===chapter;const remaining=records.slice(first,first+6).filter(Boolean).length;
 $('progress').textContent=remaining+' / 6 clear · '+records.filter(Boolean).length+' / 30 total';
 $('brief').textContent=here?g.s.brief:'Clear the previous chapter to open '+C.chapters[chapter].name+'.';
 $('start').disabled=!here;
}
function select(i){if(!permitted(i))return;level=i;chapter=Math.floor(i/6);g=C.make(C.shifts[i]);drawCity();shiftButtons();taskHud();map(0);}
chooser.onchange=()=>{
 const page=Number(chooser.value), range=C.shifts.slice(page*6,page*6+6).map((_,n)=>page*6+n),candidates=range.filter(permitted);
 if(candidates.length)select(candidates.find(i=>!records[i])??candidates.at(-1));
 else{chapter=page;shiftButtons();}
};
function start(){
 if(mode==='menu'&&Math.floor(level/6)!==chapter)return;
 g=C.make(C.shifts[level]);drawCity();clearInput();care=false;acc=0;tuned=-1;flash=0;redAt=-2;lastBleep=0;
 behavior='ready';screen('play');audioReady();popup('Clock starts when you move',2.4);say('Shift ready. Follow the pickup marker.');
 $('stage').scrollIntoView({block:'nearest'});main.focus({preventScroll:true});
}
function menu(){clearInput();care=false;$('alert').hidden=true;screen('menu');select(level);$('start').focus({preventScroll:true});}
function pause(){
 if(mode==='play'){
   pausedFrom=behavior;clearInput();$('alert').hidden=true;screen('paused');$('resume').focus({preventScroll:true});say('Shift paused.');
 }else if(mode==='paused'){
   behavior=pausedFrom;acc=0;screen('play');audioReady();main.focus({preventScroll:true});say('Shift resumed.');
 }
}
function showResult(){
 const r=C.result(g),pb=g.finished&&(!records[level]||records[level].score<r.points);
 if(g.finished){records[level]=C.save(records[level],g);store(K,JSON.stringify(records));}
 $('resultEyebrow').textContent=g.finished?'DELIVERY RECEIPT':'SHIFT FAILED';
 $('resultTitle').textContent=g.finished?(pb?'New high score':'Shift complete'):'Delivery missed';
 $('resultText').textContent=g.finished?('★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+' · '+r.points+' pts · '+fmt(r.left)+' left'+(level<C.shifts.length-1?' · '+C.shifts[level+1].name+' unlocked.':' · The campaign is clear.')):g.lost;
 $('receipt').replaceChildren();
 for(const d of g.delivered){
   const li=document.createElement('li'),label=document.createElement('strong');label.textContent=d.hp+'% intact';li.append(document.createTextNode(d.name),label);$('receipt').append(li);
 }
 const next=$('next');next.hidden=!g.finished||level>=C.shifts.length-1;clearInput();$('alert').hidden=true;screen('results');(next.hidden?$('again'):next).focus({preventScroll:true});say($('resultText').textContent);
}
$('start').onclick=start;$('pause').onclick=pause;$('resume').onclick=pause;$('restart').onclick=start;$('exit').onclick=menu;
$('next').onclick=()=>{if(g.finished&&level+1<C.shifts.length){select(level+1);start();}};
$('again').onclick=start;$('back').onclick=menu;
function enableCare(){if(mode!=='play')return;care=!care;tone(care?620:440,.09);taskHud();}
$('care').onclick=enableCare;
function queue(d){if(pending.length>2)pending.shift();pending.push(d);}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat&&(mode==='play'||mode==='paused')){e.preventDefault();pause();return;}
 if(mode!=='play')return;
 if(e.code==='KeyC'&&!e.repeat){e.preventDefault();enableCare();return;}
 if(e.code==='ShiftLeft'||e.code==='ShiftRight'){held.set(e.code,null);return;}
 if(bindings[e.code]){
   e.preventDefault();
   if(!held.has(e.code)){held.set(e.code,bindings[e.code]);queue(bindings[e.code]);}
 }
});
addEventListener('keyup',e=>held.delete(e.code));
addEventListener('blur',()=>{if(mode==='play')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause();});
for(const b of dirButtons){
 b.addEventListener('pointerdown',e=>{
  if(mode!=='play')return;e.preventDefault();b.setPointerCapture(e.pointerId);
  points.set(e.pointerId,b.dataset.dir);queue(b.dataset.dir);b.classList.add('held');
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,e=>{
  points.delete(e.pointerId);if(![...points.values()].includes(b.dataset.dir))b.classList.remove('held');
 });
}
function handleEvents(ev){
 for(const e of ev){
   sounds(e);
   if(e==='pickup'){popup('Picked up: '+C.active(g).name);say('Parcel collected. Follow the drop-off marker.');}
   if(e==='drop'){popup('Delivered · '+g.delivered.at(-1).hp+'% intact');say('Parcel delivered.');}
   if(e==='pack'){popup('Packing bay · up to 30% condition restored',1.35);say('Cargo repacked.');}
   if(e==='rough'){popup('Rough alley · cargo damaged');flash=.23;}
   if(e==='wet'){popup('Puddle · slowed down');flash=.2;}
   if(e==='van'){popup('Watch for vans');flash=.3;}
   if(e==='red'&&g.time-redAt>.65){redAt=g.time;popup('Red light · wait or reroute',.75);tone(190,.1,.05);}
 }
}
function frame(now){
 const dt=last===null?0:Math.max(0,Math.min(.085,(now-last)/1000)); last=now;
 if(mode==='play'){
   msgUntil-=dt;flash=Math.max(0,flash-dt);if(msgUntil<=0)$('alert').hidden=true;
   const heldDir=[...held.values(),...points.values()].filter(Boolean).at(-1);
   const d=pending.at(-1)??heldDir;
   if(d&&behavior==='ready'){behavior='live';$('alert').hidden=true;tone(330,.12);}
   if(behavior==='live'){
     acc+=dt;
     while(acc>=C.DT&&!g.lost&&!g.finished){
       acc-=C.DT;
       const ready=g.wait<=C.DT+.000001;
       handleEvents(C.tick(g,pending.at(-1)??heldDir,isCareful()));
       if(ready)pending.length=0;
     }
     scoreMusic();
     if(g.s.time-g.time<=5&&Math.ceil(g.s.time-g.time)!==lastBleep){lastBleep=Math.ceil(g.s.time-g.time);tone(460,.09,.06);}
     if(g.finished||g.lost)showResult();
   }
   taskHud();
 }
 if(mode!=='paused')map(now/1000);
 requestAnimationFrame(frame);
}
main.tabIndex=-1;select(C.shifts.findIndex((_,i)=>permitted(i)&&!records[i])>=0?C.shifts.findIndex((_,i)=>permitted(i)&&!records[i]):0);screen('menu');requestAnimationFrame(frame);
})();
