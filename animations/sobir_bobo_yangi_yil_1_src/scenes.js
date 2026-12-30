// ===== Sobir bobo: Yangi yil kechasi — 1-qism (9 sahna x 4 s) =====
function snowEnv(){const e=nightEnv();e.top=hex('#0a1430');e.bot=hex('#34467a');e.cloud=hex('#56689a');e.gnd=hex('#8090b0',0.55);e.sky=hex('#4a5a8a',0.85);
 e.fog=hex('#26335a',0.9);e.fogD=0.028;e.lc=hex('#b8c8ff',0.85);e.rim=hex('#8ab0ff',0.6);e.moon=[0.8,0.87];e.moonR=0.055;e.moonC=[1.3,1.35,1.4];return e}
function snowGround(seed){B(0,-0.25,-8,60,0.5,80,'#c3ccdb',{sp:.35});
 for(let x=-7;x<7;x+=0.9)for(let z=-14;z<5;z+=0.62){const r=rnd(x*13+z*7+seed);if(r<0.45)continue;
  B(x+(Math.floor(z/0.62)%2)*0.45,0.0+r*0.03,z,0.84,0.07,0.56,lerp3(hex('#a8b3c6'),hex('#eef2f8'),r),{sp:.55});}}
function square(seed){snowGround(seed);
 for(let i=0;i<5;i++){building(-6.8,-2-i*3.3,3,4+rnd(seed+i)*3,2.6,seed+i,Math.PI/2);building(6.8,-3-i*3.3,3,4+rnd(seed+i*3)*3,2.6,seed+i+40,-Math.PI/2);}
 building(-2.5,-17,6,7,3,seed+99);building(4,-18,5,9,3,seed+98);}
function snowfall(n,t,seed,area,k=0.55){for(let i=0;i<n;i++){const r=q=>rnd(seed+i*19+q);const h=area[3]-area[2];
 const y=area[3]-((r(1)*h+t*(0.45+r(2)*0.5))%h);const x=area[0]+r(3)*(area[1]-area[0])+Math.sin(t*(0.7+r(4))+r(5)*6)*0.25;const z=area[4]+r(6)*(area[5]-area[4]);
 pt([x,y,z],hex('#e4ecff',k*(0.6+0.4*r(7))),0.035+r(8)*0.04);}}
// New Year tree of blocks. lit: 0..1 golden light from bottom to top; off: old lights dead; red: evil red
function archa(o){const t=o.t||0,lit=o.lit||0,off=o.off||0,red=o.red||0,sc=o.k||1;
 push(T(o.x||0,o.y||0,o.z||0));push(S(sc,sc,sc),sc);
 B(0,0.42,0,0.5,0.6,0.5,'#5a3a22');
 B(0,0.14,0,1.7,0.28,1.7,'#7a1d3a',{sp:.4});B(0,0.29,0,1.76,0.05,1.76,'#d4a82a',{sp:.9});
 const N=7;const cols=['#ff4a4a','#ffd24a','#4ab0ff','#7aff7a'];
 for(let i=0;i<N;i++){const y=0.72+i*0.62;const w=3.0-i*0.39;const th=(i%2)?Math.PI/4:0;
  B(0,y+0.36,0,w,0.72,w,i%2?'#0f4a2a':'#145c34',{r:[0,th,0],sp:.22});
  B(0,y+0.74,0,w*0.86,0.06,w*0.86,'#e8eef8',{r:[0,th,0],sp:.3}); // snow cap
  const lv=ss(i/N-0.03,(i+1)/N,lit);const nL=12-i;const hh=w/2+0.05;
  push(RY(th));
  for(let j=0;j<nL;j++){const u=j/nL*4;const sd=Math.floor(u),f=u-sd;let px,pz;
   if(sd==0){px=-hh+2*hh*f;pz=hh}else if(sd==1){px=hh;pz=hh-2*hh*f}else if(sd==2){px=hh-2*hh*f;pz=-hh}else{px=-hh;pz=-hh+2*hh*f}
   const py=y+0.1;const tw=0.65+0.35*Math.sin(t*6+j*1.3+i*2.1);
   let c=[0,0,0];
   if(off<1)c=hex(cols[(i+j)%4],2.2*(1-off)*tw);
   if(lv>0)c=lerp3(c,hex('#ffc24a',3.2*tw),lv);
   if(red>0)c=lerp3(c,hex('#ff1a1a',3.2*(0.55+0.45*Math.sin(t*22+j))),red);
   const br=c[0]+c[1]+c[2];
   B(px,py,pz,0.13,0.13,0.13,br>0.05?'#ffffff':'#2a2a30',{e:c,sp:.9});
   if(br>0.3)pt(P(px,py,pz),[c[0]*0.25,c[1]*0.25,c[2]*0.25],0.3);}
  for(let j=0;j<4;j++){const a=j/4*6.283+0.785;const rr=w*0.47;B(Math.cos(a)*rr,y+0.42,Math.sin(a)*rr,0.2,0.2,0.2,['#c43b2f','#1f4fb5','#d4a82a','#f4f6fa'][(i+j)%4],{sp:1});}
  pop();}
 const st=o.star||0;
 push(T(0,0.72+N*0.62+0.4,0));push(RY(t*0.9));
 const se=hex('#ffc24a',5*st);B(0,0,0,0.52,0.52,0.14,'#ffd24a',{r:[0,0,Math.PI/4],sp:1,e:se});B(0,0,0,0.52,0.52,0.14,'#ffd24a',{sp:1,e:se});
 if(o.starP)o.starP(P(0,0,0));
 pop();pop();pop();pop();}
