import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { writeFile } from "node:fs/promises";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
const brand = "file:///home/user/CloneTemp/public/brand";
const font = (name, file) => `<link rel="stylesheet" href="file://${here}/node_modules/@fontsource/${name}/${file}.css">`;
const fonts = [
  font("caveat", "500"), font("caveat", "700"), font("caveat-brush", "400"), font("courier-prime", "400"), font("courier-prime", "700"),
  font("anton", "400"), font("source-serif-4", "400"), font("source-serif-4", "600"), font("bebas-neue", "400"), font("kalam", "400"), font("kalam", "700"),
].join("");

const xi = [
  ["1", "Rui Araki", "Japonya", "4,5", 8, 50], ["3", "Jorrel Hato", "Hollanda", "4,5", 28, 13], ["4", "Pau Cubarsí", "İspanya", "4,5", 26, 38],
  ["5", "Jérémy Jacquet", "Fransa", "4,5", 26, 62], ["2", "Banjaqui", "Portekiz", "4,5", 28, 87], ["6", "Ayyoub Bouaddi", "Fas", "5", 54, 22],
  ["8", "Zaïre-Emery", "Fransa", "5", 51, 50], ["10", "Max Dowman", "İngiltere", "5", 54, 78], ["11", "Ouazane", "Fas", "5", 80, 18],
  ["9", "Williams-Barnett", "İngiltere", "5", 84, 50], ["7", "Lamine Yamal", "İspanya", "5", 80, 82],
];
const bench = "Walsh · Estêvão · Mastantuono · Mora · Arda Güler";
const steps = ["Forma süresi şartı koy", "Seviyesine uygun lig seç", "Kendi mevkisinde oynasın", "Tesisleri iyi kulübe gönder", "Raporu izle, gerekirse geri çağır"];

const filters = `<svg width="0" height="0" style="position:absolute"><defs>
  <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
  <filter id="chalk"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.5"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 -0.12"/></filter>
</defs></svg>`;
const grain = (opacity, blend = "multiply") => `<svg style="position:absolute;inset:0;width:100%;height:100%;opacity:${opacity};mix-blend-mode:${blend};pointer-events:none"><rect width="100%" height="100%" filter="url(#grain)"/></svg>`;
const pitch = (stroke, w = 3, extra = "") => `<svg viewBox="0 0 1000 640" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}>
  <path d="M6 8 L994 5 L996 634 L5 636 Z"/><path d="M500 6 L501 635"/><ellipse cx="500" cy="320" rx="78" ry="80"/>
  <path d="M6 170 L150 172 L151 470 L6 468"/><path d="M6 250 L58 251 L58 392 L6 391"/>
  <path d="M994 170 L850 171 L849 470 L994 469"/><path d="M994 250 L942 250 L942 392 L994 392"/></svg>`;
const base = `*{box-sizing:border-box;margin:0;padding:0}body{margin:0}.art{position:relative;overflow:hidden}`;

