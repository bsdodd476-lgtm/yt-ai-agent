// ===== Ixtirochi Lola — 1-qism "Chaqmoq uyg'ondi" (9 sahna x 4 s) =====
// Qishki Toshkent mahallasi, Yangi yil kechasi. Lola samovar + televizordan robot yig'adi.
function lola(o){const t=o.t||0;
 push(T(o.x||0,o.y||0,o.z||0));push(RY(o.ry||0));push(RX(o.lean||0));push(S(0.82,0.82,0.82),0.82);
 B(-0.12,0.3,0,0.2,0.6,0.22,'#2a2a3a');B(0.12,0.3,0,0.2,0.6,0.22,'#2a2a3a');
 B(-0.12,0.04,0.04,0.22,0.08,0.3,'#5a2a1a');B(0.12,0.04,0.04,0.22,0.08,0.3,'#5a2a1a');
 const at=['#d42a3a','#f2c230','#1f8a5a','#2a5ad4','#f2c230'];
 for(let i=0;i<7;i++)B(-0.36+i*0.12,0.8,0,0.121,0.5,0.46,at[i%5],{sp:.45}); // atlas skirt
 for(let i=0;i<5;i++)B(-0.24+i*0.12,1.25,0,0.121,0.42,0.36,at[(i+2)%5],{sp:.45});
 B(-0.2,1.27,0.01,0.2,0.46,0.38,'#1f3f9a',{sp:.3});B(0.2,1.27,0.01,0.2,0.46,0.38,'#1f3f9a',{sp:.3}); // kamzul
 B(0,1.05,0,0.62,0.06,0.4,'#d4a82a',{sp:.8});
 for(const s of[-1,1]){const a=s<0?(o.armL||0):(o.armR||0);const az=s<0?(o.armLz||0):(o.armRz||0);
  push(T(s*0.4,1.44,0));push(RX(-a));push(RZ(s*az));B(0,-0.24,0,0.18,0.5,0.2,at[s<0?0:3]);B(0,-0.54,0,0.17,0.14,0.18,'#e8b08a');
  if(s>0&&o.torch){push(T(0,-0.62,0.06));B(0,0,0,0.08,0.08,0.24,'#3a3a40',{sp:.8});B(0,0,0.13,0.1,0.1,0.02,'#fff6c0',{e:'#fff0b0',ek:4*o.torch});if(o.torchP)o.torchP(P(0,0,0.16));pop();}
  pop();pop();pop();}
 push(T(0,1.5,0));push(RY(o.hy||0));push(RX(o.hx||0));push(RZ(o.hz||0));
 B(0,0.3,0,0.56,0.56,0.54,'#e8b08a',{sp:.3});
 const fz=0.275;const gog=o.gog||0;
 if(gog<0.5)animeEyes(fz,{open:o.eyeOpen??1,iris:'#3a2414',browA:o.browA??0.0,ey:0.31,ew:0.12,eh:o.eyeH||0.17,ex:0.125,brow:'#1a1210'});
 const mo=o.mouth||0;B(0,0.13,fz,0.1+mo*0.05,0.02+mo*0.09,0.02,'#5a1a18');if(mo>0.2)B(0,0.13-mo*0.03,fz+0.004,0.07,0.025*mo,0.02,'#e0606a');
 for(const s of[-1,1])B(s*0.19,0.19,fz,0.07,0.04,0.01,'#f0a0a0',{sp:.2}); // cheeks
 // hair
 B(0,0.6,-0.02,0.6,0.14,0.6,'#1a1210',{sp:.3});B(0,0.33,-0.28,0.6,0.6,0.06,'#1a1210');
 for(const s of[-1,1]){B(s*0.29,0.4,0,0.05,0.38,0.56,'#1a1210');B(s*0.15,0.52,0.27,0.2,0.08,0.04,'#1a1210',{r:[0,0,s*0.25]});}
 for(const s of[-1,1]){let bx=s*0.2,by=0.18,bz=-0.32;const sw=Math.sin(t*3+s)*0.05+(o.braid||0);
  for(let j=0;j<6;j++){B(bx,by,bz,0.12,0.12,0.12,'#1a1210',{r:[0,0,0.4*((j%2)-0.5)]});by-=0.11;bz-=0.02+sw*0.3*j*0.2;bx+=s*0.01;}
  B(bx,by+0.02,bz,0.16,0.06,0.1,'#d42a3a');}
 // goggles: on forehead (gog=0) or over the eyes (gog=1)
 const gy=lerp(0.52,0.32,gog);
 B(0,gy,0.26,0.6,0.05,0.04,'#3a2a20');
 for(const s of[-1,1]){B(s*0.13,gy,0.285,0.17,0.13,0.05,'#4a4a50',{sp:.9});B(s*0.13,gy,0.31,0.12,0.09,0.01,'#7fe0ff',{e:[0.4*gog+0.1,0.9*gog+0.3,1.2*gog+0.4],sp:1});}
 if(o.soot){for(let i=0;i<5;i++)B(-0.2+i*0.1,0.2+((i*37)%5)*0.04,fz+0.006,0.05,0.04,0.01,'#3a3030');
  for(let j=0;j<10;j++){const k=((t*0.6+j/10)%1);pt(P(Math.sin(j*3)*0.2,0.65+k*0.8,-0.05+Math.cos(j)*0.1),hex('#9a9aa0',0.5*(1-k)*o.soot),0.06+0.12*k);}}
 pop();pop();pop();pop();pop();pop();pop();}
