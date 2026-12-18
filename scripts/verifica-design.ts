/**
 * Verifica di design (skill design-duc, punto 4).
 *
 * Apre home, /menu, /pranzo, /eventi, /cene-di-natale e /contatti a 390 × 844 e 1440 × 900
 * con Chrome (playwright-core) e fallisce se trova:
 * - più di 9 dimensioni di font diverse in una pagina;
 * - più di 3 raggi diversi;
 * - colori fuori palette;
 * - elementi toccabili sotto i 44 px (conta l'area che risponde al tocco, non solo il riquadro);
 * - decorazioni (pointer-events: none, senza testo) dipinte sopra un testo;
 * - scroll orizzontale.
 *
 * Serve il build: `npm run build` e poi `npm test`. Avvia da sola `next start` su una porta libera.
 * Variabili facoltative: DESIGN_URL (sito già avviato), CHROME_PATH (Chrome o Chromium),
 * DESIGN_REPORT (file JSON in cui scrivere i numeri).
 */
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import path from "node:path";
import { chromium, type Page } from "playwright-core";
import { theme } from "../data/theme";

const PAGINE = ["/", "/menu", "/pranzo", "/eventi", "/cene-di-natale", "/info", "/contatti"];
const VISTE = [
  { nome: "390", width: 390, height: 844, mobile: true },
  { nome: "1440", width: 1440, height: 900, mobile: false },
] as const;
const MAX_FONT = 9;
const MAX_RAGGI = 3;
const TOCCO = 44;

/** Palette della skill, più il rosso di Natale (solo stagionale). */
const PALETTE = [
  theme.inchiostro,
  theme.carta,
  theme.biglietto,
  theme.burro,
  theme.salvia,
  theme.terracotta,
  theme.rame,
  theme.inchiostroMano,
  theme.tiffany,
  theme.nataleRosso,
  theme.invernoCarta,
  theme.invernoBiglietto,
];

function rgb(hex: string): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

type Esito = {
  pagina: string;
  vista: string;
  fontSizes: string[];
  raggi: string[];
  fuoriPalette: string[];
  piccoli: string[];
  decorazioniSopra: string[];
  scrollX: number;
};

async function portaLibera(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, () => {
      const address = server.address();
      server.close(() => resolve(typeof address === "object" && address ? address.port : 3200));
    });
  });
}

function trovaChrome(): string {
  const candidati = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter((p): p is string => Boolean(p));
  const trovato = candidati.find((p) => existsSync(p));
  if (!trovato) throw new Error("Chrome non trovato: imposta CHROME_PATH.");
  return trovato;
}

