const fs=require('fs');const {chromium}=require('playwright');
const bg='data:image/png;base64,'+fs.readFileSync('limpia.png').toString('base64');
const html=`<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Permanent+Marker&display=block" rel="stylesheet"><style>
*{margin:0}body{width:1080px;height:1918px;position:relative;overflow:hidden}
img{position:absolute;inset:0}
#t{position:absolute;left:405px;top:1110px;transform:translate(-50%,-50%) rotate(16.5deg);font-family:"Permanent Marker";color:#1b2b23;font-size:70px;line-height:1.15;text-align:center;mix-blend-mode:multiply;filter:blur(.7px);opacity:.93;white-space:nowrap}
</style></head><body><img src="${bg}"><div id="t">Revisteros,<br>Spectrumpro</div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1918}});await p.setContent(html,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'final.png'});await b.close()})();
