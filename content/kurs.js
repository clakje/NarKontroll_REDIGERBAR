/*
 * Kursinnhold for NarKontroll-opplæringen (felles innholdsmodell, se Losningsforslag.md 2.4).
 *
 * ALT innhold er DUMMY. Tekst i vises som gul merkelapp i kurset.
 * **fet** i tekst blir fet skrift.
 *
 * Felt på en modul: id, nr, eyebrow, tittel, kortTekst, steg, og valgfritt:
 *   knapp      appknappen casen handler om (farge på kortet, se APPKNAPPER i app.js)
 *   kortTittel kortere tittel som bare brukes på kortet i hovedmenyen. Uten den brukes `tittel`
 *   valgfri    true: teller ikke med for at kurset er fullført (del C)
 *
 * Grupper (KURS.grupper): del («A»–«D»), tittel, tekst, moduler, og valgfri: true på del C.
 *   listeTekst (valgfritt) brukes i stedet for `tekst` når hovedmenyen vises som liste.
 * Kurset er fullført når alle moduler uten `valgfri` er fullført (R2-3).
 *
 * Stegtyper: registrer, skann, signer, sporsmal, obs, info
 *   (og fortelling, instruks, mengde, appskjerm, valg, som ikke brukes nå)
 *
 * registrer: hele registreringen på én side. Deltakeren gjør den i appen, og kurset viser
 *   radene i appens rekkefølge i høyre kolonne, med QR-koden og mengden der de trengs.
 *   rekke: [{ tekst, kode?, mengde?, enhet?, merknad? }]
 *
 * Valgfrie felt på et steg:
 *   tittel    kort overskrift. Uten tittel vises `tekst` som overskrift.
 *   punkter   liste under teksten
 *   tips      liten hjelpetekst
 *   utenKort  true: stegkortet viser bare stegtelleren, og `tittel` leses bare av skjermleseren. Brukes når
 *             case-boksen og radene til høyre sier det kortet ville sagt (R2-8). Sett ikke tekst, punkter
 *             eller tips på et slikt steg: kurset viser dem ikke, men QR-arket tar dem med
 *   forklar   (signer) vis ID-kortet og hvor leseren sitter på ulike telefoner. Bare første gang deltakeren
 *             signerer. Uten forklar viser skannesonen bare teksten, lenken «Hvor sitter leseren?» og
 *             signaturene (R2-13)
 *   antall    (signer) 2 = dobbeltsignering
 *   meny      { fremhev: [], badge: 1 }. Viser skjematisk startmeny. Bare i M0: ellers skal deltakeren
 *             se på appen, ikke på bilder av den
 *   panel     { type: "fakta", tittel, rader: [[etikett, verdi]] } | { type: "idkort", idkort, tekst? }
 */
