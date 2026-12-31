import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");

const here = path.dirname(new URL(import.meta.url).pathname);
const brand = "file:///home/user/CloneTemp/public/brand";
const font = (name, file) => `<link rel="stylesheet" href="file://${here}/node_modules/@fontsource/${name}/${file}.css">`;
const fonts = [font("caveat", "500"), font("caveat", "700"), font("caveat-brush", "400"), font("courier-prime", "400"), font("courier-prime", "700"),
  font("anton", "400"), font("source-serif-4", "400"), font("source-serif-4", "600"), font("bebas-neue", "400"), font("kalam", "400"), font("kalam", "700")].join("");

const xi = [
  ["1", "Rui Araki", "Japonya", "4,5", 8, 50, "🇯🇵"], ["3", "Jorrel Hato", "Hollanda", "4,5", 28, 13, "🇳🇱"], ["4", "Pau Cubarsí", "İspanya", "4,5", 25, 38, "🇪🇸"],
  ["5", "Jérémy Jacquet", "Fransa", "4,5", 25, 62, "🇫🇷"], ["2", "Banjaqui", "Portekiz", "4,5", 28, 87, "🇵🇹"], ["6", "Ayyoub Bouaddi", "Fas", "5", 54, 20, "🇲🇦"],
  ["8", "Zaïre-Emery", "Fransa", "5", 50, 50, "🇫🇷"], ["10", "Max Dowman", "İngiltere", "5", 54, 80, "🏴󠁧󠁢󠁥󠁮󠁧󠁿"], ["11", "Ouazane", "Fas", "5", 80, 16, "🇲🇦"],
  ["9", "Williams-Barnett", "İngiltere", "5", 84, 50, "🏴󠁧󠁢󠁥󠁮󠁧󠁿"], ["7", "Lamine Yamal", "İspanya", "5", 80, 84, "🇪🇸"],
];
const bench = ["Walsh", "Estêvão", "Mastantuono", "Mora", "Arda Güler"];
const at = (o, x, y) => (o === "land" ? [x, y] : [y, 98 - x]);
const players = (o, fn) => xi.map((p) => { const [px, py] = at(o, p[4], p[5]); return fn(p, px, py); }).join("");
const dowman = (o) => at(o, 54, 80);

const filters = `<svg width="0" height="0" style="position:absolute"><defs>
  <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
  <filter id="chalk"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.5"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 -0.12"/></filter>
</defs></svg>`;
const grain = (opacity, blend = "multiply") => `<svg style="position:absolute;inset:0;width:100%;height:100%;opacity:${opacity};mix-blend-mode:${blend};pointer-events:none"><rect width="100%" height="100%" filter="url(#grain)"/></svg>`;
const pitch = (o, stroke, w = 3) => o === "land"
  ? `<svg viewBox="0 0 1000 640" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round">
  <path d="M6 8 L994 5 L996 634 L5 636 Z"/><path d="M500 6 L501 635"/><ellipse cx="500" cy="320" rx="78" ry="80"/>
  <path d="M6 170 L150 172 L151 470 L6 468"/><path d="M6 250 L58 251 L58 392 L6 391"/><path d="M994 170 L850 171 L849 470 L994 469"/><path d="M994 250 L942 250 L942 392 L994 392"/></svg>`
  : `<svg viewBox="0 0 640 1000" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round">
  <path d="M8 6 L634 5 L636 994 L5 996 Z"/><path d="M6 500 L635 501"/><ellipse cx="320" cy="500" rx="80" ry="78"/>
  <path d="M170 6 L172 150 L470 151 L468 6"/><path d="M250 6 L251 58 L392 58 L391 6"/><path d="M170 994 L171 850 L470 849 L469 994"/><path d="M250 994 L250 942 L392 942 L392 994"/></svg>`;
const base = `*{box-sizing:border-box;margin:0;padding:0}body{margin:0}.art{position:relative;overflow:hidden}.abs{position:absolute}`;
const logo = (style, filter = "") => `<img src="${brand}/football-manager-logo.png" class="abs" style="${style};${filter}">`;
const size = (o) => (o === "land" ? "width:1600px;height:900px" : "width:1080px;height:1920px");
const L = (o, land, vert) => (o === "land" ? land : vert);

