// ===== Sobir bobo: Yangi yil kechasi — 2-qism "Qizil qor" (9 sahna x 4 s) =====
// 1-yanvar tongi. Qor qizil yog'adi, shahar uxlab qoladi, qorovullar bobodan yordam so'raydi.
function redDawnEnv(k){const e=dawnEnv();k=k??1;
 e.top=lerp3(e.top,hex('#3a1a3a'),k);e.bot=lerp3(e.bot,hex('#ff7a6a'),k);e.cloud=lerp3(e.cloud,hex('#ff9a9a',0.9),k);
 e.lc=lerp3(e.lc,hex('#ffb0a0',1.15),k);e.sky=lerp3(e.sky,hex('#c07a9a',0.75),k);e.fog=lerp3(e.fog,hex('#c07a86',0.9),k);e.fogD=0.03;
 e.rim=lerp3(e.rim,hex('#ff8a8a',0.8),k);e.gnd=hex('#8a5058',0.5);e.moonR=0.07;e.moon=[0.22,0.2];e.moonC=[3.6,2.4,1.8];return e}
function redGround(seed,k){B(0,-0.25,-8,60,0.5,80,lerp3(hex('#c3ccdb'),hex('#c98a92'),k),{sp:.35});
 for(let x=-7;x<7;x+=0.9)for(let z=-14;z<5;z+=0.62){const r=rnd(x*13+z*7+seed);if(r<0.45)continue;
  const c=lerp3(lerp3(hex('#a8b3c6'),hex('#eef2f8'),r),lerp3(hex('#b0606c'),hex('#f0a0a8'),r),k);
  B(x+(Math.floor(z/0.62)%2)*0.45,0.0+r*0.03,z,0.84,0.07,0.56,c,{sp:.55});}}
function redSquare(seed,k){redGround(seed,k);
 for(let i=0;i<5;i++){building(-6.8,-2-i*3.3,3,4+rnd(seed+i)*3,2.6,seed+i,Math.PI/2);building(6.8,-3-i*3.3,3,4+rnd(seed+i*3)*3,2.6,seed+i+40,-Math.PI/2);}
 building(-2.5,-17,6,7,3,seed+99);building(4,-18,5,9,3,seed+98);
 // red snow caps on roofs
 for(let i=0;i<5;i++){B(-6.8,4+rnd(seed+i)*3+0.2,-2-i*3.3,2.8,0.1,3.2,lerp3(hex('#eef2f8'),hex('#e88a94'),k));B(6.8,4+rnd(seed+i*3)*3+0.2,-3-i*3.3,2.8,0.1,3.2,lerp3(hex('#eef2f8'),hex('#e88a94'),k));}}
// falling red snow
function redfall(n,t,seed,area,k=1,sp=1){for(let i=0;i<n;i++){const r=q=>rnd(seed+i*19+q);const h=area[3]-area[2];
 const y=area[3]-((r(1)*h+t*(0.45+r(2)*0.5)*sp)%h);const x=area[0]+r(3)*(area[1]-area[0])+Math.sin(t*(0.7+r(4))+r(5)*6)*0.25;const z=area[4]+r(6)*(area[5]-area[4]);
 const c=lerp3(hex('#e4ecff',0.55),hex('#ff3040',1.5),k);pt([x,y,z],[c[0]*(0.6+0.4*r(7)),c[1]*(0.6+0.4*r(7)),c[2]*(0.6+0.4*r(7))],0.035+r(8)*0.045);}}
// one big blocky snowflake (macro)
function flake(p,t,s,col,k){push(T(p[0],p[1],p[2]));push(RZ(t*0.8));push(RY(t*0.5));const e=hex(col,k);
 for(let i=0;i<3;i++){B(0,0,0,s,s*0.12,s*0.12,col,{r:[0,0,i*Math.PI/3],e,sp:1});
  for(const d of[-1,1]){push(RZ(i*Math.PI/3));B(d*s*0.32,0,0,s*0.05,s*0.32,s*0.06,col,{r:[0,0,0.6*d],e,sp:1});pop();}}
 pop();pop();pt(p,hex(col,1.2*k),s*1.6);}
