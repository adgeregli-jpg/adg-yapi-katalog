// Dikey (1080×1920) Shorts çekimi: node capturev.js <başlangıç> <bitiş>  -> framesv/0000.png ...
const { chromium } = require('playwright');
const fs = require('fs');
const DIR = __dirname, FPS = 30, W = 1080, H = 1920;
(async () => {
  fs.mkdirSync(DIR + '/framesv', { recursive: true });
  const b = await chromium.launch({ args:['--headless','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport:{width:W+20,height:H+20}, deviceScaleFactor:1 });
  p.on('pageerror', e=>console.log('PAGEERROR:', e.message));
  await p.goto('file://'+DIR+'/build/render.html', {waitUntil:'load'});
  await p.waitForFunction(()=>window.FILM, null, {timeout:60000});
  await p.waitForTimeout(2000);
  await p.evaluate(([w,h])=>window.FILM.renderMode(w,h,68), [W,H]);
  const el = await p.$('#stage');
  const N = Math.round(await p.evaluate(()=>window.FILM.DUR) * FPS);
  const A = Number(process.argv[2]||0), Z = Math.min(N, Number(process.argv[3]||N));
  const t0 = Date.now();
  for (let f=A; f<Z; f++){
    await p.evaluate(x=>window.FILM.renderAt(x), f/FPS);
    await el.screenshot({ path: DIR+'/framesv/'+String(f).padStart(4,'0')+'.png' });
    if (f % 100 === 0) console.log(f, ((Date.now()-t0)/1000).toFixed(0)+'s');
  }
  console.log('bitti', A, Z, ((Date.now()-t0)/1000).toFixed(0)+'s');
  await b.close();
})();