const SEG={'0':'abcdef','1':'bc','2':'abged','3':'abgcd','4':'fgbc','5':'afgcd','6':'afgedc','7':'abc','8':'abcdefg','9':'abcdfg'};
function digits(str,col,k){let x=-(str.length-0.5)*0.31;
 for(const ch of str){if(ch===':'){x+=0.16;for(const yy of[0.2,-0.2])B(x,yy,0,0.09,0.09,0.04,'#ffffff',{e:hex(col,k)});x+=0.16;continue;}
  x+=0.31;const s=SEG[ch]||'';const w=0.42,h=0.82,th=0.08;
  const g={a:[0,h/2,w,th],d:[0,-h/2,w,th],g:[0,0,w,th],b:[w/2,h/4,th,h/2],c:[w/2,-h/4,th,h/2],e:[-w/2,-h/4,th,h/2],f:[-w/2,h/4,th,h/2]};
  for(const q of 'abcdefg'){const v=g[q];const on=s.includes(q);B(x+v[0],v[1],0,v[2],v[3],0.04,on?'#ffffff':'#15171c',on?{e:hex(col,k)}:{sp:.5});}
  x+=0.31;}}
function clockTower(x,z,str,col,k){push(T(x,0,z));B(0,4,0,2.4,8,2.4,'#4a4f5e',{sp:.15});B(0,8.2,0,2.8,0.4,2.8,'#262a34');B(0,8.5,0,2.4,0.3,2.4,'#e8eef8');
 push(T(0,8.9,0));B(0,0.5,0,1.5,1.0,1.5,'#2a2e3a',{r:[0,Math.PI/4,0]});pop();
 B(0,6.6,1.22,2.2,1.3,0.06,'#0b0d11',{sp:.8});
 push(T(0,6.6,1.28));push(S(0.62,0.62,0.62),0.62);digits(str,col,k);pop();pop();pop();}