// sleeping townsperson standing still, head down, Zzz rising
function sleeper(o){const t=o.t||0,i=o.i||0,c=o.c||'#3a5a8a';const sway=Math.sin(t*1.6+i*2)*0.04+(o.push||0);
 push(T(o.x||0,0,o.z||0));push(RY(o.ry||0));push(RZ(sway));
 B(-0.13,0.36,0,0.22,0.72,0.24,'#2b2b30');B(0.13,0.36,0,0.22,0.72,0.24,'#2b2b30');
 B(0,1.02,0,0.62,0.64,0.36,c,{sp:.3});
 for(const s of[-1,1])B(s*0.41,0.98,0.03,0.18,0.56,0.2,c,{r:[0.12,0,s*0.08]});
 push(T(0,1.38,0));push(RX(o.awake?0:0.45));
 B(0,0.22,0.02,0.44,0.44,0.42,'#e2b08a');
 if(o.awake){for(const s of[-1,1]){B(s*0.1,0.25,0.235,0.09,0.11,0.02,'#ffffff');B(s*0.1,0.24,0.245,0.05,0.07,0.02,'#2a1a10');}}
 else{for(const s of[-1,1])B(s*0.1,0.24,0.235,0.1,0.025,0.02,'#3a2418');}
 B(0,0.12,0.235,o.awake?0.1:0.06,o.awake?0.06:0.02,0.02,'#4a1510');
 // hat: doppi or scarf
 if(i%2==0){B(0,0.47,0.02,0.46,0.1,0.44,'#141414',{sp:.25});B(0,0.44,0.02,0.47,0.02,0.45,'#f0ede4');}
 else{B(0,0.46,0.0,0.5,0.14,0.48,o.c2||'#c43b2f');B(0,0.2,-0.2,0.48,0.42,0.06,o.c2||'#c43b2f');}
 // red snow on shoulders and head
 B(0,1.36,0,0.6,0.04,0.34,'#f09aa2');pop();pop();
 if(!o.awake)for(let j=0;j<3;j++){const k=((t*0.45+j/3+i*0.17)%1);const zp=P(0.3+k*0.35,1.95+k*0.7,0.1);pt(zp,hex('#ffd8e0',1.4*(1-k)),0.07+0.07*k);}
 else for(let j=0;j<8;j++){const k=((t*0.8+j/8)%1);const zp=P(Math.cos(j)*0.4*k,1.7+k*0.8,0.1+Math.sin(j)*0.3*k);pt(zp,hex('#ffd36a',2.2*(1-k)),0.06);}
 pop();pop();pop();}
