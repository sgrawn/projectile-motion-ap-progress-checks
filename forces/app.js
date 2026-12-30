{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app');
const LV=['Easy','Medium','Hard','Ultra'],KEY='forces1',SKILLS=DAYS,PACE=[45,75,120,180],HINT=Object.fromEntries(BANK.map(b=>[b.id,b.h])),DRILL=Object.fromEntries(BANK.filter(b=>b.d!='draw').map(b=>[b.id,b.d])),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// a_{bc} and a_b become subscripts, a^2 and a^{..} superscripts
const fmt=s=>s.replace(/(<\/i>)?_(?:\{([^}]+)\}|(\w))/g,(m,i,a,b)=>(i||'')+`<sub>${a||b}</sub>`).replace(/\^(?:\{([^}]+)\}|(\d))/g,(m,a,b)=>`<sup>${a||b}</sup>`);
const SRC='https://github.com/sgrawn/projectile-motion-ap-progress-checks/blob/main/README.md';
let S={ses:null,hist:{},name:''};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const byId=Object.fromEntries(BANK.map(b=>[b.id,b])),skill=id=>SKILLS.find(s=>s.id==id);
const clock=s=>{s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},every=f=>{const i=setInterval(()=>{if(!document.hidden)f()},1000);live.push(()=>clearInterval(i))};
let live=[];const stopAll=()=>{live.forEach(f=>f());live=[]};

const watch=(el,f)=>{let w=0;const ro=new ResizeObserver(()=>{if(el.clientWidth!=w){w=el.clientWidth;f()}});ro.observe(el);live.push(()=>ro.disconnect())};
function animate(T,step,end){let id,t0;const D=still?1:Math.min(3200,Math.max(1400,T*900));const f=n=>{t0??=n;const u=Math.min(1,(n-t0)/D);step(u*T);if(u<1)id=requestAnimationFrame(f);else end&&end()};id=requestAnimationFrame(f);const s=()=>cancelAnimationFrame(id);live.push(s);return s}

/* ---------- course pages ---------- */
const list=(s,l)=>BANK.filter(b=>b.s==s&&(l==null||b.l==l)),ball=b=>`<i class="${S.hist[b.id]==null?'':S.hist[b.id]?S.slow?.[b.id]?'r s':'r':'w'}"></i>`,right1=a=>a.filter(b=>S.hist[b.id]).length;
const crumbArt=()=>`<svg viewBox="0 0 820 240" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path d="M0 232H820M330 232L760 40V232" stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none"/><rect x="-44" y="-28" width="88" height="56" transform="translate(560,107) rotate(-24)" fill="none" stroke="#fff" stroke-width="2.5"/><g stroke-width="5" stroke-linecap="round"><path d="M560 107V206" stroke="#d8324c"/><path d="M560 107L520 17" stroke="#fff"/><path d="M560 107L632 75" stroke="#fff" stroke-opacity=".6"/></g><path d="M550 200h20l-10 20z" fill="#d8324c"/><path d="M511 22L515 5L529 15z" fill="#fff"/><path d="M628 67L646 69L635 83z" fill="#fff" fill-opacity=".6"/></svg>`;
const tried=q=>q.filter(b=>S.hist[b.id]!=null),todo=(s,l)=>list(s,l).filter(b=>S.hist[b.id]==null),ids=q=>q.map(b=>b.id);
const mins=(s,ls)=>{const t=ls.reduce((n,l)=>n+list(s,l).length*PACE[l],0)/60;return Math.max(5,Math.round(t*1.5/5)*5)};
// a hard Medium set means Easy is worth doing first
const shaky=s=>{const m=tried(list(s,1));return m.length>=2&&m.filter(b=>!S.hist[b.id]).length*2>=m.length&&todo(s,0).length};
const dayDone=s=>!todo(s,1).length&&!todo(s,2).length;
// what to study next: finish an open set, then today's Medium, Easy only if Medium went badly, Hard, next day; Ultra last
function plan(){
 if(S.ses&&!S.ses.done&&S.ses.ids.every(i=>byId[i])){const n=S.ses.ids.filter(i=>has(byId[i],S.ses.a[i])).length;if(n<S.ses.ids.length||S.ses.m=='c')return{t:'Pick up where you left off',d:`${n} of ${S.ses.ids.length} questions answered in your current set.`,b:'Resume',f:()=>go('check')}}
 const any=Object.keys(S.hist).length,set=(s,i,l,d)=>({t:`Day ${i+1}: ${s.n}, ${LV[l]}`,d,b:any?'Continue':'Begin Day 1',f:()=>start(ids(todo(s.id,l)),'p')});
 for(const [i,s] of SKILLS.entries()){
  if(shaky(s.id))return set(s,i,0,'Medium gave you trouble, so build up with the Easy set. Then go back to what you missed.');
  if(todo(s.id,1).length)return set(s,i,1,s.d);
  const w=list(s.id).filter(b=>S.hist[b.id]===0);
  if(w.length>=2)return{t:`Day ${i+1}: fix ${w.length} you missed`,d:'Going back to a mistake is the quickest way to improve.',b:'Retry them',f:()=>start(ids(w),'p')};
  if(todo(s.id,2).length)return set(s,i,2,'You are ready for longer problems with two or more steps.')}
 if(!S.review)return{t:'Day 8: Mixed review',d:'Every topic, mixed together and timed. This is the closest thing to a real test.',b:'Start the review',f:full};
 const w=BANK.filter(b=>S.hist[b.id]===0);if(w.length)return{t:`Fix ${w.length==1?'your last mistake':`the ${w.length} left`}`,d:'Clear these up before you move on.',b:'Retry',f:()=>start(ids(w),'p')};
 const u=BANK.filter(b=>b.l==3&&S.hist[b.id]==null);if(u.length)return{t:'Ultra problems',d:'You have covered the whole course. These ask for one extra idea each.',b:'Try them',f:()=>start(ids(u),'p')};
 return{t:'You have covered the course',d:'Take another mixed review to keep it fresh.',b:'Start a review',f:full}}
