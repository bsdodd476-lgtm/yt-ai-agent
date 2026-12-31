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