// teapot with red frost (overrides the engine one: last declaration wins)
function teapot(o){const wc='#f4f6fa',bc='#1f4fb5';const fr=o.frost||0;
 push(T(0,-0.12,0.2));
 B(0,0,0,0.34,0.26,0.34,lerp3(hex(wc),hex('#f2c0c6'),fr*0.8),{sp:1});B(0,0,0,0.35,0.06,0.35,bc,{sp:1});
 if(o.crack){const c=o.crack;const g=1-fr;const ec=[4*c*g+3.4*c*fr,2.6*c*g+0.2*c*fr,0.5*c*g+0.25*c*fr];
  B(0.04,0.02,0.172,0.02,0.2*c,0.01,'#ffd36a',{e:ec});B(-0.02,0.08,0.172,0.08*c,0.02,0.01,'#ffd36a',{e:ec,r:[0,0,0.6]});B(0.07,-0.06,0.172,0.07*c,0.02,0.01,'#ffd36a',{e:ec,r:[0,0,-0.5]});}
 if(fr>0){for(let i=0;i<14;i++){const r=q=>rnd(i*7+q);if(r(1)>fr)continue;const a=r(2)*6.283;const y=(r(3)-0.5)*0.24;
  B(Math.cos(a)*0.175,y,Math.sin(a)*0.175,0.06+0.05*r(4),0.03,0.06+0.05*r(5),'#ffd6dc',{e:[0.9*fr,0.15*fr,0.2*fr],sp:1,r:[0,a,r(6)]});}}
 for(const s of[-1,1]){B(s*0.172,0.07,0,0.01,0.05,0.12,bc,{sp:1});B(0,0.07,s*0.172,0.12,0.05,0.01,bc,{sp:1});}
 B(0,0.155,0,0.22,0.05,0.22,wc,{sp:1});B(0,0.2,0,0.07,0.05,0.07,bc,{sp:1});
 if(o.lidP)o.lidP(P(0,0.23,0));
 B(0,-0.14,0,0.26,0.03,0.26,bc,{sp:1});
 push(T(0,-0.03,0.17));push(RX(-0.75));B(0,0,0.12,0.07,0.07,0.26,wc,{sp:1});B(0,0,0.255,0.08,0.08,0.02,bc,{sp:1});
 if(o.spout)o.spout(P(0,0,0.27));pop();pop();
 B(0,0.0,-0.2,0.05,0.2,0.05,wc,{sp:1});B(0,0.1,-0.19,0.05,0.04,0.06,wc);B(0,-0.1,-0.19,0.05,0.04,0.06,wc);
 pop();}
function steam(p,t,n,col,k,h=0.9){for(let i=0;i<n;i++){const r=q=>rnd(i*11+q);const u=((t*0.7+r(1))%1);
 pt([p[0]+Math.sin(u*6+r(2)*6)*0.08*u*3,p[1]+u*h,p[2]+Math.cos(u*5+r(3)*6)*0.06*u*3],hex(col,k*(1-u)),0.05+0.08*u);}}
const PEOPLE=['#3a5a8a','#6a3a5a','#2f6a4a','#7a5a2a','#4a4a7a'];

// 1: HOOK — macro red snowflake on the helmet, pull back: the whole square is red
SC[0]=(t)=>{const e=redDawnEnv(1);WIN=0;const k=eo(ss(0.9,3.7,t));
 const fy=lerp(3.15,2.52,ss(0,1.15,t));const fp=[0.02,fy,0.04];
 const m0=[0.12,fy+0.08,0.78];e.eye=[lerp(m0[0],0.8,k),lerp(m0[1],2.15,k),lerp(m0[2],5.4,k)];e.tgt=[lerp(fp[0],0,k),lerp(fp[1],1.9,k),lerp(fp[2],-2.2,k)];e.fov=lerp(30,56,k);
 redSquare(21,1);archa({t,x:1.6,z:-6.0,off:1,red:0.55});
 guard({t,x:0,armL:0.3,armR:0.3,hx:-0.32,mouth:(t>0.4&&t<2.6)?0.4+0.6*Math.abs(Math.sin(t*11)):0.3,browA:0.55,eyeH:0.2,sweat:t>2?1:0});
 flake(fp,t,0.13,'#ff3a4a',2.2);
 redfall(220,t,31,[-4,4,0,6,-7,2.5],1);
 e.pl.push({p:[0.3,2.9,0.6],c:hex('#ff4a5a',0.9),r:2.5},{p:[1.6,2.8,3.0],c:hex('#ffc0b0',0.7),r:7});return e};