/* ── A · Taktik defteri ── */
const cssA = `
.a{--paper:oklch(96% 0.02 95);--ink:oklch(30% 0.09 262);--red:oklch(55% 0.2 27);--line:oklch(80% 0.05 240);--note:oklch(92% 0.13 100);--pencil:oklch(45% 0.01 260);
  --hand:"Caveat",cursive;--brush:"Caveat Brush",cursive;--type:"Courier Prime",monospace;background:var(--paper);color:var(--ink);font-family:var(--hand);
  background-image:linear-gradient(var(--line) 1.5px,transparent 1.5px),linear-gradient(90deg,var(--line) 1.5px,transparent 1.5px);background-size:40px 40px;background-position:0 18px}
.a .margin{position:absolute;top:0;bottom:0;width:3px;background:var(--red);opacity:.55}
.a .hole{position:absolute;left:34px;width:34px;height:34px;border-radius:50%;background:oklch(24% 0.02 60)}
.a .polaroid{position:absolute;background:oklch(99% 0.005 95);padding:10px 10px 36px;box-shadow:0 6px 14px oklch(20% 0.02 60 / .28);transform:rotate(-5deg)}
.a .polaroid img{display:block;object-fit:cover}.a .polaroid span{position:absolute;left:0;right:0;bottom:2px;text-align:center;font-weight:700}
.a .tape{position:absolute;width:110px;height:34px;background:oklch(88% 0.07 90 / .75);transform:rotate(-12deg)}
.a h1{font-family:var(--brush);font-weight:400;line-height:.92}.a .typed{font-family:var(--type);color:var(--pencil)}.a .red{color:var(--red)}
.a .dot{position:absolute;width:62px;height:62px;margin:-31px 0 0 -31px;border:3.5px solid var(--ink);border-radius:50%;display:grid;place-items:center;font-size:36px;font-weight:700;background:var(--paper);filter:url(#rough)}
.a .nm{position:absolute;transform:translate(-50%,36px);white-space:nowrap;font-weight:700;line-height:1;background:var(--paper);padding:0 8px}
.a .nm i{font-style:normal;color:var(--red);font-size:.8em;margin-left:6px}
.a .sticky{position:absolute;background:var(--note);padding:16px 22px;box-shadow:0 8px 12px oklch(20% 0.02 60 / .22);transform:rotate(3deg);line-height:1.15;font-weight:500}
.a .sticky b{display:block;font-family:var(--type);font-size:17px;letter-spacing:.12em;color:var(--pencil);margin-bottom:4px}`;
const A = (o) => { const [dx, dy] = dowman(o); return `<div class="art a" style="${size(o)}">
  <div class="margin" style="left:${L(o, 104, 96)}px"></div>${L(o, [150, 433, 716], [330, 940, 1550]).map((t) => `<div class="hole" style="top:${t}px"></div>`).join("")}
  <div class="polaroid" style="${L(o, "left:140px;top:52px", "left:140px;top:190px")}"><img src="${brand}/sinyor-avatar.png" style="width:${L(o, 120, 140)}px;height:${L(o, 120, 140)}px"><span style="font-size:${L(o, 25, 28)}px">Sinyor Selim</span></div>
  <div class="tape" style="${L(o, "left:160px;top:36px", "left:165px;top:174px")}"></div>
  <h1 class="abs" style="${L(o, "left:142px;top:276px;font-size:100px", "left:380px;top:200px;font-size:132px")}">Wonderkid<br>ilk 11'i</h1>
  <svg class="abs" style="${L(o, "left:138px;top:458px", "left:376px;top:440px")}" width="${L(o, 330, 440)}" height="30" fill="none" stroke="var(--red)" stroke-width="6" stroke-linecap="round" filter="url(#rough)"><path d="M6 14 C70 2,120 26,180 12 S290 6,${L(o, 322, 430)} 16"/></svg>
  <p class="typed abs" style="${L(o, "left:144px;top:514px;font-size:21px", "left:384px;top:486px;font-size:24px")};line-height:1.5">potansiyel yıldızına göre<br>veri: theFMU · 4-3-3</p>
  <div class="sticky" style="${L(o, "left:136px;top:610px;width:330px;font-size:31px", "left:120px;top:1630px;width:560px;font-size:34px;transform:rotate(-2deg)")}"><b>YEDEKLER</b>${bench.join(", ")}</div>
  <div class="abs" style="${L(o, "left:560px;top:70px;width:980px;height:700px", "left:130px;top:610px;width:880px;height:900px")}">
    <div class="abs" style="inset:0;filter:url(#rough)">${pitch(o, "var(--ink)", 3.5)}</div>
    ${players(o, ([n, name, , st], x, y) => `<div class="dot" style="left:${x}%;top:${y}%">${n}</div><div class="nm" style="left:${x}%;top:${y}%;font-size:${L(o, 34, 29)}px">${name}<i>${st}★</i></div>`)}
    <svg class="abs" style="left:calc(${dx}% - 150px);top:calc(${dy}% - 62px);overflow:visible" width="300" height="150" fill="none" stroke="var(--red)" stroke-width="5" stroke-linecap="round" filter="url(#rough)"><ellipse cx="150" cy="80" rx="146" ry="70" transform="rotate(-4 150 80)"/></svg>
    <div class="red abs" style="left:calc(${dx}% ${L(o, "+ 170px", "- 150px")});top:calc(${dy}% ${L(o, "- 80px", "+ 96px")});font-size:42px;font-weight:700;transform:rotate(-6deg);white-space:nowrap">16 yaşında!</div>
  </div>
  <div class="red abs" style="${L(o, "left:600px;bottom:38px;font-size:44px", "left:130px;top:1536px;font-size:52px")};font-weight:700;transform:rotate(-2deg)">ortalama yaş 18,3 → kimi çıkarırdın?</div>
  <p class="typed abs" style="${L(o, "left:144px;bottom:34px;font-size:20px", "left:130px;bottom:110px;font-size:24px")}">youtube.com/sinyorselim</p>
  ${logo(L(o, "right:56px;bottom:34px;height:44px", "right:70px;bottom:100px;height:52px"), "filter:invert(1) brightness(.35)")}${grain(0.5)}</div>`; };