function fireworks(t,list){let fl=0;
 for(const f of list){const k=t-f.t0;if(k<-0.9||k>2.4)continue;
  if(k<0){const a=1+k/0.9;const y=f.p[1]*eo(a);const xx=f.p[0]+Math.sin(a*9)*0.05;pt([xx,y,f.p[2]],hex('#fff2c0',2.6),0.13);
   for(let j=1;j<7;j++)pt([xx,Math.max(0,y-j*0.22),f.p[2]],hex(f.c==='#ff2020'?'#ff6040':'#ffb050',1.6*(1-j/7)),0.08);continue;}
  fl+=Math.exp(-k*7)*(f.big?1:0.5);
  const n=f.n||70;const fade=Math.exp(-k*1.5)*Math.min(1,k/0.04);
  for(let j=0;j<n;j++){const r=q=>rnd(f.t0*100+j*7+q);const th=r(1)*6.283,ph=Math.acos(2*r(2)-1);const v=(f.sp||3)*(0.82+0.18*r(3));
   const d=v*(1-Math.exp(-k*2.4));
   const x=f.p[0]+Math.sin(ph)*Math.cos(th)*d,y=f.p[1]+Math.cos(ph)*d-0.35*k*k,z=f.p[2]+Math.sin(ph)*Math.sin(th)*d;
   const tw=0.7+0.3*Math.sin(k*30+j);pt([x,y,z],hex(f.c,3.6*fade*tw),0.17*(f.sz||1));
   pt([lerp(x,f.p[0],0.08),y+0.06*k,lerp(z,f.p[2],0.08)],hex(f.c2||f.c,1.2*fade),0.1*(f.sz||1));}}
 return fl}

// 1: HOOK — archa lights pop and die, guard panics
SC[0]=(t)=>{const e=snowEnv();const pp=0.35;WIN=t<pp?1:0;const af=t>pp?Math.exp(-(t-pp)*4):0;
 const sh=camShake(t,0.004+0.045*af);e.eye=[0.25+sh[0],1.95+sh[1],2.9-0.3*eo(t/4)];e.tgt=[0.15,2.15,-1];e.fov=50;
 square(11);archa({t,x:0.9,z:-4.6,off:t<pp?0:1});
 if(t>pp){const k=t-pp;for(let i=0;i<90;i++){const r=q=>rnd(i*31+q);const a=r(1)*6.283;const y0=0.8+r(2)*4.2;const rad=1.6-y0*0.24;
  pt([0.9+Math.cos(a)*(rad+k*1.6),y0+k*1.4*r(3)-k*k*3.2,-4.6+Math.sin(a)*(rad+k*1.6)],hex('#ffd070',4.5*Math.exp(-k*3)),0.07)}}
 guard({t,x:-0.1,armL:2.75,armR:2.75,armLz:0.75,armRz:0.75,mouth:(t>0.5&&t<3.0)?0.4+0.6*Math.abs(Math.sin(t*12)):0.25,browA:0.6,eyeH:0.2,sweat:1,hx:-0.05});
 snowfall(170,t,1,[-4,4,0,6,-6,2.5]);
 e.flash=af*0.35;e.pl.push({p:[0.9,2.6,-3.2],c:t<pp?hex('#ffcf80',2.2):hex('#ffd070',2.5*af),r:8},{p:[1.6,2.6,2.6],c:hex('#b8c8ff',0.55),r:6});return e};
// 2: clock 23:58, whole town dark
SC[1]=(t)=>{const e=snowEnv();WIN=0;e.eye=[-0.7,1.75,3.5-0.35*eo(t/4)];e.tgt=[0.7,3.4,-3];e.fov=58;
 square(12);archa({t,x:-2.4,z:-5,off:1});clockTower(3.0,-7.5,t<2.7?'23:58':'23:59','#ff4030',2.4+0.6*Math.sin(t*9));
 guard({t:t+1,x:-0.35,z:0.7,ry:0.12,armL:2.4,armR:2.4,armLz:0.25,armRz:0.25,mouth:(t>0.4&&t<3.3)?0.4+0.6*Math.abs(Math.sin(t*11)):0.2,browA:0.55,eyeH:0.2,hy:0.08});
 snowfall(170,t,2,[-4,5,0,8,-8,2.5]);
 e.pl.push({p:[3.0,6.6,-5.5],c:hex('#ff4030',1.8),r:6},{p:[1.5,2.5,3.0],c:hex('#b8c8ff',0.55),r:6});return e};
