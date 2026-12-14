# Down Under Cafè — istruzioni per Claude Code

## Il progetto in 5 righe

- Sito del Down Under Cafè, Via I Maggio 1, 20043 Vanzago (MI): burger, pizze, carne, pranzo, aperitivo, eventi.
- Next.js 15 (App Router), React 19, TypeScript; foto, PDF e menù pranzo su Vercel Blob; deploy su Vercel.
- `main` = produzione. `dev` = preview su Vercel.
- Dominio: www.downundervanzago.it (arriva da `NEXT_PUBLIC_SITE_URL`, mai scritto a mano).
- La fonte completa delle regole è **`docs/REGOLE-SITO.md`**: leggila prima di ogni lavoro. Qui c'è il riassunto.

## Comandi

```bash
npm install          # Node >= 20; su main c'è anche un postinstall (scripts/patch-next-font.js)
npm run dev          # http://localhost:3000, admin su /admin (utente admin, password ADMIN_PASSWORD)
npm run lint         # next lint (deprecato in Next 16, per ora funziona)
npm run build        # deve finire senza errori prima di ogni PR
npm test             # lancia tutti gli scripts/verifica-*.ts con tsx (node:assert)
```

I test sono gli script `scripts/verifica-*.ts` (Natale, martedì, fase, proposte, chiusure, ancore, pagine…). `npm test` li lancia tutti con `tsx` (devDependency) tramite `scripts/esegui-verifiche.mjs` e si ferma al primo che fallisce. Arriva con la multipagina: prima di quel merge si lanciano a mano con `npx tsx`.

## Mappa del codice

- `app/page.tsx` home a capitoli; `app/menu/` menù HTML e `/menu/pdf`; `app/[slug]/` pagine di zona (dati in `data/pagine-locali.ts`); `app/cene-di-natale/`.
- `app/admin/` archivio protetto (Basic auth in `middleware.ts` + cookie, `lib/admin-auth.ts`); `/admin/foto` per gli slot foto.
- `app/api/`: `pranzo` (salva il JSON del menù pranzo), `upload`, `foto`, `foto-slot`, `admin/foto/*` (API foto, contratto in `docs/API-FOTO.md`), `archivio`, `mese`. `app/media/[...path]` serve i file del Blob privato.
- `components/` una sezione per file (Hero, Menu, Pranzo, Prossimamente, Info, HoursTable, OpeningBadge, Header, Footer, CallBar…).
- `content/site.ts` testi della home.
- Fonti dati in `data/`:
  - pranzo: JSON su Blob via `/admin` → `lib/pranzo-settimana.ts`, `components/MenuPranzoSettimana.tsx`;
  - novità: `data/novita.ts` + cartelle Blob «Novità panino/pizza/specialità» (`lib/del-mese.ts`);
  - eventi: `data/eventi.ts`, `data/format.ts` (aperitivo della domenica), `data/martedi-nonna.ts`;
  - riga del giorno in hero: `data/oggi.ts`;
  - Natale: `data/natale.ts`, `lib/natale.ts` (+ `lib/fase.ts` su main), acceso da `NATALE_ATTIVO`;
  - chiusure delle feste: `data/chiusure.ts` (lavoro v12, non ancora committato);
  - orari, indirizzo, Place ID: `data/locale.ts`, calcolo in `lib/opening.ts`, `data/calendario.ts`;
  - stagione: `data/stagioni.ts`, `lib/season.ts`, base in `data/theme.ts`; slot foto: `data/foto-slot.ts`.
