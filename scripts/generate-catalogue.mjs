// Creates the corporate gifts catalogue (DE + EN) in public/catalogue from the same
// prices and texts as the website. Run it after changing data/corporateGifts.ts or
// the "corporateGifts" texts in messages/:
//   node scripts/generate-catalogue.mjs      (Node 22.18 or newer)
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { EARLY_BIRD_PERCENT, giftAddOns, giftPlans, volumeDiscounts } from "../data/corporateGifts.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public", "catalogue");
const files = {
  en: { pdf: "Adama_Corporate_Gifts.pdf", url: "adamasoaps.com/en/corporate-gifts" },
  de: { pdf: "Adama_Firmengeschenke.pdf", url: "adamasoaps.com/de/firmengeschenke" },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fill = (s, values) => s.replace(/\{(\w+)\}/g, (_, key) => values[key]);

async function photo(image) {
  const jpeg = await sharp(path.join(root, "public", image)).resize(700, 700, { fit: "cover" }).jpeg({ quality: 82 }).toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

async function html(locale) {
  const m = JSON.parse(await readFile(path.join(root, "messages", `${locale}.json`), "utf8")).corporateGifts;
  const price = (cents) =>
    new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", { style: "currency", currency: "EUR" }).format(cents / 100);
  const logo = (await readFile(path.join(root, "public", "adama-svg-logo.svg"))).toString("base64");
  const plans = await Promise.all(
    giftPlans.map(
      async (p) => `<article>
        <div class="photo">${p.image ? `<img src="${await photo(p.image)}" alt="">` : `<span>${esc(m.plans.photoSoon)}</span>`}</div>
        <div class="info">
          ${p.badge ? `<span class="badge">${esc(p.badge[locale])}</span>` : ""}
          <h2>${esc(p.name[locale])}</h2>
          <p>${esc(p.contents[locale])}</p>
          <p class="price">${price(p.priceCents)}</p>
          <p class="small">${esc(fill(m.plans.perPiece, { min: p.minQuantity }))}</p>
        </div></article>`,
    ),
  );
  const row = (a, b) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`;
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><title>Adama Soaps – ${esc(m.pdf.title)}</title><style>
    @page{size:A4;margin:0} *{box-sizing:border-box;margin:0}
    body{font-family:"Segoe UI",Helvetica,Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:#29291F;-webkit-print-color-adjust:exact}
    .page{width:210mm;height:296mm;padding:14mm 16mm;overflow:hidden;break-after:page} .page:last-child{break-after:auto}
    .top{background:#403F2B;color:#fff;margin:-14mm -16mm 8mm;padding:9mm 16mm;display:flex;align-items:center;gap:10mm}
    .top img{height:24mm} h1{font-size:21pt;line-height:1.2} .top p{margin-top:2mm;color:#F5F5DC}
    h2{font-size:14pt;line-height:1.3} h3{font-size:13pt;margin:7mm 0 2.5mm}
    .plans{display:grid;grid-template-columns:1fr 1fr;gap:6mm;margin-top:5mm}
    article{border:1px solid #cfcbc0;border-radius:3mm;overflow:hidden;display:flex;flex-direction:column}
    .photo{height:46mm;background:#e9e6d3;display:flex;align-items:center;justify-content:center;color:#66634a}
    .photo img{width:100%;height:100%;object-fit:cover;object-position:50% 68%}
    .info{padding:4mm 5mm;flex:1} .price{font-size:16pt;font-weight:700;margin-top:2mm}
    .badge{float:right;background:#403F2B;color:#fff;border-radius:99px;padding:.6mm 3mm;font-size:8.5pt}
    .small{font-size:9pt;color:#55533d} .note{margin-top:5mm}
    table{width:100%;border-collapse:collapse} td{padding:2mm 0;border-bottom:1px solid #dcd9c8} td:last-child{text-align:right;white-space:nowrap;padding-left:6mm}
    ol{padding-left:5mm} li{margin-bottom:1.5mm}
    .box{background:#403F2B;color:#fff;border-radius:3mm;padding:5mm 6mm;margin-top:8mm}
  </style></head><body>
  <div class="page">
    <div class="top"><img src="data:image/svg+xml;base64,${logo}" alt="Adama"><div><h1>${esc(m.hero.title)}</h1><p>${esc(m.hero.eyebrow)}</p></div></div>
    <p>${esc(m.hero.text)}</p>
    <div class="plans">${plans.join("")}</div>
    <p class="small note">${esc(m.plans.text)}<br>${esc(m.plans.note)}</p>
  </div>
  <div class="page">
    <h3 style="margin-top:0">${esc(m.pdf.volume)}</h3>
    <table>${[...volumeDiscounts]
      .reverse()
      .map((d) => row(fill(m.plans.perPiece, { min: d.fromQuantity }).split(" · ")[1], `–${d.percent}${locale === "de" ? " " : ""}%`))
      .join("")}</table>
    <h3>${esc(m.pdf.extras)}</h3>
    <table>${giftAddOns.map((a) => row(a.name[locale], `${price(a.priceCents)} ${a.unit[locale]}`)).join("")}
      ${row(m.calculator.earlyBird, fill(m.calculator.off, { percent: EARLY_BIRD_PERCENT }))}</table>
    <h3>${esc(m.how.title)}</h3>
    <ol>${m.how.steps.map((s) => `<li><strong>${esc(s.title)}.</strong> ${esc(s.text)}</li>`).join("")}</ol>
    <p>${m.how.deadline}</p>
    <h3>${esc(m.why.items[2].title)}</h3>
    <p>${esc(m.why.items[2].text)} ${esc(m.why.taxNote)}</p>
    <h3>${esc(m.faq.items.at(-1).q)}</h3>
    <p>${esc(m.faq.items.at(-1).a)}</p>
    <div class="box"><strong>${esc(m.pdf.contact)}</strong><br>${files[locale].url}<br>adamasoaps@gmail.com<br>Adama GbR · Holzstr. 11, 2.A · 80469 ${locale === "de" ? "München" : "Munich"}</div>
  </div></body></html>`;
}

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const locale of ["en", "de"]) {
  await page.setContent(await html(locale), { waitUntil: "load" });
  await page.pdf({ path: path.join(out, files[locale].pdf), preferCSSPageSize: true, printBackground: true });
  console.log(`public/catalogue/${files[locale].pdf}`);
}
await browser.close();