async function avviaSito(): Promise<{ base: string; processo: ChildProcess | null }> {
  if (process.env.DESIGN_URL) return { base: process.env.DESIGN_URL.replace(/\/$/, ""), processo: null };
  if (!existsSync(path.join(process.cwd(), ".next", "BUILD_ID"))) {
    throw new Error("Manca il build: lancia prima `npm run build`.");
  }
  const porta = await portaLibera();
  const next = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  const processo = spawn(process.execPath, [next, "start", "-p", String(porta)], { stdio: "ignore" });
  const base = `http://localhost:${porta}`;
  for (let i = 0; i < 120; i++) {
    try {
      const risposta = await fetch(base + "/robots.txt");
      if (risposta.ok) return { base, processo };
    } catch {
      /* non ancora pronto */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  processo.kill();
  throw new Error("next start non risponde.");
}

async function misura(page: Page, palette: string[]): Promise<Omit<Esito, "pagina" | "vista">> {
  // Fa partire le animazioni di comparsa e i caricamenti pigri.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(700);

  return page.evaluate(
    ({ palette, TOCCO }) => {
      const descr = (el: Element) => {
        const classe = typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
        const testo = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 32);
        return `${el.tagName.toLowerCase()}${classe}${testo ? ` «${testo}»` : ""}`;
      };
      const visibile = (el: Element) => {
        const s = getComputedStyle(el);
        if (s.display === "none" || s.visibility === "hidden" || s.visibility === "collapse") return false;
        if (Number(s.opacity) === 0) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return false;
        if (el.closest("[hidden], [inert], .sr-only")) return false;
        for (let p: Element | null = el; p; p = p.parentElement) {
          const ps = getComputedStyle(p);
          if (Number(ps.opacity) === 0 || ps.display === "none") return false;
        }
        return true;
      };
      const testoProprio = (el: Element) =>
        Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "");

      const tutti = Array.from(document.body.querySelectorAll("*")).filter(
        (el) => !["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "BR"].includes(el.tagName),
      );
      const visibili = tutti.filter(visibile);

      // Dimensioni di font: solo elementi che hanno testo loro.
      const fontSizes = new Set<string>();
      for (const el of visibili) {
        if (!testoProprio(el)) continue;
        fontSizes.add(`${Math.round(Number.parseFloat(getComputedStyle(el).fontSize) * 10) / 10}px`);
      }

      // Raggi: solo dove il bordo si vede (fondo, bordo, foto).
      const raggi = new Set<string>();
      const trasparente = (c: string) => c === "transparent" || /rgba\([^)]*,\s*0\)$/.test(c);
      for (const el of visibili) {
        const s = getComputedStyle(el);
        const haBordo = Number.parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none";
        const haFondo = !trasparente(s.backgroundColor) || s.backgroundImage !== "none";
        const media = ["IMG", "VIDEO", "IFRAME", "PICTURE"].includes(el.tagName);
        if (!haBordo && !haFondo && !media) continue;
        const r = s.borderTopLeftRadius;
        const box = el.getBoundingClientRect();
        const px = r.endsWith("%") ? (Number.parseFloat(r) / 100) * Math.min(box.width, box.height) : Number.parseFloat(r);
        raggi.add(px >= Math.min(box.width, box.height) / 2 - 0.5 && px > 0 ? "999px" : `${Math.round(px * 10) / 10}px`);
      }

      // Colori fuori palette (testo, fondo, bordi). Le trasparenze della palette vanno bene.
      const ammessi = new Set(palette);
      const fuori = new Map<string, string>();
      const controlla = (colore: string, dove: string) => {
        const m = colore.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (!m) return;
        if (m[4] !== undefined && Number(m[4]) === 0) return;
        const chiave = `${m[1]},${m[2]},${m[3]}`;
        if (!ammessi.has(chiave) && !fuori.has(chiave)) fuori.set(chiave, dove);
      };
      for (const el of visibili) {
        const s = getComputedStyle(el);
        if (testoProprio(el)) controlla(s.color, `color di ${descr(el)}`);
        controlla(s.backgroundColor, `background di ${descr(el)}`);
        for (const lato of ["Top", "Right", "Bottom", "Left"] as const) {
          const w = Number.parseFloat(s.getPropertyValue(`border-${lato.toLowerCase()}-width`));
          if (w > 0 && s.getPropertyValue(`border-${lato.toLowerCase()}-style`) !== "none") {
            controlla(s.getPropertyValue(`border-${lato.toLowerCase()}-color`), `bordo di ${descr(el)}`);
          }
        }
      }

      // Area toccabile: dal centro, 22 px in ogni direzione devono ancora colpire l'elemento.
      const piccoli: string[] = [];
      const toccabili = visibili.filter((el) =>
        el.matches("a[href], button, [role='button'], summary, input:not([type='hidden']), select, textarea"),
      );
      const colpisce = (el: Element, x: number, y: number) => {
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
        const sopra = document.elementFromPoint(x, y);
        return Boolean(sopra && (sopra === el || el.contains(sopra)));
      };
      for (const el of toccabili) {
        const r0 = el.getBoundingClientRect();
        if (r0.width >= TOCCO && r0.height >= TOCCO) continue;
        el.scrollIntoView({ block: "center", inline: "center" });
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const meta = TOCCO / 2 - 1;
        const ok = [
          [cx, cy],
          [cx - meta, cy],
          [cx + meta, cy],
          [cx, cy - meta],
          [cx, cy + meta],
        ].every(([x, y]) => colpisce(el, x, y));
        if (!ok) piccoli.push(`${descr(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
      }

      // Decorazioni sopra il testo: si rendono cliccabili per un attimo e si guarda chi sta sopra.
      const decorazioni = visibili.filter((el) => {
        const s = getComputedStyle(el);
        if (s.pointerEvents !== "none") return false;
        if ((el.textContent ?? "").trim() !== "") return false;
        return s.position !== "static" || el.tagName === "svg" || el.tagName === "CANVAS";
      });
      decorazioni.forEach((el) => el.setAttribute("data-verifica-deco", ""));
      const stile = document.createElement("style");
      stile.textContent = "[data-verifica-deco], [data-verifica-deco] * { pointer-events: auto !important; }";
      document.head.append(stile);
      const sopra = new Set<string>();
      const testi = visibili.filter((el) => testoProprio(el) && !el.closest("[data-verifica-deco]"));
      for (const el of testi) {
        for (const nodo of Array.from(el.childNodes)) {
          if (nodo.nodeType !== Node.TEXT_NODE || !(nodo.textContent ?? "").trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(nodo);
          for (const r of Array.from(range.getClientRects()).slice(0, 4)) {
            if (r.width < 2 || r.height < 2) continue;
            const yPagina = r.top + window.scrollY + r.height / 2;
            window.scrollTo(0, Math.max(0, yPagina - innerHeight / 2));
            const rr = (() => {
              const rs = range.getClientRects();
              return Array.from(rs).find((x) => Math.abs(x.left - r.left) < 1 && Math.abs(x.width - r.width) < 1) ?? r;
            })();
            for (const fx of [0.2, 0.5, 0.8]) {
              const x = rr.left + rr.width * fx;
              const y = rr.top + rr.height / 2;
              if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
              for (const colpito of document.elementsFromPoint(x, y)) {
                if (colpito === el || el.contains(colpito) || colpito.contains(el)) break;
                const deco = colpito.closest("[data-verifica-deco]");
                if (deco) {
                  sopra.add(`${descr(deco)} sopra ${descr(el)}`);
                  break;
                }
              }
            }
          }
        }
      }
      stile.remove();
      decorazioni.forEach((el) => el.removeAttribute("data-verifica-deco"));
      window.scrollTo(0, 0);

      return {
        fontSizes: [...fontSizes].sort((a, b) => Number.parseFloat(a) - Number.parseFloat(b)),
        raggi: [...raggi].sort((a, b) => Number.parseFloat(a) - Number.parseFloat(b)),
        fuoriPalette: [...fuori].map(([c, dove]) => `rgb(${c}) in ${dove}`),
        piccoli,
        decorazioniSopra: [...sopra].slice(0, 30),
        scrollX: document.documentElement.scrollWidth - innerWidth,
      };
    },
    { palette, TOCCO },
  );
}

async function main() {
  const palette = PALETTE.map(rgb);
  const { base, processo } = await avviaSito();
  const browser = await chromium.launch({ executablePath: trovaChrome() });
  const esiti: Esito[] = [];
  try {
    for (const vista of VISTE) {
      const contesto = await browser.newContext({
        viewport: { width: vista.width, height: vista.height },
        isMobile: vista.mobile,
        hasTouch: vista.mobile,
      });
      // tsx (esbuild) avvolge le funzioni con __name: nel browser non esiste.
      await contesto.addInitScript({ content: "globalThis.__name = (f) => f;" });
      const page = await contesto.newPage();
      for (const pagina of PAGINE) {
        await page.goto(base + pagina, { waitUntil: "networkidle" });
        esiti.push({ pagina, vista: vista.nome, ...(await misura(page, palette)) });
      }
      await contesto.close();
    }
  } finally {
    await browser.close();
    processo?.kill();
  }

  if (process.env.DESIGN_REPORT) writeFileSync(process.env.DESIGN_REPORT, JSON.stringify(esiti, null, 2));

  const errori: string[] = [];
  for (const e of esiti) {
    const dove = `${e.pagina} @${e.vista}`;
    process.stdout.write(
      `${dove.padEnd(24)} font ${e.fontSizes.length} · raggi ${e.raggi.length} · fuori palette ${e.fuoriPalette.length} · sotto 44 ${e.piccoli.length} · deco sopra ${e.decorazioniSopra.length} · scroll-x ${e.scrollX}\n`,
    );
    if (e.fontSizes.length > MAX_FONT) errori.push(`${dove}: ${e.fontSizes.length} dimensioni di font (${e.fontSizes.join(", ")})`);
    if (e.raggi.length > MAX_RAGGI) errori.push(`${dove}: ${e.raggi.length} raggi (${e.raggi.join(", ")})`);
    for (const c of e.fuoriPalette) errori.push(`${dove}: fuori palette ${c}`);
    for (const p of e.piccoli) errori.push(`${dove}: sotto 44 px ${p}`);
    for (const d of e.decorazioniSopra) errori.push(`${dove}: decorazione ${d}`);
    if (e.scrollX > 0) errori.push(`${dove}: scroll orizzontale di ${e.scrollX}px`);
  }
  if (errori.length) {
    process.stderr.write(errori.map((r) => `  ✗ ${r}`).join("\n") + "\n");
    process.stderr.write(`Design: ${errori.length} problemi.\n`);
    process.exit(1);
  }
  process.stdout.write("Design: ok\n");
}

main().catch((errore) => {
  process.stderr.write(`${errore instanceof Error ? errore.message : String(errore)}\n`);
  process.exit(1);
});