// 3: Sobir bobo walks in through the snow
SC[2]=(t)=>{const e=snowEnv();WIN=0;const z=-1.0+t*0.22;const sw=Math.sin(t*4.4);const bob=Math.abs(sw)*0.04;
 e.eye=[0.4,2.05,z+3.5];e.tgt=[0,1.85,z-1];e.fov=44;
 square(13);archa({t,x:-1.0,z:-5.6,off:1});
 bobo({t,z,y:bob,ry:sw*0.04,armR:0.3+sw*0.1,elbR:0.5,armRz:-0.15,potZ:-0.1,crack:0.45,armL:0.2-sw*0.15,elbL:0.3,hx:-0.03,mouth:(t>0.7&&t<3.5)?Math.abs(Math.sin(t*8))*0.7:0});
 for(let i=0;i<9;i++){const zz=z-0.45-i*0.36;B((i%2?0.17:-0.17),0.02,zz,0.22,0.03,0.3,'#8a94a8',{sp:.2});}
 snowfall(170,t,3,[-3,3,0,5,z-5,z+2.5]);
 e.pl.push({p:[1.6,2.7,z+2.6],c:hex('#b8c8ff',0.75),r:6},{p:[-0.6,2.1,z+1.6],c:hex('#ffb060',0.35),r:4});return e};
// 4: pours golden tea into the archa's roots
SC[3]=(t)=>{const e=snowEnv();WIN=0;const g=ss(0.6,2.0,t);
 e.eye=[1.0,1.85,4.6-0.3*eo(t/4)];e.tgt=[-0.5,1.3,-0.8];e.fov=48;
 square(14);const ax=-1.7,az=-1.6;archa({t,x:ax,z:az,off:1,lit:0.04*g});
 let sp=null;const tilt=ss(0.3,0.9,t);
 bobo({t,x:0.55,z:0.05,ry:-0.75,armR:0.9+0.3*tilt,elbR:0.35,armRz:-0.1,potX:0.9*tilt,potZ:-0.1,crack:0.45+0.4*g,armL:0.25,elbL:0.3,hx:0.18,glow:0.35*g,spout:p=>sp=p,mouth:(t>0.8&&t<3.4)?Math.abs(Math.sin(t*7))*0.6:0});
 const tg=[ax+0.75,0.32,az+0.55];
 if(sp&&tilt>0.6){for(let i=0;i<90;i++){const u=((i/90)+t*1.6)%1;const x=lerp(sp[0],tg[0],u),z=lerp(sp[2],tg[2],u);const y=lerp(sp[1],tg[1],u)+0.35*u*(1-u);
  pt([x,y,z],hex('#ffc84a',3.4),0.1);}
  for(let i=0;i<30;i++){const r=q=>rnd(i*5+q);const k=(r(1)+t)%1;pt([tg[0]+(r(2)-0.5)*0.8*k,tg[1]+k*0.5,tg[2]+(r(3)-0.5)*0.8*k],hex('#ffd06a',2*(1-k)*g),0.06)}}
 snowfall(140,t,4,[-4,3,0,5,-4,3]);
 e.pl.push({p:[tg[0],1.0,tg[2]+0.2],c:hex('#ffb83a',1.0*g),r:3},{p:[2.4,2.6,2.6],c:hex('#b8c8ff',0.7),r:7},{p:[0.4,2.2,0.8],c:hex('#ffb060',0.3),r:3});return e};
// 5: golden light climbs the archa; clock 23:59 -> 00:00
SC[4]=(t)=>{const e=snowEnv();WIN=0;const lit=ss(0.2,3.3,t);
 e.eye=[0.9,0.7,5.8-0.4*eo(t/4)];e.tgt=[0.7,3.5,-2.2];e.fov=60;
 square(15);archa({t,x:0,z:-2.2,off:1,lit,star:ss(3.3,3.8,t)});clockTower(3.4,-7,t<3.5?'23:59':'00:00',t<3.5?'#ff4030':'#ffc24a',2.6);
 guard({t,x:-1.5,z:0.3,ry:Math.PI-0.3,hx:-0.35,armL:0.3,armR:0.3});guard({t:t+2,x:1.5,z:0.5,ry:Math.PI+0.3,hx:-0.4,armL:0.5,armR:1.6});
 for(let i=0;i<60;i++){const r=q=>rnd(i*9+q);const y=r(1)*5.2*lit;const a=r(2)*6.283+t*1.5;const rad=1.7-y*0.26;pt([Math.cos(a)*rad,0.7+y,-2.2+Math.sin(a)*rad],hex('#ffd06a',2.2*(0.5+r(3))),0.05)}
 snowfall(170,t,5,[-4,4,0,8,-6,4]);
 e.pl.push({p:[0,0.8+4.6*lit,-1.0],c:hex('#ffb83a',2.6*lit),r:7},{p:[3.9,6.6,-5],c:t<3.5?hex('#ff4030',1.5):hex('#ffc24a',1.8),r:6},{p:[1.5,2.5,4.5],c:hex('#b8c8ff',0.5),r:7});return e};