/* ── B · Gazete (tablo) ve D · Gazete + kalem (saha) ── */
const cssB = `
.b{--paper:oklch(93% 0.018 85);--ink:oklch(20% 0.01 60);--spot:oklch(54% 0.2 28);--mute:oklch(46% 0.012 70);--display:"Anton",sans-serif;--serif:"Source Serif 4",serif;--pen:"Caveat",cursive;
  background:var(--paper);color:var(--ink);font-family:var(--serif)}
.b .mast{position:absolute;border-top:6px solid var(--ink);border-bottom:2px solid var(--ink);display:flex;justify-content:space-between;align-items:center;padding:10px 0;letter-spacing:.14em;text-transform:uppercase}
.b .mast b{font-family:var(--display);font-weight:400;letter-spacing:.04em}
.b h1{font-family:var(--display);font-weight:400;text-transform:uppercase;line-height:1.16}.b .spot{color:var(--spot)}
.b .row{position:relative;display:grid;grid-template-columns:1.8em 1fr auto;align-items:baseline;gap:10px;border-bottom:1.5px dotted var(--mute);padding:.28em 0 .24em}
.b .row b{font-family:var(--display);font-weight:400;font-size:1.1em}.b .row em{font-style:normal;color:var(--mute);font-size:.76em;margin-left:8px}.b .row span:last-child{font-family:var(--display);font-size:.92em}
.b .grp{font-size:.6em;letter-spacing:.2em;text-transform:uppercase;color:var(--spot);font-weight:600;margin:.9em 0 .1em}
.b .dot{position:absolute;border-radius:50%;background:var(--ink);color:var(--paper);display:grid;place-items:center;font-family:var(--display)}
.b .nm{position:absolute;white-space:nowrap;font-weight:600;line-height:1;background:var(--paper);padding:2px 8px}.b .nm i{font-style:normal;font-family:var(--display);color:var(--spot);margin-left:8px;font-size:.9em}
.b .pen{font-family:var(--pen);color:var(--spot);font-weight:700;position:absolute}.b .cap{letter-spacing:.12em;text-transform:uppercase;color:var(--mute);position:absolute}`;
const groups = [["Kaleci", 0, 1], ["Savunma", 1, 5], ["Orta saha", 5, 8], ["Hücum", 8, 11]];
const mast = (o) => `<div class="mast" style="${L(o, "left:60px;right:60px;top:40px;font-size:19px", "left:56px;right:56px;top:190px;font-size:20px")}"><span>Football Manager · İlk 11</span><b style="font-size:${L(o, 38, 44)}px">SİNYOR SELİM</b><span>29 Aralık 2026</span></div>`;
const table = (fs) => groups.map(([g, a, z]) => `<div class="grp">${g}</div>${xi.slice(a, z).map(([n, name, nat, st]) => `<div class="row"><b>${n}</b><span>${name}<em>${nat}</em></span><span>${st}★</span>${n === "10" ? `<svg class="abs" style="left:-3%;top:-10%;width:106%;height:120%;overflow:visible" viewBox="0 0 540 56" preserveAspectRatio="none" fill="none" stroke="var(--spot)" stroke-width="4.5" stroke-linecap="round" filter="url(#rough)"><ellipse cx="268" cy="27" rx="266" ry="26"/></svg>` : ""}</div>`).join("")}`).join("");
const B = (o) => `<div class="art b" style="${size(o)}">${mast(o)}
  <h1 class="abs" style="${L(o, "left:60px;top:112px;font-size:140px", "left:56px;top:270px;font-size:214px")}">Wonder<span class="spot">kid</span><br>ilk 11'i</h1>
  <p class="abs" style="${L(o, "left:64px;top:470px;width:560px;font-size:27px", "display:none")};line-height:1.36">Her mevkiye potansiyel yıldızı en yüksek genci koyduk. Ortalama yaş <b>18,3</b>; en küçüğü 16.</p>
  <div class="abs" style="${L(o, "left:64px;top:620px;width:560px;height:206px", "display:none")};border:2px solid var(--ink);background:repeating-linear-gradient(90deg,transparent 0 10%,oklch(20% 0.01 60 / .06) 10% 20%)">
    ${pitch("land", "var(--ink)", 2.5)}${players("land", ([n], x, y) => `<div class="dot" style="left:${x}%;top:${y}%;width:${L(o, 30, 22)}px;height:${L(o, 30, 22)}px;margin:-${L(o, 15, 11)}px;font-size:${L(o, 16, 12)}px">${n}</div>`)}</div>
  ${L(o, `<div class="abs" style="left:700px;top:132px;bottom:60px;width:2px;background:var(--ink)"></div>`, "")}
  <div class="abs" style="${L(o, "left:748px;top:122px;width:500px;font-size:25px", "left:60px;top:770px;width:960px;font-size:30px")}">${table()}</div>
  ${L(o, `<div class="abs" style="left:1300px;top:150px;width:240px"><img src="${brand}/sinyor-selim.jpg" style="width:240px;height:290px;object-fit:cover;filter:grayscale(1) contrast(1.25)">
    <p style="font-size:16px;letter-spacing:.12em;text-transform:uppercase;margin-top:10px;border-top:2px solid var(--ink);padding-top:8px">Yedekler</p><p style="font-size:22px;line-height:1.4;margin-top:4px">${bench.join("<br>")}</p></div>`,
    `<p class="abs" style="left:60px;top:1690px;font-size:26px;width:960px"><b style="letter-spacing:.12em;text-transform:uppercase;font-size:20px">Yedekler</b> &nbsp;${bench.join(" · ")}</p>`)}
  <div class="pen" style="${L(o, "left:1296px;top:722px;font-size:46px", "left:610px;top:580px;font-size:64px")};line-height:.95;transform:rotate(-4deg)">16 yaşında.<br>Kimi çıkarırdın?</div>
  <p class="cap" style="${L(o, "left:64px;bottom:26px;font-size:17px", "left:60px;bottom:110px;font-size:20px")}">Veri: theFMU · youtube.com/sinyorselim</p>
  ${logo(L(o, "right:60px;bottom:22px;height:36px", "right:56px;bottom:100px;height:48px"), "filter:invert(1) brightness(.2)")}${grain(0.7)}</div>`;