// 2: everybody fell asleep standing; guard pokes one
SC[1]=(t)=>{const e=redDawnEnv(1);WIN=0;
 e.eye=[-1.6+0.5*eo(t/4),1.75,3.2];e.tgt=[0.4,1.35,-1.2];e.fov=52;
 redSquare(22,1);
 for(let i=0;i<5;i++)sleeper({t,i,x:-1.8+i*1.0,z:-1.0-((i*37)%3)*0.45,ry:0.1*(i-2),c:PEOPLE[i],c2:['#c43b2f','#1f4fb5','#d4a82a'][i%3],push:(i==2)?0.08*Math.max(0,Math.sin((t-1.2)*5))*ss(1.2,1.4,t)*(1-ss(2.6,3.2,t)):0});
 guard({t,x:0.25,z:0.25,ry:-0.35,armR:1.35*ss(0.8,1.3,t)*(1-ss(2.8,3.4,t)),armL:0.25,hx:0.1,hy:-0.4,mouth:(t>0.35&&t<3.0)?0.4+0.6*Math.abs(Math.sin(t*12)):0.2,browA:0.5,eyeH:0.19,sweat:1});
 redfall(200,t,32,[-4,4,0,6,-6,3],1);
 e.pl.push({p:[0,2.6,1.8],c:hex('#ffc0b0',0.6),r:6});return e};
// 3: three eyes over the clock tower — 07:00 — the first morning is "his"
SC[2]=(t)=>{const e=redDawnEnv(1);e.eyes=ss(0.0,1.0,t);WIN=0;const sh=camShake(t,0.004);
 e.eye=[0.6+sh[0],0.9+0.25*eo(t/4)+sh[1],6.4];e.tgt=[0.8,5.4,-6];e.fov=62;
 redSquare(23,1);clockTower(1.6,-7.5,'07:00','#ff3040',2.6+0.6*Math.sin(t*7));archa({t,x:-2.6,z:-5.2,off:1,red:0.8});
 for(let i=0;i<3;i++)sleeper({t,i:i+1,x:-1.2+i*1.3,z:-2.4,c:PEOPLE[i+1]});
 redfall(260,t,33,[-5,5,0,9,-9,4],1,1.3);
 e.pl.push({p:[0,9,-9],c:hex('#ff1a2a',2.2*e.eyes),r:20},{p:[1.6,6.6,-5.5],c:hex('#ff3040',1.4),r:6});return e};
// 4: guards rush into the teahouse, kneel before bobo
SC[3]=(t)=>{const e=redDawnEnv(0.8);WIN=0;
 e.eye=[-0.4,1.6,3.4-0.25*eo(t/4)];e.tgt=[-0.9,1.0,-1.3];e.fov=52;
 redGround(24,0.8);teahouse(t,1);
 bobo({t,sit:1,x:-1.7,y:0.64,z:-1.75,ry:0.7,cup:1,armL:0.95,elbL:1.25,armLz:-0.3,armR:0.45,elbR:0.6,armRz:-0.2,potZ:-0.1,crack:0.55,hx:0.08});
 const run=ss(0,1.2,t);
 for(const[i,x,z]of[[0,-0.75,-1.05],[1,0.25,-1.35]]){const kn=ss(1.0+i*0.25,1.45+i*0.25,t);const gx=lerp(x+3.0,x,run),gz=lerp(z+0.3,z,run);
  guard({t:t+i,x:gx,y:-0.4*kn,z:gz,ry:-Math.PI/2-0.15,hx:0.12*kn,armL:1.25*kn+Math.sin(t*14)*0.6*(1-kn),armR:1.25*kn-Math.sin(t*14)*0.6*(1-kn),armLz:0.15,armRz:0.15,
   mouth:(i==0&&t>0.4&&t<3.3)?0.4+0.6*Math.abs(Math.sin(t*12)):0.2,browA:0.6,eyeH:0.2,sweat:1});}
 redfall(120,t,34,[-4,4,0,5,0.5,4],0.9);
 e.pl.push({p:[-1.6,2.45,-0.6],c:hex('#ffb050',1.6),r:5},{p:[1.4,2.45,-0.6],c:hex('#ffb050',1.3),r:5},{p:[1.5,2.2,3.0],c:hex('#ffc0b0',0.5),r:6});return e};