- Vercel Blob: `lib/blob-archive.ts`, `lib/blob-token.ts` (Production usa `BLOB_READ_WRITE_TOKEN`, Preview/locale `PREVIEWBLOB_READ_WRITE_TOKEN`, mai l'altro).
- URL del sito: **`lib/site-url.ts`** (`siteUrl()`, `absoluteUrl()`, `indexingEnabled()`): canonical, sitemap, OG, JSON-LD (`lib/jsonld.ts`) passano tutti da qui.
- Murales in `public/murales/`, QR per la stampa in `public/qr/` (non vanno nel menu del sito).

## Variabili d'ambiente (solo i nomi)

`ADMIN_PASSWORD`, `BLOB_READ_WRITE_TOKEN`, `PREVIEWBLOB_READ_WRITE_TOKEN`, `FOTO_API_TOKEN`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SEASON`, `NATALE_ATTIVO`, `NEXT_PUBLIC_NATALE_FINE` (su main). Da Vercel: `VERCEL_ENV`, `VERCEL_URL`.
I valori stanno solo su Vercel e in `.env.local`, che non si apre e non si stampa.

## Flusso git

- Si parte sempre da `dev` aggiornato: `git checkout dev && git pull`.
- Branch `feat/<nome>`, `fix/<nome>` o `chore/<nome>`; PR verso `dev`.
- **Mai push diretti su `main` o `dev`, mai force push.**
- **Merge verso `dev`: li fa Claude**, solo con `gh pr merge`, e solo quando:
  1. la PR ha base `dev` (controlla con `gh pr view <n> --json baseRefName`);
  2. i controlli della PR sono verdi (`gh pr checks <n>`), build di Vercel compresa;
  3. Claude ha già mandato a Lorenzo in chat il link di preview di Vercel di quella PR.
- Metodo: **merge commit** (`gh pr merge <n> --merge`) solo per le PR che riallineano `dev` a `main` («Riallinea dev a main»); **squash** (`gh pr merge <n> --squash`) per tutte le altre. Mai `--admin`, mai `--auto`, mai `--delete-branch` senza che Lorenzo lo chieda.
- **Merge verso `main`: solo Lorenzo.** Claude non unisce, non approva e non apre in automatico PR verso `main`.
- Se un controllo fallisce o la preview non risponde, niente merge: si sistema sul branch e si riprova.
- Modifiche non committate o branch lasciati da altri: non si toccano, si segnalano.
- Messaggi di commit in italiano, una frase che dice cosa cambia per chi usa il sito.

## Regole fisse

- Testi in italiano; tono diretto, ironico, un po' Gen Z, con riferimenti a Jules Verne ("capitolo I, II…").
- Palette e font del sito invariati (Rokkitt, Instrument Serif, DM Sans, Caveat; inchiostro #1E282B, carta #F6EFDF, tiffany #A6DCCB…). Murales di Verne solo in inchiostro, chiari su fondo scuro. Logo DUC vettoriale vero, mai stemmi inventati.
- Per qualunque lavoro visivo usa la skill `design-duc` (`.claude/skills/design-duc/SKILL.md`); vince sulle indicazioni generiche di `frontend-design`.
- Nessun dato inventato (prezzi, orari, piatti, P.IVA, coordinate): se manca, `[da confermare]` e lo scrivi nella PR. Un blocco con [parentesi] si vede in preview e in locale, in produzione no.
- I prezzi dei singoli piatti del pranzo non si pubblicano (nemmeno nel sorgente), solo il totale del menù.
- Niente URL `.vercel.app` scritti a mano: tutto passa da `lib/site-url.ts`.
- Gli URL esistenti non si rompono: se uno cambia, redirect 301. Le vecchie ancore (`/#menu`, `/#pranzo`…) devono continuare a funzionare: stanno su QR code e Instagram.
- Ogni pagina funziona a 390 px e a 1440 px.
- Chiavi, token e password solo nelle variabili d'ambiente di Vercel: mai in chat, nei file, nei log o nei commit.
- Prima di aprire una PR: `npm run lint`, `npm run build` e gli script di verifica toccati devono passare.

## Livelli del sito (da `docs/REGOLE-SITO.md`)

Si modifica solo il livello della richiesta e, a fine lavoro, si dice a quale livello appartengono le modifiche.

- **Livello 0, base:** sezioni e ordine, testi fissi, logo, palette, font, murales e animazioni, nuvole, contatti e orari, SEO, admin. Non si tocca senza «modifica la base»: se serve, ci si ferma e si chiede.
- **Livello 1, stagione:** solo colori di hero e barra, accento, decorazioni, riga evento in hero (`data/stagioni.ts`, `NEXT_PUBLIC_SEASON`; in preview `?stagione=off` la spegne).
- **Livello 2, eventi:** `data/eventi.ts`, `data/format.ts`, `data/oggi.ts`. Un evento sparisce da solo dopo la data di fine.
- **Livello 3, contenuti:** menù pranzo, PDF e foto arrivano dal Blob via `/admin`, non si scrivono nel codice.

## Decisioni già prese (dettaglio in `docs/REGOLE-SITO.md`)

- Orari, ragione sociale, P.IVA e PEC confermati restano quelli veri: non si rimettono tra parentesi.
- Indirizzo scritto «Via I Maggio 1, 20043 Vanzago (MI)»; mappe e recensioni usano il Place ID in `data/locale.ts`.
- Martedì della nonna: solo cena, solo su prenotazione. Aperitivo della domenica 18:00–20:00, da 13€; gruppi da 10 a 15€.
- Contorni fissi del pranzo: verdure grigliate, insalata mista, patatine fritte.
- L'hero non ha foto. Lunch, Ape e Cena non hanno foto nelle card. Foto dei piatti intere, senza ritaglio; in produzione se manca la foto si vede il murale.
- Nastro «capitolo I · il diario di bordo» sulla Novità, subito dopo la hero; i capitoli dal II in poi non cambiano numero. Fondi alternati dal IV: IV scuro, V chiaro, VI (orari e contatti) scuro, VII chiaro.
- Sezione «La settimana ha già una rotta» rimossa; «E tu cosa scegli?» resta un elenco (niente piadine né insalate).
- Nome file foto = nome del piatto: `foto/{sezione}/{prefisso}-{slug}.webp`.
