// node full.js [startFrame endFrame outFile]  (needs: python3 -m http.server 8765 in this folder)
const {chromium}=require('playwright');const {spawn}=require('child_process');
const FPS=24,TOTAL=Math.round(32.5*FPS);const a=+(process.argv[2]||0),b=+(process.argv[3]||TOTAL),outF=process.argv[4]||'raw.mp4';
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:540,height:960}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8765/engine.html?headless=1');await p.waitForFunction(()=>window.__ready===true,null,{timeout:120000});
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',outF],{stdio:['pipe','inherit','inherit']});
const s0=Date.now();
for(let i=a;i<b;i++){const d=await p.evaluate(t=>window.renderFrame(t),(i+0.5)/FPS);const buf=Buffer.from(d.split(',')[1],'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if((i-a)%48==0)console.log(i,((Date.now()-s0)/1000).toFixed(0)+'s')}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await br.close();console.log('done',((Date.now()-s0)/1000).toFixed(0)+'s')})();