/* ───────────── A · Taktik defteri ───────────── */
const cssA = `
.a{--paper:oklch(96% 0.02 95);--ink:oklch(30% 0.09 262);--red:oklch(55% 0.2 27);--line:oklch(80% 0.05 240);--note:oklch(92% 0.13 100);--pencil:oklch(45% 0.01 260);
  --hand:"Caveat",cursive;--brush:"Caveat Brush",cursive;--type:"Courier Prime",monospace;
  background:var(--paper);color:var(--ink);font-family:var(--hand);
  background-image:linear-gradient(var(--line) 1.5px,transparent 1.5px),linear-gradient(90deg,var(--line) 1.5px,transparent 1.5px);background-size:40px 40px;background-position:0 18px}
.a .margin{position:absolute;top:0;bottom:0;left:104px;width:3px;background:var(--red);opacity:.55}
.a .hole{position:absolute;left:36px;width:34px;height:34px;border-radius:50%;background:oklch(24% 0.02 60);box-shadow:inset 0 4px 6px oklch(0% 0 0 / .5)}
.a .polaroid{position:absolute;background:oklch(99% 0.005 95);padding:10px 10px 34px;box-shadow:0 6px 14px oklch(20% 0.02 60 / .28);transform:rotate(-5deg)}
.a .polaroid img{display:block;width:120px;height:120px;object-fit:cover;filter:saturate(.85) contrast(1.05)}
.a .polaroid span{position:absolute;left:0;right:0;bottom:2px;text-align:center;font-size:25px;font-weight:700}
.a .tape{position:absolute;width:110px;height:34px;background:oklch(88% 0.07 90 / .75);transform:rotate(-12deg)}
.a h1{font-family:var(--brush);font-weight:400;line-height:.92;letter-spacing:-.01em}
.a .typed{font-family:var(--type);color:var(--pencil);letter-spacing:.02em}
.a .red{color:var(--red)}
.a .dot{position:absolute;width:62px;height:62px;margin:-31px 0 0 -31px;border:3.5px solid var(--ink);border-radius:50%;display:grid;place-items:center;font-size:36px;font-weight:700;background:var(--paper);filter:url(#rough)}
.a .nm{position:absolute;transform:translate(-50%,36px);white-space:nowrap;font-size:34px;font-weight:700;line-height:1;background:var(--paper);padding:0 8px;border-radius:4px}
.a .nm i{font-style:normal;color:var(--red);font-size:28px;margin-left:6px}
.a .sticky{position:absolute;background:var(--note);padding:18px 22px;box-shadow:0 8px 12px oklch(20% 0.02 60 / .22);transform:rotate(3deg);font-size:31px;line-height:1.15;font-weight:500}
.a .sticky b{display:block;font-family:var(--type);font-size:17px;letter-spacing:.12em;color:var(--pencil);margin-bottom:4px}`;
const aLand = `<div class="art a" style="width:1600px;height:900px">
  <div class="margin"></div><div class="hole" style="top:150px"></div><div class="hole" style="top:433px"></div><div class="hole" style="top:716px"></div>
  <div class="polaroid" style="left:140px;top:52px"><img src="${brand}/sinyor-avatar.png"><span>Sinyor Selim</span></div><div class="tape" style="left:160px;top:36px"></div>
  <h1 style="position:absolute;left:142px;top:276px;font-size:100px">Wonderkid<br>ilk 11'i</h1>
  <svg style="position:absolute;left:138px;top:458px" width="330" height="30" fill="none" stroke="var(--red)" stroke-width="6" stroke-linecap="round" filter="url(#rough)"><path d="M6 14 C70 2,120 26,180 12 S290 6,322 16"/></svg>
  <p class="typed" style="position:absolute;left:144px;top:514px;font-size:21px;line-height:1.5">potansiyel yıldızına göre<br>veri: theFMU · 4-3-3</p>
  <div class="sticky" style="left:136px;top:610px;width:330px"><b>YEDEKLER</b>${bench.replaceAll(" · ", ", ")}</div>
  <p class="typed" style="position:absolute;left:144px;bottom:34px;font-size:20px">youtube.com/sinyorselim</p>
  <div style="position:absolute;left:560px;top:70px;width:980px;height:700px">
    <div style="position:absolute;inset:0;filter:url(#rough)">${pitch("var(--ink)", 3.5)}</div>
    ${xi.map(([n, name, , st, x, y]) => `<div class="dot" style="left:${x}%;top:${y}%">${n}</div><div class="nm" style="left:${x}%;top:${y}%">${name}<i>${st}★</i></div>`).join("")}
    <svg style="position:absolute;left:38%;top:66%;overflow:visible" width="360" height="170" fill="none" stroke="var(--red)" stroke-width="5" stroke-linecap="round" filter="url(#rough)"><ellipse cx="158" cy="92" rx="150" ry="74" transform="rotate(-4 158 92)"/><path d="M300 60 C340 30,380 20,420 22"/><path d="M400 8 L424 22 L402 38"/></svg>
    <div class="red" style="position:absolute;left:83%;top:63%;font-size:40px;font-weight:700;transform:rotate(-6deg);white-space:nowrap">16 yaşında!</div>
  </div>
  <div class="red" style="position:absolute;left:600px;bottom:38px;font-size:44px;font-weight:700;transform:rotate(-2deg)">ortalama yaş 18,3 → kimi çıkarırdın?</div>
  <img src="${brand}/football-manager-logo.png" style="position:absolute;right:56px;bottom:34px;height:44px;filter:invert(1) brightness(.35)">
  ${grain(0.5)}</div>`;