const full=()=>{const p=[];SKILLS.forEach(s=>{for(const l of [1,2]){const o=list(s.id,l),fresh=o.filter(b=>!S.hist[b.id]),c=fresh.length&&Math.random()<.6?fresh:o;p.push(c[Math.random()*c.length|0].id)}});for(let i=p.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}start(p,'c')};
const pct=s=>{const q=list(s).filter(b=>b.l<3);return Math.round(q.filter(b=>S.hist[b.id]).length/q.length*100)};
const side=cur=>`<nav class="side" aria-label="Course"><a href="#home" ${cur=='home'?'aria-current="page"':''}>Course home</a>${SKILLS.map((s,i)=>`<a href="#unit-${s.id}" ${cur==s.id?'aria-current="page"':''}><span>Day ${i+1}: ${s.n}</span><small>${pct(s.id)?pct(s.id)+'%':''}</small></a>`).join('')}<a href="#review" ${cur=='review'?'aria-current="page"':''}>Day 8: Mixed review</a><a href="#drill" ${cur=='drill'?'aria-current="page"':''}>Spot the first step</a><a href="#build" ${cur=='build'?'aria-current="page"':''}>Build a problem set</a><a href="../">Projectile motion course</a><a href="${SRC}#sources-and-credits" target="_blank" rel="noopener">Sources</a></nav>`;
const banner=(t,m)=>`<div class="banner">${crumbArt()}<div class="in"><p>${m.map(x=>`<span>${x}</span>`).join('')}</p><h1>${t}</h1></div></div>`;
const levels=s=>LV.map((l,i)=>`<button class="lv" data-s="${s.id}" data-l="${i}" aria-label="${s.n}, ${l} problem set, aim for ${clock(PACE[i])} each">${l}<small>${clock(PACE[i])} each</small><span class="balls">${list(s.id,i).map(ball).join('')}</span></button>`).join('');
const bindLv=()=>$$('.lv').forEach(b=>b.onclick=()=>start(list(b.dataset.s,b.dataset.l).map(q=>q.id),'p'));
const KEYT='<p class="key"><span><span class="balls"><i></i></span>not tried</span><span><span class="balls"><i class="r"></i></span>right, on time</span><span><span class="balls"><i class="r s"></i></span>right, but slow</span><span><span class="balls"><i class="w"></i></span>wrong</span></p>';
function home(){
 stopAll();const n=plan(),done=right1(BANK),nd=SKILLS.findIndex(s=>!dayDone(s.id));
 app.innerHTML=banner('Forces',['Physics','Dynamics','One topic a day'])+`<div class="in cols">${side('home')}<div>
 <section><h2 id="hi"></h2><p class="lead">Learn to look at any situation, name the forces and predict what happens. Each day covers one topic: read a short idea, work the Medium set, then the Hard set. Go back to Easy only if Medium feels too hard.</p><div class="next"><div><h3>${n.t}</h3><p>${n.d}</p></div><button class="btn main" id="go">${n.b}</button></div></section>
 <section><h2>Your days</h2>${KEYT}<div class="map">${SKILLS.map((s,i)=>`<div class="row ${i==nd?'now':''}"><div><a href="#unit-${s.id}">Day ${i+1}: ${s.n}</a><small class="dm">${dayDone(s.id)?'Done':`about ${mins(s.id,[1,2])} minutes`}</small></div>${levels(s)}</div>`).join('')}<div class="row rv"><div><a href="#review">Day 8: Mixed review</a><small class="dm">about 25 minutes</small></div><button class="btn" id="full">Start the review</button></div></div></section>
 <section><h2>Warm up in three minutes</h2><p class="lead">Do you find yourself staring at a problem? This drill trains one thing: spotting the idea that opens it. There is nothing to calculate. It is a good way to begin each day.</p><div class="act"><a class="btn" href="#drill">Spot the first step</a></div></section>
 <section><h2>Try a ramp</h2><p class="lead">Change the angle and the friction. Watch the forces, and find the angle where the block starts to slide.</p><div class="stage" id="hs" style="margin-top:12px"></div><div class="ctl"><label>Angle <output id="hao"></output><input type="range" id="ha" min="0" max="50" value="20"></label><label>Static friction coefficient <output id="hvo"></output><input type="range" id="hv" min="0" max="1" step=".05" value=".5"></label></div><p class="read" id="hr" role="status"></p></section></div>
 <aside class="info"><h2>Course info</h2><h3>Your progress</h3><p>${done?Math.round(done/BANK.length*100)+'% complete':'Not started yet'}</p><h3><label for="nm0">Your name</label></h3><input id="nm0" maxlength="30" autocomplete="given-name" placeholder="Stays on this laptop"><h3>Before you start</h3><p>You should know velocity, acceleration, and how to split an arrow into parts with sine and cosine.</p><h3>On a question page</h3><p><kbd>A</kbd> to <kbd>D</kbd> choose an answer<br><kbd>H</kbd> show the first step<br><kbd>Enter</kbd> check, then next<br><kbd>←</kbd> <kbd>→</kbd> move between questions<br><kbd>R</kbd> replay the motion</p>${Object.keys(S.hist).length?'<p style="margin-top:18px"><button class="btn" id="clr">Clear my progress</button></p>':''}</aside></div>`;
 const hi=()=>$('#hi').textContent=S.name?(Object.keys(S.hist).length?'Welcome back, ':'Welcome, ')+S.name:'Course description';hi();$('#nm0').value=S.name||'';$('#nm0').oninput=e=>{S.name=e.target.value.trim();save();hi()};
 $('#go').onclick=n.f;$('#full').onclick=full;bindLv();
 const hs=$('#hs'),dh=()=>{const a=+$('#ha').value,m=+$('#hv').value;$('#hao').textContent=a+'°';$('#hvo').textContent=m.toFixed(2);const sl=Math.tan(a*DEG)>m+1e-9,f=sl?m*cs(a):sn(a);
  draw(hs,{sc:'ramp',p:{th:Math.max(a,.01),al:a?a+'°':'',f:.5,L:400,maxY:200},fl:64,F:[[0,-90,1,'mg'],[0,90+a,cs(a),'F_N'],...(f>.01?[[0,a,f,'f']]:[])]},{reveal:1});
  $('#hr').innerHTML=sl?`<b>It slides.</b> Gravity pulls it along the ramp with ${sn(a).toFixed(2)} of its weight. Friction can hold back only ${(m*cs(a)).toFixed(2)}.`:`<b>It stays.</b> Friction needs to be ${sn(a).toFixed(2)} of its weight, and it can go up to ${(m*cs(a)).toFixed(2)}.`};
 watch(hs,dh);$('#ha').oninput=$('#hv').oninput=dh;
 if($('#clr'))$('#clr').onclick=e=>{if(e.target.dataset.y){S.hist={};S.slow={};S.ses=null;S.drill=[];S.review=0;save();home()}else{e.target.dataset.y=1;e.target.textContent='Click again to clear'}};
}
function unit(id){
 stopAll();const s=skill(id);if(!s)return home();const i=SKILLS.indexOf(s),q=list(id),nx=SKILLS[i+1];
 const step=(l,t,d)=>{const left=todo(id,l),all=list(id,l),ok=right1(all)==all.length;return`<li><div><b>${t}</b><span>${d}</span></div>${ok?'<span class="ok">Done</span>':`<button class="btn ${l==1||(l==2&&!todo(id,1).length)?'main':''}" data-go="${l}">${left.length&&left.length<all.length?'Continue':left.length?'Start':'Retry missed'}</button>`}</li>`};
 app.innerHTML=banner(s.n,['Forces','Day '+(i+1)])+`<div class="in cols two">${side(id)}<div><section><h2>The idea</h2><p class="lead">${fmt(s.idea)}</p><div class="facts"><div><h3>What you will use</h3><p>${fmt(s.eq)}</p></div><div><h3>Common mistake</h3><p>${fmt(s.trap)}</p></div></div></section>
 <section><h2>Plan for today</h2><ol class="steps">${step(1,'Medium set',`about ${mins(id,[1])} minutes, ${clock(PACE[1])} each`)}${step(2,'Hard set',`about ${mins(id,[2])} minutes, ${clock(PACE[2])} each`)}${step(0,'Easy set','only if Medium feels too hard')}${step(3,'Ultra','extra, when the rest is comfortable')}</ol></section>
 <section><h2>All problems for this day</h2>${KEYT}<table><thead><tr><th>Level</th><th>Problem</th><th>Status</th></tr></thead><tbody>${[...q].sort((a,b)=>a.l-b.l).map(b=>`<tr><td>${LV[b.l]}</td><td><button data-q="${b.id}">${fmt(b.q)}</button></td><td><span class="balls">${ball(b)}</span> ${S.hist[b.id]==null?'Not tried':S.hist[b.id]?S.slow?.[b.id]?'Right, slow':'Right':'Missed'}</td></tr>`).join('')}</tbody></table><div class="act">${nx?`<a href="#unit-${nx.id}">Next: Day ${i+2}, ${nx.n}</a>`:'<a href="#review">Next: Day 8, Mixed review</a>'}</div></section></div></div>`;
 $$('[data-go]').forEach(b=>b.onclick=()=>{const l=+b.dataset.go,t=todo(id,l);start(ids(t.length?t:list(id,l).filter(b=>!S.hist[b.id])),'p')});$$('[data-q]').forEach(b=>b.onclick=()=>start([b.dataset.q],'p'));
}
function review(){
 stopAll();const weak=SKILLS.filter(s=>list(s.id).some(b=>S.hist[b.id]===0)),nt=SKILLS.filter(s=>!tried(list(s.id)).length);
 app.innerHTML=banner('Mixed review',['Forces','Day 8'])+`<div class="in cols two">${side('review')}<div><section><h2>How it works</h2><p class="lead">On a test, nobody tells you which topic a problem belongs to. This set mixes Medium and Hard problems from every day, in random order. There are no hints. You see your score, your pace and what to study next at the end.</p><div class="act"><button class="btn main" id="full">Start the review</button></div>${nt.length?`<p class="lead" style="margin-top:14px">You have not tried ${nt.length==SKILLS.length?'any of the days':nt.map(s=>s.n.toLowerCase()).join(', ').replace(/newton/g,'Newton')} yet. The review works best after them.</p>`:''}</section>${weak.length?`<section><h2>Look at these first</h2><table><thead><tr><th>Day</th><th>Watch out for</th></tr></thead><tbody>${weak.map(s=>`<tr><td class="wr"><a href="#unit-${s.id}">${s.n}</a></td><td class="wr">${fmt(s.trap)}</td></tr>`).join('')}</tbody></table></section>`:''}<section><h2>If you run short of time</h2><ol class="lead"><li>Draw the forces first. It takes ten seconds and usually shows the way in.</li><li>If you pass the target time, pick your best guess, flag it and move on.</li><li>Come back to flagged questions at the end.</li></ol></section></div></div>`;
 $('#full').onclick=full;
}
function build(){
 stopAll();app.innerHTML=banner('Build a Problem Set',['Forces','Your own mix'])+`<div class="in cols two">${side('build')}<form id="bf"><h2>Choose what goes in it</h2><fieldset><legend>Days</legend><div class="chips">${SKILLS.map(s=>`<label><input type="checkbox" id="s-${s.id}" name="s" value="${s.id}" checked>${s.n}</label>`).join('')}</div></fieldset><fieldset><legend>Levels</legend><div class="chips">${LV.map((l,i)=>`<label><input type="checkbox" id="l-${i}" name="l" value="${i}" ${i<3?'checked':''}>${l}</label>`).join('')}</div></fieldset><fieldset><legend>When to show answers</legend><div class="chips"><label><input type="radio" id="m-p" name="m" value="p" checked>After each question</label><label><input type="radio" id="m-c" name="m" value="c">At the end, like a progress check</label></div></fieldset><div class="act"><button class="btn main" id="bgo">Start</button><span id="bn" role="status"></span></div></form></div>`;
 const f=$('#bf'),sel=()=>{const d=new FormData(f),s=d.getAll('s'),l=d.getAll('l');return BANK.filter(b=>s.includes(b.s)&&l.includes(''+b.l)).map(b=>b.id)},cn=()=>{const n=sel().length;$('#bn').textContent=n?'':'Choose at least one day and one level.';$('#bgo').disabled=!n};f.onchange=cn;cn();
 f.onsubmit=e=>{e.preventDefault();start(sel(),new FormData(f).get('m'))};
}
/* ---------- first-step drill ---------- */
function drill(){
 stopAll();const past=S.drill||[],lp=past[past.length-1];
 app.innerHTML=banner('Spot the First Step',['Forces','For when you get stuck starting'])+`<div class="in cols two">${side('drill')}<div><section><h2>How it works</h2><p class="lead">You see a problem and choose the idea that opens it. There is nothing to calculate. Aim to choose within 20 seconds, even if you are not certain. A quick wrong guess teaches you more than a long stare.</p><div class="act"><button class="btn main" id="dg">Start the drill</button>${lp?`<span>Last time: ${lp.r} of ${lp.n} right, ${lp.t} seconds each</span>`:''}</div></section>
 <section><h2>The seven ideas</h2><p class="lead">Most problems open with one of these. When you are stuck, run down the list instead of staring at the page.</p><table><thead><tr><th>What you notice</th><th>The idea</th><th>First move</th></tr></thead><tbody>${IDEAS.map(m=>`<tr><td class="wr">${m.see}</td><td><b>${m.n}</b></td><td class="wr">${fmt(m.go)}</td></tr>`).join('')}</tbody></table></section>
 <section><h2>A routine for every problem</h2><ol class="lead"><li>Say what the question asks for: a force, an acceleration, a coefficient or a direction.</li><li>Pick one object, or one group that moves together. Draw it as a dot.</li><li>Draw gravity. Then go around the object and add one arrow for each thing that touches it.</li><li>Is it accelerating? If not, the arrows cancel. If it is, the leftover equals ma.</li><li>Write one equation, even if you cannot see the end yet.</li></ol></section></div></div>`;
 $('#dg').onclick=()=>{const by={};Object.keys(DRILL).sort(()=>Math.random()-.5).forEach(i=>(by[DRILL[i]]??=[]).push(i));const c=[];while(c.length<10)for(const k of Object.keys(by).sort(()=>Math.random()-.5))if(c.length<10&&by[k].length)c.push(by[k].pop());drillQ({ids:c,i:0,r:[]})};
}
function drillQ(d){
 stopAll();if(d.i==d.ids.length)return drillEnd(d);const b=byId[d.ids[d.i]],key=IDEAS.findIndex(m=>m.k==DRILL[b.id]);let t=0,done=false;const t0=performance.now();
 app.innerHTML=`<div class="in"><div class="bar"><span class="crumb"><a href="#drill" id="dq">Spot the first step</a> / Problem ${d.i+1} of ${d.ids.length}</span></div><div class="qa"><div><div class="stage" id="st"></div><div class="tbar"><i id="tb"></i></div></div><div><p class="q">${fmt(b.q)}</p><p class="meta" id="dh">Which idea opens this problem?</p>${IDEAS.map((m,i)=>`<div class="opt"><button data-m="${i}"><b class="l">${i+1}</b><span>${m.n}</span></button></div>`).join('')}<div id="df" role="status"></div></div></div></div>`;
 $('#dq').onclick=e=>{e.preventDefault();drill()};
 const st=$('#st'),s={reveal:false,pick:null,t:null};if(b.type=='aim')s.aim=b.start;watch(st,()=>draw(st,b.fig,s,b));
 const bar=()=>{$('#tb').style.width=Math.min(100,t*5)+'%'};bar();every(()=>{if(done)return;t++;bar();if(t==20)$('#dh').innerHTML='<b>Time to choose.</b> Go with your best guess.'});
 $$('[data-m]').forEach(x=>x.onclick=()=>{if(done)return;done=true;const i=+x.dataset.m,ok=i==key,sec=Math.max(1,Math.round(Math.max(t,Math.min((performance.now()-t0)/1000,t+1))));d.r.push({id:b.id,ok,sec});
  $$('[data-m]').forEach(y=>{y.disabled=true;const j=+y.dataset.m;if(j==key)y.parentNode.classList.add('r');else if(j==i)y.parentNode.classList.add('w')});$('#dh').textContent='Which idea opens this problem?';
  $('#df').innerHTML=`<p class="res ${ok?'r':'w'}">${ok?'Yes':'Not this one'}, in ${sec} second${sec==1?'':'s'}</p><p>${fmt(HINT[b.id][0])}</p><div class="act"><button class="btn main" id="dn">${d.i+1<d.ids.length?'Next problem':'See how you did'}</button></div>`;
  $('#dn').onclick=()=>{d.i++;drillQ(d);scrollTo(0,0)};$('#df').scrollIntoView({block:'nearest'})});
}
function drillEnd(d){
 const n=d.r.length,r=d.r.filter(x=>x.ok).length,t=Math.round(d.r.reduce((s,x)=>s+x.sec,0)/n),past=S.drill||[],lp=past[past.length-1];S.drill=[...past,{r,n,t}].slice(-20);save();
 const miss=[...new Set(d.r.filter(x=>!x.ok).map(x=>DRILL[x.id]))].map(k=>IDEAS.find(m=>m.k==k));
 app.innerHTML=`<div class="in cols two" style="padding-top:28px">${side('drill')}<div><section><h1>${r} of ${n} right, ${t} seconds each</h1><p class="lead">${lp?(t<lp.t?`That is ${lp.t-t} seconds faster than last time.`:t==lp.t?'The same speed as last time.':`Last time you took ${lp.t} seconds each.`)+' ':''}${t<=20?'You are starting inside the 20-second target.':'Aim for 20 seconds next time, even if you have to guess.'}</p><div class="act"><button class="btn main" id="ds">Now solve these problems</button><a class="btn" href="#drill" id="da">Back to the drill</a></div></section>${miss.length?`<section><h2>Ideas to look at again</h2><table><thead><tr><th>What you notice</th><th>The idea</th><th>First move</th></tr></thead><tbody>${miss.map(m=>`<tr><td class="wr">${m.see}</td><td><b>${m.n}</b></td><td class="wr">${fmt(m.go)}</td></tr>`).join('')}</tbody></table></section>`:''}</div></div>`;
 $('#ds').onclick=()=>start(d.ids,'p');$('#da').onclick=e=>{e.preventDefault();drill()};
}
const start=(ids,m)=>{S.ses={ids,m,i:0,a:{},done:false};save();go('check')};
const go=h=>{if(location.hash=='#'+h)route();else location.hash=h};