function chaqmoq(o){const t=o.t||0,on=o.on||0,map=o.map||0;
 push(T(o.x||0,o.y||0,o.z||0));push(RY(o.ry||0));
 for(const s of[-1,1]){B(s*0.27,0.1,0.12,0.1,0.2,0.2,'#1c1c20');B(s*0.27,0.1,-0.12,0.1,0.2,0.2,'#1c1c20');}
 B(0,0.25,0,0.62,0.1,0.52,'#5a4a3a');
 const br='#c89b3c';
 B(0,0.56,0,0.5,0.5,0.5,br,{sp:1});B(0,0.37,0,0.52,0.04,0.52,'#9a6a1a',{sp:1});B(0,0.74,0,0.52,0.04,0.52,'#9a6a1a',{sp:1});
 B(0,0.88,0,0.42,0.16,0.42,br,{sp:1});
 B(0,0.5,0.28,0.08,0.06,0.12,br,{sp:1});B(0,0.46,0.33,0.04,0.06,0.04,br,{sp:1});
 for(const s of[-1,1])B(s*0.28,0.78,0,0.04,0.14,0.08,'#3a2a1a');
 // chest gauge
 B(0,0.6,0.255,0.16,0.16,0.02,'#f4f0e0',{sp:.8});B(0.02,0.62,0.268,0.02,0.07,0.01,'#c43b2f',{r:[0,0,-0.8+1.6*on]});
 B(0.17,1.06,-0.12,0.08,0.22,0.08,'#7a5a2a',{sp:.8});if(o.chimP)o.chimP(P(0.17,1.18,-0.12));
 // arms
 for(const s of[-1,1]){const a=s<0?(o.armL||0):(o.armR||0);const az=s<0?(o.armLz||0):(o.armRz||0);
  push(T(s*0.31,0.8,0));push(RX(-a));push(RZ(s*az));B(s*0.02,-0.2,0,0.08,0.42,0.08,'#8a8a90',{sp:.9});
  for(let j=0;j<3;j++)B(s*0.02,-0.06-j*0.12,0,0.1,0.02,0.1,'#5a5a60');
  B(s*0.02,-0.45,0,0.16,0.08,0.12,br,{sp:1});B(s*0.02-0.05,-0.52,0,0.04,0.1,0.1,br,{sp:1});B(s*0.02+0.05,-0.52,0,0.04,0.1,0.1,br,{sp:1});
  if(s>0&&o.clawP)o.clawP(P(s*0.02,-0.55,0));pop();pop();pop();}
 B(0,1.0,0,0.12,0.1,0.12,'#555',{sp:.8});
 // TV head
 push(T(0,1.05,0));push(RY(o.hy||0));push(RX(o.hx||0));push(RZ(o.hz||0));
 B(0,0.26,0,0.62,0.48,0.46,'#6a4424',{sp:.3});B(0,0.26,-0.26,0.4,0.3,0.12,'#4a3020');
 const gl=on*(0.75+0.25*Math.sin(t*30)*(o.glitch||0));
 const st=(o.static||0)*(0.7+0.3*Math.sin(t*50));B(0,0.26,0.232,0.46,0.34,0.02,'#0c1810',{e:[0.02+0.1*gl+0.2*st,0.06+0.28*gl+0.22*st,0.04+0.16*gl+0.26*st],sp:1});
 if(o.static>0){for(let i=0;i<70;i++){const r=q=>rnd(Math.floor(t*24)*97+i*13+q);B(-0.2+r(1)*0.4,0.11+r(2)*0.3,0.245,0.05,0.015+r(3)*0.03,0.005,'#ffffff',{e:hex('#ffffff',1.6*o.static*r(4))});}}
 const eyeK=on*(1-map);
 if(eyeK>0.02){const op=Math.max(0.06,o.eyeOpen??1);for(const s of[-1,1]){B(s*0.1,0.3+(o.eyeY||0),0.246,0.09,0.12*op,0.01,'#7aff9a',{e:hex('#5aff80',3.2*eyeK)});}
  B(0,0.17,0.246,0.14*(o.smile?1.2:0.8),0.02,0.01,'#7aff9a',{e:hex('#5aff80',2.2*eyeK)});}
 if(map>0.02){const g=hex('#5aff80',1.6*map);
  for(let i=0;i<5;i++)B(-0.2+i*0.1,0.26,0.246,0.006,0.32,0.005,'#5aff80',{e:hex('#5aff80',0.7*map)});
  for(let j=0;j<4;j++)B(0,0.12+j*0.09,0.246,0.44,0.006,0.005,'#5aff80',{e:hex('#5aff80',0.7*map)});
  for(let i=0;i<9;i++)B(-0.2+i*0.05,0.17+Math.sin(i*0.9)*0.05,0.247,0.05,0.015,0.005,'#7ac0ff',{e:hex('#5ab0ff',2*map)}); // river
  const bl=0.5+0.5*Math.sin(t*9);B(0.11,0.33,0.248,0.04,0.04,0.005,'#ff3a3a',{e:hex('#ff2a2a',4*map*bl)});
  if(o.mapP)o.mapP(P(0.11,0.33,0.26));}
 for(const s of[-1,1])B(s*0.18,0.6,0,0.02,0.32,0.02,'#a0a0a8',{r:[0,0,-s*0.35],sp:.9});
 B(0.33,0.34,0.1,0.04,0.06,0.06,'#2a2a2a');B(0.33,0.2,0.1,0.04,0.06,0.06,'#2a2a2a');
 if(o.headP)o.headP(P(0,0.26,0.24));
 pop();pop();pop();pop();
 pop();pop();}