const aCover = `<div class="art a" style="width:1080px;height:1920px">
  <div class="margin" style="left:96px"></div><div class="hole" style="top:330px;left:30px"></div><div class="hole" style="top:940px;left:30px"></div><div class="hole" style="top:1550px;left:30px"></div>
  <div class="polaroid" style="left:150px;top:190px;transform:rotate(-6deg)"><img src="${brand}/sinyor-avatar.png" style="width:170px;height:170px"><span style="font-size:30px">Sinyor Selim</span></div><div class="tape" style="left:178px;top:172px"></div>
  <p class="typed" style="position:absolute;right:80px;top:240px;font-size:30px;text-align:right">FM İPUCU<br>no. 3</p>
  <h1 style="position:absolute;left:140px;top:520px;font-size:196px">Kiralığı<br>boşa<br>harcama</h1>
  <svg style="position:absolute;left:520px;top:700px;overflow:visible" width="460" height="260" fill="none" stroke="var(--red)" stroke-width="8" stroke-linecap="round" filter="url(#rough)"><ellipse cx="230" cy="130" rx="205" ry="105" transform="rotate(-7 230 130)"/></svg>
  <div class="red" style="position:absolute;left:600px;top:752px;font-size:130px;font-weight:700;transform:rotate(-7deg)">5 adım</div>
  <div style="position:absolute;left:150px;top:1160px;right:70px;font-size:62px;font-weight:700;line-height:1.52">
    ${steps.map((s, i) => `<div><span class="red">${i + 1}.</span> ${s}</div>`).join("")}</div>
  <p class="typed" style="position:absolute;left:150px;bottom:150px;font-size:28px">youtube.com/sinyorselim</p>
  <img src="${brand}/football-manager-logo.png" style="position:absolute;right:70px;bottom:140px;height:56px;filter:invert(1) brightness(.35)">
  ${grain(0.5)}</div>`;

