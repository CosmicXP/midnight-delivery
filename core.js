(function(root){
'use strict';
const W=19,H=13,DT=1/60,DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const key=(x,y)=>y*W+x,id=p=>key(...p),same=(x,y,p)=>p&&x===p[0]&&y===p[1];
const parcel=(pick,drop,name,fragile)=>({pick,drop,name,fragile});
function city(xs,ys,alleys){
 const grid=Array.from({length:H},()=>Array(W).fill(0));
 for(const x of xs)for(let y=1;y<H-1;y++)grid[y][x]=1;
 for(const y of ys)for(let x=1;x<W-1;x++)grid[y][x]=1;
 for(const [x,y,x2,y2] of alleys){
   const dx=Math.sign(x2-x),dy=Math.sign(y2-y);
   let a=x,b=y;while(true){if(!grid[b][a])grid[b][a]=2;if(a===x2&&b===y2)break;a+=dx;b+=dy;}
 }
 return grid;
}
const wharf=city([1,5,12,17],[1,5,11],[[8,1,8,11],[1,8,12,8],[12,3,17,3]]);
const market=city([1,6,11,17],[1,6,11],[[3,1,3,11],[6,3,17,3],[6,9,17,9],[14,3,14,9]]);
const sky=city([1,4,10,15,17],[1,4,8,11],[[7,1,7,11],[12,4,12,11],[1,6,10,6],[15,6,17,6]]);
function patrol(x,y,x2,y2,pace,offset){
 const cells=[],dx=Math.sign(x2-x),dy=Math.sign(y2-y);
 while(true){cells.push([x,y]);if(x===x2&&y===y2)break;x+=dx;y+=dy;}
 return {cells:cells.concat(cells.slice(1,-1).reverse()),pace,offset};
}
const oldCity=city([1,5,10,14,17],[1,4,7,11],[[8,1,8,11],[1,9,14,9],[10,3,17,3],[3,1,3,7]]);
const canal=city([1,4,9,14,17],[1,6,11],[[1,3,17,3],[4,9,17,9],[7,1,7,11],[12,3,12,11]]);
const foundry=city([1,6,12,17],[1,5,9,11],[[3,1,3,11],[9,1,9,11],[15,5,15,11],[3,7,17,7]]);
const terminal=city([1,4,8,14,17],[1,4,8,11],[[11,1,11,11],[1,6,17,6],[4,9,14,9]]);
const chapters=[
 {name:'Night Training',area:'The original six shifts'},
 {name:'Old Quarter',area:'Detours and packing bays'},
 {name:'Canal District',area:'Wet shortcuts and tight crossings'},
 {name:'Foundry Row',area:'Freight traffic and hard deadlines'},
 {name:'Last Terminal',area:'The final delivery rush'}
];
const order=(ax,ay,bx,by,name,fragile=24)=>parcel([ax,ay],[bx,by],name,fragile);
function contract(grid,theme,area,name,brief,time,start,orders,extra={}){
 return {grid,theme,area,name,brief,time,start,orders,...extra};
}
const added=[
 contract(oldCity,3,'OLD QUARTER','Paper Trail','The new quarter has two lanes into the market. Choose a quiet route.',24,[17,11],[order(14,11,5,7,'Ledger Books',18),order(5,7,1,4,'Ink Bottles',26)],{signals:[[10,6,1.2]]}),
 contract(oldCity,3,'OLD QUARTER','Road Closed','Red barricades close two main roads. Follow the detour signs on the map.',27,[1,11],[order(5,11,14,4,'Floor Tiles',21),order(14,4,17,1,'Photo Frames',25)],{closed:[[10,5],[13,7],[5,9]]}),
 contract(oldCity,3,'OLD QUARTER','Second Wrap','A cyan packing bay can restore 30% condition once per parcel.',24,[1,7],[order(3,7,14,9,'Crystal Vase',32),order(14,9,17,4,'Carved Clock',27)],{pack:[[10,9],[14,7]],closed:[[9,7]]}),
 contract(oldCity,3,'OLD QUARTER','Side Street','The direct alley is bumpy. You can also take the longer paved route.',24,[17,4],[order(14,3,5,4,'Paper Lanterns',25),order(5,4,1,9,'Paint Cans',20)],{closed:[[10,4]],signals:[[8,4,.7]],pack:[[5,7]]}),
 contract(oldCity,3,'OLD QUARTER','Night Exhibit','Three delicate gallery deliveries. The van uses the central cross street.',36,[5,1],[order(3,1,10,9,'Glass Sculpture',33),order(10,9,17,7,'Miniature House',28),order(17,7,14,1,'Ceramic Mask',31)],{pack:[[8,7],[14,11]],signals:[[10,6,1.8],[14,5,.7]],vans:[patrol(6,7,13,7,.43,1)]}),
 contract(oldCity,3,'OLD QUARTER','The Long Detour','Two stopped streets split up the route. Watch the deadline between stops.',34,[1,1],[order(1,4,17,11,'Gallery Crate',26),order(17,11,5,9,'Framed Print',27),order(5,9,10,1,'Rare Books',28)],{closed:[[5,5],[13,7],[10,10]],pack:[[14,7]],vans:[patrol(10,11,17,11,.46,2)]}),
 contract(canal,4,'CANAL DISTRICT','Rain Check','There is a dry way around the first flooded junction.',26,[1,11],[order(4,11,14,3,'Postcards',18),order(14,3,17,6,'Courier Bag',20)],{pools:[[7,9],[9,6],[12,3],[14,4]],pack:[[9,11]]}),
 contract(canal,4,'CANAL DISTRICT','Canal Crossings','Cross-town traffic uses the middle road. The outer bridges are slower but quiet.',29,[17,1],[order(14,1,4,9,'Tea Carton',25),order(4,9,1,3,'Porcelain Cups',29)],{signals:[[7,6,1.1],[12,6,0]],vans:[patrol(5,6,13,6,.45,2)],pools:[[7,3],[9,9]]}),
 contract(canal,4,'CANAL DISTRICT','Dry Goods','Keep the vinyl dry. Use the packing bay if you take the wet cut.',30,[1,6],[order(4,6,17,9,'Vinyl Records',30),order(17,9,12,3,'Film Reels',29)],{pools:[[5,6],[8,6],[12,9],[14,8],[16,9]],pack:[[12,6],[14,11]],closed:[[9,7]]}),
 contract(canal,4,'CANAL DISTRICT','Lockkeeper','Three timed gates on three different streets. A clear side path is often faster.',29,[4,1],[order(9,1,14,9,'Lock Parts',20),order(14,9,7,6,'Signal Lantern',28)],{signals:[[9,4,.9],[12,9,1.8],[7,7,2.5]],vans:[patrol(10,11,16,11,.39,4)]}),
 contract(canal,4,'CANAL DISTRICT','Underwater Route','Some shortcuts just cost time. The wettest street has a dry alternative.',34,[17,11],[order(14,11,4,3,'Clockwork Bird',29),order(4,3,7,9,'Newsprint',18),order(7,9,17,3,'Wedding Glass',33)],{pools:[[12,11],[9,8],[8,9],[7,5],[12,3]],closed:[[14,5]],signals:[[9,4,.6]],pack:[[4,6],[14,9]]}),
 contract(canal,4,'CANAL DISTRICT','High Water','Closed bridges, puddles and a patrol share this route. Keep the antiques intact.',39,[1,11],[order(4,11,17,3,'Painted Bowl',34),order(17,3,9,9,'Display Glass',32),order(9,9,1,1,'Porcelain Lamp',34)],{closed:[[4,7],[10,6],[14,8]],pools:[[7,11],[12,3],[17,6],[7,5]],vans:[patrol(10,11,16,11,.43,3),patrol(1,4,1,10,.55,2)],pack:[[7,6],[9,3]]}),
 contract(foundry,5,'FOUNDRY ROW','Change of Shift','Work vans cross the yard. Listen for the pickup and delivery chimes.',30,[17,11],[order(12,11,6,5,'Workshop Tools',18),order(6,5,3,1,'Gauge Set',25)],{vans:[patrol(7,5,16,5,.36,1)],closed:[[12,8]]}),
 contract(foundry,5,'FOUNDRY ROW','Gauge Glass','The central freight gate cycles fast. Take the packing bay if condition drops.',27,[1,9],[order(3,9,15,5,'Gauge Glass',34),order(15,5,17,11,'Ceramic Fuse',28)],{signals:[[9,7,1.2],[12,6,.1]],pack:[[9,9]],vans:[patrol(13,9,17,9,.43,3)]}),
 contract(foundry,5,'FOUNDRY ROW','Back Loading','The closed road is next to the last receiver. Approach from a different side.',31,[6,11],[order(9,11,1,5,'Steel Samples',19),order(1,5,12,1,'Tuned Springs',27),order(12,1,17,5,'Lamp Tubes',32)],{closed:[[3,8],[16,5]],signals:[[9,4,1.1]],vans:[patrol(13,1,17,1,.52,0)],pack:[[6,9]]}),
 contract(foundry,5,'FOUNDRY ROW','Noisy Crossing','A three-van route. Passing carefully still risks a knock, so time the gaps.',35,[17,1],[order(12,1,3,7,'Calibration Kit',29),order(3,7,15,9,'Lab Glass',34),order(15,9,1,11,'Relay Box',22)],{signals:[[9,8,1.4]],vans:[patrol(7,5,16,5,.39,3),patrol(4,9,13,9,.47,1),patrol(17,6,17,11,.51,0)],pack:[[6,7],[12,9]]}),
 contract(foundry,5,'FOUNDRY ROW','Fragile Freight','Only one packing bay on this detour. Plan which order really needs it.',37,[1,1],[order(3,1,17,9,'Tube Amplifier',36),order(17,9,6,9,'Factory Clock',32),order(6,9,15,5,'Handmade Bulbs',35)],{closed:[[6,6],[12,10]],signals:[[9,5,.7],[15,7,2.1]],vans:[patrol(7,11,16,11,.40,0)],pack:[[9,9]]}),
 contract(foundry,5,'FOUNDRY ROW','Factory Whistle','Three delicate drops before the whistle. Avoid trading every second for safety.',37,[17,11],[order(15,11,1,5,'Fired Pottery',33),order(1,5,9,1,'Valve Set',29),order(9,1,17,7,'Optical Bench',36)],{closed:[[12,6],[5,5]],signals:[[9,8,1.9],[12,1,.1]],vans:[patrol(7,9,16,9,.36,4),patrol(1,6,1,11,.42,2)],pack:[[6,9],[12,5]]}),
 contract(terminal,6,'LAST TERMINAL','Gate Call','The terminal is full of shortcuts. Check which end of a lane is open.',31,[1,11],[order(4,11,17,4,'Boarding Signs',20),order(17,4,8,6,'Medical Kit',32)],{closed:[[8,7]],signals:[[11,6,1.1],[14,5,.2]],pack:[[14,8]]}),
 contract(terminal,6,'LAST TERMINAL','Rain on the Tarmac','A wet lower road and moving baggage vans force you to change lanes.',34,[17,11],[order(14,11,1,4,'Instrument Case',32),order(1,4,11,9,'Fragile Sensors',35)],{pools:[[8,9],[11,8],[7,8],[13,11]],vans:[patrol(5,8,16,8,.38,2),patrol(1,5,1,11,.49,1)],pack:[[4,9]]}),
 contract(terminal,6,'LAST TERMINAL','Night Manifest','Three parcels with a different route on every leg.',36,[1,1],[order(4,1,14,9,'Flight Papers',19),order(14,9,8,4,'Clock Face',29),order(8,4,17,11,'Glass Slide Box',34)],{closed:[[8,5],[14,10]],signals:[[11,7,1.2],[14,7,2]],vans:[patrol(9,8,16,8,.39,3)],pack:[[11,6],[14,4]]}),
 contract(terminal,6,'LAST TERMINAL','Quiet Runway','The quiet central road is a rough alley. Careful mode earns its keep here.',36,[17,1],[order(14,1,1,6,'Camera Array',35),order(1,6,11,11,'Antique Radio',33),order(11,11,17,8,'Rescue Beacon',27)],{closed:[[8,4]],pools:[[4,8],[8,10],[12,8]],signals:[[8,6,.8]],vans:[patrol(12,4,17,4,.40,1)],pack:[[4,6],[14,11]]}),
 contract(terminal,6,'LAST TERMINAL','Connection Window','Short windows at two crossings, wet patches and three fragile transfers.',39,[8,11],[order(4,9,17,1,'Display Screen',36),order(17,1,1,4,'Telescope Lens',36),order(1,4,14,11,'Sample Vials',35)],{closed:[[14,5],[4,10]],pools:[[11,9],[6,6],[11,4]],signals:[[8,7,.3],[14,8,2.3]],vans:[patrol(5,4,13,4,.43,2),patrol(17,3,17,10,.39,3)],pack:[[8,8],[11,6]]}),
 contract(terminal,6,'LAST TERMINAL','Before Dawn','The final shift. Deliver four high-value parcels while the last vans clear the yard.',52,[17,11],[order(14,11,1,6,'Ceramic Model',36),order(1,6,8,1,'Optical Prism',38),order(8,1,17,8,'Glass Trophy',38),order(17,8,4,11,'Archive Reels',33)],{closed:[[8,5],[14,9],[3,8]],pools:[[5,6],[11,4],[11,7],[6,11]],signals:[[8,7,1.7],[14,4,.6],[4,9,2.4]],vans:[patrol(9,8,16,8,.38,0),patrol(5,4,13,4,.43,3),patrol(17,3,17,10,.49,4)],pack:[[4,6],[11,8],[14,6]]})
];


const shifts=[
 {name:'First Pickup',area:'LANTERN WHARF',brief:'Learn the route. Pick up the pastry box and make one drop.',grid:wharf,time:18,start:[1,9],orders:[parcel([1,7],[5,5],'Pastry Box',14)],theme:0},
 {name:'Handle with Care',area:'LANTERN WHARF',brief:'Try an amber alley with Careful enabled. Glass does not like bumps.',grid:wharf,time:22,start:[1,8],orders:[parcel([5,8],[12,8],'Handblown Glass',28),parcel([12,6],[17,3],'Camera Lens',22)],theme:0},
 {name:'Red Light Run',area:'MOON MARKET',brief:'Signal bars open and close. Wait for green or take another street.',grid:market,time:26,start:[1,11],orders:[parcel([6,11],[11,3],'Bento Stack',17),parcel([11,3],[17,1],'Tea Set',27)],signals:[[8,6,.4],[11,4,1.1],[15,3,.2]],theme:1},
 {name:'Cross Traffic',area:'MOON MARKET',brief:'Watch for vans and pick your gaps before a crossing.',grid:market,time:32,start:[17,11],orders:[parcel([11,9],[3,3],'Bakery Tower',24),parcel([3,3],[14,9],'Blue Porcelain',29)],signals:[[11,4,1],[6,8,.7]],vans:[patrol(7,6,16,6,.44,1),patrol(6,2,6,10,.52,5)],theme:1},
 {name:'Monsoon Run',area:'SKYLINE EAST',brief:'Puddles cut speed and damage unprotected parcels. Careful keeps them dry.',grid:sky,time:37,start:[1,11],orders:[parcel([4,11],[15,8],'Film Negatives',23),parcel([15,8],[10,1],'Vinyl Master',27),parcel([10,1],[4,4],'Studio Lamp',31)],signals:[[10,5,.6]],pools:[[7,8],[11,8],[13,8],[10,3],[4,7],[6,4]],vans:[patrol(5,4,14,4,.49,3)],theme:2},
 {name:'Last Call',area:'SKYLINE EAST',brief:'Three fragile orders before closing time. Take the cuts only when they help.',grid:sky,time:38,start:[17,1],orders:[parcel([15,1],[4,8],'Wedding Cake',33),parcel([4,8],[12,4],'Lab Samples',34),parcel([12,4],[1,11],'Antique Vase',35)],signals:[[10,6,.9],[12,5,.1],[4,7,1.4],[15,3,.4]],pools:[[7,8],[8,8],[7,5],[2,8],[10,7]],vans:[patrol(5,8,14,8,.37,0),patrol(15,2,15,10,.43,4),patrol(5,4,14,4,.54,5)],theme:2}
,...added].map(s=>({...s,closed:new Set((s.closed??[]).map(id)),pack:new Set((s.pack??[]).map(id)),gate:new Map((s.signals??[]).map(([x,y,o])=>[key(x,y),o])),wet:new Set((s.pools??[]).map(id)),vans:s.vans??[]}));
function open(s,x,y,time){const o=s.gate.get(key(x,y));return o===undefined||((time+o)%4)<2.45;}
function vans(s,time){return s.vans.map((v,i)=>({p:v.cells[(Math.floor(time/v.pace)+v.offset)%v.cells.length],i}));}
const road=(s,x,y)=>x>=0&&x<W&&y>=0&&y<H&&!s.closed.has(key(x,y))?s.grid[y][x]:0;
function make(s){
 return {s,x:s.start[0],y:s.start[1],px:s.start[0],py:s.start[1],direction:'up',index:0,cargo:false,packed:false,hp:100,time:0,wait:0,stepTime:1,hit:0,damage:0,delivered:[],finished:false,lost:'',distance:0,moved:0};
}
function active(g){return g.s.orders[g.index]??null;}
function impact(g,amount,type,events){
 if(g.cargo){g.hp=Math.max(0,g.hp-amount);g.damage+=amount;if(g.hp===0)g.lost='The parcel broke.';}
 events.push(type);
}
function tick(g,direction,careful=false,dt=DT){
 const ev=[];if(g.finished||g.lost)return ev;
 g.time+=dt;g.wait=Math.max(0,g.wait-dt);g.hit=Math.max(0,g.hit-dt);
 if(g.time>=g.s.time){g.time=g.s.time;g.lost='Dispatch closed before the last drop.';return ['timeout'];}
 if(vans(g.s,g.time).some(v=>same(g.x,g.y,v.p))&&g.hit<=0){
   impact(g,careful?9:25,'van',ev);g.hit=1.12;g.wait=Math.max(g.wait,.46);
 }
 if(!DIR[direction]||g.wait>1e-8||g.lost)return ev;
 const [dx,dy]=DIR[direction];const x=g.x+dx,y=g.y+dy;
 g.direction=direction;
 if(!road(g.s,x,y)){g.wait=.105;return ev;}
 if(!open(g.s,x,y,g.time)){g.wait=.12;ev.push('red');return ev;}
 if(vans(g.s,g.time).some(v=>same(x,y,v.p))){
   if(g.hit<=0){impact(g,careful?9:25,'van',ev);g.hit=1.12;}
   g.wait=.38;return ev;
 }
 g.px=g.x;g.py=g.y;g.x=x;g.y=y;g.distance++;g.moved=g.time;
 g.stepTime=careful?.345:.205;g.wait=g.stepTime;ev.push('move');
 const job=active(g);
 if(g.cargo&&!careful&&road(g.s,x,y)===2&&road(g.s,g.px,g.py)!==2)impact(g,job.fragile,'rough',ev);
 if(g.s.wet.has(key(x,y))&&!careful){g.wait+=.25;impact(g,15,'wet',ev);}
 if(g.lost)return ev;
 if(!g.cargo&&same(x,y,job.pick)){g.cargo=true;g.packed=false;g.hp=100;ev.push('pickup');}
 if(g.cargo&&!g.packed&&g.hp<100&&g.s.pack.has(key(x,y))){g.hp=Math.min(100,g.hp+30);g.packed=true;ev.push('pack');}
 if(g.cargo&&same(x,y,job.drop)){
   g.delivered.push({name:job.name,hp:g.hp,time:g.time});g.cargo=false;g.packed=false;g.index++;g.hp=100;ev.push('drop');
   if(g.index===g.s.orders.length){g.finished=true;ev.push('clear');}
   else if(same(x,y,active(g).pick)){g.cargo=true;ev.push('pickup');}
 }
 return ev;
}
function result(g){
 const mean=g.delivered.length?Math.round(g.delivered.reduce((a,d)=>a+d.hp,0)/g.delivered.length):0;
 const left=Math.max(0,g.s.time-g.time);
 const points=g.finished?mean*10+Math.round(left*18):0;
 const stars=!g.finished?0:mean>=94&&left>=g.s.time*.29?3:mean>=75?2:1;
 return {mean,left,points,stars};
}
function save(prev,g){
 if(!g.finished)return prev;
 const r=result(g);
 return {score:Math.max(prev?.score??0,r.points),stars:Math.max(prev?.stars??0,r.stars),time:Math.min(prev?.time??Infinity,g.time)};
}
const api={W,H,DT,DIR,key,shifts,chapters,open,vans,road,make,active,tick,result,save};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Courier=api;
})(globalThis);