function sparks(p,t,t0,n,col,k=1,sp=2.2){const a=t-t0;if(a<0||a>1.6)return 0;
 for(let i=0;i<n;i++){const r=q=>rnd(t0*100+i*7+q);const th=r(1)*6.283,ph=Math.acos(2*r(2)-1);const v=sp*(0.4+0.6*r(3));const d=v*a;
  pt([p[0]+Math.sin(ph)*Math.cos(th)*d,p[1]+Math.cos(ph)*d*0.8+0.4*a-2.2*a*a,p[2]+Math.sin(ph)*Math.sin(th)*d],hex(col,3.5*k*Math.exp(-a*2.6)),0.05+0.03*r(4));}
 return Math.exp(-a*7)}
function smoke(p,t,t0,n,k=1){const a=t-t0;if(a<0)return;for(let i=0;i<n;i++){const r=q=>rnd(t0*31+i*5+q);const u=((a*0.35+r(1))%1);
 pt([p[0]+(r(2)-0.5)*0.5*u*2,p[1]+u*1.4,p[2]+(r(3)-0.5)*0.4*u*2],hex('#a8a8b0',0.6*k*(1-u)*Math.min(1,a*4)),0.12+0.25*u);}}
function pole(x,z,lit){push(T(x,0,z));B(0,2.6,0,0.16,5.2,0.16,'#4a3a2a');B(0,4.9,0,1.4,0.08,0.08,'#3a2a1a');
 for(const s of[-1,1])B(s*0.6,5.0,0,0.06,0.12,0.06,'#d0d0d0',{sp:.8});
 B(0.3,4.5,0.12,0.22,0.12,0.22,'#2a2a2a');B(0.3,4.42,0.12,0.18,0.04,0.18,'#fff0c0',{e:hex('#ffd890',3*lit)});pop();}
