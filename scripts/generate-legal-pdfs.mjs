// Renders the AGB and the Widerrufsbelehrung (DE + EN) to the PDFs that are attached
// to every order confirmation (lib/server/assets/legal). Run it after changing
// those legal texts, with the site running locally:
//   npm run build && npx next start -p 3100   (in another terminal)
//   node scripts/generate-legal-pdfs.mjs [http://localhost:3100]
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = (process.argv[2] || "http://localhost:3100").replace(/\/$/, "");
const out = path.join(__dirname, "..", "lib", "server", "assets", "legal");
const jobs = [
  ["de/agb", "AGB_Adama_Soaps.pdf"], ["en/agb", "Terms_Adama_Soaps.pdf"],
  ["de/widerruf", "Widerrufsbelehrung_Adama_Soaps.pdf"], ["en/widerruf", "Right_of_withdrawal_Adama_Soaps.pdf"],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [page, file] of jobs) {
    await p.goto(`${base}/${page}`, { waitUntil: "domcontentloaded" });
    await p.evaluate((isW) => {
      document.querySelectorAll("header, footer, nav, iframe, script").forEach((e) => e.remove());
      const main = document.querySelector("main");
      document.body.replaceChildren(main);
      main.querySelector("h1").previousElementSibling?.remove(); // "Legal" eyebrow
      if (isW) {
        const form = main.querySelector("form");
        form?.closest("section")?.remove();
        const chap = [...main.querySelectorAll("h2")].find((h) => /Widerrufsbelehrung|Right of withdrawal/.test(h.textContent) && h.className.includes("font-title"));
        main.querySelector("h1").textContent = chap.textContent;
        chap.remove();
        main.querySelector("h1").nextElementSibling?.remove(); // intro
        main.innerHTML = main.innerHTML.replace("oben auf dieser Seite", "auf unserer Website").replace("at the top of this page", "on our website");
      }
      const st = document.createElement("style");
      st.textContent = `*{color:#1f1f17!important;background:#fff!important;border-color:#ccc!important}
        main{padding:0!important;min-height:0!important} a{text-decoration:none!important}
        body > *:not(main){display:none!important} h2{break-after:avoid} section{margin-bottom:22pt!important}
        h1{font-size:24pt!important;margin-bottom:18pt!important} section{break-inside:auto}`;
      document.head.append(st);
    }, page.endsWith("widerruf"));
    await p.pdf({ path: path.join(out, file), format: "A4", margin: { top: "18mm", bottom: "18mm", left: "18mm", right: "18mm" },
      displayHeaderFooter: true, headerTemplate: "<span></span>",
      footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#777">Adama GbR · Holzstr. 11, 2.A · 80469 München · adamasoaps@gmail.com · <span class="pageNumber"></span>/<span class="totalPages"></span></div>' });
    console.log("wrote", file);
  }
  await b.close();
})();