// 5: close — a red flake lands on the teapot lid and hisses
SC[4]=(t)=>{const e=redDawnEnv(0.7);WIN=0;
 teahouse(t,1);redGround(25,0.7);
 let lid=null;
 bobo({t,x:0,z:-0.3,y:0,armR:0.95,elbR:0.55,armRz:-0.05,potZ:0,crack:0.6,armL:0.25,elbL:0.3,hx:0.22,lidP:p=>lid=p,glow:0.25*ss(2.4,3.2,t),mouth:(t>1.6&&t<3.6)?Math.abs(Math.sin(t*7))*0.6:0});
 if(lid){const fy=lerp(lid[1]+0.75,lid[1],ss(0,1.3,t));const melt=ss(1.3,1.6,t);
  if(melt<1)flake([lid[0]+0.02,fy,lid[2]],t,0.08*(1-melt),'#ff3a4a',2.4);
  steam(lid,t,26,'#ffd36a',2.0*ss(1.3,1.6,t),0.7);
  const d=0.15*eo(t/4);e.tgt=[lid[0]-0.3,lid[1]+0.2,lid[2]-0.1];e.eye=[lid[0]+0.35,lid[1]+0.75,lid[2]+1.9-d];e.fov=42;}
 e.pl.push({p:[-1.6,2.45,-0.6],c:hex('#ffb050',1.4),r:5},{p:[0.6,1.8,1.2],c:hex('#ffc0b0',0.5),r:4});return e};
// 6: bobo raises the teapot — red flakes turn gold in its warmth
SC[5]=(t)=>{const e=redDawnEnv(0.85);WIN=0;const up=ss(0.1,1.1,t);const g=ss(1.0,2.4,t);
 e.eye=[0.35,1.2,3.4-0.3*eo(t/4)];e.tgt=[0.15,2.0,-0.3];e.fov=56;
 redSquare(26,0.85);
 let lid=null;
 bobo({t,x:0,z:0,armR:0.4+1.9*up,elbR:0.4-0.3*up,armRz:-0.15,potX:-0.4*up,potZ:-0.1,crack:0.6+0.3*g,glow:0.2+0.4*g,lidP:p=>lid=p,armL:0.25,elbL:0.3,hx:-0.2*up,mouth:(t>0.5&&t<3.4)?Math.abs(Math.sin(t*7))*0.65:0});
 if(lid){const R=0.6+1.2*g;
  for(let i=0;i<260;i++){const r=q=>rnd(4000+i*19+q);const y=6-((r(1)*6+t*(0.45+r(2)*0.5))%6);const x=-3+r(3)*6+Math.sin(t*(0.7+r(4))+r(5)*6)*0.25;const z=-3+r(6)*5;
   const dd=Math.hypot(x-lid[0],y-lid[1],z-lid[2]);const w=ss(R,R*0.7,dd);const c=lerp3(hex('#ff3040',1.5),hex('#ffc84a',2.6),w);pt([x,y,z],c,0.04+r(8)*0.045);}
  steam(lid,t,30,'#ffd36a',1.8*g,0.8);
  e.pl.push({p:[lid[0],lid[1]+0.2,lid[2]+0.3],c:hex('#ffc84a',2.2*g+0.3),r:3+2*g});}
 e.pl.push({p:[1.4,2.4,2.6],c:hex('#ffc0b0',0.6),r:6});return e};