/* ───────────── B · Maç programı / gazete ───────────── */
const cssB = `
.b{--paper:oklch(93% 0.018 85);--ink:oklch(20% 0.01 60);--spot:oklch(54% 0.2 28);--mute:oklch(46% 0.012 70);--rule:oklch(20% 0.01 60);
  --display:"Anton",sans-serif;--serif:"Source Serif 4",serif;--pen:"Caveat",cursive;
  background:var(--paper);color:var(--ink);font-family:var(--serif)}
.b .mast{position:absolute;left:60px;right:60px;top:40px;border-top:6px solid var(--rule);border-bottom:2px solid var(--rule);display:flex;justify-content:space-between;align-items:center;padding:10px 0;font-size:19px;letter-spacing:.14em;text-transform:uppercase}
.b .mast b{font-family:var(--display);font-weight:400;font-size:38px;letter-spacing:.04em}
.b h1{font-family:var(--display);font-weight:400;text-transform:uppercase;line-height:1.04;letter-spacing:-.005em}
.b .spot{color:var(--spot)}
.b .row{display:grid;grid-template-columns:44px 1fr auto;align-items:baseline;gap:10px;border-bottom:1.5px dotted var(--mute);padding:7px 0 6px;font-size:25px}
.b .row b{font-family:var(--display);font-weight:400;font-size:27px}
.b .row em{font-style:normal;color:var(--mute);font-size:19px;margin-left:8px}
.b .row span:last-child{font-family:var(--display);font-size:23px}
.b .grp{font-size:15px;letter-spacing:.2em;text-transform:uppercase;color:var(--spot);font-weight:600;margin:16px 0 2px}
.b .dot{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:var(--ink);color:var(--paper);display:grid;place-items:center;font-family:var(--display);font-size:24px}
.b .pen{font-family:var(--pen);color:var(--spot);font-weight:700}`;
const groups = [["Kaleci", 0, 1], ["Savunma", 1, 5], ["Orta saha", 5, 8], ["Hücum", 8, 11]];
const bLand = `<div class="art b" style="width:1600px;height:900px">
  <div class="mast"><span>Football Manager · İlk 11</span><b>SİNYOR SELİM</b><span>29 Aralık 2026 · 4-3-3</span></div>
  <h1 style="position:absolute;left:60px;top:128px;font-size:146px">Wonder<span class="spot">kid</span><br>ilk 11'i</h1>
  <p style="position:absolute;left:64px;top:470px;width:560px;font-size:27px;line-height:1.36">Her mevkiye potansiyel yıldızı en yüksek genci koyduk. Ortalama yaş <b>18,3</b>; en küçüğü 16.</p>
  <div style="position:absolute;left:64px;top:620px;width:560px;height:206px;border:2px solid var(--rule);background:repeating-linear-gradient(90deg,transparent 0 56px,oklch(20% 0.01 60 / .06) 56px 112px)">
    ${pitch("var(--ink)", 2.5)}
    ${xi.map(([n, , , , x, y]) => `<div class="dot" style="left:${x}%;top:${y}%;transform:scale(.62)">${n}</div>`).join("")}</div>
  <p style="position:absolute;left:64px;bottom:26px;font-size:17px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)">Veri: theFMU · youtube.com/sinyorselim</p>
  <div style="position:absolute;left:700px;top:132px;bottom:60px;width:2px;background:var(--rule)"></div>
  <div style="position:absolute;left:748px;top:128px;width:500px">
    ${groups.map(([g, a, z]) => `<div class="grp">${g}</div>${xi.slice(a, z).map(([n, name, nat, st]) => `<div class="row" style="position:relative"><b>${n}</b><span>${name}<em>${nat}</em></span><span>${st}★</span>${n === "10" ? `<svg style="position:absolute;left:-18px;top:-6px;overflow:visible" width="540" height="56" fill="none" stroke="var(--spot)" stroke-width="4.5" stroke-linecap="round" filter="url(#rough)"><ellipse cx="268" cy="27" rx="266" ry="26" transform="rotate(-1 268 27)"/><path d="M536 30 C570 44,590 62,598 84"/></svg>` : ""}</div>`).join("")}`).join("")}
  </div>
  <div style="position:absolute;left:1300px;top:150px;width:240px">
    <img src="${brand}/sinyor-selim.jpg" style="width:240px;height:290px;object-fit:cover;filter:grayscale(1) contrast(1.25)">
    <p style="font-size:16px;letter-spacing:.12em;text-transform:uppercase;margin-top:10px;border-top:2px solid var(--rule);padding-top:8px">Yedekler</p>
    <p style="font-size:22px;line-height:1.4;margin-top:4px">${bench.replaceAll(" · ", "<br>")}</p>
  </div>
  <div class="pen" style="position:absolute;left:1296px;top:722px;font-size:46px;line-height:.95;transform:rotate(-4deg)">16 yaşında.<br>Kimi çıkarırdın?</div>
  <img src="${brand}/football-manager-logo.png" style="position:absolute;right:60px;bottom:22px;height:36px;filter:invert(1) brightness(.2)">
  ${grain(0.7)}</div>`;
const bCover = `<div class="art b" style="width:1080px;height:1920px">
  <div class="mast" style="top:190px"><span>FM İpucu</span><b>SİNYOR SELİM</b><span>No. 3</span></div>
  <h1 style="position:absolute;left:56px;top:330px;font-size:262px">Kiralığı<br><span class="spot">boşa</span><br>harcama</h1>
  <div style="position:absolute;right:70px;top:570px;width:250px;height:250px;border-radius:50%;background:var(--spot);color:var(--paper);display:grid;place-items:center;text-align:center;font-family:var(--display);font-size:64px;line-height:.95;transform:rotate(9deg)">5<br>ADIM</div>
  <div style="position:absolute;left:60px;right:60px;top:1200px;border-top:6px solid var(--rule);padding-top:22px;display:grid;gap:14px;font-size:44px;line-height:1.2">
    ${steps.map((s, i) => `<div style="display:flex;gap:12px;align-items:baseline"><b style="font-family:var(--display);font-weight:400;font-size:60px;color:var(--spot);width:44px">${i + 1}</b><span>${s}</span></div>`).join("")}</div>
  <div class="pen" style="position:absolute;left:64px;top:1640px;font-size:66px;line-height:.95;transform:rotate(-3deg)">forma yoksa gelişim yok</div>
  <p style="position:absolute;left:60px;bottom:150px;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)">youtube.com/sinyorselim</p>
  <img src="${brand}/football-manager-logo.png" style="position:absolute;right:60px;bottom:140px;height:50px;filter:invert(1) brightness(.2)">
  ${grain(0.7)}</div>`;