/* ---------- check ---------- */
const has=(b,a)=>!!a&&(b.type=='num'?a.v!=null&&a.v!==''&&isFinite(parse(a.v)):b.type=='fbd'?!!a.v?.length:a.v!=null);
const parse=s=>{const m=String(s).replace(/,/g,'').replace(/×\s*10\^?/,'e').trim();return m===''?NaN:Number(m)};
function right(b,a){if(!has(b,a))return false;const v=a.v;
 if(b.type=='mcq'||b.type=='spot')return v===b.k;
 if(b.type=='num'){const n=parse(v);return Math.abs(n-b.k)<=(b.abs||Math.abs(b.k)*(b.rel||.03))}
 if(b.type=='aim')return Math.abs(v-b.k)<=b.tol+1e-9;
 return v.length==b.k.length&&b.k.every(i=>v.includes(i))}
const over=(b,a)=>(a?.t||0)>PACE[b.l],mark=(b,a)=>{S.hist[b.id]=right(b,a)?1:0;(S.slow??={})[b.id]=over(b,a)?1:0};
const shown=(q,b)=>q.done||(q.m=='p'&&q.a[b.id]?.sub);
const keyText=b=>b.type=='mcq'?'Choice '+'ABCD'[b.k]:b.type=='spot'?'Arrow '+b.k:`${+b.k.toPrecision(3)} ${b.u}`.trim();
const prompt={spot:'Click an arrow on the diagram.',fbd:'Choose every force that belongs. Each one appears on the diagram.',aim:'',num:'',mcq:''};
function check(){
 stopAll();const q=S.ses;if(!q)return home();const b=byId[q.ids[q.i]],a=q.a[b.id]??={},rv=shown(q,b),ok=rv&&right(b,a),n=q.ids.length;
 app.innerHTML=`<div class="in"><div class="bar"><span class="crumb"><a href="#home">Course home</a> / <a href="#unit-${b.s}">Day ${SKILLS.indexOf(skill(b.s))+1}: ${skill(b.s).n}</a> / ${LV[b.l]}</span><div class="dots" role="group" aria-label="Questions">${q.ids.map((id,i)=>{const x=byId[id],r=shown(q,x);return`<button data-i="${i}" ${i==q.i?'aria-current="true"':''} aria-label="Question ${i+1}${r?right(x,q.a[id])?over(x,q.a[id])?', right but slow':', right':', wrong':has(x,q.a[id])?', answered':''}${q.a[id]?.flag?', flagged':''}" class="${r?right(x,q.a[id])?over(x,q.a[id])?'r s':'r':'w':has(x,q.a[id])?'a':''} ${q.a[id]?.flag?'f':''}">${i+1}</button>`}).join('')}</div></div>
 <div class="qa"><div><div class="stage" id="st"></div><div id="ctl"></div><p class="src"><a href="${SRC}#${b.id}" target="_blank" rel="noopener">View source</a>. Diagram drawn from the values in the source. Reworded for this course.${b.fig.cap&&(rv||/Seen|Sag/.test(b.fig.cap))?' '+b.fig.cap:''}</p></div>
 <div><p class="q">${fmt(b.q)}</p>${rv?'':`<div class="pace"><span id="ck"></span><button id="ckb" type="button"></button></div><div id="help" role="status"></div>`}<div id="ans"></div><div class="act" id="act"></div><div id="fb" aria-live="polite"></div><p class="keys">${/mcq|fbd/.test(b.type)&&!rv?`<kbd>A</kbd> to <kbd>${b.type=='fbd'?'ABCDEF'[b.f.length-1]:'D'}</kbd> choose, `:''}${q.m=='p'&&!rv?'<kbd>H</kbd> first step, ':''}<kbd>Enter</kbd> ${rv||q.m=='c'?'next':'check'}, <kbd>←</kbd> <kbd>→</kbd> move between questions${rv?', <kbd>R</kbd> replay':''}</p></div></div></div>`;
 const st=$('#st'),state={reveal:rv,pick:a.v,t:null};if(b.type=='aim')state.aim=a.v??(rv?b.k:b.start);const runOf=()=>typeof b.fig.run=='function'?b.fig.run(state.aim):b.fig.run;if(rv)state.run=runOf();
 const paint=()=>draw(st,b.fig,state,b);watch(st,paint);
 const set=v=>{a.v=v;a.f??=a.t||0;save();sync()};
 if(!rv){const T=PACE[b.l],prac=q.m=='p';a.t||=0;
  const tick=()=>{$('#ck').textContent=S.noclock?'':`${clock(a.t)}, aim for about ${clock(T)}`;$('#ck').className=S.noclock?'':a.t>T?'late':'fine';$('#ckb').textContent=S.noclock?'Show the clock':'Hide'};
  const help=()=>{const n=a.h||0,el=$('#help'),late=!prac&&a.t>T,stuck=a.t>=30&&a.f==null;
   const m=prac?(!n?`<p>${stuck?'<b>Been looking for a while?</b> You do not need the whole solution yet. Take one step.':'Not sure how to begin?'}</p><button class="btn ${stuck?'main':''}" id="h1">Show me the first step</button>`:`<p><b>First step:</b> ${fmt(HINT[b.id][0])}</p>${n>1?`<p><b>Set it up:</b> ${fmt(HINT[b.id][1])}</p>`:'<button class="btn" id="h1">Show me the setup</button>'}`):late?'<p><b>Past the pace for this one.</b> Pick your best guess, flag it, and come back if there is time.</p>':stuck?'<p><b>Start moving:</b> draw the object as a dot, add gravity, then one arrow for each thing that touches it.</p>':'';
   if(el._m!==m){el._m=m;el.innerHTML=m;el.className=m?(stuck||late?'help on':'help'):'';const h=$('#h1');if(h)h.onclick=()=>{a.h=n+1;a.f??=a.t;save();help()}}};
  $('#ckb').onclick=()=>{S.noclock=!S.noclock;save();tick()};tick();help();
  every(()=>{a.t++;tick();help();if(a.t%5==0)save()})}
 const ans=$('#ans');
 if(b.type=='mcq')ans.innerHTML=b.c.map((c,i)=>`<div class="opt ${a.out?.includes(i)&&!rv?'out':''} ${rv?i==b.k?'r':i===a.v?'w':'':''}"><button data-c="${i}" aria-pressed="${a.v===i}" ${rv?'disabled':''}><b class="l">${'ABCD'[i]}</b>${typeof c[0]=='string'?`<span>${fmt(c[0])}</span>`:''}</button>${rv?'':`<button class="x" data-x="${i}" aria-label="Cross out choice ${'ABCD'[i]}">abc</button>`}${rv&&c[1]?`<p>${fmt(c[1])}</p>`:''}</div>`).join('');
 if(b.type=='fbd')ans.innerHTML=(rv?'':`<p class="meta" id="hint">${prompt.fbd}</p>`)+b.f.map((f,i)=>`<div class="opt fb ${rv?b.k.includes(i)?'r':a.v?.includes(i)?'w':'':''}"><button data-f="${i}" aria-pressed="${!!a.v?.includes(i)}" ${rv?'disabled':''}><b class="l">${'ABCDEF'[i]}</b><span>${fmt(f.n)}${rv?`<small>${b.k.includes(i)?a.v?.includes(i)?'Belongs, you had it':'Belongs, you missed it':a.v?.includes(i)?'Does not belong':'Rightly left out'}</small>`:''}</span></button>${rv?`<p>${fmt(f.w)}</p>`:''}</div>`).join('');
 if(b.type=='num'){ans.innerHTML=`<label class="num" for="nm"><span>Answer</span><input id="nm" inputmode="text" autocomplete="off" ${rv?'disabled':''}><span>${fmt(b.u||'(no unit)')}</span></label>`;$('#nm').value=a.v??'';$('#nm').oninput=e=>set(e.target.value);$('#nm').onkeydown=e=>{if(e.key=='Enter'&&has(b,a))(q.m=='p'?submit():move(1))}}
 if(prompt[b.type]&&!rv&&b.type!='fbd')ans.innerHTML=`<p class="meta" id="hint">${prompt[b.type]}</p>`;
 const ctl=$('#ctl');
 if(b.type=='aim'&&!rv){ctl.className='ctl';ctl.innerHTML=`<label>${b.v} <output id="ao"></output><input type="range" id="ai" min="${b.min}" max="${b.max}" step="${b.step}"></label><div class="nudge"><button class="btn" id="am" aria-label="A little less">−</button><button class="btn" id="ap" aria-label="A little more">+</button></div>`;const i=$('#ai');i.value=a.v??b.start;const f=()=>{$('#ao').textContent=i.value+' '+b.u;state.aim=+i.value;paint()};i.oninput=()=>{f();set(+i.value)};$('#am').onclick=()=>{i.stepDown();i.oninput()};$('#ap').onclick=()=>{i.stepUp();i.oninput()};f();ans.innerHTML='<p class="meta">Work it out first. Then set the slider under the diagram. You see what happens when you run it.</p>'}
 if(b.type=='spot'&&!rv){const p=e=>{const g=e.target.closest('.spot');if(!g||(e.key&&e.key!='Enter'&&e.key!=' '))return;e.preventDefault();state.pick=g.dataset.p;set(g.dataset.p);paint();$('#hint').textContent='You chose arrow '+g.dataset.p+'.';if(e.key)$(`[data-p=${g.dataset.p}]`,st).focus()};st.onclick=p;st.onkeydown=p;if(a.v)$('#hint').textContent='You chose arrow '+a.v+'.'}
 $$('[data-f]',ans).forEach(x=>x.onclick=()=>{const i=+x.dataset.f,o=a.v||[];set(o.includes(i)?o.filter(j=>j!=i):[...o,i].sort());x.setAttribute('aria-pressed',a.v.includes(i));state.pick=a.v;paint()});
 $$('[data-c]',ans).forEach(x=>x.onclick=()=>{const i=+x.dataset.c;a.out=(a.out||[]).filter(j=>j!=i);set(i);$$('[data-c]',ans).forEach(y=>{y.setAttribute('aria-pressed',y==x);if(y==x)y.parentNode.classList.remove('out')})});
 $$('[data-x]',ans).forEach(x=>x.onclick=()=>{const i=+x.dataset.x,o=a.out||[];a.out=o.includes(i)?o.filter(j=>j!=i):[...o,i];if(a.v===i){a.v=null;$(`[data-c="${i}"]`).setAttribute('aria-pressed',false)}x.parentNode.classList.toggle('out',a.out.includes(i));save();sync()});
 $$('.dots button').forEach(d=>d.onclick=()=>{q.i=+d.dataset.i;save();check()});
 const move=d=>{q.i=Math.max(0,Math.min(n-1,q.i+d));save();check();scrollTo(0,0)};
 const finish=()=>{q.done=true;if(q.m=='c')S.review=1;if(q.m=='c')for(const id of q.ids)mark(byId[id],q.a[id]);save();go('results')};
 const submit=()=>{a.sub=1;mark(b,a);save();check();app.focus({preventScroll:true})};
 const last=q.i==n-1,act=$('#act');
 const left=()=>q.ids.filter(id=>!has(byId[id],q.a[id])).length;
 act.innerHTML=`${q.m=='p'&&!rv?`<button class="btn main" id="sub">${b.type=='aim'?'Run it':'Check answer'}</button>`:''}${q.i?'<button class="btn" id="pv">Back</button>':''}${!last?`<button class="btn ${q.m=='c'||rv?'main':''}" id="nx">Next</button>`:''}${q.done?'<button class="btn" id="rs">Results</button>':last?`<button class="btn ${q.m=='c'||rv?'main':''}" id="fin">Finish</button>`:''}${q.m=='c'&&!q.done?`<button class="btn" id="fl" aria-pressed="${!!a.flag}">${a.flag?'Remove flag':'Flag for review'}</button>`:''}`;
 const on=(i,f)=>{const e=$('#'+i);if(e)e.onclick=f};
 on('sub',submit);on('pv',()=>move(-1));on('nx',()=>move(1));on('rs',()=>go('results'));on('fl',()=>{a.flag=!a.flag;save();check()});
 on('fin',e=>{const l=left();if(l&&q.m=='c'&&!e.target.dataset.y){e.target.dataset.y=1;e.target.textContent=`Finish with ${l} unanswered?`}else finish()});
 function sync(){const s=$('#sub');if(s)s.disabled=!has(b,a);const d=$$('.dots button')[q.i];if(d&&!rv)d.classList.toggle('a',has(b,a))}sync();
 if(rv){
  $('#fb').innerHTML=`<p class="res ${ok?'r':'w'}">${ok?'Correct':has(b,a)?'Not quite':'Not answered'}${/mcq|fbd/.test(b.type)||(ok&&b.type=='spot')?'':`. Answer: ${fmt(keyText(b))}`}</p><div class="why"><div><h3>What is happening</h3><p>${fmt(b.see)}</p></div><div><h3>The math</h3><p>${fmt(b.do)}</p></div><div><h3>Does it make sense?</h3><p>${fmt(b.check)}</p></div></div>`;
  const own=b.type=='aim'&&has(b,a),aims=b.type=='aim';
  if(b.fig.run||b.fig.circ){
   ctl.innerHTML=`<div class="play"><button class="btn" id="pl">Replay</button><input type="range" id="tm" min="0" max="1" step=".002" aria-label="Time"></div><p class="read" id="rd"></p>${own&&!ok?'<div class="act" style="margin-top:8px"><button class="btn" id="tog"></button></div>':''}`;
   const f=(v,u)=>v.toFixed(Math.abs(v)<10?2:1).replace('-','−').replace(/^−(0\.?0*)$/,'$1')+' '+u,T=()=>b.fig.circ?3:state.run.T;
   const show=t=>{state.t=t;state.u=t/T();$('#tm').value=t/T();const r=state.run,up=b.fig.inv?-1:1;
    $('#rd').innerHTML=(b.fig.circ?[['speed',f(state.aim,'m/s')],['needs',f(state.aim**2/65,'m/s²')],['friction can give up to',f(6.86,'m/s²')],['',state.aim<=21.13?'stays on the curve':'slides off']]:[['t',f(t,'s')],['v',f(r.v0+r.a*t,'m/s')],['a',f(r.a,'m/s²')],...(b.fig.sc=='ramp'?[['','up the ramp is positive']]:[])]).map(r=>`<span>${r[0]}${r[0]?r[0].length>2?' ':' = ':''}${r[1]}</span>`).join('');paint()};
   let stop=()=>{};const run=()=>{stop();stop=animate(T(),show)};$('#pl').onclick=run;$('#tm').oninput=e=>{stop();show(e.target.value*T())};
   const tg=$('#tog');if(tg){let mine=true;const lab=()=>tg.textContent=mine?'Show the correct value':'Show my value';lab();tg.onclick=()=>{mine=!mine;state.aim=mine?a.v:+b.k.toPrecision(4);state.run=runOf();lab();run()}}
   if(aims)run();else show((b.fig.t0||0)*T())}}
}