const D = (o) => { const [dx, dy] = dowman(o); return `<div class="art b" style="${size(o)}">${mast(o)}
  <h1 class="abs" style="${L(o, "left:60px;top:112px;font-size:116px", "left:56px;top:270px;font-size:180px")}">Wonder<span class="spot">kid</span><br>ilk 11'i</h1>
  <svg class="abs" style="${L(o, "left:60px;top:400px", "left:56px;top:700px")}" width="${L(o, 420, 620)}" height="26" fill="none" stroke="var(--spot)" stroke-width="6" stroke-linecap="round" filter="url(#rough)"><path d="M6 12 C90 2,170 22,260 10 S${L(o, "370 6,412", "540 6,610")} 14"/></svg>
  <p class="abs" style="${L(o, "left:64px;top:450px;width:480px;font-size:26px", "left:60px;top:740px;width:680px;font-size:30px")};line-height:1.36">Her mevkiye potansiyel yıldızı en yüksek genci koyduk. Ortalama yaş <b>18,3</b>.</p>
  <img class="abs" src="${brand}/sinyor-selim.jpg" style="${L(o, "left:64px;top:610px;width:150px;height:180px", "right:60px;top:700px;width:130px;height:150px")};object-fit:cover;filter:grayscale(1) contrast(1.25);transform:rotate(-2deg);border:6px solid oklch(98% 0.005 90);box-shadow:0 5px 12px oklch(20% 0.01 60 / .3)">
  ${L(o, `<div class="abs" style="left:240px;top:612px;width:300px"><p style="font-size:16px;letter-spacing:.12em;text-transform:uppercase;border-top:2px solid var(--ink);padding-top:8px">Yedekler</p><p style="font-size:22px;line-height:1.38;margin-top:4px">${bench.join(" · ")}</p></div>`,
    `<p class="abs" style="left:60px;top:1706px;font-size:25px;width:960px"><b style="letter-spacing:.12em;text-transform:uppercase;font-size:20px">Yedekler</b> &nbsp;${bench.join(" · ")}</p>`)}
  <div class="abs" style="${L(o, "left:600px;top:140px;width:940px;height:650px", "left:70px;top:880px;width:940px;height:800px")}">
    <div class="abs" style="inset:0;filter:url(#rough)">${pitch(o, "var(--ink)", 3.5)}</div>
    ${players(o, ([n, name, , st], x, y) => `<div class="dot" style="left:${x}%;top:${y}%;width:54px;height:54px;margin:-27px;font-size:28px">${n}</div><div class="nm" style="left:${x}%;top:${y}%;transform:translate(-50%,34px);font-size:${L(o, 23, 26)}px">${name}<i>${st}★</i></div>`)}
    <svg class="abs" style="left:calc(${dx}% - 140px);top:calc(${dy}% - 50px);overflow:visible" width="280" height="130" fill="none" stroke="var(--spot)" stroke-width="5" stroke-linecap="round" filter="url(#rough)"><ellipse cx="140" cy="66" rx="136" ry="60" transform="rotate(-4 140 66)"/></svg>
    <div class="pen" style="left:calc(${dx}% ${L(o, "+ 150px", "- 150px")});top:calc(${dy}% ${L(o, "- 96px", "+ 92px")});font-size:44px;transform:rotate(-5deg);white-space:nowrap">16 yaşında!</div>
    <div class="pen" style="${L(o, "left:66%;top:28%", "left:38%;top:29%")};font-size:36px;transform:rotate(4deg);white-space:nowrap">üçü de 5★</div>
  </div>
  <div class="pen" style="${L(o, "left:620px;bottom:30px;font-size:46px", "left:60px;top:1760px;font-size:54px")};transform:rotate(-1.5deg)">Kimi çıkarır, yerine kimi koyardın?</div>
  <p class="cap" style="${L(o, "left:64px;bottom:26px;font-size:17px", "left:60px;top:830px;font-size:18px")}">Veri: theFMU · youtube.com/sinyorselim</p>
  ${logo(L(o, "right:60px;bottom:22px;height:36px", "right:56px;top:1770px;height:44px"), "filter:invert(1) brightness(.2)")}${grain(0.7)}</div>`; };