/* ───────────── C · Soyunma odası tahtası ───────────── */
const cssC = `
.c{--board:oklch(27% 0.03 165);--board-2:oklch(22% 0.03 165);--chalk:oklch(94% 0.012 95);--amber:oklch(78% 0.15 75);--tape:oklch(88% 0.05 90);--ink:oklch(22% 0.02 60);
  --chalk-hand:"Kalam",cursive;--display:"Bebas Neue",sans-serif;--type:"Courier Prime",monospace;
  background:radial-gradient(120% 90% at 30% 20%,var(--board),var(--board-2));color:var(--chalk);font-family:var(--chalk-hand)}
.c .smudge{position:absolute;border-radius:50%;background:oklch(94% 0.012 95 / .05);filter:blur(40px)}
.c .tapelabel{position:absolute;background:var(--tape);color:var(--ink);font-family:var(--display);padding:6px 26px 0;box-shadow:0 5px 10px oklch(0% 0 0 / .35);clip-path:polygon(0 6%,3% 0,97% 3%,100% 0,100% 94%,97% 100%,3% 97%,0 100%)}
.c .chalked{filter:url(#chalk)}
.c .mag{position:absolute;width:66px;height:66px;margin:-33px 0 0 -33px;border-radius:50%;background:var(--amber);color:var(--ink);display:grid;place-items:center;font-family:var(--display);font-size:38px;padding-top:4px;box-shadow:0 6px 0 oklch(55% 0.13 70),0 12px 14px oklch(0% 0 0 / .4)}
.c .nm{position:absolute;transform:translate(-50%,44px);white-space:nowrap;font-size:27px;font-weight:700;line-height:1;filter:url(#chalk)}
.c .nm i{font-style:normal;color:var(--amber);margin-left:6px}
.c .typed{font-family:var(--type);color:oklch(94% 0.012 95 / .7)}`;
const cLand = `<div class="art c" style="width:1600px;height:900px">
  <div class="smudge" style="left:300px;top:500px;width:500px;height:260px"></div><div class="smudge" style="left:1000px;top:60px;width:420px;height:200px"></div>
  <div style="position:absolute;left:64px;top:58px;display:flex;align-items:center;gap:16px"><img src="${brand}/sinyor-avatar.png" style="width:74px;height:74px;border-radius:50%;border:3px solid var(--chalk)"><span class="chalked" style="font-size:36px;font-weight:700">Sinyor Selim</span></div>
  <div class="tapelabel" style="left:54px;top:186px;font-size:124px;line-height:1;transform:rotate(-3deg)">WONDERKİD</div>
  <div class="tapelabel" style="left:92px;top:318px;font-size:124px;line-height:1;transform:rotate(2deg)">İLK 11'İ</div>
  <div class="chalked" style="position:absolute;left:70px;top:500px;font-size:35px;line-height:1.35;width:430px">potansiyel yıldızına göre<br><span style="color:var(--amber)">ortalama yaş 18,3</span></div>
  <div class="chalked" style="position:absolute;left:70px;top:648px;width:440px;font-size:27px;line-height:1.3;border-top:3px solid var(--chalk);padding-top:10px"><b>yedekler:</b> ${bench.replaceAll(" · ", ", ")}</div>
  <p class="typed" style="position:absolute;left:70px;bottom:36px;font-size:19px">veri: theFMU · youtube.com/sinyorselim</p>
  <div style="position:absolute;left:580px;top:76px;width:960px;height:690px">
    <div class="chalked" style="position:absolute;inset:0;opacity:.9">${pitch("var(--chalk)", 4.5)}</div>
    ${xi.map(([n, name, , st, x, y]) => `<div class="mag" style="left:${x}%;top:${y}%">${n}</div><div class="nm" style="left:${x}%;top:${y}%">${name}<i>${st}★</i></div>`).join("")}
    <svg class="chalked" style="position:absolute;left:60%;top:72%;overflow:visible" width="210" height="60" fill="none" stroke="var(--amber)" stroke-width="5" stroke-linecap="round"><path d="M0 28 C60 8,120 8,190 30"/><path d="M168 10 L192 31 L162 40"/></svg>
    <svg class="chalked" style="position:absolute;left:32%;top:10%;overflow:visible" width="200" height="50" fill="none" stroke="var(--chalk)" stroke-width="4" stroke-dasharray="14 12" stroke-linecap="round"><path d="M0 30 C60 0,130 0,195 22"/></svg>
  </div>
  <div class="chalked" style="position:absolute;left:640px;bottom:30px;font-size:42px;font-weight:700;color:var(--amber)">Kimi çıkarır, yerine kimi koyardın?</div>
  <img src="${brand}/football-manager-logo.png" style="position:absolute;right:56px;bottom:34px;height:42px;opacity:.85">
  ${grain(0.6, "overlay")}</div>`;