function wires(x0,x1,y,z,n=10){for(let i=0;i<n;i++){const u=(i+0.5)/n;B(lerp(x0,x1,u),y-0.35*Math.sin(Math.PI*u),z,(x1-x0)/n*1.05,0.02,0.02,'#151515');}}
function workshop(t,bulb){ // ayvon shed around origin, open to +z
 B(0,1.5,-1.6,5,3,0.25,'#8a6a4a',{sp:.1});for(let i=-2;i<=2;i++)B(i*1.1,1.5,-1.45,0.08,3,0.06,'#5a4030');
 B(0,3.05,-0.2,5.4,0.16,3.2,'#4a3424');for(const s of[-1,1])B(s*2.4,1.5,1.2,0.18,3,0.18,'#5a4030');
 B(0,0.02,-0.4,5,0.04,2.6,'#6a5240',{sp:.2});
 B(1.6,0.85,-1.15,1.4,0.08,0.6,'#6a4a2a');for(const s of[-1,1])B(1.6+s*0.6,0.42,-1.15,0.08,0.84,0.5,'#4a3020');
 B(1.25,0.98,-1.15,0.3,0.18,0.2,'#3a5a8a',{sp:.6});B(1.75,0.95,-1.2,0.5,0.06,0.08,'#9a9aa0',{sp:.9});B(2.0,0.97,-1.0,0.12,0.12,0.12,'#c43b2f');
 B(-1.7,2.0,-1.45,1.2,0.05,0.25,'#5a4030');for(let i=0;i<4;i++)B(-2.15+i*0.3,2.15,-1.42,0.14,0.22,0.14,['#c89b3c','#2a5ad4','#d42a3a','#f4f0e0'][i],{sp:.8});
 B(0,2.95,0.2,0.02,0.3,0.02,'#222');B(0,2.72,0.2,0.16,0.2,0.16,'#fff0c0',{e:hex('#ffd890',4*bulb)});}
function mahalla(seed,winT){ // houses along the street; winT(i) -> window light 0..1 per house
 for(let i=0;i<6;i++){WIN=winT(i);building(-5.4,-1.5-i*3.0,3,3.2+rnd(seed+i)*1.6,2.6,seed+i,Math.PI/2);WIN=winT(i+6);building(5.4,-2.5-i*3.0,3,3.2+rnd(seed+i*3)*1.6,2.6,seed+i+40,-Math.PI/2);}
 WIN=winT(12);building(0,-19,8,5,3,seed+99);}
const WINT=(t,t0,dir)=>(i=>{const k=t0+i*0.13;return dir>0?(t>k?1:0):(t>k?0:1)});

// 1: HOOK — BANG, the TV head explodes, Lola thrown back
SC[0]=(t)=>{const e=nightEnv();WIN=1;const b=0.25;const af=t>b?Math.exp(-(t-b)*3.2):0;const sh=camShake(t,0.003+0.05*af);
 e.eye=[0.9+sh[0],1.3+sh[1],2.9-0.25*eo(t/4)];e.tgt=[-0.25,0.95,-0.4];e.fov=50;
 snowGround(41);workshop(t,t<b?1:0.15+0.1*Math.sin(t*40)*af);
 let hp=null;chaqmoq({t,x:-0.7,z:-0.5,ry:0.45,on:0,static:t>b?af:0,hx:0.15+0.3*af,hz:0.2*af,headP:p=>hp=p,armL:0.2,armR:0.3});
 const kb=ss(b,b+0.25,t)*(1-0.6*ss(1.5,2.5,t));
 lola({t,x:0.45,z:0.35,ry:-0.55,lean:-0.35*kb,armL:2.4*kb+0.4,armR:2.2*kb+0.3,armLz:0.4,armRz:0.4,soot:t>b?1:0,mouth:(t>0.45&&t<2.7)?0.4+0.6*Math.abs(Math.sin(t*12)):0.1,browA:0.5,eyeH:0.2,hx:-0.2*kb});
 let fl=0;if(hp){fl=sparks(hp,t,b,90,'#ffd070',1.2,2.6);smoke(hp,t,b,30,1);}
 snowfall(90,t,41,[-4,4,0,5,0.8,4]);
 e.flash=af*0.45;e.pl.push({p:[0,2.6,0.2],c:hex('#ffd890',t<b?1.6:0.4),r:6},{p:[-0.6,1.4,-0.1],c:hex('#ffc060',4*af),r:5},{p:[1.8,2.4,2.6],c:hex('#9fb4ff',0.4),r:6});return e};