/* ── C · Soyunma odası tahtası ── */
const cssC = `
.c{--board:oklch(27% 0.03 165);--board-2:oklch(22% 0.03 165);--chalk:oklch(94% 0.012 95);--amber:oklch(78% 0.15 75);--tape:oklch(88% 0.05 90);--ink:oklch(22% 0.02 60);
  --hand:"Kalam",cursive;--display:"Bebas Neue",sans-serif;--type:"Courier Prime",monospace;background:radial-gradient(120% 90% at 30% 20%,var(--board),var(--board-2));color:var(--chalk);font-family:var(--hand)}
.c .tl{position:absolute;background:var(--tape);color:var(--ink);font-family:var(--display);line-height:1;padding:6px 26px 0;box-shadow:0 5px 10px oklch(0% 0 0 / .35);clip-path:polygon(0 6%,3% 0,97% 3%,100% 0,100% 94%,97% 100%,3% 97%,0 100%)}
.c .ch{filter:url(#chalk)}
.c .mag{position:absolute;width:66px;height:66px;margin:-33px;border-radius:50%;background:var(--amber);color:var(--ink);display:grid;place-items:center;font-family:var(--display);font-size:38px;padding-top:4px;box-shadow:0 6px 0 oklch(55% 0.13 70),0 12px 14px oklch(0% 0 0 / .4)}
.c .nm{position:absolute;transform:translate(-50%,44px);white-space:nowrap;font-weight:700;line-height:1;filter:url(#chalk)}.c .nm i{font-style:normal;color:var(--amber);margin-left:6px}
.c .typed{font-family:var(--type);color:oklch(94% 0.012 95 / .7);position:absolute}`;
const C = (o) => `<div class="art c" style="${size(o)}">
  <div class="abs" style="${L(o, "left:64px;top:58px", "left:70px;top:200px")};display:flex;align-items:center;gap:16px"><img src="${brand}/sinyor-avatar.png" style="width:${L(o, 74, 96)}px;height:${L(o, 74, 96)}px;border-radius:50%;border:3px solid var(--chalk)"><span class="ch" style="font-size:${L(o, 36, 46)}px;font-weight:700">Sinyor Selim</span></div>
  <div class="tl" style="${L(o, "left:54px;top:186px;font-size:124px", "left:56px;top:350px;font-size:190px")};transform:rotate(-3deg)">WONDERKİD</div>
  <div class="tl" style="${L(o, "left:92px;top:318px;font-size:124px", "left:120px;top:548px;font-size:190px;background:var(--amber)")};transform:rotate(2deg)">İLK 11'İ</div>
  <div class="ch abs" style="${L(o, "left:70px;top:500px;font-size:35px;width:430px", "left:640px;top:590px;font-size:36px;width:400px")};line-height:1.35">potansiyel yıldızına göre<br><span style="color:var(--amber)">ortalama yaş 18,3</span></div>
  <div class="ch abs" style="${L(o, "left:70px;top:648px;width:440px;font-size:27px", "left:70px;top:1640px;width:940px;font-size:31px")};line-height:1.3;border-top:3px solid var(--chalk);padding-top:10px"><b>yedekler:</b> ${bench.join(", ")}</div>
  <div class="abs" style="${L(o, "left:580px;top:76px;width:960px;height:690px", "left:90px;top:790px;width:900px;height:760px")}">
    <div class="ch abs" style="inset:0;opacity:.9">${pitch(o, "var(--chalk)", 4.5)}</div>
    ${players(o, ([n, name, , st], x, y) => `<div class="mag" style="left:${x}%;top:${y}%">${n}</div><div class="nm" style="left:${x}%;top:${y}%;font-size:${L(o, 27, 23)}px">${name}<i>${st}★</i></div>`)}
  </div>
  <div class="ch abs" style="${L(o, "left:640px;bottom:30px;font-size:42px", "left:70px;top:1560px;font-size:46px")};font-weight:700;color:var(--amber)">Kimi çıkarır, yerine kimi koyardın?</div>
  <p class="typed" style="${L(o, "left:70px;bottom:36px;font-size:19px", "left:70px;bottom:110px;font-size:23px")}">veri: theFMU · youtube.com/sinyorselim</p>
  ${logo(L(o, "right:56px;bottom:34px;height:42px", "right:70px;bottom:100px;height:50px"), "opacity:.85")}${grain(0.6, "overlay")}</div>`;

