// Dikey 3B Shorts için katmanlar (1080×1920, saydam PNG):
//   ov_<ad>.png  — üst karartma + etiket + başlık (ilk saniyelerde görünür, sonra söner)
//   ov_base.png  — alt karartma + iletişim kapsülü (baştan sona)
// Kullanım: node overlay.js  → shorts/ov_<ad>.png
const { chromium } = require('playwright');
const path = require('path');
const SHORTS = require('./shorts.json');

const fs = require('fs');
const font = w => 'data:font/ttf;base64,' + fs.readFileSync(path.join(__dirname, 'font', 'jost' + w + '.ttf')).toString('base64');

const page = (s, part) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:J;font-weight:200;src:url(${font(200)})}
@font-face{font-family:J;font-weight:300;src:url(${font(300)})}
@font-face{font-family:J;font-weight:600;src:url(${font(600)})}
html,body{margin:0;background:transparent}
</style></head><body><canvas id="c" width="1080" height="1920"></canvas><script>
function drawLogoOn(g, x, y, s, color){
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = color; g.fillStyle = color; g.lineJoin='miter'; g.lineCap='butt';
  g.lineWidth = 6; g.beginPath(); g.moveTo(0,130); g.lineTo(70,0); g.lineTo(140,130); g.stroke();
  g.lineWidth = 11; g.beginPath(); g.moveTo(56,110); g.lineTo(104,110); g.stroke();
  g.font = '200 118px J'; g.textAlign='left'; g.textBaseline='alphabetic';
  g.fillText('ADG', 196, 112);
  const wA = g.measureText('ADG').width;
  g.font = '300 26px J'; g.fillText('®', 196+wA+8, 46);
  g.font = '300 30px J';
  const word='YAPI', sp=26; let tw=0;
  for(let i=0;i<4;i++) tw += g.measureText(word[i]).width + (i<3?sp:0);
  let px = 196 + wA/2 - tw/2;
  for(let i=0;i<4;i++){ g.fillText(word[i], px, 156); px += g.measureText(word[i]).width + sp; }
  g.restore();
}
function pill(g, cx, y, text){
  g.font = '600 34px J'; const w = g.measureText(text).width + 64, h = 64;
  g.fillStyle = '#ff6a13'; g.beginPath(); g.roundRect(cx - w/2, y, w, h, 32); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, cx, y + h/2 + 2);
}
document.fonts.load('600 10px J').then(()=>Promise.all([document.fonts.load('200 10px J'),document.fonts.load('300 10px J')])).then(()=>{
  const g = document.getElementById('c').getContext('2d');
  const S = ${JSON.stringify(s)};
  // tam ekran 3B: üstte ve altta okunurluk için yumuşak karartma
  const PART = ${JSON.stringify(part)};
  let gr;
  if (PART === 'title'){
  gr = g.createLinearGradient(0, 0, 0, 720);
  gr.addColorStop(0, 'rgba(10,5,2,.62)'); gr.addColorStop(0.6, 'rgba(10,5,2,.32)'); gr.addColorStop(1, 'rgba(10,5,2,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 1080, 720);
  // üst: etiket + başlık
  pill(g, 540, 300, S.tag);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18; g.shadowOffsetY = 4;
  g.font = '600 72px J';
  S.title.forEach((l, i) => g.fillText(l, 540, 460 + i * 86));
  window.DONE = true; return;
  }
  gr = g.createLinearGradient(0, 1560, 0, 1920);
  gr.addColorStop(0, 'rgba(10,5,2,0)'); gr.addColorStop(1, 'rgba(10,5,2,.55)');
  g.fillStyle = gr; g.fillRect(0, 1560, 1080, 360);
  // alt: iletişim kapsülü (alt yazıların altında, Shorts düğmelerinin üstünde)
  g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.font = '600 36px J'; g.textBaseline = 'middle'; g.textAlign = 'center';
  const t = 'ADG Yapı  ·  0551 497 30 80';
  const w = g.measureText(t).width + 60;
  g.fillStyle = 'rgba(107,34,0,.88)'; g.beginPath(); g.roundRect(540 - w/2, 1618, w, 62, 31); g.fill();
  g.fillStyle = '#fff'; g.fillText(t, 540, 1651);
  window.DONE = true;
});
</script></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const shoot = async (s, part, file) => {
    await p.setContent(page(s, part));
    await p.waitForFunction('window.DONE === true');
    await p.locator('#c').screenshot({ path: path.join(__dirname, file), omitBackground: true });
    console.log(file);
  };
  for (const s of SHORTS) await shoot(s, 'title', 'ov_' + s.name + '.png');
  await shoot(SHORTS[0], 'base', 'ov_base.png');
  await b.close();
})();
