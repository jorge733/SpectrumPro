const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
 const mode=process.argv[2]||'test';const FPS=30;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+__dirname+"/reel.html");await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 const D=await p.evaluate(()=>window.DURATION);
 if(mode==='test'){for(const t of [1.5,3.6,9,15,21.5,23.2,25.5,D-0.1]){await p.evaluate(t=>render(t),t);await p.screenshot({path:`test_${t}.png`});}console.log('D',D);}
 else{fs.mkdirSync('frames',{recursive:true});const N=Math.round(D*FPS);
  for(let i=0;i<N;i++){await p.evaluate(t=>render(t),i/FPS);await p.screenshot({path:`frames/f${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}
  console.log('frames',N);}
 await b.close();})();
