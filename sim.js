// 无头自动游玩/平衡脚本: node sim.js [seed]   (多种子多策略统计)
const G=require('./game.js');
const ALL=G.TEACHER_IDS;
function runWeeks(s,strategy,verbose){
 let guard=0;
 while(s.phase!=='summary'&&guard++<400){
  let ev;
  while((ev=G.currentEvent(s))){ if(ev.id==='summary')break; if(verbose)console.log('  EVT',s.week,ev.title); G.resolve(s,ev.id==='exhibit'?(s.cash>3000?2:1):0);}
  if(s.phase==='summary')break;
  if(strategy!=='lazy'){
   if(s.week<=8)G.sendNewsletter(s,s.week%4);
   if(s.week>=11)G.openEarlyBird(s);
   if(s.week===1&&strategy==='basic')G.runTrial(s,'cal','lin');
   if(strategy==='rich'){
    if(s.week%3===0)G.holdCharity(s);
    if(s.week>=2&&s.week<=4){ // 助教
      for(const tid of ALL){ if(G.taCandidates(s,tid).length&&s.tas.length<2)G.recruitTA(s,G.taCandidates(s,tid)[0].id,tid);} }
    // 调课:低满班且开班前的班,尝试挪到推荐时段
    if(s.week>=1&&s.week<=3)s.classes.filter(c=>c.status==='recruit'&&c.students.length<COURSE_MIN(c)).slice(0,1).forEach(c=>{ for(const sl of G.SLOTS){ if(G.moveClass(s,c.id,sl.id,c.room).ok)break; } });
   }
  }
  G.advanceWeek(s);
 }
}
const COURSE_MIN=c=>G.COURSES[c.courseId].min;
function play(seed,strategy,verbose){
 strategy=strategy||'basic';
 const s=G.newGame(seed);
 if(strategy==='lazy'){
  G.hire(s,'zhou','fixed');
  G.openClass(s,{courseId:'bdj',teacherId:'zhou',room:'A',slot:'Tue',start:1,price:399,cap:20});
  runWeeks(s,strategy,verbose);return s;
 }
 if(strategy==='basic'){
  G.hire(s,'zhou','fixed');G.hire(s,'lin','fixed');G.hire(s,'mo','fixed');G.hire(s,'liu','share');
  G.openClass(s,{courseId:'bdj',teacherId:'zhou',room:'A',slot:'Tue',start:1,price:399,cap:20});
  G.openClass(s,{courseId:'cal',teacherId:'lin',room:'B',slot:'SatAM',start:1,price:499,cap:12});
  G.openClass(s,{courseId:'gui',teacherId:'mo',room:'A',slot:'Fri',start:1,price:699,cap:10});
  G.openClass(s,{courseId:'photo',teacherId:'liu',room:'B',slot:'SunPM',start:1,price:599,cap:12});
  G.sendNewsletter(s,2);G.buyPoster(s);G.runTrial(s,'bdj','zhou');
 } else { // rich:全用自动推荐排课,聘用多位老师
  ['zhou','lin','mo','liu','qin','tong','yu'].forEach(t=>G.hire(s,t,'fixed'));
  G.buyPoster(s);G.sendNewsletter(s,0);
  for(let i=0;i<6;i++){const r=G.recommend(s,1)[0];if(!r)break;G.openClass(s,r.p);}
  G.runTrial(s,'bdj','zhou');
 }
 runWeeks(s,strategy,verbose);
 return s;
}
function summarize(strategy,seeds){
 const rows=[];const grades={};const T={};
 for(let seed=1;seed<=seeds;seed++){const t=play(seed,strategy);const m=t.summary;rows.push({seed,g:m.grade,total:m.total,cash:Math.round(t.cash),n:m.enrolledNow,end:m.end,run:t.classes.filter(c=>c.status==='running').length});grades[m.grade]=(grades[m.grade]||0)+1;T[m.end]=(T[m.end]||0)+1;}
 const a=k=>Math.round(rows.reduce((x,r)=>x+r[k],0)/rows.length);
 console.log(`[${strategy}] 评级分布`,JSON.stringify(grades),'平均分',a('total'),'平均现金',a('cash'),'平均学员',a('n'),'结局',JSON.stringify(T),'学期末仍在上课的班',rows.reduce((x,r)=>x+r.run,0));
 return rows;
}
if(require.main===module){
 const s=play(+process.argv[2]||7,'basic',true);
 const ev=G.currentEvent(s);console.log(ev.text.replace(/<[^>]+>/g,' '));
 G.resolve(s,0);console.log('sem2 week',s.week,s.phase,'students',s.students.length);
 const s2=G.deserialize(G.serialize(s));console.log('roundtrip ok',s2.sem===s.sem,'v',s2.v);
 ['lazy','basic','rich'].forEach(st=>summarize(st,40));
}
module.exports={play,summarize};
