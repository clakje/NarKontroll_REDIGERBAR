/*
 * Koderegister for NarKontroll-opplæringen (felles for konsept A, B og C).
 *
 * Lager og legemidler er testkodene fra appens Opplæringsmodus («NarKontroll – Opplæringsmodus.
 * Testdata og skannbare koder for opplæring», Sykehuset Østfold). De gir bare treff i Opplæringsmodus.
 * Koder med `dummy: true` er plassholdere: appen kjenner dem ikke igjen.
 * Test-EAN-ene er interne koder (27000000010x), ikke ekte GTIN. Fødselsnumrene er fiktive.
 * Pasientene har QR med fødselsnummeret. Appen kan også OCR-lese sifrene, så kurset viser dem under navnet.
 *
 * type:    "lager" | "produkt" | "pasient" | "idkort"
 * format:  "qr" (standard) | "ean13". Rom har QR-kode, legemidler har strekkode (test-EAN)
 * payload: innholdet i koden. For ean13: alle 13 sifrene, med kontrollsiffer
 * start:   startbeholdningen i Opplæringsmodus { medisinrom, underlager }. Nullstilles når
 *          opplæringen avsluttes i appen
 * ID-kort signeres med NFC (tæppes mot telefonen) og har derfor ingen kode.
 */
window.KODER = {
  // Lager og underlager. QR-koden inneholder lager-ID-en (UUID) fra testdataarket
  "LAGER-01":      { type: "lager", navn: "Test Medisinrom (opplæring)", payload: "0BD56877-0926-4DF7-8C0E-AC7A39CB8FA0" },
  "UNDERLAGER-01": { type: "lager", navn: "Test Underlager (opplæring)", payload: "0BD56877-0926-4DF7-8C0E-AC7A39CB8FB1" },
  // Opplæringsmodus har ikke noe annet medisinrom. Brukes som mottaker ved LÅN i Case 8
  "LAGER-02":      { type: "lager", navn: "TEST Medisinrom 2 (nabopost)", payload: "NKDUMMY:LAGER:TEST-MEDISINROM-2", dummy: true },

  // Testpasienter (fiktive fødselsnumre)
  "PAS-01": { type: "pasient", navn: "Line Danser",   payload: "13116900216" },
  "PAS-02": { type: "pasient", navn: "Finn Dottno",   payload: "21016400952" },
  "PAS-03": { type: "pasient", navn: "Gry Telokk",    payload: "12057900499" },
  "PAS-04": { type: "pasient", navn: "Harry Händel",  payload: "08077000292" },

  // Legemidler, med navn, enhet og gruppe som i Opplæringsmodus
  "PROD-OXYNORM-5":     { type: "produkt", navn: "Oxynorm kaps 5 mg",                            ab: "A", enhet: "stk", format: "ean13", payload: "2700000001011", start: { medisinrom: 40, underlager: 10 } },
  "PROD-FENTANYL-50":   { type: "produkt", navn: "Fentanyl depotplaster 50 mikrog/time",         ab: "A", enhet: "stk", format: "ean13", payload: "2700000001028", start: { medisinrom: 10 } },
  "PROD-OXYCODONE-INJ": { type: "produkt", navn: "Oxycodone Hameln inj/inf, oppl 10 mg/ml (2)",  ab: "A", enhet: "stk", format: "ean13", payload: "2700000001035", start: { medisinrom: 10 } },
  "PROD-DOLCONTIN-100": { type: "produkt", navn: "Dolcontin 100 mg",                             ab: "A", enhet: "stk", format: "ean13", payload: "2700000001042", start: { medisinrom: 20 } },
  // Unntak for flytende: hel flaske til én pasient, derfor stk
  "PROD-METADON-MIKST": { type: "produkt", navn: "Metadon mikstur 50 ml",                        ab: "A", enhet: "stk", format: "ean13", payload: "2700000001059", start: { medisinrom: 3 } },
  "PROD-SOBRIL-10":     { type: "produkt", navn: "Sobril tab 10 mg",                             ab: "B", enhet: "stk", format: "ean13", payload: "2700000001066", start: { medisinrom: 50, underlager: 10 } },
  "PROD-SOBRIL-15":     { type: "produkt", navn: "Sobril tab 15 mg",                             ab: "B", enhet: "stk", format: "ean13", payload: "2700000001073", start: { medisinrom: 30, underlager: 10 } },
  "PROD-COSYLAN":       { type: "produkt", navn: "Cosylan mikstur",                              ab: "B", enhet: "ml",  format: "ean13", payload: "2700000001080", start: { medisinrom: 200 } },
  // C-preparat som håndteres som B. Lagt inn som B, så appen krever kontrollsignatur som for B. Ikke brukt i kurset ennå
  "PROD-PENTHROX":      { type: "produkt", navn: "Penthrox",                                     ab: "B", enhet: "stk", format: "ean13", payload: "2700000001097", start: { medisinrom: 6 } },

  // ID-kort (NFC, ingen kode). I Opplæringsmodus slås kortene opp lokalt: det første ukjente kortet som
  // tæppes, blir opplæringsbrukeren «Opplæring Bruker». Alle andre kort blir testkolleger (Kari Nordmann,
  // Ola Hansen eller Per Olsen). Tæppes samme kort til kontrollsignaturen, signerer en testkollega automatisk
  "IDKORT-01": { type: "idkort", navn: "Deg",           rolle: "Opplæring Bruker" },
  "IDKORT-02": { type: "idkort", navn: "Kari Nordmann", rolle: "Testkollega" }
};