// 6: star bursts, first fireworks, bobo raises the teapot
const FW6=[{t0:0.6,p:[-2.6,8.5,-9],c:'#ffc24a',c2:'#ff8a3a',sp:3.2,big:1},{t0:1.4,p:[2.8,9.2,-10],c:'#4ab0ff',sp:3,big:1},{t0:2.2,p:[-0.5,10.5,-12],c:'#ff4a8a',sp:3.6,big:1},{t0:3.0,p:[3.4,8,-9],c:'#7aff7a',sp:2.8}];
SC[5]=(t)=>{const e=snowEnv();WIN=ss(0.3,1.5,t);const sb=t>0.3?Math.exp(-(t-0.3)*3):0;
 e.eye=[0,1.85,3.3-0.3*eo(t/4)];e.tgt=[0,2.6,-1];e.fov=54;
 square(16);archa({t,x:0,z:-4.2,off:1,lit:1,star:1});
 const up=ss(0.2,1.0,t);
 bobo({t,armR:0.4+2.0*up,elbR:0.4-0.3*up,armRz:-0.15,potX:-0.4*up,potZ:-0.1,crack:0.5,armL:0.25,elbL:0.3,hx:-0.12*up,glow:0.25,mouth:(t>0.5&&t<3.3)?Math.abs(Math.sin(t*8))*0.8:0});
 for(let i=0;i<70;i++){const r=q=>rnd(i*13+q);const a=r(1)*6.283;const k=t-0.3;if(k<0)break;const d=k*(2+r(2)*2);pt([Math.cos(a)*d,5.5+Math.sin(a)*d*0.9-k*k*0.6,-4.2],hex('#ffd06a',3.5*Math.exp(-k*1.4)),0.1)}
 const fl=fireworks(t,FW6);snowfall(120,t,6,[-4,4,0,6,-5,2.5]);
 e.flash=sb*0.25+fl*0.12;e.pl.push({p:[0,5.5,-3.5],c:hex('#ffc24a',2+4*sb),r:9},{p:[0,3.0,-3.2],c:hex('#ffb83a',0.8),r:5},{p:[1.5,2.5,2.8],c:hex('#b8c8ff',0.5),r:6},{p:[0,9,-8],c:hex('#ffd0a0',1.5*fl),r:16});return e};
// 7: celebration — guards jump, windows back on, bobo sips
const FW7=[{t0:0.2,p:[-3,9,-10],c:'#ff4a4a',sp:3.2},{t0:0.8,p:[2.5,10,-11],c:'#ffd24a',sp:3.4,big:1},{t0:1.5,p:[0,11,-13],c:'#4ab0ff',c2:'#ffffff',sp:3.8},{t0:2.1,p:[-2.2,8.5,-9],c:'#b06aff',sp:3},{t0:2.8,p:[3.2,9,-10],c:'#7aff7a',sp:3.2},{t0:3.4,p:[-0.8,10,-11],c:'#ffc24a',sp:3.5,big:1}];
SC[6]=(t)=>{const e=snowEnv();WIN=1;
 e.eye=[0.2,2.3,6.6-0.4*eo(t/4)];e.tgt=[0,3.0,-2];e.fov=58;
 square(17);archa({t,x:0,z:-3.6,off:1,lit:1,star:1});
 bobo({t,z:-0.4,cup:1,armL:0.95,elbL:1.25,armLz:-0.3,armR:0.45,elbR:0.6,armRz:-0.2,potZ:-0.1,crack:0.5,hx:-0.05,hy:(t>2?0.25:0),mouth:(t>2.1&&t<3.8)?Math.abs(Math.sin(t*8))*0.7:0});
 for(const[i,x]of[[0,-1.7],[1,1.7]]){const jy=Math.max(0,Math.sin(t*6.5+i*1.6))*0.35;
  guard({t:t+i,x,z:0.6,y:jy,ry:x<0?0.6:-0.6,hy:x<0?0.35:-0.35,armL:2.6,armR:2.6,armLz:0.35,armRz:0.35,mouth:(i==0&&t>0.3&&t<1.9)?0.4+0.6*Math.abs(Math.sin(t*12)):0.55,browA:0.1,eyeH:0.17});}
 const fl=fireworks(t,FW7);snowfall(120,t,7,[-5,5,0,7,-6,4]);
 e.flash=fl*0.12;e.pl.push({p:[0,3.2,-2.6],c:hex('#ffb83a',0.7),r:5},{p:[1.5,3,4],c:hex('#b8c8ff',0.5),r:7},{p:[0,9,-8],c:hex('#ffd0a0',1.6*fl+0.3),r:18});return e};