// 2: the whole mahalla goes dark, house by house
SC[1]=(t)=>{const e=nightEnv();e.moonR=0.03;e.moon=[0.18,0.9];e.moonC=[1.1,1.1,1.0];
 e.eye=[0.2,1.3,5.8-0.4*eo(t/4)];e.tgt=[0,2.0,-6];e.fov=60;
 snowGround(42);mahalla(42,WINT(t,0.3,-1));WIN=0;
 const spk=Math.max(0,Math.sin(t*20))*(t<1.2?1:0);pole(-3.2,-3,t<0.4?1:0);pole(3.2,-9,t<1.1?1:0);wires(-3.2,3.2,4.9,-3);
 sparks([-2.6,4.95,-3],t,0.35,40,'#ffe080',1,1.6);
 lola({t,x:0.6,z:3.0,ry:Math.PI+0.4,hx:-0.45,armL:0.3,armR:0.3});
 snowfall(170,t,42,[-5,5,0,7,-8,4]);
 e.pl.push({p:[-2.6,4.9,-3],c:hex('#ffe080',2*spk),r:5},{p:[1.5,2.4,4.5],c:hex('#9fb4ff',0.45),r:7});return e};
// 3: torchlight — "samovar is copper; copper conducts"
SC[2]=(t)=>{const e=nightEnv();WIN=0;e.lc=hex('#6a80c0',0.5);
 e.eye=[0.55,1.25,2.2-0.2*eo(t/4)];e.tgt=[-0.45,0.85,-0.45];e.fov=46;
 snowGround(43);workshop(t,0);
 let tp=null;const tap=Math.max(0,Math.sin(t*9))*ss(1.6,1.8,t)*(1-ss(2.6,2.8,t));
 chaqmoq({t,x:-0.7,z:-0.5,ry:0.45,on:0,hx:0.25,hz:0.15});
 lola({t,x:0.15,z:0.15,ry:-0.85,torch:1,torchP:p=>tp=p,armR:1.3,armL:1.0+0.25*tap,armLz:-0.2,hy:0.15,mouth:(t>0.5&&t<3.6)?0.4+0.6*Math.abs(Math.sin(t*11)):0.1,browA:-0.1});
 if(tp)e.pl.push({p:[tp[0]-0.25,tp[1],tp[2]-0.25],c:hex('#fff0c0',2.2),r:3.5});
 snowfall(70,t,43,[-4,4,0,5,0.8,4]);
 e.pl.push({p:[1.8,2.4,2.6],c:hex('#9fb4ff',0.35),r:6});return e};
