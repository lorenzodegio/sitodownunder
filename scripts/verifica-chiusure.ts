/**
 * Chiusure di dicembre e gennaio. Fuso Europe/Rome.
 * Esecuzione: npx tsx scripts/verifica-chiusure.ts
 */
import assert from "node:assert/strict";
import { eccezioniSchema, schedaFeste, settimanaOre, strisciaFeste } from "../data/chiusure";
import { presentaMomento } from "../data/oggi";
import { computeOpening } from "../lib/opening";

const roma = (iso: string) => new Date(iso);

assert.equal(strisciaFeste(roma("2026-11-29T12:00:00+01:00")), null);
// La striscia compare solo da quando si chiude (24 dicembre, ora di Roma).
assert.equal(strisciaFeste(roma("2026-12-04T12:00:00+01:00")), null);
assert.equal(strisciaFeste(roma("2026-12-18T12:00:00+01:00")), null, "il 18 dicembre il locale è aperto: niente striscia");
assert.equal(strisciaFeste(roma("2026-12-23T23:59:00+01:00")), null, "il 23 sera ancora niente");
assert.equal(strisciaFeste(roma("2026-12-23T23:10:00Z"))?.forte, "Dal 24 dicembre al 1 gennaio siamo chiusi.", "00:10 del 24 a Roma");
assert.equal(strisciaFeste(roma("2027-01-01T20:00:00+01:00"))?.timbro, "CHIUSI");
assert.equal(strisciaFeste(roma("2027-01-02T10:00:00+01:00"))?.timbro, "SOLO SERA");
assert.equal(strisciaFeste(roma("2027-01-07T00:10:00+01:00")), null);

assert.equal(schedaFeste(roma("2026-12-04T12:00:00+01:00"))?.length, 4);
assert.equal(schedaFeste(roma("2027-01-06T22:00:00+01:00"))?.at(-1)?.timbro, "ORARI DI SEMPRE");
assert.equal(schedaFeste(roma("2027-01-07T08:00:00+01:00")), null);

// Le righe passate spariscono da sole, a mezzanotte di Roma (non UTC).
const titoli = (iso: string) => schedaFeste(roma(iso))?.map((voce) => voce.titolo) ?? null;
assert.equal(titoli("2026-12-08T23:30:00+01:00")?.[0], "Lunedì 7 e martedì 8 dicembre", "l'8 sera il ponte si vede ancora");
assert.equal(titoli("2026-12-08T23:30:00Z")?.[0], "Da giovedì 24 dicembre a venerdì 1 gennaio", "alle 00:30 del 9 a Roma (23:30 UTC dell'8) il ponte è sparito");
assert.deepEqual(titoli("2026-12-13T12:00:00+01:00"), [
  "Da giovedì 24 dicembre a venerdì 1 gennaio",
  "Da sabato 2 a mercoledì 6 gennaio",
  "Da giovedì 7 gennaio",
]);
assert.equal(titoli("2027-01-01T23:59:00+01:00")?.length, 3, "il 1 gennaio la chiusura si vede ancora");
assert.deepEqual(titoli("2027-01-01T23:10:00Z"), ["Da sabato 2 a mercoledì 6 gennaio", "Da giovedì 7 gennaio"], "dal 2 gennaio a Roma resta la sera");
assert.deepEqual(titoli("2027-01-06T22:00:00+01:00"), ["Da sabato 2 a mercoledì 6 gennaio", "Da giovedì 7 gennaio"]);

assert.equal(settimanaOre(roma("2026-12-04T12:00:00+01:00")).datata, false);
const ponte = settimanaOre(roma("2026-12-07T12:00:00+01:00"));
assert.equal(ponte.datata, true);
assert.equal(ponte.righe[0]?.nome, "Lunedì 7");
assert.equal(ponte.righe[0]?.nota, "Sant’Ambrogio");
assert.equal(ponte.righe[0]?.timbro, "CHIUSO");
assert.equal(ponte.righe[1]?.nota, "Immacolata");
assert.equal(ponte.righe[2]?.nome, "Mercoledì 9");
assert.equal(ponte.righe[2]?.timbro, null);
assert.equal(settimanaOre(roma("2026-12-09T12:00:00+01:00")).datata, true);
assert.equal(settimanaOre(roma("2026-12-14T12:00:00+01:00")).datata, false);