// 7: bobo pours, golden steam flows down the street, the first sleeper wakes
SC[6]=(t)=>{const e=redDawnEnv(0.85);WIN=0;
 e.eye=[2.3,2.0,4.0-0.3*eo(t/4)];e.tgt=[-0.5,1.25,-1.6];e.fov=56;
 redSquare(27,0.85);
 let sp=null;const tilt=ss(0.2,0.8,t);
 bobo({t,x:1.0,z:0.4,ry:-0.6,armR:0.9+0.35*tilt,elbR:0.35,armRz:-0.1,potX:0.9*tilt,potZ:-0.1,crack:0.7,armL:0.25,elbL:0.3,hx:0.1,glow:0.3,spout:p=>sp=p});
 const wake=ss(2.3,2.7,t);
 for(let i=0;i<4;i++)sleeper({t,i,x:-1.6+i*0.95,z:-1.6-(i%2)*0.5,c:PEOPLE[i],c2:['#c43b2f','#1f4fb5'][i%2],awake:i==1&&wake>0.5});
 if(sp&&tilt>0.6){for(let i=0;i<120;i++){const u=((i/120)+t*0.5)%1;const tg=[-0.65,2.0,-2.1];
  const x=lerp(sp[0],tg[0],u),z=lerp(sp[2],tg[2],u),y=lerp(sp[1],tg[1],u)+0.6*u*(1-u)+Math.sin(u*12+t*3)*0.06;pt([x,y,z],hex('#ffc84a',2.6*(1-0.4*u)),0.08+0.05*u);}}
 guard({t,x:-0.5,z:0.9,ry:Math.PI*0.2,hx:-0.1,armL:2.4*wake,armR:2.4*wake,armLz:0.3,armRz:0.3,mouth:(t>2.4&&t<3.8)?0.4+0.6*Math.abs(Math.sin(t*12)):0.3,browA:0.1,eyeH:0.18});
 redfall(150,t,37,[-4,4,0,6,-5,3],0.9);
 e.pl.push({p:[-0.6,1.9,-1.4],c:hex('#ffc84a',1.4),r:4},{p:[1.4,2.6,2.6],c:hex('#ffc0b0',0.6),r:7});return e};
// 8: twist — storm thickens, the eyes narrow, red frost grips the teapot
SC[7]=(t)=>{const k=ss(0.2,1.6,t);const e=darken(redDawnEnv(1),0.6*k);e.eyes=1;e.stars=0;WIN=0;const sh=camShake(t,0.003+0.01*k);
 e.eye=[0.3+sh[0],1.2+sh[1],4.6-0.4*eo(t/4)];e.tgt=[0,3.2,-4];e.fov=60;
 redSquare(28,1);archa({t,x:0,z:-5.0,off:1,red:1});
 bobo({t,x:0,z:0.2,ry:0.15,armR:0.6,elbR:0.6,armRz:-0.1,potZ:0,crack:0.8,frost:0.5*ss(1.6,3.8,t),armL:0.3,elbL:0.3,hx:-0.35});
 redfall(420,t,38,[-5,5,0,8,-7,4],1,1.9);
 e.pl.push({p:[0,9,-9],c:hex('#ff1a2a',2.6),r:22},{p:[0,1.2,1.2],c:hex('#ff6070',0.7),r:3});return e};
// 9: close — the teapot is freezing; bobo whispers; KEYINGISI
SC[8]=(t)=>{const e=darken(redDawnEnv(1),0.75);e.eyes=0.6;e.stars=0;WIN=0;e.fogD=0.04;
 redGround(29,1);let lid=null;
 bobo({lidP:p=>lid=p,t,x:0,z:-0.2,armR:1.15,elbR:0.75,armRz:-0.25,potZ:0.1,crack:0.9,frost:0.5+0.5*ss(0,2.2,t),armL:0.3,elbL:0.3,hx:0.3-0.4*ss(1.6,3.0,t),glow:0.15,mouth:(t>0.5&&t<2.3)?Math.abs(Math.sin(t*6))*0.45:0});
 redfall(160,t,39,[-3,3,0,5,-3,2.5],1,1.2);
 e.pl.push({p:[0,6,-6],c:hex('#ff1a1a',2.0),r:14},{p:[0.6,1.3,1.0],c:hex('#ff7080',0.9),r:2},{p:[1.2,2.2,2.4],c:hex('#ffd0a0',0.35),r:5});
 if(lid){const hd=[0,1.95,-0.2];const m=[(lid[0]+hd[0])/2,(lid[1]+hd[1])/2,(lid[2]+hd[2])/2];e.tgt=m;e.eye=[m[0]+0.4,m[1]+0.05,m[2]+2.7-0.25*eo(t/4)];e.fov=42;}
 e.rim=hex('#ff3030',1.1);return e};
