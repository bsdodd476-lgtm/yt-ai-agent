const {chromium}=require('playwright');const fs=require('fs');
const ts=process.argv.slice(2).map(Number);const out=process.env.PV||'/tmp';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:720,height:1280}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('file://'+__dirname+'/engine.html');const s0=Date.now();
for(const t of ts){const d=await p.evaluate(t=>window.renderFrame(t),t);fs.writeFileSync(out+'/pv_'+t+'.jpg',Buffer.from(d.split(',')[1],'base64'));}
console.log('ok',(Date.now()-s0)/1000);await b.close()})();