/* ── E · Çıkartma albümü ── */
const cssE = `
.e{--page:oklch(92% 0.04 88);--brown:oklch(28% 0.045 55);--amber:oklch(78% 0.15 75);--red:oklch(56% 0.2 28);--white:oklch(99% 0.004 90);--teal:oklch(52% 0.09 200);
  --display:"Anton",sans-serif;--label:"Bebas Neue",sans-serif;--type:"Courier Prime",monospace;--hand:"Caveat",cursive;background:var(--page);color:var(--brown);font-family:var(--type)}
.e .band{position:absolute;left:0;right:0;background:var(--brown);color:var(--page);display:flex;align-items:center;justify-content:space-between;font-family:var(--label);letter-spacing:.08em}
.e h1{font-family:var(--display);font-weight:400;text-transform:uppercase;line-height:1.16}
.e .slot{position:relative;border:2.5px dashed oklch(28% 0.045 55 / .45);border-radius:8px}
.e .stk{position:absolute;inset:-6px;background:var(--white);border-radius:8px;padding:7px;box-shadow:0 4px 10px oklch(20% 0.03 55 / .3);display:flex;flex-direction:column}
.e .stk .pic{flex:1;border-radius:4px;display:grid;place-items:center;position:relative;overflow:hidden}
.e .stk .pic::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,oklch(100% 0 0 / .16) 0 14px,transparent 14px 28px)}
.e .stk .no{position:absolute;left:6px;top:4px;font-family:var(--display);color:var(--white)}
.e .stk .st{position:absolute;right:6px;top:6px;background:var(--white);color:var(--brown);font-family:var(--label);padding:2px 7px 0;border-radius:3px}
.e .stk .name{font-family:var(--label);text-align:center;line-height:1;padding-top:7px;white-space:nowrap;letter-spacing:.02em}
.e .stk .nat{text-align:center;color:oklch(45% 0.03 55);line-height:1.1}
.e .hand{font-family:var(--hand);font-weight:700;color:var(--red);position:absolute}`;
const stickerRows = (o) => { const g = [[0, 1], [1, 5], [5, 8], [8, 11]]; const order = o === "land" ? g : [...g].reverse(); const [w, h] = L(o, [158, 172], [206, 218]);
  const bg = ["var(--teal)", "var(--amber)", "var(--red)", "var(--brown)"];
  return order.map(([a, z]) => `<div style="display:flex;flex-direction:${L(o, "column", "row")};justify-content:center;gap:${L(o, 22, 34)}px">${xi.slice(a, z).map(([n, name, nat, st, , , flag], i) =>
    `<div class="slot" style="width:${w}px;height:${h}px"><div class="stk" style="transform:rotate(${[-2.5, 1.5, -1, 2.5, -1.8][(i + a) % 5]}deg)"><div class="pic" style="background:${bg[(a + i) % 4]}"><span style="font-size:${L(o, 62, 84)}px;position:relative">${flag}</span><span class="no" style="font-size:${L(o, 30, 40)}px">${n}</span><span class="st" style="font-size:${L(o, 20, 26)}px">${st}★</span></div><div class="name" style="font-size:${L(o, 23, 29)}px">${name}</div><div class="nat" style="font-size:${L(o, 13, 16)}px">${nat}</div></div></div>`).join("")}</div>`).join(""); };
