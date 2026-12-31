function steam(p,t,n,col,k,h=0.9){for(let i=0;i<n;i++){const r=q=>rnd(i*11+q);const u=((t*0.7+r(1))%1);
 pt([p[0]+Math.sin(u*6+r(2)*6)*0.08*u*3,p[1]+u*h,p[2]+Math.cos(u*5+r(3)*6)*0.06*u*3],hex(col,k*(1-u)),0.05+0.08*u);}}
