{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app');
const LV=['Easy','Medium','Hard','Ultra'],KEY='pmc1',R=Math.PI/180,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// a_{bc} and a_b become subscripts, a^2 and a^{..} superscripts
const fmt=s=>s.replace(/(<\/i>)?_(?:\{([^}]+)\}|(\w))/g,(m,i,a,b)=>(i||'')+`<sub>${a||b}</sub>`).replace(/\^(?:\{([^}]+)\}|(\d))/g,(m,a,b)=>`<sup>${a||b}</sup>`);
const svgT=s=>s.replace(/_(?:\{([^}]+)\}|(\w))/g,(m,a,b)=>`<tspan dy="4" font-size="11">${a||b}</tspan><tspan dy="-4">&#8203;</tspan>`);
const SRC='https://github.com/sgrawn/projectile-motion-ap-progress-checks/blob/main/README.md';
let S={ses:null,hist:{},name:''};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const byId=Object.fromEntries(BANK.map(b=>[b.id,b])),skill=id=>SKILLS.find(s=>s.id==id);
const clock=s=>{s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},every=f=>{const i=setInterval(()=>{if(!document.hidden)f()},1000);live.push(()=>clearInterval(i))};
let live=[];const stopAll=()=>{live.forEach(f=>f());live=[]};

/* ---------- drawing ---------- */
const pos=(h,t,G)=>{const g=h.g||G||9.8,vx=h.v*Math.cos(h.a*R),v0=h.v*Math.sin(h.a*R);return{x:(h.x0||0)+vx*t,y:(h.y0||0)+v0*t-g*t*t/2,vx,vy:v0-g*t}};
// landing time for a launch the student set
const flight=(h,fig)=>{const g=fig.g||9.8,vy=h.v*Math.sin(h.a*R),y=(h.yl||0)-(h.y0||0),d=vy*vy-2*g*y;let t=(vy+Math.sqrt(Math.max(0,d)))/g;if(fig.xstop)t=Math.min(t,fig.xstop/(h.v*Math.cos(h.a*R)));return t};
const arrow=(x1,y1,x2,y2,c,w=3)=>{const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);if(L<3)return'';const k=Math.min(11,L*.6),p=(d)=>`${x2-k*Math.cos(a+d)},${y2-k*Math.sin(a+d)}`;return`<line x1="${x1}" y1="${y1}" x2="${x2-k*.7*Math.cos(a)}" y2="${y2-k*.7*Math.sin(a)}" stroke="${c}" stroke-width="${w}"/><polygon points="${x2},${y2} ${p(.45)} ${p(-.45)}" fill="${c}"/>`};
const txt=(x,y,s,an='middle',cl='')=>`<text x="${x}" y="${y}" text-anchor="${an}" class="${cl}">${svgT(s)}</text>`;
const BALL='#a31f34',PALE='#6d7480',ORG='#1f5f8b';

function plot(W,p){const H=300,L=62,r=24,t=30,b=52,X=v=>L+(v-p.x[1])/(p.x[2]-p.x[1])*(W-L-r),Y=v=>H-b-(v-p.y[1])/(p.y[2]-p.y[1])*(H-t-b);
 let o=`<rect x="${L}" y="${t}" width="${W-L-r}" height="${H-t-b}" fill="#f3f3f4"/>`;
 p.y[3].forEach((v,i)=>o+=`<line x1="${L}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#1a1a1c" stroke-opacity=".35" stroke-dasharray="4 5"/>`+txt(L-6,Y(v)+(i?-1:12),String(v),'end'));
 p.x[3].forEach(v=>o+=`<line x1="${X(v)}" x2="${X(v)}" y1="${t}" y2="${H-b}" stroke="#1a1a1c" stroke-opacity=".35" stroke-dasharray="4 5"/>`+txt(X(v),H-b+20,String(v)));
 o+=`<path d="M${L} ${t}V${H-b}H${W-r}" fill="none" stroke="#1a1a1c" stroke-width="2"/><polyline points="${p.p.map(q=>X(q[0])+','+Y(q[1])).join(' ')}" fill="none" stroke="${BALL}" stroke-width="4"/>`+txt(L-6,H-b+5,'0','end')+txt((L+W-r)/2,H-8,p.x[0])+txt(L,18,p.y[0],'start');
 return{H,o}}

