// node forces/test.js: recomputes every numeric answer from the given values, and checks the shape of each question.
const fs=require('fs');const {BANK,DAYS}=new Function(fs.readFileSync(__dirname+'/bank.js','utf8')+';return{BANK,DAYS}')(),{IDEAS}=new Function(fs.readFileSync(__dirname+'/coach.js','utf8')+';return{IDEAS}')();
const g=9.8,R=Math.PI/180,s=d=>Math.sin(d*R),c=d=>Math.cos(d*R),t=d=>Math.tan(d*R),q=Math.sqrt;
const T1=200/(s(41)+c(41)/c(63)*s(63)),H=76*g/(c(10)/s(15)*c(15)+s(10));
const E={f12:145*g,f13:6*530/250,f14:55+.5*g,f17:60/c(35),f18:T1,f19:H,f1b:2/t(30),f21:3/23,f23:75,f24:45*(g+7.5),f26:(30+30*c(30))/10,f27:60/(g-3.8)*(g+3.8),f28:g*t(35),f32:32,f34:2200*10/550,f35:800-90*1.2,f36:1900-1800*.55,f37:728+700*.55,f38:10000+3000*(20000-18000)/5000,
f44:.5*120*g,f45:(588-.3*120*g)/120,f46:q(2*.55*g*32),f48:(33*c(30)-.2*(15*g-33*s(30)))/15,f49:.1*45*g/(c(25)-.1*s(25)),f4a:.2*2*g+2*(10-.2*2*g-.3*g)/3,f52:g*s(30),f54:2*g*s(30),f55:100*(g*s(30)+2),f56:g*(s(10)-.1*c(10)),f57:(65*c(30)-5*g*s(30))/5,f58:(6*g*s(35)-13.4)/(6*g*c(35)),f59:(200*c(30)-10*g*s(30)-.5*(10*g*c(30)+200*s(30)))/10,f5a:(s(30)-.468/2/g)/c(30),
f61:g/5,f63:g/3,f66:q(2*g/5),f67:4*(g-(4*g-2*g*s(40))/6),f68:(15*g*s(53)-10*g*s(37))/25,f69:(8*g-4*g*s(37)-.4*4*g*c(37))/12,f73:q(.7*g*65),f74:60*(g+23.4**2/14),f76:40*(100/7-g),f78:q(g/5/t(30))};
let bad=0;const B=(id,m)=>{bad++;console.log('BAD',id,m)},ids=new Set;
for(const b of BANK){if(ids.has(b.id))B(b.id,'duplicate');ids.add(b.id);
 if(b.type=='num'||b.type=='aim'){if(E[b.id]==null)B(b.id,'no independent check');else if(Math.abs(b.k-E[b.id])>Math.abs(E[b.id])*.003)B(b.id,b.k+' vs '+E[b.id])}
 if(b.type=='aim'){const n=(b.k-b.min)/b.step,near=b.min+Math.round(n)*b.step;if(Math.abs(near-b.k)>b.tol||Math.abs(b.start-b.k)<=b.tol)B(b.id,'slider')}
 if(b.type=='mcq'){if(b.c.length!=4)B(b.id,'choices');b.c.forEach((x,i)=>{if((i==b.k)==!!x[1])B(b.id,'why '+i)})}
 if(b.type=='fbd'){if(!b.f.every(f=>f.n&&f.w&&f.L)||!b.k.every(i=>b.f[i]))B(b.id,'fbd')}
 if(!DAYS.some(d=>d.id==b.s)||b.h?.length!=2||!b.see||!b.do||!b.check||!b.fig)B(b.id,'missing part');
 if(b.d!='draw'&&!IDEAS.some(i=>i.k==b.d))B(b.id,'idea');
 // still objects: the drawn force arrows must add to zero; constant-velocity ones too
 const F=typeof b.fig.F=='function'?null:b.fig.F,r=b.fig.run;if(F&&!b.fig.nodot&&!b.fig.cap&&!(r&&r.a)&&!b.fig.net&&!['f31','f34','f77','f65'].includes(b.id)){const at={};F.forEach(([i,d,v])=>{(at[i]??=[0,0,0]);at[i][0]+=v*c(d);at[i][1]+=v*s(d);at[i][2]=Math.max(at[i][2],v)});for(const i in at)if(Math.hypot(at[i][0],at[i][1])>at[i][2]*.03)console.log('look: arrows do not cancel',b.id,i,at[i].map(x=>+x.toFixed(2)).join(' '))}}
console.log('bad',bad,'count',BANK.length);
