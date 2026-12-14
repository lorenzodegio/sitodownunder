---
name: design-duc
description: Regole di design del sito del Down Under Cafè. Usala prima di creare o modificare qualunque pagina, componente, stile o immagine del sito, e per ogni revisione visiva.
---

# Design del Down Under Cafè

Il sito è **un libro di Jules Verne stampato e illustrato a inchiostro**, non un sito di startup. Ogni scelta deve rispondere a una domanda: «starebbe in un'edizione Hetzel dell'Ottocento, rifatta da un grafico di oggi?». Se la risposta è «sembra un template», si rifà.

## 1. Il linguaggio: editoria, non SaaS

**Sì**
- Struttura da libro: capitoli numerati («capitolo I»), folio di pagina, titoli correnti, note a margine, capolettera, filetti e fregi tipografici, didascalie in corsivo.
- Composizione asimmetrica da impaginato: colonne sfalsate, testo che gira attorno all'illustrazione, un elemento che «sborda» dalla griglia per sezione al massimo.
- Murales di Verne in inchiostro (chiari su fondo scuro, scuri su carta) usati come illustrazioni a tutta pagina o a margine, mai come icone piccole.
- Scritte a mano in Caveat per le note del locale («oggi c'è…», frecce, cerchiature), come appunti a matita su un libro.
- Contrasti forti di scala: un titolo enorme e poco testo, non tanti blocchi tutti uguali.
- Movimento lento e fisico (pagina che si gira, inchiostro che si stende, dirigibile che attraversa). Sempre con `prefers-reduced-motion`.

**No** (pattern da template, vietati)
- La fila di tre colonne «icona + titolo + testo centrato». Le icone generiche (Lucide, Heroicons) non si usano come decorazione: al loro posto un murale, un numero romano, un fregio.
- Tutto centrato. Il centrato è riservato a hero e cartigli.
- Card con bordo sottile e angoli tondi ripetute in griglia per qualsiasi contenuto.
- Pulsanti a pillola ovunque, tutti della stessa forma: vedi i tre livelli al punto 3.
- Barre fisse che coprono il contenuto.
- Gradienti, glassmorphism, ombre morbide da dashboard, emoji come icone.
- Decorazioni (neve, stelle, tratteggi) **sopra** il testo.

## 2. Token: si usano solo questi

**Colori** (dal dossier, nessun altro valore esadecimale nel CSS):
- `--inchiostro #1E282B`, `--carta #F6EFDF`, `--biglietto #FFFCF4`, `--burro #F3DFA2`, `--salvia #B9C8AE`, `--terracotta #E3A08A`, `--rame #C98A63`, `--inchiostro-mano #B8604A`, `--tiffany #A6DCCB`;
- il rosso di Natale resta solo come colore stagionale e solo finché è attiva la stagione.

Le sezioni chiare usano `--carta` o `--biglietto`, mai grigi o azzurrini.

**Font:**
- Rokkitt per titoli e prezzi;
- Instrument Serif corsivo per occhielli e accenti;
- DM Sans per il testo;
- Caveat per le note a mano.

**Scala tipografica:** rapporto 1,25 e niente valori fuori scala. `--t-xs 0.8rem`, `--t-s 0.9rem`, `--t-m 1rem`, `--t-l 1.25rem`, `--t-xl 1.563rem`, `--t-2xl 1.953rem`, `--t-3xl 2.441rem`, `--t-4xl clamp(2.441rem, 6vw, 3.815rem)`, `--t-display clamp(3rem, 11vw, 7rem)`. Corpo del testo mai sotto 16 px su smartphone. Righe di testo fra 45 e 75 caratteri.

**Spazi:** multipli di 4 px. `--s-1 4`, `--s-2 8`, `--s-3 12`, `--s-4 16`, `--s-6 24`, `--s-8 32`, `--s-12 48`, `--s-16 64`, `--s-24 96`. Tra una sezione e l'altra `--s-16` su smartphone e `--s-24` su desktop.

**Raggi:** tre valori soltanto. `0` (carta, cartigli, foto «stampate»), `6px` (campi e piccoli elementi), `999px` (solo pulsante primario e pillole di stato).

**Livelli (z-index):** decorazioni sotto il contenuto (`z-index: 0`, `pointer-events: none`); contenuto `1`; header fisso `50`; menu aperto `100`.

## 3. Componenti

- **Pulsanti, tre livelli:**
  - *primario*: uno solo per schermata, pieno;
  - *secondario*: contorno;
  - *terziario*: link sottolineato a mano (filetto in Caveat/SVG).

  Area toccabile di almeno 44 × 44 px per tutti, link testuali compresi.
- **Azioni rapide su smartphone:** al massimo una barra in basso con **due** azioni (Chiama, Prenota su WhatsApp), stile unico. Il contenuto ha `padding-bottom` pari all'altezza della barra. La barra si nasconde quando l'hero ha già i pulsanti visibili e quando si apre il menu. «Lascia una recensione» non va nella barra: sta in `/contatti`.
- **Header su smartphone:** al massimo 64 px. L'avviso delle feste al massimo 2 righe, con un link solo.
- **Orari:** tabella vera (`<table>` o griglia a due colonne) con giorni allineati a sinistra e orari in cifre tabulari (`font-variant-numeric: tabular-nums`), oggi evidenziato.
- **Foto:** stesso trattamento ovunque, cioè bordo carta e leggera rotazione da foto incollata, oppure al vivo. Mai tutte e due nella stessa pagina.
- **Titoli che vanno a capo:** usa `text-wrap: balance` sui titoli e `text-wrap: pretty` sui paragrafi. Nessuna parola corta da sola a fine riga («SOTTO I / MARI»): usa uno spazio non separabile.

## 4. Come si lavora

1. Prima di scrivere codice, scrivi in 5 righe l'idea della sezione: cosa deve vedere per primo chi arriva, cosa fa dopo, quale elemento «da libro» la caratterizza.
2. Riusa i token. Se ti serve un valore che non c'è, fermati e chiedilo invece di inventarlo.
3. Dopo ogni modifica visiva fai gli screenshot con Playwright a **390 × 844** e **1440 × 900**, guardali davvero e confrontali con `docs/design/`. Correggi prima di dire che hai finito.
4. Lancia la verifica automatica, `scripts/verifica-design.ts`. Fallisce se trova:
   - più di 9 dimensioni di font diverse in una pagina;
   - più di 3 raggi diversi;
   - colori fuori palette;
   - elementi toccabili sotto i 44 px;
   - decorazioni sopra il testo (elementi con `pointer-events: none` e `z-index` maggiore del testo che si sovrappongono a un nodo di testo);
   - scroll orizzontale.
5. Nella PR metti gli screenshot prima e dopo, sezione per sezione.

## 5. Lista di controllo finale

- [ ] Niente neve, stelle o tratteggi sopra testi o pulsanti.
- [ ] Nessun contenuto coperto da barre fisse, a 390 px.
- [ ] Un solo pulsante primario per schermata.
- [ ] Sezioni chiare solo in carta o biglietto.
- [ ] Almeno un elemento «da libro» per sezione, e nessuna fila di icone generiche.
- [ ] Caveat usato per almeno una nota a mano nelle pagine principali.
- [ ] Titoli bilanciati, nessuna parola orfana.
- [ ] Footer leggibile: testi legali almeno 13 px con contrasto AA.