const cCover = `<div class="art c" style="width:1080px;height:1920px">
  <div class="smudge" style="left:100px;top:1100px;width:700px;height:400px"></div><div class="smudge" style="left:500px;top:200px;width:500px;height:300px"></div>
  <div style="position:absolute;left:70px;top:200px;display:flex;align-items:center;gap:20px"><img src="${brand}/sinyor-avatar.png" style="width:100px;height:100px;border-radius:50%;border:4px solid var(--chalk)"><span class="chalked" style="font-size:48px;font-weight:700">Sinyor Selim</span></div>
  <p class="typed" style="position:absolute;right:70px;top:232px;font-size:28px">FM İPUCU · 3</p>
  <div class="tapelabel" style="left:56px;top:400px;font-size:236px;line-height:1;transform:rotate(-3deg)">KİRALIĞI</div>
  <div class="tapelabel" style="left:130px;top:640px;font-size:236px;line-height:1;transform:rotate(2deg);background:var(--amber)">BOŞA</div>
  <div class="tapelabel" style="left:60px;top:880px;font-size:236px;line-height:1;transform:rotate(-1.5deg)">HARCAMA</div>
  <div class="chalked" style="position:absolute;left:80px;right:60px;top:1210px;font-size:55px;font-weight:700;line-height:1.5">
    ${steps.map((s, i) => `<div><span style="color:var(--amber)">${i + 1}.</span> ${s}</div>`).join("")}</div>
  <svg class="chalked" style="position:absolute;left:70px;top:1180px" width="700" height="20" fill="none" stroke="var(--chalk)" stroke-width="5" stroke-linecap="round"><path d="M4 10 C200 2,460 16,690 8"/></svg>
  <p class="typed" style="position:absolute;left:80px;bottom:150px;font-size:26px">youtube.com/sinyorselim</p>
  <img src="${brand}/football-manager-logo.png" style="position:absolute;right:70px;bottom:140px;height:54px;opacity:.85">
  ${grain(0.6, "overlay")}</div>`;

const arts = { "A-defter": [cssA, aLand, aCover], "B-gazete": [cssB, bLand, bCover], "C-tahta": [cssC, cLand, cCover] };
const browser = await chromium.launch();
for (const [name, [css, land, cover]] of Object.entries(arts)) {
  for (const [kind, html, w, h] of [["x", land, 1600, 900], ["kapak", cover, 1080, 1920]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const file = path.join(here, `${name}-${kind}.html`);
    await writeFile(file, `<!doctype html><html lang="tr"><meta charset="utf-8">${fonts}<style>${base}${css}</style>${filters}${html}`);
    await page.goto(`file://${file}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(here, `${name}-${kind}.png`) });
    await page.close();
  }
}
await browser.close();