// 8: twist — a red rocket, three red eyes, the archa turns red
const FW8=[{t0:0.9,p:[0,10.5,-12],c:'#ff2020',c2:'#ff6040',sp:4.2,n:110,big:1,sz:1.3}];
SC[7]=(t)=>{const k=ss(0.9,2.2,t);const e=darken(snowEnv(),k);e.eyes=ss(1.1,2.6,t);e.stars=0;WIN=1-k;
 const sh=camShake(t,0.003+0.012*k);e.eye=[0.5+sh[0],0.85+sh[1],5.4-0.4*eo(t/4)];e.tgt=[0,5.2,-6];e.fov=62;
 square(18);archa({t,x:0,z:-3.4,off:1,lit:1-k,red:k,star:1-k});
 guard({t,x:-1.6,z:0.6,ry:Math.PI-0.25,hx:-0.4,armL:0.3,armR:0.3});guard({t:t+1,x:1.6,z:0.7,ry:Math.PI+0.25,hx:-0.45,armL:0.3,armR:0.3});
 const fl=fireworks(t,FW8);snowfall(140,t,8,[-4,4,0,8,-6,4],0.45);
 e.flash=fl*0.25;e.pl.push({p:[0,9,-9],c:hex('#ff1a1a',3*e.eyes+2*fl),r:22},{p:[0,2.6,-2.2],c:lerp3(hex('#ffb83a',1.4),hex('#ff1a1a',1.6),k),r:7});return e};
// 9: bobo sips tea, the cracked teapot glows; KEYINGISI
SC[8]=(t)=>{const e=darken(snowEnv(),0.85);e.eyes=1-0.5*ss(2.0,2.8,t);e.stars=0;WIN=0;e.fogD=0.04;
 e.eye=[0.3,1.9,2.75-0.3*eo(t/4)];e.tgt=[0.05,1.7+0.5*ss(1.6,3.0,t),-0.5];e.fov=42;
 square(19);archa({t,x:-1.4,z:-4.2,off:1,red:1});
 const sip=ss(0.2,0.8,t)*(1-ss(1.6,2.2,t));
 bobo({t,cup:1,armL:0.95+0.45*sip,elbL:1.3+0.5*sip,armLz:-0.3,armR:0.55,elbR:0.9,armRz:-0.2,potZ:-0.1,crack:1,glow:0.2+0.5*ss(2.3,3.0,t),hx:-0.45*ss(1.6,3.0,t),mouth:(t>0.3&&t<2.5&&sip<0.5)?Math.abs(Math.sin(t*7))*0.6:0});
 snowfall(110,t,9,[-3,3,0,5,-3,2.5],0.4);
 e.pl.push({p:[0,6,-6],c:hex('#ff1a1a',2.4),r:14},{p:[0.5,1.4,0.9],c:hex('#ffc84a',1.4),r:2},{p:[1.2,2.2,2.4],c:hex('#ffd0a0',0.45),r:5});
 e.rim=hex('#ff3030',1.1);return e};