assert.equal(
  computeOpening(roma("2026-12-07T12:00:00+01:00")).text,
  "Chiusi per Sant’Ambrogio · si riapre mercoledì 9 alle 11:30",
);
assert.equal(
  computeOpening(roma("2026-12-08T20:00:00+01:00")).text,
  "Chiusi per l’Immacolata · si riapre mercoledì 9 alle 11:30",
);
assert.equal(computeOpening(roma("2026-12-04T12:00:00+01:00")).text, "Siamo aperti · fino alle 15:00");
assert.equal(computeOpening(roma("2026-12-04T12:00:00+01:00")).festivo, null);
assert.equal(computeOpening(roma("2026-12-23T23:50:00+01:00")).text, "Siamo aperti · fino alle 00:30");
assert.equal(computeOpening(roma("2026-12-24T00:10:00+01:00")).text, "Siamo aperti · fino alle 00:30");
assert.equal(
  computeOpening(roma("2026-12-24T12:00:00+01:00")).text,
  "Chiusi per le feste · si riapre sabato 2 gennaio alle 18:30",
);
assert.equal(computeOpening(roma("2027-01-01T20:00:00+01:00")).kind, "closed");
assert.equal(computeOpening(roma("2027-01-02T00:10:00+01:00")).text, "Ora chiusi · stasera si apre alle 18:30");
assert.equal(computeOpening(roma("2027-01-02T19:00:00+01:00")).text, "Siamo aperti · fino alle 01:00");
assert.equal(computeOpening(roma("2027-01-04T12:30:00+01:00")).text, "Ora chiusi · guarda gli orari");
assert.equal(computeOpening(roma("2027-01-05T12:00:00+01:00")).text, "Ora chiusi · stasera si apre alle 18:30");
assert.equal(computeOpening(roma("2027-01-05T19:00:00+01:00")).text, "Siamo aperti · fino alle 00:30");
assert.equal(computeOpening(roma("2027-01-06T19:00:00+01:00")).text, "Siamo aperti · fino alle 00:30");
assert.equal(computeOpening(roma("2027-01-07T00:10:00+01:00")).text, "Siamo aperti · fino alle 00:30");
assert.equal(computeOpening(roma("2027-01-07T12:00:00+01:00")).text, "Siamo aperti · fino alle 15:00");
assert.equal(computeOpening(roma("2027-01-07T12:00:00+01:00")).oggi, null);

assert.notEqual(presentaMomento(roma("2026-12-07T12:00:00+01:00"))?.id, "pranzo");
assert.notEqual(presentaMomento(roma("2026-12-08T19:30:00+01:00"))?.id, "natale");
assert.notEqual(presentaMomento(roma("2026-12-27T19:00:00+01:00"))?.id, "aperitivo-domenica");
assert.equal(presentaMomento(roma("2027-01-03T19:00:00+01:00"))?.id, "aperitivo-domenica");
assert.equal(presentaMomento(roma("2027-01-05T12:00:00+01:00"))?.id, "ape-cena");
assert.equal(presentaMomento(roma("2026-12-15T12:00:00+01:00"))?.id, "pranzo");
assert.equal(presentaMomento(roma("2027-01-07T12:00:00+01:00"))?.id, "pranzo");

const speciali = eccezioniSchema(roma("2026-12-04T12:00:00+01:00"));
assert.deepEqual(
  speciali.map((item) => [item.dal, item.al, item.ranges.length]),
  [
    ["2026-12-07", "2026-12-08", 0],
    ["2026-12-24", "2027-01-01", 0],
    ["2027-01-04", "2027-01-04", 0],
    ["2027-01-05", "2027-01-06", 1],
  ],
);

console.log("chiusure ok");