// 4: car battery, red and black cables, a click
SC[3]=(t)=>{const e=nightEnv();WIN=0;e.lc=hex('#6a80c0',0.5);
 e.eye=[0.6,0.85,1.6-0.15*eo(t/4)];e.tgt=[-0.35,0.45,-0.35];e.fov=48;
 snowGround(44);workshop(t,0);
 chaqmoq({t,x:-0.7,z:-0.5,ry:0.45,on:0,hx:0.25,hz:0.15});
 push(T(0.05,0,-0.15));B(0,0.2,0,0.5,0.36,0.32,'#1c1c22',{sp:.5});B(0,0.39,0,0.5,0.03,0.32,'#2a2a30');
 B(-0.15,0.43,0,0.07,0.06,0.07,'#d03030',{sp:.9});B(0.15,0.43,0,0.07,0.06,0.07,'#303030',{sp:.9});B(0,0.22,0.165,0.3,0.12,0.01,'#f2c230',{e:hex('#f2c230',0.3)});pop();
 const c=ss(0.4,1.2,t);
 for(let i=0;i<8;i++){const u=i/8;B(lerp(-0.1,-0.45,u),0.45+0.12*Math.sin(Math.PI*u),lerp(-0.15,-0.3,u)+0.02,0.06,0.03,0.06,'#d03030');}
 for(let i=0;i<8;i++){const u=i/8*c;B(lerp(0.2,-0.38,u),0.45+0.2*Math.sin(Math.PI*u),lerp(-0.15,-0.55,u),0.06,0.03,0.06,'#202020');}
 lola({t,x:0.55,z:0.15,ry:-1.0,armR:1.0+0.3*c,armL:0.8,armLz:-0.1,hx:0.35,mouth:(t>0.4&&t<3.6)?0.4+0.6*Math.abs(Math.sin(t*11)):0.1,torch:0});
 const fl=sparks([-0.38,0.6,-0.55],t,1.2,30,'#9fe0ff',1,1.2);
 e.pl.push({p:[0.2,1.2,0.6],c:hex('#fff0c0',1.0),r:3},{p:[-0.38,0.6,-0.4],c:hex('#9fe0ff',3*fl),r:2.5},{p:[1.8,2.4,2.6],c:hex('#9fb4ff',0.35),r:6});return e};
// 5: boot — static, then two green eyes; steam from the chimney
SC[4]=(t)=>{const e=nightEnv();WIN=0;e.lc=hex('#6a80c0',0.55);const on=ss(0.6,1.6,t);
 e.eye=[0.2,1.45,2.2-0.25*eo(t/4)];e.tgt=[-0.6,1.15,-0.5];e.fov=44;
 snowGround(45);workshop(t,0);
 let cp=null;chaqmoq({t,x:-0.7,z:-0.5,ry:0.45,on,static:(t<1.6?1-ss(1.2,1.6,t):0)+0.3*on*(t<2.0?1:0)*Math.max(0,Math.sin(t*30)),hx:0.25*(1-ss(1.6,2.6,t)),hz:0.15*(1-ss(1.6,2.6,t)),eyeOpen:ss(1.6,1.9,t)*(1-0.9*Math.max(0,Math.sin((t-3.0)*8))*(t>3.0&&t<3.4?1:0)),chimP:p=>cp=p,armL:0.2+0.4*ss(2.4,3.2,t),armR:0.3});
 if(cp)steam(cp,t,30,'#d8e0ff',1.0*on,1.1);
 e.pl.push({p:[-0.5,1.3,0.0],c:hex('#5aff80',1.6*on),r:3},{p:[1.8,2.4,2.6],c:hex('#9fb4ff',0.35),r:6});return e};
// 6: Lola jumps for joy, names him
SC[5]=(t)=>{const e=nightEnv();WIN=0;e.lc=hex('#6a80c0',0.55);const jy=Math.max(0,Math.sin(t*6.2))*0.32*(1-ss(2.6,3.2,t));
 e.eye=[0.6,1.25,3.0-0.25*eo(t/4)];e.tgt=[-0.2,1.0,-0.3];e.fov=48;
 snowGround(46);workshop(t,0);
 chaqmoq({t,x:-0.7,z:-0.5,ry:0.55,on:1,hz:-0.18*Math.sin(t*1.5),smile:1,armL:0.4,armR:0.3});
 lola({t,x:0.45,y:jy,z:0.25,ry:-0.6,armL:2.6,armR:2.6,armLz:0.3,armRz:0.3,braid:jy*0.4,mouth:(t>0.4&&t<2.9)?0.4+0.6*Math.abs(Math.sin(t*12)):0.5,browA:-0.15});
 for(let i=0;i<20;i++){const r=q=>rnd(i*17+q);const u=(t*0.5+r(1))%1;pt([0.45+(r(2)-0.5)*1.4,1.0+u*1.6,0.25+(r(3)-0.5)*0.8],hex(['#ffd24a','#5aff80','#ff6a8a'][i%3],1.8*(1-u)),0.05);}
 e.pl.push({p:[-0.5,1.3,0.0],c:hex('#5aff80',1.4),r:3},{p:[0.4,1.6,1.0],c:hex('#ffe0b0',0.5),r:4},{p:[1.8,2.4,2.6],c:hex('#9fb4ff',0.35),r:6});return e};