const E = (o) => `<div class="art e" style="${size(o)}">
  <div class="band" style="${L(o, "top:0;height:64px;padding:4px 60px 0;font-size:26px", "top:170px;height:76px;padding:4px 56px 0;font-size:30px")}"><span>SİNYOR SELİM · ÇIKARTMA ALBÜMÜ</span><span>SAYFA 11 · İLK 11</span></div>
  <div class="abs" style="${L(o, "left:60px;top:104px", "left:56px;top:290px")};display:flex;align-items:center;gap:18px"><img src="${brand}/sinyor-avatar.png" style="width:${L(o, 78, 96)}px;height:${L(o, 78, 96)}px;border-radius:50%;border:4px solid var(--brown)"></div>
  <h1 class="abs" style="${L(o, "left:60px;top:190px;font-size:110px", "left:180px;top:262px;font-size:118px")}">Wonder<span style="color:var(--red)">kid</span><br>ilk 11'i</h1>
  <p class="abs" style="${L(o, "left:64px;top:478px;width:380px;font-size:21px", "left:60px;top:566px;width:960px;font-size:25px")};line-height:1.5">Potansiyel yıldızına göre · 4-3-3 · ortalama yaş 18,3 · veri: theFMU</p>
  <div class="abs" style="${L(o, "left:470px;top:92px;width:1080px;height:740px;display:flex;justify-content:space-between", "left:40px;top:650px;width:1000px;height:1010px;display:flex;flex-direction:column;justify-content:space-between")}">${stickerRows(o)}</div>
  <div class="abs" style="${L(o, "left:60px;top:600px;width:370px", "left:60px;top:1690px;width:960px")};border-top:3px solid var(--brown);padding-top:10px;font-size:${L(o, 20, 24)}px;line-height:1.45"><b style="font-family:var(--label);font-size:1.2em;letter-spacing:.08em">EKSİK ÇIKARTMALAR (YEDEKLER)</b><br>${bench.join(" · ")}</div>
  <div class="hand" style="${L(o, "left:64px;top:746px;font-size:44px", "left:650px;top:1500px;font-size:54px")};transform:rotate(-4deg);white-space:nowrap">sende hangisi eksik?</div>
  <p class="abs" style="${L(o, "left:64px;bottom:26px;font-size:18px", "left:60px;bottom:100px;font-size:22px")}">youtube.com/sinyorselim</p>
  ${logo(L(o, "right:56px;bottom:20px;height:38px", "right:56px;bottom:92px;height:48px"), "filter:invert(1) brightness(.3)")}${grain(0.55)}</div>`;

