// node preview.js t1 t2 ...  (needs: python3 -m http.server 8765 in this folder)
const {chromium}=require('playwright');const fs=require('fs');
const ts=process.argv.slice(2).map(Number);const out=process.env.PV||'pv';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:540,height:960}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('CON',m.text())});
await p.goto('http://127.0.0.1:8765/engine.html?headless=1');await p.waitForFunction(()=>window.__ready===true,null,{timeout:120000});const s0=Date.now();
for(const t of ts){const d=await p.evaluate(t=>window.renderFrame(t),t);fs.writeFileSync(out+'/pv_'+t+'.jpg',Buffer.from(d.split(',')[1],'base64'));}
console.log('ok',((Date.now()-s0)/1000/ts.length).toFixed(2),'s/frame');await b.close()})();