/* ---------- results ---------- */
function results(){
 stopAll();const q=S.ses;if(!q||!q.done)return home();const ok=id=>right(byId[id],q.a[id]),n=q.ids.length,r=q.ids.filter(ok).length,miss=q.ids.filter(i=>!ok(i));
 const g=SKILLS.map(s=>{const i=q.ids.filter(x=>byId[x].s==s.id);return[s,i.filter(ok).length,i.length]}).filter(x=>x[2]),low=[...g].sort((a,b)=>a[1]/a[2]-b[1]/b[2])[0],tm=q.ids.filter(i=>q.a[i]?.t),fs=tm.filter(i=>q.a[i].f!=null),fast=tm.filter(i=>q.a[i].t<=PACE[byId[i].l]).length,av=fs.length?Math.round(fs.reduce((s,i)=>s+q.a[i].f,0)/fs.length):0,slow=[...fs].sort((a,b)=>q.a[b].f-q.a[a].f)[0];
 app.innerHTML=`<div class="in cols two" style="padding-top:28px">${side('')}<div><section><h1>${miss.length?`Work next on ${low[0].n.toLowerCase()}`:'Every answer correct'}</h1>${miss.length?`<p class="lead"><a href="#unit-${low[0].id}">Review that day’s idea</a>, then retry what you missed.</p>`:''}<div class="score"><div><strong>${r}/${n}</strong></div><div>${g.map(([s,a,b])=>`<div class="sk"><span>${s.n}</span><i><u style="width:${a/b*100}%"></u></i><span>${a}/${b}</span></div>`).join('')}</div></div><div class="act">${miss.length?`<button class="btn main" id="re">Retry the ${miss.length} missed</button>`:''}<button class="btn" id="hm">Back to course home</button></div></section>${fs.length?`<section><h2>Your pace</h2><p class="lead">You took your first step after ${av} seconds on average, and kept to the target time on ${fast} of ${tm.length}. ${q.a[slow].f>30?`Your slowest start was question ${q.ids.indexOf(slow)+1}, at ${clock(q.a[slow].f)}. `:''}${av>30?'The next thing to train is spotting the idea sooner.':'You are getting going quickly.'}</p><div class="act"><a class="btn" href="#drill">Practice first steps</a></div></section>`:''}<section><h2>Review each question</h2><ul class="list">${q.ids.map((id,i)=>`<li><button data-i="${i}"><b style="color:var(--${ok(id)?'ok':'no'})">${ok(id)?'Right':'Missed'}</b><span>${fmt(byId[id].q)}${q.a[id]?.t?` <small class="tm ${over(byId[id],q.a[id])?'late':'fine'}">${clock(q.a[id].t)} of ${clock(PACE[byId[id].l])}</small>`:''}</span></button></li>`).join('')}</ul></section></div></div>`;
 if(miss.length)$('#re').onclick=()=>start(miss,'p');$('#hm').onclick=()=>go('home');$$('.list button').forEach(x=>x.onclick=()=>{q.i=+x.dataset.i;save();go('check')});
}
const V={home,check,results,build,drill,review};
function route(){const h=location.hash.slice(1);h.startsWith('unit-')?unit(h.slice(5)):(V[h]||home)();scrollTo(0,0)}
addEventListener('hashchange',route);
// laptop shortcuts on question pages
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;if(location.hash=='#drill'&&!e.target.matches('input')){const x=$(`[data-m="${'1234567'.indexOf(e.key)}"]`);if(x&&!x.disabled&&e.key.length==1){e.preventDefault();x.click()}else if(e.key=='Enter'&&!e.target.matches('a,button:not([data-m])')){const y=$('#dn');if(y){e.preventDefault();y.click()}}return}if(location.hash!='#check')return;const t=e.target,k=e.key.toLowerCase(),c=s=>{const x=$(s);if(x&&!x.disabled){e.preventDefault();x.click();return 1}};
 if(t.matches('input,.spot'))return;if('abcdef'.includes(k)&&k.length==1){const i='abcdef'.indexOf(k);c(`[data-c="${i}"]`)||c(`[data-f="${i}"]`)}
 else if(k=='enter'&&!t.matches('a,button:not([data-c],[data-f])'))$('#sub')?c('#sub'):c('#nx')||c('#fin');
 else if(k=='arrowright')c('#nx');else if(k=='arrowleft')c('#pv');else if(k=='r')c('#pl');else if(k=='h')c('#h1')});
$('#eqb').onclick=e=>{const x=$('#eq');x.hidden=!x.hidden;e.currentTarget.setAttribute('aria-expanded',!x.hidden)};
const hot=window.claude?.hot;hot?.snapshot(()=>({S}));
const boot=d=>{if(d?.S)S=d.S;route()};hot?.ready?hot.ready(boot):boot(hot?.data);
}