/* ── F · Retro maç afişi ── */
const cssF = `
.f{--amber:oklch(78% 0.15 75);--amber-2:oklch(72% 0.15 70);--ink:oklch(24% 0.045 55);--cream:oklch(95% 0.035 90);--red:oklch(55% 0.2 28);
  --display:"Anton",sans-serif;--label:"Bebas Neue",sans-serif;background:var(--amber);color:var(--ink);font-family:var(--label)}
.f .rays{position:absolute;inset:-40%;background:repeating-conic-gradient(from 0deg,var(--amber-2) 0 9deg,transparent 9deg 18deg)}
.f .dots{position:absolute;inset:0;background-image:radial-gradient(oklch(24% 0.045 55 / .16) 1.6px,transparent 1.8px);background-size:9px 9px}
.f h1{font-family:var(--display);font-weight:400;text-transform:uppercase;line-height:1.16;color:var(--ink);text-shadow:7px 7px 0 var(--cream)}
.f .field{position:absolute;background:var(--ink);box-shadow:12px 12px 0 var(--red)}
.f .pl{position:absolute;border-radius:50%;background:var(--cream);color:var(--ink);display:grid;place-items:center;font-family:var(--display);box-shadow:4px 4px 0 var(--red)}
.f .nm{position:absolute;white-space:nowrap;color:var(--cream);line-height:1;letter-spacing:.03em;background:var(--ink);padding:2px 6px 0}.f .nm i{font-style:normal;color:var(--amber);margin-left:7px}
.f .strip{position:absolute;left:0;right:0;background:var(--ink);color:var(--cream);display:flex;align-items:center;justify-content:space-between;letter-spacing:.06em}
.f .badge{position:absolute;border-radius:50%;background:var(--red);color:var(--cream);display:grid;place-items:center;text-align:center;font-family:var(--display);line-height:.95;transform:rotate(-10deg);box-shadow:6px 6px 0 var(--ink)}`;
const F = (o) => `<div class="art f" style="${size(o)}"><div class="rays"></div><div class="dots"></div>
  <div class="abs" style="${L(o, "left:60px;top:48px;font-size:30px", "left:56px;top:196px;font-size:36px")};display:flex;align-items:center;gap:16px;letter-spacing:.08em"><img src="${brand}/sinyor-avatar.png" style="width:${L(o, 70, 88)}px;height:${L(o, 70, 88)}px;border-radius:50%;border:4px solid var(--ink)">SİNYOR SELİM SUNAR</div>
  <h1 class="abs" style="${L(o, "left:56px;top:130px;font-size:150px", "left:52px;top:290px;font-size:214px")}">Wonder<br>kid 11</h1>
  <div class="badge" style="${L(o, "left:400px;top:356px;width:150px;height:150px;font-size:38px", "left:790px;top:300px;width:220px;height:220px;font-size:56px")}">ORT.<br>18,3<br>YAŞ</div>
  <p class="abs" style="${L(o, "left:60px;top:520px;width:440px;font-size:30px", "left:56px;top:800px;width:960px;font-size:36px")};line-height:1.12;letter-spacing:.04em">POTANSİYEL YILDIZINA GÖRE · 4-3-3<br>YEDEKLER: ${bench.join(" · ").toLocaleUpperCase("tr")}</p>
  <div class="field" style="${L(o, "left:580px;top:60px;width:950px;height:690px", "left:70px;top:910px;width:930px;height:750px")}">
    ${pitch(o, "var(--cream)", 3)}
    ${players(o, ([n, name, , st], x, y) => `<div class="pl" style="left:${x}%;top:${y}%;width:58px;height:58px;margin:-29px;font-size:30px">${n}</div><div class="nm" style="left:${x}%;top:${y}%;transform:translate(-50%,36px);font-size:${L(o, 25, 27)}px">${name}<i>${st}★</i></div>`)}
  </div>
  <div class="strip" style="${L(o, "bottom:0;height:86px;padding:6px 60px 0;font-size:40px", "top:1700px;height:104px;padding:6px 56px 0;font-size:46px")}"><span>KİMİ ÇIKARIR, YERİNE KİMİ KOYARDIN?</span>${L(o, `<span style="font-size:24px;opacity:.8">VERİ: THEFMU · YOUTUBE.COM/SINYORSELIM</span>`, "")}</div>
  ${L(o, "", `<p class="abs" style="left:56px;top:1820px;font-size:24px;letter-spacing:.08em">VERİ: THEFMU · YOUTUBE.COM/SINYORSELIM</p>`)}
  ${logo(L(o, "left:60px;bottom:110px;height:40px", "right:56px;top:1814px;height:42px"), "filter:invert(1) brightness(.25)")}${grain(0.55)}</div>`;

const arts = { "A-defter": [cssA, A], "B-gazete": [cssB, B], "C-tahta": [cssC, C], "D-gazete-kalem": [cssB, D], "E-album": [cssE, E], "F-afis": [cssF, F] };
const only = process.argv[2];
const browser = await chromium.launch();
for (const [name, [css, make]] of Object.entries(arts)) {
  if (only && !name.startsWith(only)) continue;
  for (const [o, w, h] of [["land", 1600, 900], ["vert", 1080, 1920]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const file = path.join(here, `v2-${name}-${o}.html`);
    await writeFile(file, `<!doctype html><html lang="tr"><meta charset="utf-8">${fonts}<style>${base}${css}</style>${filters}${make(o)}`);
    await page.goto(`file://${file}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(here, `v2-${name}-${o === "land" ? "yatay" : "dikey"}.png`) });
    await page.close();
  }
}
await browser.close();
