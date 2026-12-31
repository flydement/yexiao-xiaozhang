// 无头自动游玩脚本: node sim.js [seed]
const G=require('./game.js');
function play(seed,verbose){
 const s=G.newGame(seed);
 const log=(...a)=>verbose&&console.log(...a);
 G.hire(s,'zhou','fixed');G.hire(s,'lin','fixed');G.hire(s,'mo','fixed');G.hire(s,'liu','share');
 const r=[];
 r.push(G.openClass(s,{courseId:'bdj',teacherId:'zhou',room:'A',slot:'Tue',start:1,price:399,cap:20}));
 r.push(G.openClass(s,{courseId:'cal',teacherId:'lin',room:'B',slot:'SatAM',start:1,price:499,cap:12}));
 r.push(G.openClass(s,{courseId:'gui',teacherId:'mo',room:'A',slot:'Fri',start:1,price:699,cap:10}));
 r.push(G.openClass(s,{courseId:'photo',teacherId:'liu',room:'B',slot:'SunPM',start:1,price:599,cap:12}));
 log(r.map(x=>x.msg));
 G.sendNewsletter(s,2);G.buyPoster(s);
 G.runTrial(s,'bdj','zhou');
 let guard=0;
 while(s.phase!=='summary'&&guard++<400){
  let ev;
  while((ev=G.currentEvent(s))){ if(ev.id==='summary')break; log('  EVT',s.week,ev.title,'->',ev.opts[0]); G.resolve(s,ev.id==='exhibit'?1:0);}
  if(s.phase==='summary')break;
  if(s.week<=8){G.sendNewsletter(s,s.week%4);}
  if(s.week>=11)G.openEarlyBird(s);
  if(s.week===1) G.runTrial(s,'cal','lin');
  G.advanceWeek(s);
  log('W',s.week,'cash',Math.round(s.cash),'rep',s.rep.toFixed(1),JSON.stringify(G.stats(s)));
 }
 return s;
}
if(require.main===module){
 const s=play(+process.argv[2]||7,true);
 const ev=G.currentEvent(s);console.log(ev.text.replace(/<[^>]+>/g,' '));
 G.resolve(s,0);console.log('sem2 week',s.week,s.phase,'students',s.students.length,'intent',s.students.filter(x=>x.renewNext).length);
 // 存档往返
 const s2=G.deserialize(G.serialize(s));console.log('roundtrip ok',s2.sem===s.sem);
 for(let seed=1;seed<=30;seed++){const t=play(seed);const m=t.summary;console.log(seed,m.grade,m.total,'cash',Math.round(t.cash),'enrolled',m.enrolledNow,m.end,t.classes.map(c=>c.status[0]+(c.finalCount??c.students.length)).join(','));}
}
module.exports={play};