window.KURS = {
  tittel: "NarKontroll – opplæring",
  versjon: "0.3-testdata",

  /* Hovedmenyen: første side deltakeren ser (rett etter introfilmen), og siden de kommer tilbake til
     etter hver modul. Ingressen er ett eller flere avsnitt under tittelen, i full bredde.
     Hold den kort, så hele menyen fortsatt får plass uten å rulle (H-04).
     deler: de små overskriftene over de obligatoriske delene (A, B, D) og den valgfrie (C) (R2-3). */
  hovedmeny: {
    tittel: "Kurs i NarKontroll-appen",
    // R2-3: fire korte linjer fra fagekspertene
    ingress: [
      "NarKontroll® er en elektronisk løsning for regnskap og kontroll med A- og B-preparater.",
      "Dette kurset guider deg gjennom appens funksjoner så du skal bli trygg på å bruke appen på riktig måte.",
      "Del A, B og D omhandler grunnleggende funksjoner og er obligatorisk for alle app-brukere.",
      "Del C er valgfri, men også anbefalt for alle."
    ],
    deler: { obligatorisk: "Obligatoriske moduler", valgfri: "Valgfrie moduler" }
  },

  /* Gruppene i hovedmenyen, i rekkefølgen de vises. Del A, B og D er obligatoriske, del C er valgfri (R2-3).
     Del C står nest sist, under overskriften «Valgfrie moduler». */
  grupper: [
    { del: "A", tittel: "Kom i gang", tekst: "Gjør denne først. Her gjør du klar appen på mobilen.", moduler: ["m0-velkommen"] },
    { del: "B", tittel: "Caser", tekst: "Øv på situasjoner fra hverdagen. Casene bygger på hverandre, så ta dem gjerne i rekkefølge.", moduler: ["case-1", "case-2", "case-3", "case-4", "case-5", "case-6", "case-7", "case-8", "case-9"] },
    { del: "C", tittel: "Fordypning", tekst: "Anbefalt for alle.", listeTekst: "Valgfritt, men anbefalt for alle – gjerne når del A og B er fullført.", valgfri: true, moduler: ["d-akuttvogn", "d-rette-opp-feil", "d-glemmekort", "d-kjekt-a-vite", "d-forbedring"] },
    { del: "D", tittel: "Til slutt", tekst: "Gode råd og innlogging med din egen bruker.", moduler: ["m12-gode-rad", "m13-avslutning"] }
  ],

  moduler: [

    /* ───────────────────────── M0 ───────────────────────── */
    {
      id: "m0-velkommen",
      nr: "M0",
      eyebrow: "Forberedelser",
      tittel: "Klargjør appen for opplæringen",   // R2-7
      kortTittel: "Start her!",   // R2-3
      // R2-7: ingen kortTekst. Det deltakeren trenger, står på side 1
      steg: [
        {
          // Innholdet fra den tidligere infoboksen «Før du starter» (manus: AAA Intro, tilbakemelding H-02 og H-03)
          type: "info",
          tittel: "Dette trenger du",
          tekst: "Du gjør kurset på PC og bruker den ekte appen på mobilen. I casene gjør du registreringene i appen, og kurset viser kodene du skal skanne.",
          punkter: [
            "Mobilen med **NarKontroll** installert",
            "ID-kortet ditt",
            "Ca. 20 minutter"   // må måles med en testperson, se README.md i prosjektroten
          ]
        },
        {
          // R2-7: radene står i skannesonen som i casene, så «Fullfør modulen» får plass uten å rulle
          type: "registrer",
          tittel: "Start appen i Opplæringsmodus",
          tekst: "Gjør punktene i appen på mobilen.",
          rekke: [
            { tekst: "Start **NarKontroll**-appen på mobilen. **Ikke logg inn.**" },
            // Testdataarket fra appen: det oransje hatt-ikonet på påloggingssiden, og «Start opplæring»
            { tekst: "Trykk på det oransje **hatt-ikonet** øverst til høyre på påloggingssiden. {ikon:opplaeringsmodus} Bekreft **Start opplæring**.", merknad: "Det første ID-kortet du tæpper, blir ditt i opplæringen. Tæpper du samme kort til dobbeltsigneringen (SIGN2), signerer en testkollega for deg. Ekte registreringer må signeres av to ulike brukere. Knappene i startmenyen er grå fordi du ikke har valgt lager ennå." },
            { tekst: "Spør appen om å få bruke kameraet? Trykk **Tillat**.", merknad: "Dette skjer bare første gang du åpner appen." },
            { kode: "LAGER-01", tekst: "Trykk på **Velg lager**, og skann koden til medisinrommet.", merknad: "Når lageret er valgt, får knappene farger. Virker ikke kameraet, trykker du **Angi TEST-lager (opplæring)** i stedet." },
            // Testdataarket: alt nullstilles når opplæringen avsluttes. Casene bygger på hverandre (beholdning, utsatt dobbeltkontroll)
            { tekst: "Nå er du i **Opplæringsmodus**. Øverst står lageret: **Test Medisinrom (opplæring)**. Se på startmenyen og hvordan knappene er satt opp.", merknad: "Den oransje stripen **OPPLÆRING** vises så lenge du er i Opplæringsmodus. Ikke trykk **Avslutt** i stripen før du er ferdig med casene. Da nullstilles alt du har registrert." }
          ]
        }
      ]
    },

    /* ───────────────────────── M3 · Case 1 ───────────────────────── */
    {
      id: "case-1",
      nr: "M3",
      eyebrow: "Case 1",
      tittel: "UTTAK til pasient",
      knapp: "uttak",
      kortTekst: "Line Danser har smerter og trenger smertestillende. Registrer UTTAK til pasient av 1 stk Oxynorm kaps 5 mg.",
      steg: [
        {
          // R2-8: case-boksen sier hva som skal gjøres, og radene til høyre hvordan. Desimaltall øves i Case 7, enheter i Case 4
          type: "registrer",
          utenKort: true,
          tittel: "Registrer uttaket i appen",
          rekke: [
            { tekst: "Trykk på **UTTAK** til pasient." },
            { kode: "PROD-OXYNORM-5", mengde: 1, enhet: "stk", tekst: "Skann produktkoden. Skriv inn mengden, og trykk **Fortsett**." },
            // Fagekspert (rød skrift): kodetyper, bryterne på oppsummeringsbildet og den typiske nybegynnerfeilen
            { kode: "PAS-01", tekst: "Skann pasient-ID-koden.", merknad: "Både pasient-ID (11 siffer) og produktkoden på legemidlet kan være lineær strekkode eller 2D-kode." },
            { tekst: "Se nøye over bryterne og knappene på oppsummeringsbildet. Tell hvor mange Oxynorm det er igjen. Ny beholdning i appen skal stemme med det du teller.", merknad: "Beholdningen er 40 stk før uttaket. En typisk nybegynnerfeil er å forveksle tallet for transaksjonsmengde med tallet for ny beholdning." }
          ]
        },
        {
          type: "info",
          tittel: "Dobbeltkontroll: med en gang eller senere?",
          tekst: "Oxynorm er et A-preparat, så uttaket må dobbeltkontrolleres. På et vanlig uttak kan du utsette dobbeltkontrollen hvis ingen kollega er ledig. Hvis du velger å utsette dobbeltsigneringen, går det et varsel til andre brukere som er innlogget på det samme lageret.",
          tips: "Få helst en annen til å dobbeltkontrollere samtidig med registreringen, eller så fort som mulig. Ikke overlat manglende dobbeltkontroller til neste skift.",
          panel: {
            type: "fakta",
            tittel: "Dobbeltkontroll",
            rader: [
              ["A-preparat", "Alltid dobbeltkontroll, etter forskriftskrav. Det samme gjelder kassasjon"],
              ["B-preparat", "Ikke samme krav, men mange enheter har dobbeltsignering som lokalt krav. Det har også Test Medisinrom i Opplæringsmodus"],
              // R2-9: varselet til andre brukere
              ["Kan utsettes", "For eksempel UTTAK til pasient uten avvik. Utsetter du dobbeltsigneringen, får andre brukere som er innlogget på samme lager, et varsel."],
              ["Kan ikke utsettes", "Røde knapper og røde brytere, og registreringer med avvik. De lagres ikke før begge har signert"]
            ],
            merknad: "Lokale krav settes opp av systemforvalter på bestilling fra leder."
          }
        },
        {
          type: "signer",
          idkort: "IDKORT-01",
          forklar: true,
          tittel: "Signer, og utsett dobbeltkontrollen",
          tekst: "Tæpp ID-kortet mot baksiden av telefonen for å signere på at beholdningen er korrekt. Når appen spør om dobbeltkontroll, velger du **Utsett kontrollsignering**. Den gjør du ferdig i Case 5."
        },
        {
          type: "sporsmal",
          tekst: "Se på startmenyen i appen. **Signeringsoppgaver og nylig historikk** har fått et rødt tall. Hva betyr det?",
          alternativer: ["Antall avvik på lageret", "Antall registreringer som venter på dobbeltkontroll", "Antall uttak i dag"],
          fasit: "Antall registreringer som venter på dobbeltkontroll",
          forklaring: "Utsatte dobbeltkontroller gir det røde oppgavevarselet. Det forsvinner når alle er signert."
        }
      ]
    },

    /* ───────────────────────── M4 · Case 2 ───────────────────────── */
    {
      id: "case-2",
      nr: "M4",
      eyebrow: "Case 2",
      tittel: "UTTAK med avvik",
      knapp: "uttak",
      kortTekst: "Line Danser trenger en ny dose Oxynorm kaps 5 mg. Uttaket gjør du som i Case 1, men denne gangen stemmer ikke beholdningen. Nå skal du registrere et uttak **med avvik**.",
      steg: [
        {
          // Ett uttak i stedet for to (tilbakemelding C2-01). Avviket oppdages ved tellingen som i Case 1,
          // og deltakeren ser den korrigerte beholdningen i appen, ikke i et kontrollspørsmål (C2-03).
          type: "registrer",
          tittel: "Beholdningen stemmer ikke",
          tekst: "Du tar ut 1 Oxynorm og teller det som er igjen. Appen sier at det skal være 38, men du teller 37. Du mistenker at en kollega har glemt å registrere et uttak. Derfor korrigerer du beholdningen i samme registrering. Da blir det et **avvik**.",
          rekke: [
            { tekst: "Trykk på **UTTAK** til pasient." },
            { kode: "PROD-OXYNORM-5", mengde: 1, enhet: "stk", tekst: "Skann produktkoden, og skriv inn mengden." },
            { kode: "PAS-01", tekst: "Skann pasient-ID-koden." },
            { tekst: "Tell hvor mange Oxynorm det er igjen. Appen sier 38, men du teller 37. Følg instruksjonene i appen for å korrigere beholdningen.", merknad: "Beholdningen er 39 stk før uttaket." },
            { tekst: "Velg sannsynlig årsak til avviket, og skriv en forklarende kommentar.", merknad: "Eksempel: «Mistenker at forrige uttak ikke er registrert.»" },
            { tekst: "Se på oppsummeringsbildet. Ny beholdning skal nå stemme med det du teller: 37 stk." }
          ]
        },
        {
          type: "signer",
          idkort: "IDKORT-01",
          antall: 2,
          tittel: "Dobbeltsigner avviket med en gang",   // R2-13: uten linjen om bruker 1 og 2
          punkter: [
            "Avvik kan ikke utsettes. Registreringen lagres ikke før begge har signert.",
            "Bruker 2 trenger ikke logge inn, bare tæppe ID-kortet.",
            "I Opplæringsmodus tæpper du ditt eget kort to ganger. Andre gang signerer en testkollega for deg."
          ],
          tips: "Skal samme pasient ha flere legemidler? Slå på bryteren **Nytt uttak til samme pasient** før du signerer. Da slipper du å skanne pasienten på nytt."
        },
        {
          type: "sporsmal",
          tekst: "I Case 1 kunne du utsette dobbeltkontrollen. Hvorfor kunne du ikke det nå?",
          alternativer: ["Fordi registreringen hadde avvik", "Fordi Oxynorm er et A-preparat", "Fordi det var samme pasient"],
          fasit: "Fordi registreringen hadde avvik",
          forklaring: "Registreringer med avvik er risikoregistreringer. De krever dobbeltsignering med en gang. Oxynorm er et A-preparat, men det var det også i Case 1."
        }
      ]
    },

    /* ───────────────────────── M5 · Case 3 ───────────────────────── */
    {
      id: "case-3",
      nr: "M5",
      eyebrow: "Case 3",
      tittel: "TILBAKELEGGE fra pasient",
      knapp: "tilbakelegge",
      kortTekst: "Fentanylplasteret til Finn Dottno er seponert, men neste dose var allerede tatt ut. Den skal legges tilbake. Senere finner du en løs Sobril-tablett i medisintrallen.",   // R2-15
      steg: [
        {
          // R2-15: case-boksen sier hva som skal gjøres, og radene til høyre hvordan
          type: "registrer",
          utenKort: true,
          tittel: "Legg tilbake fentanylplasteret",
          rekke: [
            { tekst: "Trykk på **TILBAKELEGGE** fra pasient." },
            { kode: "PROD-FENTANYL-50", mengde: 1, enhet: "stk", tekst: "Skann produktkoden, og skriv inn mengden." },
            { kode: "PAS-02", tekst: "Skann pasient-ID-koden.", merknad: "Vet du ikke hvilken pasient legemidlet kommer fra? Da velger du **Ukjent pasient** i stedet." },
            { tekst: "Kontroller oppsummeringen, og tæpp ID-kortet for å signere." }
          ]
        },
        {
          type: "registrer",
          tittel: "En løs tablett i medisintrallen",
          tekst: "Senere på vakten rydder du i medisintrallen. Du finner en løs Sobril-tablett og vet ikke hvilken pasient den kommer fra.",
          rekke: [
            { tekst: "Trykk på **TILBAKELEGGE** fra pasient." },
            { kode: "PROD-SOBRIL-10", mengde: 1, enhet: "stk", tekst: "Skann produktkoden, og skriv inn mengden." },
            { tekst: "Velg **Ukjent pasient** i stedet for å skanne en pasient." },
            { tekst: "Tæpp ID-kortet for å signere og lagre.", merknad: "Test Medisinrom har dobbeltsignering for B-preparater som lokalt krav. Ber appen om dobbeltkontroll, tæpper du ditt eget kort en gang til. Da signerer en testkollega." }
          ]
        }
      ]
    },

    /* ───────────────────────── M6 · Case 4 ───────────────────────── */
    {
      id: "case-4",
      nr: "M6",
      eyebrow: "Case 4",
      tittel: "APOTEKET: mottak og retur",
      knapp: "apotek",
      kortTekst: "Det kommer en forsyning fra apoteket. Registrer mottak av fire legemidler. Etterpå returnerer du to Dolcontin som har gått ut på dato.",
      steg: [
        {
          type: "registrer",
          tittel: "Registrer mottaket",
          tekst: "Mengdeenheten for de fleste legemidler er stk. For flytende legemidler er hovedregelen:",
          punkter: [
            "**10 ml eller mer** registreres som ml.",
            "**Under 10 ml** registreres som stk."
          ],
          tips: "Det finnes unntak. Sjekk om enheten er stk, mg eller ml.",
          rekke: [
            { tekst: "Trykk på **APOTEKET**, og velg **MOTTAK**." },
            // R2-17: bryteren slås på i oppsummeringen før signering, ikke før skanning
            { kode: "PROD-SOBRIL-15", mengde: 50, enhet: "stk", tekst: "Skann, og skriv inn mengden. Før du signerer, slår du på bryteren **Nytt mottak på samme lager**, fordi du skal registrere flere mottak etter hverandre." },
            { kode: "PROD-COSYLAN", mengde: 180, enhet: "ml", tekst: "Skann, skriv inn mengden, og signer og lagre.", merknad: "Flytende, 180 ml per flaske. Altså ml." }
          ]
        },
        {
          type: "registrer",
          tittel: "Registrer resten av mottaket",
          tekst: "Bryteren er fortsatt på, så du fortsetter rett med neste legemiddel. Husk regelen: 10 ml eller mer registreres som ml, under 10 ml som stk. Se etter unntak.",
          rekke: [
            { kode: "PROD-OXYCODONE-INJ", mengde: 20, enhet: "stk", tekst: "Skann, skriv inn mengden, og signer og lagre.", merknad: "Flytende, 2 ml per ampulle. Altså stk." },
            // Testdataarket: Metadon mikstur 50 ml registreres i stk, unntak for flytende (hel flaske til én pasient).
            // Erstatter ml fra R2-18 og spørsmål 4 i Endringer/README.md
            { kode: "PROD-METADON-MIKST", mengde: 2, enhet: "stk", tekst: "Skann, skriv inn mengden, og signer og lagre.", merknad: "Flytende, men et unntak: en hel flaske går til én pasient. Altså stk." }
          ]
        },
        {
          type: "registrer",
          tittel: "To tabletter har gått ut på dato",
          tekst: "Når du rydder etter mottaket, oppdager du at to Dolcontin depottab 100 mg fra lageret har gått ut på dato. De skal returneres til apoteket.",
          tips: "RETUR til apoteket er ofte A- eller B-preparater som skal destrueres fordi holdbarheten er utløpt. Returen leveres etter lokale prosedyrer.",
          rekke: [
            { tekst: "Trykk på **APOTEKET**, og velg **RETUR**." },
            { kode: "PROD-DOLCONTIN-100", mengde: 2, enhet: "stk", tekst: "Skann produktkoden, og skriv inn mengden." },
            { tekst: "Tæpp ID-kortet for å signere og lagre." }
          ]
        },
        {
          type: "sporsmal",
          tekst: "Hvilken enhet registrerer du Cosylan mikstur (180 ml per flaske) i?",
          alternativer: ["stk", "ml", "mg"],
          fasit: "ml",
          forklaring: "Flytende legemidler på 10 ml eller mer registreres som ml."
        },
        {
          type: "sporsmal",
          tekst: "Hvilken enhet registrerer du Oxycodone Hameln inj 2 ml i?",
          alternativer: ["stk", "ml", "mg"],
          fasit: "stk",
          forklaring: "Flytende legemidler under 10 ml registreres som stk."
        }
      ]
    },

    /* ───────────────────────── M7 · Case 5 ───────────────────────── */
    {
      id: "case-5",
      nr: "M7",
      eyebrow: "Case 5",
      tittel: "Signeringsoppgaver og nylig historikk",
      knapp: "oversikt",
      kortTekst: "Finn igjen registreringene du har gjort, og fullfør dobbeltkontrollen fra Case 1.",
      steg: [
        {
          type: "registrer",
          tittel: "Nå er du bruker 2",
          // R2-22: knappen har fått nytt navn i appen 2.1. Rad 1 sier hvor deltakeren går inn, så teksten
          // gjentar det ikke. Tipset står på steg 3, så «Ferdig, neste» får plass uten å rulle (økt 11)
          tekst: "Uttaket fra Case 1 venter på dobbeltkontroll. Tenk deg at det er en kollega som har registrert det, og at du er den som kontrollerer.",
          punkter: [
            "På vakt dobbeltkontrollerer du alltid en annens registrering, aldri din egen.",
            "I Opplæringsmodus finnes bare dine egne registreringer. Derfor spiller du kollegaen her."
          ],
          rekke: [
            { tekst: "Trykk på **Signeringsoppgaver og nylig historikk**, den grønne knappen øverst med det røde tallet." },
            { tekst: "Finn uttaket fra Case 1 i listen over registreringer som venter på dobbeltsignering." },
            { tekst: "Kontroller registreringen, og tell beholdningen. Langtrykk så på registreringen." },
            { tekst: "Bekreft beholdningen ved å tæppe ID-kortet.", merknad: "I Opplæringsmodus tæpper du ditt eget kort. Da signerer en testkollega." },
            { tekst: "Gå tilbake til startmenyen. Det røde tallet er borte når alle dobbeltsigneringer er gjort." }
          ]
        },
        {
          // R2-23: to faner i stedet for tre. Fanenavnene og Avvik/Siste 14 dager venter på svar (README, spørsmål 5–6)
          type: "registrer",
          tittel: "Se gjennom fanene",
          tekst: "Signeringsoppgaver og nylig historikk har to faner. Du kan søke og filtrere i begge. Her finner du signeringsoppgavene:",
          punkter: [
            "**Etterkommentarer**: registreringer som venter på en kommentar.",
            "**Dobbeltsignering**: registreringer som venter på signatur nummer to."
          ],
          // R2-23: avvikspunktet er flyttet hit, så kontrollspørsmålet har grunnlag i teksten (README, spørsmål 7)
          tips: "Kommentarer på avvik er skjult. Medisinromsansvarlig og/eller leder kan se dem og saksbehandler avvikene.",
          rekke: [
            { tekst: "Åpne den andre fanen." },
            { kode: "PROD-SOBRIL-10", tekst: "Søk ved å skanne produktkoden mens du står i en av fanene.", merknad: "Du kan også skrive navnet i søkefeltet, men skanning er tryggest." },
            { tekst: "Du kan skrive en etterkommentar på alle registreringer. Langtrykk på en registrering, og skriv kommentaren." },
            // Fagekspert (kommentar på skjermbilde av steg 2): Etterkassere ligger i langtrykkmenyen på UTTAK til pasient
            { tekst: "Langtrykk på en registrering med **UTTAK** til pasient, og velg **Etterkassere**. Der skriver du inn restmengden som ble kassert, hvis pasienten likevel ikke fikk hele mengden." }
          ]
        },
        {
          type: "obs",
          tittel: "Ikke overlat det til neste skift",
          tekst: "En utsatt dobbeltkontroll gir det røde tallet på **Signeringsoppgaver og nylig historikk** og et varsel på startskjermen til andre brukere som er innlogget på samme lager. Få en annen til å dobbeltkontrollere samtidig med registreringen når det er mulig, eller så fort som mulig.",
          tips: "Mangler det dobbeltkontroll på forrige registrering en annen bruker har gjort på samme legemiddel, får du også mulighet til å dobbeltsignere den."
        },
        {
          type: "sporsmal",
          tekst: "Hvem kan lese kommentarene på et avvik?",
          alternativer: ["Alle brukere på lageret", "Medisinromsansvarlig og/eller leder", "Bare den som registrerte avviket"],
          fasit: "Medisinromsansvarlig og/eller leder",
          forklaring: "Kommentarene holdes skjult. Medisinromsansvarlig og/eller leder kan se dem og saksbehandler avvikene."
        }
      ]
    },

    /* ───────────────────────── M8 · Case 6 ───────────────────────── */
    {
      id: "case-6",
      nr: "M8",
      eyebrow: "Case 6",
      // R2-3: fagekspertene skrev «Overføring til/fra eget lagre». Appen sier «eget underlager»
      tittel: "OVERFØRING til/fra eget underlager",
      knapp: "overfore",
      // R2-26, testdataarket: underlageret heter Test Underlager (opplæring)
      kortTekst: "Medisintrallen skal fylles opp. Overfør 5 stk Oxynorm kaps 5 mg fra Test Medisinrom til Test Underlager. Etterpå fører du 2 stk tilbake til medisinrommet.",
      steg: [
        {
          type: "registrer",
          tittel: "Fyll opp medisintrallen",
          tekst: "Medisintrallen er et underlager til medisinrommet. I Opplæringsmodus heter underlageret **Test Underlager (opplæring)**.",
          rekke: [
            { tekst: "Trykk på **OVERFØRE** til eget underlager." },
            { kode: "UNDERLAGER-01", tekst: "Skann koden til underlageret." },
            { kode: "PROD-OXYNORM-5", mengde: 5, enhet: "stk", tekst: "Skann produktkoden, og skriv inn mengden." },
            { tekst: "Kontroller oppsummeringen, og tæpp ID-kortet for å signere." }
          ]
        },
        {
          // R2-3: tittelen sier «til/fra», så casen øver også TILBAKEFØRE
          type: "registrer",
          tittel: "Før legemidler tilbake",
          tekst: "Det ble lagt for mange Oxynorm i medisintrallen. 2 stk skal tilbake til medisinrommet. Da bruker du **TILBAKEFØRE**.",
          rekke: [
            { tekst: "Trykk på **TILBAKEFØRE** fra eget underlager." },
            { kode: "UNDERLAGER-01", tekst: "Skann koden til underlageret." },
            { kode: "PROD-OXYNORM-5", mengde: 2, enhet: "stk", tekst: "Skann produktkoden, og skriv inn mengden." },
            { tekst: "Kontroller oppsummeringen, og tæpp ID-kortet for å signere." }
          ]
        },
        {
          // Fagekspert (rød skrift på skjermbilde): nytt steg «Bytt lager». Panelet til høyre skal være tomt («SLETT»),
          // så steget er et infosteg uten panel
          type: "info",
          tittel: "Bytt lager",
          tekst: "Endre valgt lager fra medisinrom til underlager. Se at noen av knappene på startmenyen blir deaktiverte.",
          punkter: [
            "Det er fordi transaksjoner med apoteket skal skje til og fra medisinrom, ikke til og fra underlager.",
            "Utlån og innlån må også skje fra medisinrom, ikke fra underlager.",
            "Se også at underlageret bare har et begrenset utvalg av de mest brukte legemidlene."
          ],
          tips: "Bytt tilbake til hovedlageret, **Test Medisinrom (opplæring)**."
        }
      ]
    },

    /* ───────────────────────── M9 · Case 7 ───────────────────────── */
    {
      id: "case-7",
      nr: "M9",
      eyebrow: "Case 7",
      tittel: "KASSERE og ETTERKASSERE",   // R2-3
      knapp: "kassere",
      kortTekst: "Du mister en Sobril 10 mg på gulvet. Denne må kasseres.",   // R2-27
      steg: [
        {
          type: "registrer",
          tittel: "Når bruker du KASSERE?",
          tekst: "KASSERE brukes for å kassere SMÅ mengder lokalt, når kassasjonen ikke er knyttet til en annen registrering. Eksempler:",
          punkter: ["En tablett du har mistet på gulvet", "En halv tablett", "En skvett som ikke skal brukes"],
          rekke: [
            { tekst: "Trykk på **KASSERE** rester / endose." },
            { kode: "PROD-SOBRIL-10", mengde: 1, enhet: "stk", tekst: "Skann produktkoden, og skriv inn mengden.", merknad: "Mengden kan også være et desimaltall, for eksempel 0,5 stk for en halv tablett. Desimaltall skrives med komma." }
          ]
        },
        {
          type: "signer",
          idkort: "IDKORT-01",
          antall: 2,
          tittel: "Dobbeltsigner med en gang",
          tekst: "KASSERE er en rød knapp og krever to signaturer med en gang. Tæpp ID-kortet to ganger.",
          tips: "Gjelder det flere doser A- og B-preparater, skal de returneres til apoteket, ikke kasseres lokalt."
        },
        {
          // R2-3: ETTERKASSERE er nytt i tittelen. Besvart av fagekspert (README, spørsmål 9):
          // langtrykk på et kort med UTTAK til pasient, velg Etterkassere, skriv inn kassert restmengde.
          // Testdataarket fra appen: Oxycodone Hameln inj (PROD-OXYCODONE-INJ) er lagt inn for å øve ETTERKASSASJON
          // (hovedregel for flytende: 2 ml til én pasient). Kan bli en registrer-rad med et UTTAK først
          type: "info",
          tittel: "Når bruker du ETTERKASSERE?",
          tekst: "ETTERKASSERE bruker du når pasienten likevel ikke fikk hele mengden du tok ut. Da kasserer du resten på selve registreringen, ikke med KASSERE.",
          punkter: [
            "Langtrykk på registreringen med **UTTAK** til pasient, og velg **Etterkassere**.",
            "Skriv inn restmengden som ble kassert."
          ]
        }
      ]
    },

    /* ───────────────────────── M10 · Case 8 ───────────────────────── */
    {
      id: "case-8",
      nr: "M10",
      eyebrow: "Case 8",
      tittel: "LÅN til/fra annen enhet",   // R2-3
      knapp: "lan",
      kortTekst: "En sykepleier fra naboposten mangler Oxycodone Hameln inj 10 mg/ml. Lån ut 2 stk til TEST Medisinrom 2.",
      steg: [
        {
          type: "info",
          tittel: "Regler for LÅN",
          tekst: "LÅN brukes bare når både avsender og mottaker har tatt i bruk NarKontroll.",
          punkter: [
            "Utlån gjøres fra medisinrommet, ikke fra underlager.",
            "Medarbeiderne fra de to enhetene må møtes fysisk for overleveringen.",
            "Den som låner inn, tar med QR-koden til sitt medisinrom, enten i appen eller på en lapp."
          ],
          // Tipset om ID-kortet står under kortet i skannesonen, så «Ferdig, neste» får plass i 1280 × 650 (økt 11)
          panel: { type: "idkort", idkort: "IDKORT-02", tekst: "Kontroller ID-kortet til den som skal låne, før du registrerer lånet. Sjekk at navn og bilde stemmer med personen foran deg." }
        },
        {
          type: "registrer",
          tittel: "Registrer lånet i appen",
          tekst: "Gjør utlånet i appen sammen med sykepleieren fra naboposten.",
          rekke: [
            { tekst: "Trykk på **LÅN** til/fra annen enhet." },
            { kode: "PROD-OXYCODONE-INJ", mengde: 2, enhet: "stk", tekst: "Skann produktkoden, og skriv inn mengden." },
            { kode: "LAGER-02", tekst: "Skann lagerkoden til mottakeren." },
            { tekst: "LÅN er en rød knapp. Du og den som låner, signerer begge med en gang. I Opplæringsmodus tæpper du ditt eget kort **to ganger**. Andre gang signerer en testkollega." }
          ]
        },
        {
          type: "info",
          tittel: "Mottakeren får en ny signeringsoppgave",
          tekst: "Når lånet er lagret, får mottakeravdelingen en ny signeringsoppgave på sitt lager: dobbeltsignering for INNLÅN. Den må signeres av en tredje bruker.",
          punkter: [
            "Du som låner ut, signerer bare for selve utlånet og din egen beholdning.",
            "Den som låner inn, signerer sammen med deg ved overleveringen.",
            "En tredje bruker dobbeltsignerer INNLÅNET på mottakerens lager."
          ],
          tips: "Signeringsoppgaven for INNLÅN lages på mottakerens lager."   // R2-31
        }
      ]
    },

    /* ───────────────────────── M11 · Case 9 ───────────────────────── */
    {
      id: "case-9",
      nr: "M11",
      eyebrow: "Case 9",
      tittel: "KONTROLL av beholdning",
      knapp: "kontroll",
      kortTekst: "Rutinekontroll av fentanylplaster. Tell beholdningen, sjekk holdbarheten og registrer KONTROLL.",
      steg: [
        {
          type: "registrer",
          tittel: "Regelmessig kontroll",
          tekst: "Bruk den gule knappen for å dokumentere KONTROLL av beholdning. Enheten din skal ha en rutine for regelmessig telling og kontroll av holdbarhet.",
          // R2-32: fagekspertenes tekst om skanning. Resten står i neste steg, så steget får plass uten rulling
          punkter: [
            "Skann legemidlene. Da går appen rett til **Skann legemiddel** etter hver signering. Velger du fra listen, går appen tilbake til listen."
          ],
          tips: "Hvor ofte det kontrolleres, følger enhetens rutine.",
          rekke: [
            { tekst: "Trykk på **KONTROLL** av beholdning." },
            { kode: "PROD-FENTANYL-50", tekst: "Skann produktkoden." },
            { tekst: "Tell beholdningen, og sammenlign med det appen viser. Her stemmer det. Sjekk holdbarheten på pakningene." },
            { tekst: "Tæpp ID-kortet for å signere og lagre kontrollen." }
          ]
        },
        {
          // R2-32
          type: "info",
          tittel: "Er alt kontrollert?",
          tekst: "Legemidler som er KONTROLL-signert de siste 12 timene, skjules fra listen. Slå på den grønne bryteren for å se alle. De som er kontrollert, har grønn hake.",
          punkter: [
            "Bruk filteret for reseptgruppene.",
            "Se til slutt over at alle legemidlene i beholdningen er KONTROLL-signert de siste 12 timene."
          ]
        },
        {
          type: "sporsmal",
          tekst: "Tellingen stemmer ikke med beholdningen i appen. Hva gjør du?",
          alternativer: ["Registrerer et avvik med årsak og kommentar", "Retter tallet uten kommentar", "Venter til neste kontroll"],
          fasit: "Registrerer et avvik med årsak og kommentar",
          forklaring: "Som i Case 2: korriger beholdningen og registrer avviket med sannsynlig årsak og en kommentar."
        }
      ]
    },


    /* ───────────────────────── M12 ───────────────────────── */
    {
      id: "m12-gode-rad",
      nr: "M12",
      eyebrow: "Gode råd",
      tittel: "Skanning, heng og nødrutine",
      kortTekst: "Noen råd som gjør hverdagen med NarKontroll enklere.",
      steg: [
        {
          type: "info",
          tittel: "Skann det du sikter på",
          tekst: "Kameraet kan lett fange opp andre produktkoder og fødselsnumre enn det du siktet mot.",
          punkter: [
            // R2-2: fagekspertens tekst (skjermbilde med rød tekst, des. 2026)
            "Skanning er sikrest og går fortest. Hvis mulig bør du skanne produktkoden fra akkurat det legemidlet som skal brukes, fremfor å velge manuelt fra listen.",
            "Bare hvis produktkoden mangler eller ikke kan skannes, skal du velge fra listen. Vis da aktsomhet, fordi navnelikhet gir fare for forveksling.",
            "Pasient-ID bør også som hovedregel skannes med kode, fordi mobiltelefonens tekstgjenkjenning lett feiltolker tall når telefonen er i bevegelse."
          ]
        },
        {
          type: "info",
          tittel: "Hvis appen henger",
          // Fagekspertens tekst (des. 2026): sjekk dette først ved trøbbel
          tekst: "Sjekk dette først ved trøbbel med NarKontroll-appen: avslutt og start appen på nytt.",
          punkter: [
            "Sveip sakte opp fra bunnen av skjermen.",
            "Sveip forhåndsvisningen av appen oppover, slik at den forsvinner.",
            "Start appen på nytt."
          ]
        },
        {
          type: "info",
          tittel: "Hjelper ikke omstart?",
          tekst: "Sjekk videre:",
          punkter: [
            "Har andre apper med samme innloggingsløsning nettverksforbindelse?",
            "Sett mobilen i flymodus noen sekunder.",
            "Skru av wifi, slik at mobilen må bruke mobildata.",
            "Start hele mobilen på nytt.",
            "Sjekk om tilsvarende mobiler har samme problem."
          ]
        },
        {
          type: "info",
          tittel: "Ingen integrasjon ennå",
          tekst: "NarKontroll har foreløpig ingen integrasjon mot kurve- eller lagerstyringsapplikasjoner."
        },
        {
          type: "obs",
          tittel: "Nødrutine",
          // Fagekspertens tekst (des. 2026)
          tekst: "Anbefalt nødløsning er at en lageransvarlig med tilgang til NarKontroll-portalen printer ut oppdaterte «Nødskjema ved nedetid».",
          punkter: [
            "Skjemaet brukes ved varslet nedetid, og den første timen ved uventet eller plutselig nedetid.",
            "Varer nedetiden over 60 minutter, bytter dere til enkeltvis skjema per legemiddel.",
            "Når nedetiden er over, etterregistreres alt i NarKontroll-appen. Skriv en kommentar på hver etterregistrering (på snakkeboblen): «Etterregistrert, fra kl. [klokkeslett], [brukernavn]». Brukernavnet er til kollegaen som signerte på papirskjemaet."
          ]
        },
        {
          type: "sporsmal",
          tekst: "NarKontroll er nede. Hva gjør du?",
          alternativer: ["Venter til appen virker igjen", "Fører registreringene på «Nødskjema ved nedetid»", "Registrerer uttaket i kurven"],
          fasit: "Fører registreringene på «Nødskjema ved nedetid»",
          forklaring: "Ved nedetid brukes «Nødskjema ved nedetid». Når appen virker igjen, etterregistreres alt i NarKontroll-appen med en kommentar."
        }
      ]
    },

    /* ───────────────────────── M13 ───────────────────────── */
    {
      id: "m13-avslutning",
      nr: "M13",
      eyebrow: "Avslutning",
      tittel: "Logg inn med ekte bruker",
      kortTekst: "Kurset i Opplæringsmodus er ferdig. Til slutt sjekker du at du har tilgang med din egen bruker.",
      steg: [
        {
          type: "instruks",
          tittel: "Logg inn med ekte bruker",   // R2-39
          tekst: "Trykk **Avslutt** i den oransje stripen på forsiden. Alt du registrerte i opplæringen, nullstilles. Logg så inn i appen med ditt ekte brukernavn og passord. Tilgangen kontrolleres, og du får opp hovedmenyen.",
          tips: "Du er velkommen til å øve mer i TEST-lager i produksjonsbasen, hvis du for eksempel vil simulere med ekte produktkoder. TEST-lagrene er låst til testpasient Line Danser av hensyn til personvern."
        },
        {
          type: "info",
          tittel: "Du er klar til å bruke NarKontroll",
          tekst: "Ha en fin dag videre!"
        }
      ]
    },

    /* ───────────────────────── Del C · Valgfrie moduler ─────────────────────────
       R2-3, R2-41–45: fem kort i hovedmenyen (lysbilde 3). Lysbilde 41–45 har stikkord uten
       overskrift, så koblingen mellom lysbilde og kort er en tolkning [spørsmål 2 i Endringer/README.md]:
         Akuttvogn            ← lysbilde 42 (etterfylle etter bruk vs. etter datoutløp)
         Rette opp feil       ← lysbilde 41 (dekke over andres feil, MOTTAK, sanntid)
         Glemmekort           ← lysbilde 43 (nullstille eget ansattkort)
         Kjekt å vite         ← lysbilde 44 (bare plassholdertekst)
         Bidra til forbedring ← lysbilde 45 (narkontroll@so-hf.no)
       Lysbilde 41 og 42 står i omvendt rekkefølge av kortene. */

    {
      id: "d-akuttvogn",
      nr: "D1",
      eyebrow: "Valgfri",
      tittel: "Akuttvogn",
      valgfri: true,
      kortTekst: "Akuttvognen etterfylles etter bruk til pasient og når holdbarheten er utløpt. Her ser du forskjellen.",
      steg: [
        {
          type: "info",
          tittel: "Hvordan dokumentere etterfylling av akuttvogn: To ulike årsaker",
          punkter: [
            "**Etterfylle etter bruk til pasient:** Fra hovedlageret registrerer du «UTTAK til pasient» med pasient-ID på den som fikk legemidlet. Legg til kommentar: «Akuttvogn etterfylling», «Akuttvogn anbrutt, ikke gitt» eller lignende.",
            "**Etterfylle grunnet holdbarhetsutløp:** Fra hovedlageret registrerer du KASSASJON eller RETUR til APOTEKET i henhold til lokale rutiner."
          ]
        }
      ]
    },

    {
      id: "d-rette-opp-feil",
      nr: "D2",
      eyebrow: "Valgfri",
      tittel: "Rette opp feil",
      valgfri: true,
      kortTekst: "Feil i regnskapet skal rettes, ikke skjules. Her ser du hvorfor, og hvordan du unngår dem.",
      steg: [
        {
          type: "info",
          tittel: "Ikke dekk over andres feil",
          tekst: "Har en kollega glemt å registrere noe, skal det rapporteres. Det er ikke angiveri. Det sørger for at regnskapet stemmer."
        },
        {
          type: "info",
          tittel: "MOTTAK må stemme",
          tekst: "Registrer mottak fra apoteket nøyaktig. Tallene brukes i månedsrapporten, og de blir bare riktige hvis MOTTAK stemmer."
        },
        {
          type: "info",
          tittel: "Dokumenter i sanntid",
          tekst: "Registrer i appen når du tar ut, legger tilbake eller mottar, ikke etterpå."
        }
      ]
    },

    {
      id: "d-glemmekort",
      nr: "D3",
      eyebrow: "Valgfri",
      tittel: "Glemmekort",
      valgfri: true,
      kortTekst: "Har du glemt ansattkortet ditt, kan du bruke et glemmekort som midlertidig kort de neste 12 timene.",
      steg: [
        {
          type: "info",
          tittel: "Nullstille eget ansattkort",
          tekst: "Hvis du har glemt ditt eget ansatt ID-kort, kan du legge inn et glemmekort som ditt midlertidige kort for de kommende 12 timene:",
          punkter: [
            "Logg inn som vanlig, klikk på ditt eget navn (**Profil**), klikk **Nullstill eget ansattkort**, og **Bekreft**.",
            "Logg inn som vanlig på nytt, og du blir bedt om å tæppe glemmekortet som ditt midlertidige ansattkort.",
            "Om nødvendig gjenta på neste vakt."
          ],
          tips: "Når du igjen holder ditt eget ansattkort, må du gjenta prosessen og logge inn på nytt."
        }
      ]
    },

    {
      id: "d-kjekt-a-vite",
      nr: "D4",
      eyebrow: "Valgfri",
      tittel: "Kjekt å vite",
      valgfri: true,
      kortTekst: "Hvor NarKontroll driftes, hva NarKontroll-portalen er, og noen detaljer i appen som er nyttige å kjenne til.",
      steg: [
        {
          type: "info",
          tittel: "Mer enn en mobilapp",
          tekst: "For de teknisk interesserte: NarKontroll bor i Sykehuspartners skyløsning HSØ Almen Sky og driftes av Azure fra Microsoft.",
          punkter: [
            "NarKontroll er ikke bare en mobilapp. I et webgrensesnitt kalt **NarKontroll-portalen** får ledere og/eller lageransvarlige full oversikt, med rapporter og filtrering av registreringene.",
            "Apotekansatte, kontrollører og forvaltere jobber også med kontrollvirksomhet i NarKontroll-portalen."
          ]
        },
        {
          type: "info",
          tittel: "Detaljer i appen",
          punkter: [
            "Hvis du glemmer å fullføre en påbegynt registrering, varsler appen etter kort tid.",
            "En stjerne (*) etter legemiddelnavnet betyr at enhetsmengden er overstyrt. Eksempel: «Metadon DNE mikst oppl 50 mg/flaske *» er 1 stk.",
            "Det er eget regnskap for alle legemidler med unike navn eller unike styrker/mengder. Synonympreparatene «Zopiclone tab 7,5 mg» og «Imovane tab 7,5 mg» har for eksempel hvert sitt regnskap.",
            "Det samme gjelder «Oxycodone Hameln inj/inf, oppl 10 mg/ml (1)» og «Oxycodone Hameln inj/inf, oppl 10 mg/ml (2)»."
          ]
        }
      ]
    },

    {
      id: "d-forbedring",
      nr: "D5",
      eyebrow: "Valgfri",
      tittel: "Bidra til forbedring",
      valgfri: true,
      kortTekst: "Har du funnet en feil, eller har du et forslag? Si fra, så blir appen bedre.",
      steg: [
        {
          type: "info",
          tittel: "Si fra om feil og forslag",
          tekst: "Send feil og forslag til **narkontroll@so-hf.no**. Du kan sende direkte fra appen eller på e-post."
        }
      ]
    }
  ]
};