// st: {t, reveal, aim:{v|a}, pick, vec:[vx,vy], hot, key}
function draw(el,fig,st,b){
 const W=Math.max(300,el.clientWidth);if(fig.plot){const d=plot(W,fig.plot);el.innerHTML=`<svg viewBox="0 0 ${W} ${d.H}" height="${d.H}" role="img" aria-label="Graph of horizontal velocity against time">${d.o}</svg>`;return}
 const shots=fig.shots.map((h,i)=>st.aim&&!i?{...h,...st.aim}:h).map(h=>({...h,t0:h.t0||0,T:h.T||flight(h,fig)}));
 const end=Math.max(...shots.map(h=>h.t0+h.T)),act=h=>st.t>=h.t0-1e-6&&(st.t<=h.t0+h.T+1e-6||h.t0+h.T>=end-1e-6);
 let xs=[],ys=[];const add=(x,y)=>{xs.push(x);ys.push(y)};
 if(fig.view){add(fig.view[0],fig.view[2]);add(fig.view[1],fig.view[3])}
 else{fig.ter.forEach(p=>add(...p));for(const h of [...shots,...(fig.ghost?[fig.ghost]:[])])for(let i=0;i<=20;i++){const p=pos(h,h.T*i/20,fig.g);add(p.x,p.y)}
  for(const m of fig.marks){if(m[0]=='h'){add(m[1],m[3]);add(m[2],m[3])}if(m[0]=='v'){add(m[1],m[2]);add(m[1],m[3])}if(m[0]=='post')add(m[1],m[3]);if(m[0]=='flag'||m[0]=='table')add(m[1],m[3]||0);if(m[0]=='buses')add(m[1]+m[2]*m[3],0);if(m[0]=='board')add(m[1],-.4)}}
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),nar=W<520,mL=nar?46:64,mR=nar?46:64,mT=56,mB=58,maxH=nar?400:Math.min(470,Math.max(330,innerHeight-300));
 const k=Math.min((W-mL-mR)/(x1-x0),(maxH-mT-mB)/(y1-y0||1)),H=Math.max(nar?230:270,Math.min(maxH,(y1-y0)*k+mT+mB)),ox=(W-(x1-x0)*k)/2,X=x=>ox+(x-x0)*k,Y=y=>H-mB-(y-y0)*k;
 let o='';
 // ground
 const T=fig.ter,gx=T.map(p=>`${X(p[0])},${Y(p[1])}`);
 o+=`<polygon points="-5,${Y(T[0][1])} ${gx.join(' ')} ${W+5},${Y(T.at(-1)[1])} ${W+5},${H+5} -5,${H+5}" fill="#e6e6e3"/><polyline points="-5,${Y(T[0][1])} ${gx.join(' ')} ${W+5},${Y(T.at(-1)[1])}" fill="none" stroke="#1a1a1c" stroke-width="2.5"/>`;
 let top='';
 for(const m of fig.marks){const[q,a,c,d,e,f=0]=m;
  if(q=='h'){const y=Y(d)+f;o+=`<path d="M${X(a)} ${y-6}v12M${X(c)} ${y-6}v12M${X(a)} ${y}H${X(c)}" stroke="#1a1a1c" stroke-width="1.6" fill="none"/>`;top+=txt((X(a)+X(c))/2,y+(f<0?-8:19),e,'middle',f<0?'':'g')}
  if(q=='v'){const x=X(a),left=a<=0&&x<W*.4;o+=`<path d="M${x-6} ${Y(c)}h12M${x-6} ${Y(d)}h12M${x} ${Y(c)}V${Y(d)}" stroke="#1a1a1c" stroke-width="1.6" fill="none"/>`;const g=Math.abs(Y(c)-Y(d))<30&&!left,cut=(left||m[6])&&x-14-e.length*7.5<2;top+=cut?txt(Math.max(x,e.length*4+4),Y(d)-10,e):m[6]?txt(x-9,(Y(c)+Y(d))/2+5,e,'end'):g?txt(x+10,Y(d)-6,e,'start'):txt(x+(left?-9:9),(Y(c)+Y(d))/2+5,e,left?'end':'start')}
  if(q=='post'){o+=`<line x1="${X(a)}" x2="${X(a)}" y1="${Y(c)}" y2="${Y(d)}" stroke="${ORG}" stroke-width="5"/>`;top+=txt(X(a)+(X(a)>W*.8?0:8),Y(d)-9,e,X(a)>W*.8?'middle':'start')}
  if(q=='goal'){o+=`<path d="M${X(a)} ${Y(0)}V${Y(c)}h${k*.9}V${Y(0)}" stroke="#1a1a1c" stroke-width="4" fill="#1a1a1c" fill-opacity=".12"/>`;top+=txt(X(a)+k*.45,Y(c)-10,d)}
  if(q=='hoop'){o+=`<path d="M${X(a)+22} ${Y(0)}V${Y(c)-34}" stroke="#1a1a1c" stroke-width="4"/><line x1="${X(a)-15}" x2="${X(a)+20}" y1="${Y(c)}" y2="${Y(c)}" stroke="${ORG}" stroke-width="5"/>`;top+=txt(X(a)-20,Y(c)+20,d,'end')}
  if(q=='flag'){const y=Y(d||0);o+=`<path d="M${X(a)} ${y}v-34l20 8l-20 8" stroke="${ORG}" stroke-width="3" fill="${ORG}"/>`;if(c)top+=txt(X(a),y-42,c)}
  if(q=='bar'){o+=`<line x1="0" x2="${W}" y1="${Y(a)}" y2="${Y(a)}" stroke="${ORG}" stroke-width="3" stroke-dasharray="9 6"/>`;top+=txt(W-12,Y(a)-8,c,'end')}
  if(q=='table'){const x=X(a),w=X(c)-x;o+=`<path d="M${x} ${Y(d)+3}h${w}" stroke="${ORG}" stroke-width="7"/><path d="M${x+6} ${Y(d)+3}V${Y(0)}M${x+w-8} ${Y(d)+3}V${Y(0)}" stroke="${ORG}" stroke-width="5"/>`}
  if(q=='buses')for(let i=0;i<c;i++)o+=`<rect x="${X(a+i*d)+1.5}" y="${Y(0)}" width="${d*k-3}" height="16" rx="3" fill="${i%2?'#1f5f8b':'#7fa8c4'}"/>`;
  if(q=='board'){o+=`<line x1="${X(a)}" x2="${X(a)}" y1="${Y(.45)}" y2="${Y(-.45)}" stroke="${ORG}" stroke-width="9"/><circle cx="${X(a)-5}" cy="${Y(0)}" r="5" fill="#fff"/>`;top+=txt(X(a)-14,Y(-.45)+4,'bull’s-eye is the white dot','end')}
  if(q=='plane')o+=`<g transform="translate(${X(a)-8},${Y(c)-12})" fill="#1a1a1c"><path d="M-44 0q4-9 20-9h42q16 1 22 9q-6 6-22 6h-50z"/><path d="M-42-4l-8-16h10l12 13z"/><path d="M-6 2l-16 13h10l22-12z" fill="#8a929c"/></g>`;
  if(q=='ramp'){const x=X(a),x2=X(c),yt=Y(d),ye=Y(e),yb=Y(f);o+=`<path d="M${x} ${yt}C${x+(x2-x)*.12} ${yb+(yb-yt)*.05} ${x+(x2-x)*.45} ${yb} ${x+(x2-x)*.7} ${yb+(ye-yb)*.55}S${x2-6} ${ye+7} ${x2} ${ye+7}V${yb+7}H${x}z" fill="#cdd5dc"/>`;if(f<14)o+=`<path d="M${x-8} ${yb+7}H${x2}" stroke="${ORG}" stroke-width="7"/><path d="M${x+4} ${yb+7}V${Y(0)}M${x2-5} ${yb+7}V${Y(0)}" stroke="${ORG}" stroke-width="5"/>`;o+=`<rect x="${x-4}" y="${yt-13}" width="13" height="13" fill="${BALL}"/>`;top+=txt(x+16,yt-8,m[6],'start')}
  if(q=='tower')o+=`<rect x="${X(a)-6}" y="${Y(d)+7}" width="${X(c)-X(a)+6}" height="${Y(0)-Y(d)-7}" fill="#e6e6e3" stroke="#1a1a1c" stroke-width="2"/>`;
  if(q=='truck'){const x=X(a+(st.reveal&&st.t?st.t*d:0)),y=Y(c)+9,w=k*4.6,g=Y(0);o+=`<rect x="${x}" y="${y}" width="${w}" height="${Math.max(8,k*.18)}" fill="${ORG}"/><path d="M${x+w} ${g-k*.3}V${Y(2.05)}h${k*.75}l${k*.45} ${k*.6}V${g-k*.3}z" fill="${ORG}"/>${[.8,3.6,5.1].map(v=>`<circle cx="${x+v*k}" cy="${g-k*.27}" r="${k*.27}" fill="#1a1a1c" stroke="#fff" stroke-width="2"/>`).join('')}`}
  if(q=='vline')o+=`<line x1="${X(a)}" x2="${X(a)}" y1="0" y2="${Y(0)}" stroke="${ORG}" stroke-width="2" stroke-dasharray="7 6"/>`;
  if(q=='txt')top+=txt(X(a),Y(c),d);
 }
 const path=(h,c,w,dash='')=>{let s='';for(let i=0;i<=60;i++){const p=pos(h,h.T*i/60,fig.g);s+=(i?'L':'M')+X(p.x).toFixed(1)+' '+Y(p.y).toFixed(1)}return`<path d="${s}" fill="none" stroke="${c}" stroke-width="${w}" ${dash&&`stroke-dasharray="${dash}"`}/>`};
 if(fig.ghost){const g=fig.ghost,p=pos(g,g.T/2,fig.g);o+=path(g,PALE,2.5,'7 6');top+=txt(X(p.x),Y(p.y)+(g.a>40?-10:20),g.lab)}
 const vis=st.reveal;
 shots.forEach((h,i)=>{
  if(h.show||vis){o+=path(h,'#1a1a1c',1.6,'2 5');const n=Math.max(3,Math.round((nar?12:18)*(shots.length>1&&h.T<end?h.T/end*1.3:1)));for(let j=0;j<=n;j++){const t=h.T*j/n,p=pos(h,t,fig.g);const on=st.t==null||t+h.t0<=st.t+1e-6;o+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" fill="${BALL}" opacity="${on?.95:.25}"/>`}}
  if(h.lab){const p=pos(h,h.T*(i?.85:.6),fig.g);top+=txt(X(p.x)+(i?10:12),Y(p.y)-(i?0:10),h.lab,'start')}
  const p0=pos(h,0,fig.g),px=X(p0.x),py=Y(p0.y);
  if((h.vl||h.al)&&!(st.t>0)){const L=nar?74:92,a=h.a*R,ex=px+L*Math.cos(a),ey=py-L*Math.sin(a);
   if(h.al||st.aim){o+=`<line x1="${px}" x2="${px+L*.75}" y1="${py}" y2="${py}" stroke="#1a1a1c" stroke-opacity=".6" stroke-dasharray="4 4"/>`;const r=L*.46;o+=`<path d="M${px+r} ${py}A${r} ${r} 0 0 ${h.a<0?1:0} ${px+r*Math.cos(a)} ${py-r*Math.sin(a)}" fill="none" stroke="#1a1a1c" stroke-width="1.6"/>`;const al=st.aim&&'a'in st.aim?st.aim.a+'°':h.al,lo=h.a<24;top+=lo&&h.a>=0?txt(px+L+12,py-(h.a?5:0),al,'start'):txt(px+(r+8)*Math.cos(a/2),py-(r+8)*Math.sin(a/2)+5,al,'start')}
   top+=arrow(px,py,ex,ey,BALL,4);const vl=st.aim&&'v'in st.aim?st.aim.v+' m/s':h.vl;if(vl)top+=h.a<0?txt(ex+8,ey+16,vl,'start'):h.a<24?txt(ex+(h.a?-4:0),ey+(fig.g<0?20:-12),vl,h.a?'middle':'middle'):txt(ex+(h.a>70?10:-8),ey+(h.a<0?20:-8),vl,h.a>70?'start':'middle')}
  if(!h.t0||h.al)o+=`<circle cx="${px}" cy="${py}" r="8" fill="${BALL}" stroke="#fff" stroke-width="1.5"/>`});
 const h=shots[0],vm=Math.max(h.v,Math.hypot(pos(h,h.T,fig.g).vx,pos(h,h.T,fig.g).vy)),U=(nar?80:100)/vm;
 for(const m of fig.marks){
  if(m[0]=='comp'&&!(st.t>0)){const p=pos(h,m[1],fig.g),x=X(p.x),y=Y(p.y),s=(nar?80:104)/h.v,ax=x+p.vx*s,ay=y-p.vy*s;o+=`<path d="M${ax} ${y}V${ay}H${x}" stroke="#1a1a1c" stroke-opacity=".5" stroke-dasharray="4 4" fill="none"/>`;top+=arrow(x,y,ax,y,BALL,4)+arrow(x,y,x,ay,BALL,4)+txt(ax+8,y-8,m[2],'start')+txt(x+(p.vx*s<40?0:0),ay-9,m[3])}
  if(m[0]=='star'&&(vis||h.show)){const p=pos(h,m[1],fig.g),x=X(p.x),y=Y(p.y);for(let i=0;i<8;i++)o+=`<line x1="${x+9*Math.cos(i*.785)}" y1="${y+9*Math.sin(i*.785)}" x2="${x+20*Math.cos(i*.785)}" y2="${y+20*Math.sin(i*.785)}" stroke="${ORG}" stroke-width="3"/>`}
  if(m[0]=='ang45'&&!(st.t>0)){const p=pos(h,m[1],fig.g),x=X(p.x),y=Y(p.y);o+=`<line x1="${x}" x2="${x+70}" y1="${y}" y2="${y}" stroke="#1a1a1c" stroke-dasharray="4 4"/>`;top+=arrow(x,y,x+56,y+56,BALL,4)+txt(x+44,y+20,m[2],'start')}
  if(m[0]=='pt'){const p=pos(h,m[1],fig.g),x=X(p.x),y=Y(p.y),sp=b&&b.type=='spot',on=st.pick==m[2],ok=vis&&sp&&b.k==m[2],fc=ok?BALL:on?ORG:'#fff';
   const dy=p.vy<-.01||Math.abs(p.vy)<.6?0:0;
   top+=sp?`<g class="spot" data-p="${m[2]}" tabindex="0" role="button" aria-label="Point ${m[2]}" aria-pressed="${on}"><circle cx="${x}" cy="${y}" r="22" fill="transparent"/><circle cx="${x}" cy="${y}" r="15" fill="${fc}" stroke="#1a1a1c" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" style="fill:${ok||on?'#fff':'#1a1a1c'};stroke:none">${m[2]}</text></g>`:`<circle cx="${x}" cy="${y}" r="7" fill="#1a1a1c" stroke="#fff" stroke-width="2"/>`+txt(x,y-16,m[2])}
 }
 if(b&&b.type=='vec'){const p=pos(h,b.vt,fig.g),x=X(p.x),y=Y(p.y),s=(nar?95:120)/b.vmax,v=st.vec;
  top+=`<circle cx="${x}" cy="${y}" r="8" fill="#1a1a1c"/>`;if(vis)top+=arrow(x,y,x+b.k[0]*s,y-b.k[1]*s,'#1a1a1c',7);
  if(!(st.t>0)||!vis)top+=arrow(x,y,x+v[0]*s,y-v[1]*s,ORG,4)+(vis?'':`<circle class="tip" cx="${x+v[0]*s}" cy="${y-v[1]*s}" r="22" fill="${ORG}" fill-opacity=".28" stroke="${ORG}" style="cursor:grab;touch-action:none"/>`);el._v={x,y,s}}
 if(st.t!=null&&vis){shots.forEach(h=>{if(!act(h))return;const p=pos(h,Math.min(st.t-h.t0,h.T),fig.g),x=X(p.x),y=Y(p.y);if(h==shots.find(act))top+=arrow(x,y,x+p.vx*U,y,'#1a1a1c',3)+arrow(x,y,x,y-p.vy*U,ORG,3);top+=`<circle cx="${x}" cy="${y}" r="10" fill="${BALL}" stroke="#fff" stroke-width="2"/>`})}
 el._k=k;el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="${b&&/spot|vec/.test(b.type)?'group':'img'}" aria-label="Diagram of the launch, with given values labeled">${o}${top}</svg>`;
}
function mini(g){const X=t=>18+t*104,Y=v=>39-v*32,l=(p,d)=>`<polyline points="${p.map(q=>X(q[0])+','+Y(q[1])).join(' ')}" fill="none" stroke="currentColor" stroke-width="${d?1.8:3}" ${d?'stroke-dasharray="4 4" opacity=".7"':''}/>`;
 return`<svg viewBox="0 0 130 78" aria-hidden="true"><path d="M18 4V74M18 39H126" stroke="currentColor" stroke-opacity=".5" fill="none"/><text x="1" y="13" font-size="13" fill="currentColor">v<tspan dy="3" font-size="9">${g.y[2]}</tspan></text><text x="122" y="52" font-size="13" fill="currentColor">t</text>${g.d?l(g.d,1):''}${g.l.map(p=>l(p)).join('')}</svg>`}
const watch=(el,f)=>{let w=0;const ro=new ResizeObserver(()=>{if(el.clientWidth!=w){w=el.clientWidth;f()}});ro.observe(el);live.push(()=>ro.disconnect())};
function animate(T,step,end){let id,t0;const D=still?1:Math.min(3200,Math.max(1400,T*900));const f=n=>{t0??=n;const u=Math.min(1,(n-t0)/D);step(u*T);if(u<1)id=requestAnimationFrame(f);else end&&end()};id=requestAnimationFrame(f);const s=()=>cancelAnimationFrame(id);live.push(s);return s}

/* ---------- course pages ---------- */
const list=(s,l)=>BANK.filter(b=>b.s==s&&(l==null||b.l==l)),ball=b=>`<i class="${S.hist[b.id]==null?'':S.hist[b.id]?S.slow?.[b.id]?'r s':'r':'w'}"></i>`,right1=a=>a.filter(b=>S.hist[b.id]).length;
const crumbArt=()=>{let o='';[[24,64,.95],[24,48,.55],[24,32,.3]].forEach(([v,a,op],k)=>{const T=2*v*Math.sin(a*R)/9.8;for(let i=0;i<=22;i++){const t=T*i/22;o+=`<circle cx="${40+v*Math.cos(a*R)*t*13}" cy="${232-(v*Math.sin(a*R)*t-4.9*t*t)*8.2}" r="${k?4:6.5}" fill="${k?'#fff':'#d8324c'}" opacity="${op}"/>`}});return`<svg viewBox="0 0 820 240" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path d="M0 232H820" stroke="#fff" stroke-opacity=".5"/>${o}</svg>`};
// what to study next: finish an open set, then fix mistakes, then the next untried problem set, Ultra last
function plan(){
 if(S.ses&&!S.ses.done&&S.ses.ids.every(i=>byId[i])){const n=S.ses.ids.filter(i=>has(byId[i],S.ses.a[i])).length;if(n<S.ses.ids.length||S.ses.m=='c')return{t:'Pick up where you left off',d:`${n} of ${S.ses.ids.length} questions answered in your current set.`,b:'Resume',f:()=>go('check')}}
 const w=BANK.filter(b=>S.hist[b.id]===0);if(w.length>=3)return{t:`Fix ${w.length} questions you missed`,d:'Going back to a mistake is the quickest way to improve.',b:'Retry them',f:()=>start(w.map(b=>b.id),'p')};
 for(const g of [[0,1,2],[3]])for(const s of SKILLS)for(const l of g){const q=list(s.id,l).filter(b=>S.hist[b.id]==null);if(q.length)return{t:`${Object.keys(S.hist).length?'Next':'Start here'}: ${s.n}, ${LV[l]}`,d:s.d,b:'Begin problem set',f:()=>start(q.map(b=>b.id),'p')}}
 if(w.length)return{t:'Fix your last mistakes',d:`${w.length} left, and every problem is done.`,b:'Retry',f:()=>start(w.map(b=>b.id),'p')};
 return{t:'Every problem solved',d:'Take a mixed check to keep it fresh.',b:'Start a check',f:full}}
const full=()=>{const p=[];SKILLS.forEach((s,i)=>{const o=BANK.filter(b=>b.s==s.id),pick=l=>{const c=o.filter(b=>b.l==l);return c[Math.random()*c.length|0].id};const two=[[0,1],[1,2],[0,2]][(i+(Math.random()*3|0))%3];p.push(pick(two[0]),pick(two[1]))});start(p,'c')};
const side=cur=>`<nav class="side" aria-label="Course"><a href="#home" ${cur=='home'?'aria-current="page"':''}>Course home</a>${SKILLS.map((s,i)=>`<a href="#unit-${s.id}" ${cur==s.id?'aria-current="page"':''}><span>Unit ${i+1}: ${s.n}</span><small>${right1(list(s.id))?Math.round(right1(list(s.id))/list(s.id).length*100)+'%':''}</small></a>`).join('')}<a href="#drill" ${cur=='drill'?'aria-current="page"':''}>Spot the first step</a><a href="#build" ${cur=='build'?'aria-current="page"':''}>Build a problem set</a><a href="forces/">Forces course</a><a href="${SRC}#sources-and-credits" target="_blank" rel="noopener">Sources</a></nav>`;
const banner=(t,m)=>`<div class="banner">${crumbArt()}<div class="in"><p>${m.map(x=>`<span>${x}</span>`).join('')}</p><h1>${t}</h1></div></div>`;
const levels=s=>LV.map((l,i)=>`<button class="lv" data-s="${s.id}" data-l="${i}" aria-label="${s.n}, ${l} problem set, aim for ${clock(PACE[i])} each">${l}<small>${clock(PACE[i])} each</small><span class="balls">${list(s.id,i).map(ball).join('')}</span></button>`).join('');
const bindLv=()=>$$('.lv').forEach(b=>b.onclick=()=>start(list(b.dataset.s,b.dataset.l).map(q=>q.id),'p'));
const KEYT='<p class="key"><span><span class="balls"><i></i></span>not tried</span><span><span class="balls"><i class="r"></i></span>right, on time</span><span><span class="balls"><i class="r s"></i></span>right, but slow</span><span><span class="balls"><i class="w"></i></span>wrong</span></p>';
function home(){
 stopAll();const n=plan(),done=right1(BANK);
 app.innerHTML=banner('Projectile Motion',['Physics','Kinematics','Self-paced'])+`<div class="in cols">${side('home')}<div>
 <section><h2 id="hi"></h2><p class="lead">Learn how thrown, kicked and dropped objects move. Read the idea behind a unit, work the problems from their diagrams, then replay each flight to see why the answer is right.</p><div class="next"><div><h3>${n.t}</h3><p>${n.d}</p></div><button class="btn main" id="go">${n.b}</button></div></section>
 <section><h2>Get started faster</h2><p class="lead">Find yourself staring at a problem? This short drill trains one thing: spotting the idea that opens it. No calculating, about three minutes.</p><div class="act"><a class="btn" href="#drill">Spot the first step</a></div></section>
 <section><h2>Problem sets</h2>${KEYT}<div class="map">${SKILLS.map((s,i)=>`<div class="row"><div><a href="#unit-${s.id}">Unit ${i+1}: ${s.n}</a></div>${levels(s)}</div>`).join('')}</div></section>
 <section><h2>Progress check</h2><p class="lead">A mix from every unit. You see your answers and score at the end, your pace, and what to study next.</p><div class="act"><button class="btn main" id="full">Start a progress check</button><a href="#build">Choose the topics yourself</a></div></section>
 <section><h2>Try a launch</h2><p class="lead">Change the angle and speed and watch what happens to the range and height.</p><div class="stage" id="hs" style="margin-top:12px"></div><div class="ctl"><label>Angle <output id="hao"></output><input type="range" id="ha" min="5" max="85" value="52"></label><label>Speed <output id="hvo"></output><input type="range" id="hv" min="10" max="30" value="26"></label></div></section></div>
 <aside class="info"><h2>Course info</h2><h3>Your progress</h3><p>${done?Math.round(done/BANK.length*100)+'% complete':'Not started yet'}</p><h3><label for="nm0">Your name</label></h3><input id="nm0" maxlength="30" autocomplete="given-name" placeholder="Stays on this laptop"><h3>Learning resource types</h3><p>Problem sets with solutions<br>Progress checks<br>Interactive diagrams</p><h3>On a question page</h3><p><kbd>A</kbd> to <kbd>D</kbd> choose an answer<br><kbd>H</kbd> show the first step<br><kbd>Enter</kbd> check, then next<br><kbd>←</kbd> <kbd>→</kbd> move between questions<br><kbd>R</kbd> replay the flight</p>${Object.keys(S.hist).length?'<p style="margin-top:18px"><button class="btn" id="clr">Clear my progress</button></p>':''}</aside></div>`;
 const hi=()=>$('#hi').textContent=S.name?(Object.keys(S.hist).length?'Welcome back, ':'Welcome, ')+S.name:'Course description';hi();$('#nm0').value=S.name||'';$('#nm0').oninput=e=>{S.name=e.target.value.trim();save();hi()};
 $('#go').onclick=n.f;$('#full').onclick=full;bindLv();
 const hs=$('#hs'),fig={ter:[[0,0]],view:[0,94,0,34],shots:[{v:26,a:52,show:1,vl:' '}],marks:[]};
 const dh=()=>{const a=+$('#ha').value,v=+$('#hv').value;$('#hao').textContent=a+'°';$('#hvo').textContent=v+' m/s';const vy=v*Math.sin(a*R),T=2*vy/9.8,x=v*Math.cos(a*R)*T;fig.marks=[['h',0,x,0,`range ${x.toFixed(1)} m, peak ${(vy*vy/19.6).toFixed(1)} m`,22]];draw(hs,fig,{aim:{a,v},reveal:1,t:T*.8})};
 watch(hs,dh);$('#ha').oninput=$('#hv').oninput=dh;
 if($('#clr'))$('#clr').onclick=e=>{if(e.target.dataset.y){S.hist={};S.slow={};S.ses=null;S.drill=[];save();home()}else{e.target.dataset.y=1;e.target.textContent='Click again to clear'}};
}
function unit(id){
 stopAll();const s=skill(id);if(!s)return home();const i=SKILLS.indexOf(s),q=list(id),nx=SKILLS[i+1];
 app.innerHTML=banner(s.n,['Projectile Motion','Unit '+(i+1)])+`<div class="in cols two">${side(id)}<div><section><h2>The idea</h2><p class="lead">${fmt(s.idea)}</p><div class="facts"><div><h3>What you will use</h3><p>${s.eq.split(',  ').map(fmt).join('<br>')}</p></div><div><h3>Common mistake</h3><p>${fmt(s.trap)}</p></div></div></section>
 <section><h2>Problem sets</h2>${KEYT}<div class="row" style="grid-template-columns:repeat(4,minmax(0,1fr))">${levels(s)}</div></section>
 <section><h2>All problems in this unit</h2><table><thead><tr><th>Level</th><th>Problem</th><th>Status</th></tr></thead><tbody>${[...q].sort((a,b)=>a.l-b.l).map(b=>`<tr><td>${LV[b.l]}</td><td><button data-q="${b.id}">${fmt(b.q).replace(/<\/?b>/g,'')}</button></td><td><span class="balls">${ball(b)}</span> ${S.hist[b.id]==null?'Not tried':S.hist[b.id]?S.slow?.[b.id]?'Right, slow':'Right':'Missed'}</td></tr>`).join('')}</tbody></table><div class="act"><button class="btn main" id="all">Work through the whole unit</button>${nx?`<a href="#unit-${nx.id}">Next unit: ${nx.n}</a>`:''}</div></section></div></div>`;
 bindLv();$('#all').onclick=()=>start([...q].sort((a,b)=>a.l-b.l).map(b=>b.id),'p');$$('[data-q]').forEach(b=>b.onclick=()=>start([b.dataset.q],'p'));
}
function build(){
 stopAll();app.innerHTML=banner('Build a Problem Set',['Projectile Motion','Your own mix'])+`<div class="in cols two">${side('build')}<form id="bf"><h2>Choose what goes in it</h2><fieldset><legend>Units</legend><div class="chips">${SKILLS.map(s=>`<label><input type="checkbox" id="s-${s.id}" name="s" value="${s.id}" checked>${s.n}</label>`).join('')}</div></fieldset><fieldset><legend>Levels</legend><div class="chips">${LV.map((l,i)=>`<label><input type="checkbox" id="l-${i}" name="l" value="${i}" ${i<3?'checked':''}>${l}</label>`).join('')}</div></fieldset><fieldset><legend>When to show answers</legend><div class="chips"><label><input type="radio" id="m-p" name="m" value="p" checked>After each question</label><label><input type="radio" id="m-c" name="m" value="c">At the end, like a progress check</label></div></fieldset><div class="act"><button class="btn main" id="bgo">Start</button><span id="bn" role="status"></span></div></form></div>`;
 const f=$('#bf'),sel=()=>{const d=new FormData(f),s=d.getAll('s'),l=d.getAll('l');return BANK.filter(b=>s.includes(b.s)&&l.includes(''+b.l)).map(b=>b.id)},cn=()=>{const n=sel().length;$('#bn').textContent=n?'':'Choose at least one unit and one level.';$('#bgo').disabled=!n};f.onchange=cn;cn();
 f.onsubmit=e=>{e.preventDefault();start(sel(),new FormData(f).get('m'))};
}
/* ---------- first-step drill ---------- */
function drill(){
 stopAll();const past=S.drill||[],lp=past[past.length-1];
 app.innerHTML=banner('Spot the First Step',['Projectile Motion','For when you get stuck starting'])+`<div class="in cols two">${side('drill')}<div><section><h2>How it works</h2><p class="lead">You see a problem and choose the idea that opens it. There is nothing to calculate. Aim to choose within 20 seconds, even if you are not certain. A quick wrong guess teaches you more than a long stare.</p><div class="act"><button class="btn main" id="dg">Start the drill</button>${lp?`<span>Last time: ${lp.r} of ${lp.n} right, ${lp.t} seconds each</span>`:''}</div></section>
 <section><h2>The six ideas</h2><p class="lead">Most problems open with one of these. When you are stuck, run down the list instead of staring at the page.</p><table><thead><tr><th>What you notice</th><th>The idea</th><th>First move</th></tr></thead><tbody>${IDEAS.map(m=>`<tr><td class="wr">${m.see}</td><td><b>${m.n}</b></td><td class="wr">${fmt(m.go)}</td></tr>`).join('')}</tbody></table></section>
 <section><h2>A routine for every problem</h2><ol class="lead"><li>Say what the question asks for: a time, a distance, a height, a speed or an angle.</li><li>Look at the diagram. Does it land level with the start, above it, or below it?</li><li>Do you know the time? If not, finding it is usually the first job.</li><li>Write one equation, even if you cannot see the end yet. The next step often shows up once the first is on paper.</li></ol></section></div></div>`;
 $('#dg').onclick=()=>{const by={};Object.keys(DRILL).sort(()=>Math.random()-.5).forEach(i=>(by[DRILL[i]]??=[]).push(i));const c=[];while(c.length<10)for(const k of Object.keys(by).sort(()=>Math.random()-.5))if(c.length<10&&by[k].length)c.push(by[k].pop());drillQ({ids:c,i:0,r:[]})};
}
function drillQ(d){
 stopAll();if(d.i==d.ids.length)return drillEnd(d);const b=byId[d.ids[d.i]],key=IDEAS.findIndex(m=>m.k==DRILL[b.id]);let t=0,done=false;const t0=performance.now();
 app.innerHTML=`<div class="in"><div class="bar"><span class="crumb"><a href="#drill" id="dq">Spot the first step</a> / Problem ${d.i+1} of ${d.ids.length}</span></div><div class="qa"><div><div class="stage" id="st"></div><div class="tbar"><i id="tb"></i></div></div><div><p class="q">${fmt(b.q.replace(/ Set (it|the angle), then launch\./,''))}</p><p class="meta" id="dh">Which idea opens this problem?</p>${IDEAS.map((m,i)=>`<div class="opt"><button data-m="${i}"><b class="l">${i+1}</b><span>${m.n}</span></button></div>`).join('')}<div id="df" role="status"></div></div></div></div>`;
 $('#dq').onclick=e=>{e.preventDefault();drill()};
 const st=$('#st'),s={reveal:false,pick:null,t:null};if(b.type=='aim')s.aim={[b.v]:b.start};watch(st,()=>draw(st,b.fig,s,b));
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
const has=(b,a)=>!!a&&(b.type=='num'?a.v!=null&&a.v!==''&&isFinite(parse(a.v)):a.v!=null);
const parse=s=>{const m=String(s).replace(/,/g,'').replace(/×\s*10\^?/,'e').trim();return m===''?NaN:Number(m)};
function right(b,a){if(!has(b,a))return false;const v=a.v;
 if(b.type=='mcq'||b.type=='spot')return v===b.k;
 if(b.type=='num'){const n=parse(v);return Math.abs(n-b.k)<=(b.abs||Math.abs(b.k)*(b.rel||.03))}
 if(b.type=='aim')return Math.abs(v-b.k)<=b.tol+1e-9||(b.alt!=null&&Math.abs(v-b.alt)<=b.tol+1e-9);
 return Math.hypot(v[0]-b.k[0],v[1]-b.k[1])<=b.tol}
const over=(b,a)=>(a?.t||0)>PACE[b.l],mark=(b,a)=>{S.hist[b.id]=right(b,a)?1:0;(S.slow??={})[b.id]=over(b,a)?1:0};
const shown=(q,b)=>q.done||(q.m=='p'&&q.a[b.id]?.sub);
const keyText=b=>b.type=='mcq'?'Choice '+'ABCD'[b.k]:b.type=='spot'?'Point '+b.k:b.type=='vec'?`v_x = ${b.k[0].toFixed(0)} m/s, v_y = ${b.k[1].toFixed(0).replace('-','−')} m/s`:`${+b.k.toPrecision(3)}${b.u=='°'?'':' '}${b.u}`;
const prompt={spot:'Click a point on the diagram.',vec:'Drag the blue arrow tip, or use the sliders.',aim:'',num:'',mcq:''};
function check(){
 stopAll();const q=S.ses;if(!q)return home();const b=byId[q.ids[q.i]],a=q.a[b.id]??={},rv=shown(q,b),ok=rv&&right(b,a),n=q.ids.length;
 if(b.type=='vec'&&!a.v)a.d??=[12,12];const vec=()=>a.v||a.d;
 app.innerHTML=`<div class="in"><div class="bar"><span class="crumb"><a href="#home">Course home</a> / <a href="#unit-${b.s}">Unit ${SKILLS.indexOf(skill(b.s))+1}: ${skill(b.s).n}</a> / ${LV[b.l]}</span><div class="dots" role="group" aria-label="Questions">${q.ids.map((id,i)=>{const x=byId[id],r=shown(q,x);return`<button data-i="${i}" ${i==q.i?'aria-current="true"':''} aria-label="Question ${i+1}${r?right(x,q.a[id])?over(x,q.a[id])?', right but slow':', right':', wrong':has(x,q.a[id])?', answered':''}${q.a[id]?.flag?', flagged':''}" class="${r?right(x,q.a[id])?over(x,q.a[id])?'r s':'r':'w':has(x,q.a[id])?'a':''} ${q.a[id]?.flag?'f':''}">${i+1}</button>`}).join('')}</div></div>
 <div class="qa"><div><div class="stage" id="st"></div><div id="ctl"></div><p class="src"><a href="${SRC}#${b.id}" target="_blank" rel="noopener">View source</a>. ${b.fg||'Diagram drawn from the values in the source.'} Reworded for this check.</p></div>
 <div><p class="q">${fmt(b.q)}</p>${rv?'':`<div class="pace"><span id="ck"></span><button id="ckb" type="button"></button></div><div id="help" role="status"></div>`}<div id="ans"></div><div class="act" id="act"></div><div id="fb" aria-live="polite"></div><p class="keys">${b.type=='mcq'&&!rv?'<kbd>A</kbd> to <kbd>D</kbd> choose, ':''}${q.m=='p'&&!rv?'<kbd>H</kbd> first step, ':''}<kbd>Enter</kbd> ${rv||q.m=='c'?'next':'check'}, <kbd>←</kbd> <kbd>→</kbd> move between questions${rv?', <kbd>R</kbd> replay':''}</p></div></div></div>`;
 const st=$('#st'),sh=b.fig.shots[0],state={reveal:rv,pick:a.v,t:null};if(b.type=='vec')state.vec=vec();if(b.type=='aim')state.aim={[b.v]:a.v??b.start};
 const paint=()=>draw(st,b.fig,state,b);watch(st,paint);
 const set=v=>{a.v=v;a.f??=a.t||0;save();sync()};
 if(!rv){const T=PACE[b.l],prac=q.m=='p';a.t||=0;
  const tick=()=>{$('#ck').textContent=S.noclock?'':`${clock(a.t)}, aim for about ${clock(T)}`;$('#ck').className=S.noclock?'':a.t>T?'late':'fine';$('#ckb').textContent=S.noclock?'Show the clock':'Hide'};
  const help=()=>{const n=a.h||0,el=$('#help'),late=!prac&&a.t>T,stuck=a.t>=30&&a.f==null;
   const m=prac?(!n?`<p>${stuck?'<b>Been looking for a while?</b> You do not need the whole solution yet. Take one step.':'Not sure how to begin?'}</p><button class="btn ${stuck?'main':''}" id="h1">Show me the first step</button>`:`<p><b>First step:</b> ${fmt(HINT[b.id][0])}</p>${n>1?`<p><b>Set it up:</b> ${fmt(HINT[b.id][1])}</p>`:'<button class="btn" id="h1">Show me the setup</button>'}`):late?'<p><b>Past the pace for this one.</b> Pick your best guess, flag it, and come back if there is time.</p>':stuck?'<p><b>Start moving:</b> what does it ask for, what is given, and does it land level with the start?</p>':'';
   if(el._m!==m){el._m=m;el.innerHTML=m;el.className=m?(stuck||late?'help on':'help'):'';const h=$('#h1');if(h)h.onclick=()=>{a.h=n+1;a.f??=a.t;save();help()}}};
  $('#ckb').onclick=()=>{S.noclock=!S.noclock;save();tick()};tick();help();
  every(()=>{a.t++;tick();help();if(a.t%5==0)save()})}
 const ans=$('#ans');
 if(b.type=='mcq')ans.innerHTML=b.c.map((c,i)=>`<div class="opt ${a.out?.includes(i)&&!rv?'out':''} ${rv?i==b.k?'r':i===a.v?'w':'':''}"><button data-c="${i}" aria-pressed="${a.v===i}" ${rv?'disabled':''}><b class="l">${'ABCD'[i]}</b>${typeof c[0]=='string'?`<span>${fmt(c[0])}</span>`:mini(c[0])+`<span class="meta">Graph ${'ABCD'[i]}</span>`}</button>${rv?'':`<button class="x" data-x="${i}" aria-label="Cross out choice ${'ABCD'[i]}">abc</button>`}${rv&&c[1]?`<p>${fmt(c[1])}</p>`:''}</div>`).join('');
 if(b.type=='num'){ans.innerHTML=`<label class="num" for="nm"><span>Answer</span><input id="nm" inputmode="text" autocomplete="off" ${rv?'disabled':''}><span>${b.u}</span></label>`;$('#nm').value=a.v??'';$('#nm').oninput=e=>set(e.target.value);$('#nm').onkeydown=e=>{if(e.key=='Enter'&&has(b,a))(q.m=='p'?submit():move(1))}}
 if(prompt[b.type]&&!rv)ans.innerHTML=`<p class="meta" id="hint">${prompt[b.type]}</p>`;
 const ctl=$('#ctl');
 if(b.type=='aim'&&!rv){ctl.className='ctl';ctl.innerHTML=`<label>${b.v=='a'?'Launch angle':'Launch speed'} <output id="ao"></output><input type="range" id="ai" min="${b.min}" max="${b.max}" step="${b.step}"></label>`;const i=$('#ai');i.value=a.v??b.start;const f=()=>{$('#ao').textContent=i.value+(b.u=='°'?'°':' '+b.u);state.aim={[b.v]:+i.value};paint()};i.oninput=()=>{f();set(+i.value)};f();ans.innerHTML='<p class="meta">Work it out first, then set the slider under the diagram. The path stays hidden until you launch.</p>'}
 if(b.type=='vec'&&!rv){ctl.className='ctl';const m=b.vmax;ctl.innerHTML=`<label>Horizontal part <output id="xo"></output><input type="range" id="xi" min="${-m}" max="${m}"></label><label>Vertical part <output id="yo"></output><input type="range" id="yi" min="${-m}" max="${m}"></label>`;
  const f=()=>{const v=vec();state.vec=v;$('#xi').value=v[0];$('#yi').value=v[1];$('#xo').textContent=(v[0]+' m/s').replace('-','−');$('#yo').textContent=(v[1]+' m/s').replace('-','−');paint()};
  $('#xi').oninput=$('#yi').oninput=()=>{set([+$('#xi').value,+$('#yi').value]);f()};f();
  st.onpointerdown=e=>{if(!e.target.classList.contains('tip'))return;e.preventDefault();const c=x=>Math.round(Math.max(-m,Math.min(m,x))),mv=e=>{const r=st.getBoundingClientRect(),o=st._v;set([c((e.clientX-r.left-o.x)/o.s),c((o.y-(e.clientY-r.top))/o.s)]);f()},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}}
 if(b.type=='spot'&&!rv){const p=e=>{const g=e.target.closest('.spot');if(!g||(e.key&&e.key!='Enter'&&e.key!=' '))return;e.preventDefault();state.pick=g.dataset.p;set(g.dataset.p);paint();$('#hint').textContent='You chose point '+g.dataset.p+'.';if(e.key)$(`[data-p=${g.dataset.p}]`,st).focus()};st.onclick=p;st.onkeydown=p;if(a.v)$('#hint').textContent='You chose point '+a.v+'.'}
 $$('[data-c]',ans).forEach(x=>x.onclick=()=>{const i=+x.dataset.c;a.out=(a.out||[]).filter(j=>j!=i);set(i);$$('[data-c]',ans).forEach(y=>{y.setAttribute('aria-pressed',y==x);if(y==x)y.parentNode.classList.remove('out')})});
 $$('[data-x]',ans).forEach(x=>x.onclick=()=>{const i=+x.dataset.x,o=a.out||[];a.out=o.includes(i)?o.filter(j=>j!=i):[...o,i];if(a.v===i){a.v=null;$(`[data-c="${i}"]`).setAttribute('aria-pressed',false)}x.parentNode.classList.toggle('out',a.out.includes(i));save();sync()});
 $$('.dots button').forEach(d=>d.onclick=()=>{q.i=+d.dataset.i;save();check()});
 const move=d=>{q.i=Math.max(0,Math.min(n-1,q.i+d));save();check();scrollTo(0,0)};
 const finish=()=>{q.done=true;if(q.m=='c')for(const id of q.ids)mark(byId[id],q.a[id]);save();go('results')};
 const submit=()=>{a.sub=1;mark(b,a);save();check();app.focus({preventScroll:true})};
 const last=q.i==n-1,act=$('#act');
 const left=()=>q.ids.filter(id=>!has(byId[id],q.a[id])).length;
 act.innerHTML=`${q.m=='p'&&!rv?`<button class="btn main" id="sub">${b.type=='aim'?'Launch':'Check answer'}</button>`:''}${q.i?'<button class="btn" id="pv">Back</button>':''}${!last?`<button class="btn ${q.m=='c'||rv?'main':''}" id="nx">Next</button>`:''}${q.done?'<button class="btn" id="rs">Results</button>':last?`<button class="btn ${q.m=='c'||rv?'main':''}" id="fin">Finish</button>`:''}${q.m=='c'&&!q.done?`<button class="btn" id="fl" aria-pressed="${!!a.flag}">${a.flag?'Remove flag':'Flag for review'}</button>`:''}`;
 const on=(i,f)=>{const e=$('#'+i);if(e)e.onclick=f};
 on('sub',submit);on('pv',()=>move(-1));on('nx',()=>move(1));on('rs',()=>go('results'));on('fl',()=>{a.flag=!a.flag;save();check()});
 on('fin',e=>{const l=left();if(l&&q.m=='c'&&!e.target.dataset.y){e.target.dataset.y=1;e.target.textContent=`Finish with ${l} unanswered?`}else finish()});
 function sync(){const s=$('#sub');if(s)s.disabled=!has(b,a);const d=$$('.dots button')[q.i];if(d&&!rv)d.classList.toggle('a',has(b,a))}sync();
 if(rv){
  $('#fb').innerHTML=`<p class="res ${ok?'r':'w'}">${ok?'Correct':has(b,a)?'Not quite':'Not answered'}${b.type=='mcq'||(ok&&b.type=='spot')?'':`. Answer: ${fmt(keyText(b))}`}</p><div class="why"><div><h3>What is happening</h3><p>${fmt(b.see)}</p></div><div><h3>The math</h3><p>${fmt(b.do)}</p></div><div><h3>Does it make sense?</h3><p>${fmt(b.check)}</p></div></div>`;
  if(!b.fig.plot){const own=b.type=='aim'&&has(b,a),T=()=>{const h={...sh,...(state.aim||{})};return state.aim?flight(h,b.fig):Math.max(...b.fig.shots.map(s=>(s.t0||0)+s.T))};
   ctl.innerHTML=`<div class="play"><button class="btn" id="pl">Replay</button><input type="range" id="tm" min="0" max="1" step=".002" aria-label="Time in flight"></div><p class="read" id="rd"></p>${b.type=='aim'&&!ok?'<div class="act" style="margin-top:8px"><button class="btn" id="tog"></button></div>':''}`;
   if(b.type=='aim'&&!ok&&!own)state.aim={[b.v]:+b.k.toPrecision(3)};
   const show=t=>{state.t=t;$('#tm').value=t/T();const cur=b.fig.shots.find(s=>t>=(s.t0||0)-1e-6&&t<=(s.t0||0)+(s.T||1e9)+1e-6)||sh,p=pos({...cur,...(state.aim||{})},t-(cur.t0||0),b.fig.g),f=(v,u)=>v.toFixed(Math.abs(v)<10?2:1).replace('-','−').replace(/^−(0\.?0*)$/,'$1')+' '+u;$('#rd').innerHTML=[['t',f(t,'s')],['x',f(p.x,'m')],['y',f(p.y,'m')],['v<sub>x</sub>',f(p.vx,'m/s')],['v<sub>y</sub>',f(p.vy,'m/s')]].map(r=>`<span>${r[0]} = ${r[1]}</span>`).join('');paint()};
   let stop=()=>{};const run=()=>{stop();stop=animate(T(),show)};$('#pl').onclick=run;$('#tm').oninput=e=>{stop();show(e.target.value*T())};
   const tg=$('#tog');if(tg){let mine=own;const lab=()=>tg.textContent=mine?'Show the correct launch':own?'Show my launch':'Correct launch shown';lab();tg.disabled=!own;tg.onclick=()=>{mine=!mine;state.aim={[b.v]:mine?a.v:+b.k.toPrecision(3)};lab();run()}}
   if(b.type=='aim')run();else show(T()*.5)}}
}

/* ---------- results ---------- */
function results(){
 stopAll();const q=S.ses;if(!q||!q.done)return home();const ok=id=>right(byId[id],q.a[id]),n=q.ids.length,r=q.ids.filter(ok).length,miss=q.ids.filter(i=>!ok(i));
 const g=SKILLS.map(s=>{const i=q.ids.filter(x=>byId[x].s==s.id);return[s,i.filter(ok).length,i.length]}).filter(x=>x[2]),low=[...g].sort((a,b)=>a[1]/a[2]-b[1]/b[2])[0],tm=q.ids.filter(i=>q.a[i]?.t),fs=tm.filter(i=>q.a[i].f!=null),fast=tm.filter(i=>q.a[i].t<=PACE[byId[i].l]).length,av=fs.length?Math.round(fs.reduce((s,i)=>s+q.a[i].f,0)/fs.length):0,slow=[...fs].sort((a,b)=>q.a[b].f-q.a[a].f)[0];
 app.innerHTML=`<div class="in cols two" style="padding-top:28px">${side('')}<div><section><h1>${miss.length?`Work next on ${low[0].n.toLowerCase()}`:'Every answer correct'}</h1>${miss.length?`<p class="lead"><a href="#unit-${low[0].id}">Review the unit idea</a>, then retry what you missed.</p>`:''}<div class="score"><div><strong>${r}/${n}</strong></div><div>${g.map(([s,a,b])=>`<div class="sk"><span>${s.n}</span><i><u style="width:${a/b*100}%"></u></i><span>${a}/${b}</span></div>`).join('')}</div></div><div class="act">${miss.length?`<button class="btn main" id="re">Retry the ${miss.length} missed</button>`:''}<button class="btn" id="hm">Back to course home</button></div></section>${fs.length?`<section><h2>Your pace</h2><p class="lead">You took your first step after ${av} seconds on average, and kept to the target time on ${fast} of ${tm.length}. ${q.a[slow].f>30?`Your slowest start was question ${q.ids.indexOf(slow)+1}, at ${clock(q.a[slow].f)}. `:''}${av>30?'The next thing to train is spotting the idea sooner.':'You are getting going quickly.'}</p><div class="act"><a class="btn" href="#drill">Practice first steps</a></div></section>`:''}<section><h2>Review each question</h2><ul class="list">${q.ids.map((id,i)=>`<li><button data-i="${i}"><b style="color:var(--${ok(id)?'ok':'no'})">${ok(id)?'Right':'Missed'}</b><span>${fmt(byId[id].q)}${q.a[id]?.t?` <small class="tm ${over(byId[id],q.a[id])?'late':'fine'}">${clock(q.a[id].t)} of ${clock(PACE[byId[id].l])}</small>`:''}</span></button></li>`).join('')}</ul></section></div></div>`;
 if(miss.length)$('#re').onclick=()=>start(miss,'p');$('#hm').onclick=()=>go('home');$$('.list button').forEach(x=>x.onclick=()=>{q.i=+x.dataset.i;save();go('check')});
}
const V={home,check,results,build,drill};
function route(){const h=location.hash.slice(1);h.startsWith('unit-')?unit(h.slice(5)):(V[h]||home)();scrollTo(0,0)}
addEventListener('hashchange',route);
// laptop shortcuts on question pages
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;if(location.hash=='#drill'&&!e.target.matches('input')){const x=$(`[data-m="${'123456'.indexOf(e.key)}"]`);if(x&&!x.disabled&&e.key.length==1){e.preventDefault();x.click()}else if(e.key=='Enter'&&!e.target.matches('a,button:not([data-m])')){const y=$('#dn');if(y){e.preventDefault();y.click()}}return}if(location.hash!='#check')return;const t=e.target,k=e.key.toLowerCase(),c=s=>{const x=$(s);if(x&&!x.disabled){e.preventDefault();x.click();return 1}};
 if(t.matches('input,.spot'))return;if('abcd'.includes(k)&&k.length==1)c(`[data-c="${'abcd'.indexOf(k)}"]`);
 else if(k=='enter'&&!t.matches('a,button:not([data-c])'))$('#sub')?c('#sub'):c('#nx')||c('#fin');
 else if(k=='arrowright')c('#nx');else if(k=='arrowleft')c('#pv');else if(k=='r')c('#pl');else if(k=='h')c('#h1')});
$('#eqb').onclick=e=>{const x=$('#eq');x.hidden=!x.hidden;e.currentTarget.setAttribute('aria-expanded',!x.hidden)};
const hot=window.claude?.hot;hot?.snapshot(()=>({S}));
const boot=d=>{if(d?.S)S=d.S;route()};hot?.ready?hot.ready(boot):boot(hot?.data);
}