// 7: Chaqmoq raises his claw, an arc to the pole, the mahalla lights up again
SC[6]=(t)=>{const e=nightEnv();e.moonR=0.03;e.moon=[0.82,0.9];e.moonC=[1.1,1.1,1.0];
 e.eye=[0.05,1.5,4.7-0.4*eo(t/4)];e.tgt=[-0.3,2.2,-3];e.fov=60;
 snowGround(47);mahalla(47,WINT(t,1.4,1));WIN=1;
 const up=ss(0.2,0.9,t);let cl=null;
 chaqmoq({t,x:-0.6,z:1.0,ry:Math.PI+0.35,on:1,armR:2.6*up,armRz:0.2,clawP:p=>cl=p,hx:-0.3});
 lola({t,x:0.65,z:1.3,ry:Math.PI-0.3,hx:-0.35,armL:0.4,armR:0.4});
 pole(-3.2,-3,t>1.2?1:0);pole(3.2,-9,t>1.6?1:0);wires(-3.2,3.2,4.9,-3);
 const arc=ss(0.8,1.0,t)*(1-ss(1.6,1.9,t));
 if(cl&&arc>0){const tg=[-2.6,4.95,-3];for(let i=0;i<60;i++){const u=i/60;const j=(rnd(Math.floor(t*30)*7+i)-0.5)*0.25*Math.sin(Math.PI*u);
  pt([lerp(cl[0],tg[0],u)+j,lerp(cl[1],tg[1],u)+j,lerp(cl[2],tg[2],u)],hex('#a0e8ff',4*arc),0.07);}}
 const fl=fireworks(t,[{t0:2.6,p:[-2,9,-14],c:'#ffd24a',sp:3,big:1},{t0:3.3,p:[2.5,10,-15],c:'#5aff80',sp:3}]);
 snowfall(150,t,47,[-5,5,0,7,-6,4]);
 e.flash=arc*0.2+fl*0.1;e.pl.push({p:[-1.5,3,-1],c:hex('#a0e8ff',3*arc),r:8},{p:[1.5,2.4,4.5],c:hex('#9fb4ff',0.45),r:7},{p:[0,8,-12],c:hex('#ffe0a0',1.2*fl),r:16});return e};
// 8: twist — the eyes glitch into a map with a blinking red dot
SC[7]=(t)=>{const e=nightEnv();WIN=1;const m=ss(0.5,1.3,t);
 e.eye=[-0.15,1.32,0.95-0.2*eo(t/4)];e.tgt=[-0.6,1.3,-0.5];e.fov=40;
 snowGround(48);workshop(t,1);
 chaqmoq({t,x:-0.7,z:-0.5,ry:0.45,on:1,glitch:1,map:m,static:(t>0.3&&t<1.3)?0.8:0,hz:0.06*Math.sin(t*25)*(1-m)});
 e.pl.push({p:[-0.6,1.35,0.0],c:lerp3(hex('#5aff80',1.6),hex('#ff4040',1.2),0.4*m),r:3},{p:[0,2.6,0.2],c:hex('#ffd890',1.0),r:6});return e};
// 9: Lola pulls the goggles down, face lit by the map; KEYINGISI
SC[8]=(t)=>{const e=nightEnv();WIN=1;const g=ss(0.2,0.8,t);
 e.eye=[0.15,1.5,2.05-0.2*eo(t/4)];e.tgt=[0.3,1.42,0.25];e.fov=42;
 snowGround(49);workshop(t,0.6);
 chaqmoq({t,x:-0.6,z:-0.4,ry:0.6,on:1,map:1});
 lola({t,x:0.35,z:0.25,ry:-0.35,gog:g,armL:0.9*(1-g)+0.3,armR:0.3,hx:0.05,hy:-0.2,mouth:(t>0.5&&t<2.7)?0.3+0.5*Math.abs(Math.sin(t*10)):0.1});
 e.pl.push({p:[0.0,1.4,0.6],c:hex('#5aff80',1.2),r:2.5},{p:[0.05,1.5,0.4],c:hex('#ff4040',0.6*(0.5+0.5*Math.sin(t*9))),r:2},{p:[1.5,2.2,2.4],c:hex('#ffd0a0',0.35),r:5});return e};
