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
 *   rekke: [{ tekst, kode?, mengde?, enhet?, merknad?, utenQr? }]
 *   utenQr: true viser navnet (og fødselsnummeret) til koden, men ikke selve QR-koden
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
      "NarKontroll® er en digital løsning for narkotikaregnskap og kontroll på vanedannende legemidler.",
      "Etter dette kurset skal du være trygg på å bruke appen på riktig måte.",
      "Del A, B og D er obligatorisk og omhandler grunnleggende funksjoner. Del C er valgfri, men anbefalt for alle."
    ],
    deler: { obligatorisk: "Obligatoriske moduler", valgfri: "Valgfrie moduler" }
  },

  /* Gruppene i hovedmenyen, i rekkefølgen de vises. Del A, B og D er obligatoriske, del C er valgfri (R2-3).
     Del C står nest sist, under overskriften «Valgfrie moduler». */
  grupper: [
    { del: "A", tittel: "Kom i gang", tekst: "Gjør denne først! Kurset skjer i Opplæringsmodus...", moduler: ["m0-velkommen"] },
    { del: "B", tittel: "Caser", tekst: "Øve på å føre regnskap i NarKontroll. Casene bygger på hverandre, så ta dem helst i rekkefølge.", moduler: ["case-1", "case-2", "case-3", "case-4", "case-5", "case-6", "case-7", "case-8", "case-9"] },
    { del: "C", tittel: "Fordypning", tekst: "Anbefalt for alle.", listeTekst: "Valgfritt, men anbefalt for alle - gjerne når del A og B er fullført.", valgfri: true, moduler: ["d-akuttvogn", "d-rette-opp-feil", "d-glemmekort", "d-kjekt-a-vite", "d-forbedring"] },
    { del: "D", tittel: "Til slutt", tekst: "Gode råd og innlogging med brukernavn og passord.", moduler: ["m12-gode-rad", "m13-avslutning"] }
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
          tittel: "Forutsetninger",
          tekst: "Du bruker NarKontroll-appen på mobilen til å gjøre registreringene i et kursmiljø i gjennomgangen av kurset.\nDette kurset viser kodene du skal skanne, og forklarer trinnene. Du trenger:",
          punkter: [
            "Mobilen med appen **NarKontroll** installert",
            "Ansatt ID-kortet ditt (inneholder en RFID-brikke)",
            "Ca. 20 minutter"   // må måles med en testperson, se README.md i prosjektroten
          ],
          tips: "Du kan gjøre kurset alene eller sammen med en kollega. Hvis dere er to må dere være konsekvent på hvem som signerer først og sist. Hvis kurset gjøres via Læringsportalen får bare innlogget bruker kurset registrert som gjennomført."
        },
        {
          // R2-7: radene står i skannesonen som i casene, så «Fullfør modulen» får plass uten å rulle
          type: "registrer",
          tittel: "Start appen i Opplæringsmodus",
          tekst: "Gjør punktene i appen på mobilen.",
          rekke: [
            { tekst: "**Start NarKontroll-appen** på mobilen. **Ikke logg inn.**", merknad: "Har du allerede logget inn med brukernavn og passord, så logg av igjen." },
            // Testdataarket fra appen: det oransje hatt-ikonet på påloggingssiden, og «Start opplæring»
            { tekst: "Trykk på **oransje hatt-ikonet** øverst til høyre på påloggingssiden. {ikon:opplaeringsmodus} Bekreft **Start opplæring**.", merknad: "" },
            { tekst: "**Tillat bruk av kamera** hvis appen spør om det.", merknad: "" },
            { kode: "LAGER-01", tekst: "Funksjonsknappene er inaktive når et lager (regnskap) ikke er angitt. Trykk på **Velg lager**, og **skann denne lager-QR** ➡️", merknad: "blir satt som angitt lager." },
            // Testdataarket: alt nullstilles når opplæringen avsluttes. Casene bygger på hverandre (beholdning, utsatt dobbeltkontroll)
            { tekst: "Oransje stripe øverst viser at du nå er i **Opplæringsmodus**.\nDu ser **startmenyen i appen med aktive knapper.**\nNavnet på innlogget bruker og angitt lagerer vises øverst.\nSe på de fargede funksjonsknappene og hvordan de er satt opp.\nAlle funksjoner for ulike typer registreringer har sitt unike nøkkelord skrevet med STORE bokstaver.", merknad: "Hvis du avslutter opplæringsmodus tilbakestilles alt du har registrert." }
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
      kortTekst: "Pasient Line Danser har smerter og trenger hurtigvirkende smertestillende.\nDet er forordnet Oxynorm kaps 5 mg ved behov inntil x 4",
      steg: [
        {
          // R2-8: case-boksen sier hva som skal gjøres, og radene til høyre hvordan. Desimaltall øves i Case 7, enheter i Case 4
          type: "registrer",
          utenKort: true,
          tittel: "Registrer uttaket i appen",
          rekke: [
            { tekst: "Trykk på **UTTAK til pasient**." },
            { kode: "PROD-OXYNORM-5", mengde: 1, enhet: "stk", tekst: "**Skann** LEGEMIDDEL ➡️, altså produktkoden.\nSkriv inn **mengde**\nTrykk **Fortsett**.", merknad: "Appen viser startbeholdning og utregning.\nLegg også merke til at denne enheten er stk." },
            // Fagekspert (rød skrift): kodetyper, bryterne på oppsummeringsbildet og den typiske nybegynnerfeilen
            { kode: "PAS-01", tekst: "Søk opp PASIENT. Se på de ulike knappene i appen Velg **Skann etter KODE** ➡️ denne gangen.", merknad: "Både pasient-ID-kode og legemiddel-kode, kan ha form som lineær strekkode eller som 2D-kode." },
            { tekst: "Appen går videre til **oppsummering**.\nSe nøye over oppbygningen av denne siden med tekst, knapper og brytere.\nI virkeligheten skal du nå telle hvor mange Oxynorm det er igjen. Ny beholdning i appen bør stemme med det tallet.", merknad: "En typisk nybegynnerfeil er å forveksle tallet for mengde (transaksjon) med tallet for ny beholdning. Da ville ny beholdning bli 1 stk., og det er jo riv ruskende feil :)" }
          ]
        },
        {
          type: "signer",
          idkort: "IDKORT-01",
          forklar: true,
          tittel: "Signer og lagre, og utsett dobbeltsignaturen",
          tekst: "I appen ser du over at all info i oppsummeringsbildet er korrekt.\n**Trykk på grønn knapp nederst** for å signere på det.\nInnlogget bruker må alltid være den som tæppesignerer nye registreringer først.\nTæppe ID-kortet mot telefonen som vist på illustrasjonene til høyre.\nOxynorm er et A-preparat og må dobbeltsigneres. I denne øvelsen er ingen kollega tilgjengelig, så når appen spør om dobbeltsignering, velger du **Utsett kontrollsignering**.\nRegistreringen er nå kun signert av innlogget bruker",
          punkter: [
            "**Tæpping er lik din signatur** med brukernavn på at transaksjonen er legitim, og at ny beholdning er korrekt.",
            "Det er umulig å registrere usignerte transaksjoner.",
            "**SIGN1** er brukernavn på innlogget bruker som signerte først.",
            "**SIGN2** er brukernavn på medarbeider som dobbeltsignerte.",
            "Alle signaturer logges med tidsstempel."
          ]
        },
        {
          type: "info",
          tittel: "Samtidig dobbeltkontroll eller senere dobbeltsignering?",
          tekst: "Oxynorm er et A-preparat, så registreringen må dobbeltsigneres. Hvis ingen kollega er tilgjengelige for samtidig dobbeltkontroll kan du utsette dobbeltsignatur på noen typer registreringer, deriblant UTTAK til pasient. Når du utsetter, slik du nettopp gjorde, genereres en signeringsoppgave, og andre brukere som er innlogget på samme lager får et varsel.",
          punkter: [
            "Få helst en annen til å dobbeltkontrollere samtidig med registreringen, eller så fort som mulig.",
            "IKKE overlat signeringsoppgaver til neste skift.",
            "Påstand: Det er bedre at transaksjoner i narkotikaregnskap registreres av én bruker i sanntid, enn at registreringen må utsettes i påvente av samtidig dobbeltsignering av en kollega."
          ],
          tips: "Referanse: https://www.helsedirektoratet.no/rundskriv/legemiddelhandtering/oppbevaring-og-kontroll-av-legemiddelbeholdning--6-og-9#kontroll-med-legemidler-i-reseptgruppe-a-og-b",
          panel: {
            type: "fakta",
            tittel: "Utsette obligatorisk dobbeltsignering?",
            rader: [
              ["A-preparater", "Regnskapsføring av narkotiske A-preparater har alltid krav om kontroll og signering av to medarbeidere. Det samme gjelder ved kassering, lån mellom enheter og ved avvik."],
              ["B-preparater", "Vanedannende B-preparater har ikke krav om dobbelt signering. Mange enheter følger anbefalingen, og har har det allikevel som et lokalt krav. På medisinrommet i Opplæringsmodus er lagerinnstillingen for det satt PÅ."],
              // R2-9: varselet til andre brukere
              ["Kan utsettes", "Eksempler på registreringer som kan utsettes er ordinært UTTAK og MOTTAK."],
              ["Kan ikke utsettes", "Røde funksjonsknapper og/eller røde brytere krever samtidig dobbeltkontroll for å lagre registreringen. Eksempelvis AVVIK og KASSERING."]
            ],
            merknad: "Innstillinger for ulike regelsett for hele organisasjonen og den enkelte enhet settes opp av systemforvalter på bestilling fra leder."
          }
        },
        {
          type: "sporsmal",
          tekst: "På startmenyen har det kommet et varsel på knappen **Signeringsoppgaver og nylig historikk.**\nHva betyr det?",
          alternativer: ["Antall avvik på lageret", "Antall manglende dobbeltsignaturer", "Antall uttak i dag"],
          fasit: "Antall manglende dobbeltsignaturer",
          forklaring: "Utsatte dobbeltkontroller gir det røde oppgavevarselet.\nVarslet forsvinner når alle er signert."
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
      kortTekst: "Line Danser trenger senere igjen en ny dose Oxynorm kaps 5 mg. Uttaket gjør du som i forrige case, men denne gangen stemmer ikke beholdningen. Nå skal du registrere et uttak **med avvik**.",
      steg: [
        {
          // Ett uttak i stedet for to (tilbakemelding C2-01). Avviket oppdages ved tellingen som i Case 1,
          // og deltakeren ser den korrigerte beholdningen i appen, ikke i et kontrollspørsmål (C2-03).
          type: "registrer",
          tittel: "Beholdningen stemmer ikke",
          tekst: "Du tar ut 1 stk. Oxynorm og teller ny beholdning på nytt (selv om det ikke er lenge siden du telte sist). Det mangler da 1 stk.. Du mistenker at en kollega har glemt å registrere et uttak. Korrigering av beholdningen (**avvik**) kan registreres samtidig med uttaket.",
          rekke: [
            { tekst: "Trykk på **UTTAK** til pasient." },
            { kode: "PROD-OXYNORM-5", mengde: 1, enhet: "stk", tekst: "Skann produktkoden ➡️, og skriv inn mengden." },
            { kode: "PAS-01", utenQr: true, tekst: "Skann 11-sifret pasient-ID", merknad: "Ved tekstgjenkjenning bør du føre kameraet jevnt og rolig mot teksten for å unngå feilavlesning, som ikke vil gi treff i oppslaget mot folkeregisteret." },
            { tekst: "Ny teoretisk beholdning er 38 stk., men etter grundig telling kommer du til at ny faktisk beholdning bare er 37 stk.\nTrykk på **Korrigere beholdning (avvik)**", merknad: "Følg instruksjonene i appen for å korrigere beholdningen. Avvik blir - 1 stk." },
            { tekst: "Velg årsaken du tenker er mest sannsynlig, og skriv kommentar på hva du tror kan ha skjedd. Legg til avviksregistrering på registreringen av uttaket.", merknad: "" },
            { tekst: "Oppsummeringsbildet viser nå varsel om avviket, og ny faktisk **beholdning er korrigert**." }
          ]
        },
        {
          type: "signer",
          idkort: "IDKORT-01",
          antall: 2,
          tittel: "Krav om samtidig dobbeltkontroll",   // R2-13: uten linjen om bruker 1 og 2
          punkter: [
            "Dobbeltsigering av avvik kan ikke utsettes. Registreringen lagres ikke før to brukere har signert.",
            "SIGN2 trenger ikke logge inn på appen, bare tæppe sitt eget ID-kort.",
            "I opplæringsmodus kan du tæppe ditt eget kort både for SIGN1 og SIGN2. SIGN2 blir da en annen test-kollega."
          ],
          tips: "Skal samme pasient ha flere ulike legemidler? Slå på bryteren **Nytt uttak til samme pasient** før du signerer. Da slipper du å skanne pasienten på nytt."
        },
        {
          type: "sporsmal",
          tekst: "I Case 1 kunne du utsette dobbeltkontrollen.\nHvorfor kunne du ikke det nå?",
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
      kortTekst: "Forordningen på Fentanylplaster til pasient Finn Dottno har blitt endret, og den planlagte dosen var allerede blitt klargjort. Plasteret skal tilbake på lager.",   // R2-15
      steg: [
        {
          // R2-15: case-boksen sier hva som skal gjøres, og radene til høyre hvordan
          type: "registrer",
          utenKort: true,
          tittel: "Legg tilbake fentanylplasteret",
          rekke: [
            { tekst: "Trykk på **TILBAKELEGGE** fra pasient." },
            { kode: "PROD-FENTANYL-50", mengde: 1, enhet: "stk", tekst: "Skann produktkoden ➡️, og skriv inn mengden." },
            { kode: "PAS-02", tekst: "Skann pasient-ID-koden ➡️.", merknad: "Du kan velge **Ukjent pasient** hvis du ikke vet hvilken pasient legemidlet kommer fra." },
            { tekst: "Kontroller oppsummeringsbildet, og tæpp ID-kortet for å signere. Utsett kontrollsignering." }
          ]
        },
        {
          type: "registrer",
          tittel: "En løs tablett i medisintrallen",
          tekst: "Senere på vakten rydder du i medisintrallen. Du finner en emballert løs Sobril-tablett, men du vet ikke hvilken pasient den ble klargjort til.",
          rekke: [
            { tekst: "Trykk på **TILBAKELEGGE** fra pasient." },
            { kode: "PROD-SOBRIL-10", mengde: 1, enhet: "stk", tekst: "Skann produktkoden ➡️, og skriv inn mengden." },
            { tekst: "Velg **Ukjent pasient** i stedet for å skanne en pasient." },
            { tekst: "Tæpp ID-kortet for å signere og lagre. Utsett kontrollsignering.", merknad: "Test Medisinrom har dobbeltsignering for B-preparater som lokalt krav. Ber appen om dobbeltkontroll, tæpper du ditt eget kort en gang til. Da signerer en testkollega." }
          ]
        }
      ]
    },

    /* ───────────────────────── M6 · Case 4 ───────────────────────── */
    {
      id: "case-4",
      nr: "M6",
      eyebrow: "Case 4",
      tittel: "MOTTAK fra - og RETUR til APOTEKET",
      knapp: "apotek",
      kortTekst: "Det kommer forsyninger fra apoteket. Registrer MOTTAK av fire legemidler.",
      steg: [
        {
          type: "registrer",
          tittel: "Registrer mottaket",
          tekst: "Mengdeenheten for de fleste legemidler er stk.\nFor flytende legemidler gjelder hovedregelen:",
          punkter: [
            "**Produkt på 10 ml eller mer** registreres i ml.",
            "**Produkt under 10 ml** registreres i stk."
          ],
          tips: "Det er flere unntak fra denne regelen som overstyres, for eksempel mikstur endoseflasker. Sjekk alltid om enheten er i stk, ml eller i annen enhet.",
          rekke: [
            { tekst: "Trykk på **APOTEKET**, og velg **MOTTAK fra APOTEKET**" },
            // R2-17: bryteren slås på i oppsummeringen før signering, ikke før skanning
            { kode: "PROD-SOBRIL-15", mengde: 50, enhet: "stk", tekst: "Skann ➡️, og skriv inn mengden. Før du signerer transaksjonene, slå på bryteren **Nytt mottak på samme lager**, fordi du skal registrere flere mottak etter hverandre." },
            { kode: "PROD-COSYLAN", mengde: 180, enhet: "ml", tekst: "Skann ➡️, skriv inn mengden, og signer og lagre.", merknad: "Flytende flerdoseflaske, 180 ml per flaske. Altså ml." }
          ]
        },
        {
          type: "registrer",
          tittel: "Registrer resten av mottaket",
          tekst: "",
          rekke: [
            { kode: "PROD-OXYCODONE-INJ", mengde: 20, enhet: "stk", tekst: "Skann ➡️, skriv inn mengden, og signer og lagre.", merknad: "Flytende, 2 ml per ampulle. Altså stk." },
            // Testdataarket: Metadon mikstur 50 ml registreres i stk, unntak for flytende (hel flaske til én pasient).
            // Erstatter ml fra R2-18 og spørsmål 4 i Endringer/README.md
            { kode: "PROD-METADON-MIKST", mengde: 2, enhet: "stk", tekst: "Skann ➡️, skriv inn mengden, og signer og lagre.", merknad: "Flytende, men et unntak: en hel flaske går til én pasient. Altså stk." }
          ]
        },
        {
          type: "registrer",
          tittel: "To tabletter har gått ut på dato",
          tekst: "Når du rydder etter mottaket, oppdager du at 2 stk. Dolcontin depottab 100 mg har gått ut på dato. De skal i RETUR til apoteket.",
          tips: "RETUR til apoteket er ofte A-/B-preparater som innleveres dit for sikker destruksjon. Grunnen kan være utløpt holdbarhet, eller fordi enheten ikke ønsker å spare på beholdningen. Returer leveres etter lokale prosedyrer.",
          rekke: [
            { tekst: "Trykk på **APOTEKET**, og velg **RETUR til APOTEKET**" },
            { kode: "PROD-DOLCONTIN-100", mengde: 2, enhet: "stk", tekst: "Skann produktkoden ➡️, og skriv inn mengden." },
            { tekst: "Tæpp ID-kortet to ganger for å signere og dobbeltsignere. (Kun mulig i opplæringsmodus)", merknad: "OBS at papirskjema vedlagt retur-sendingen til apoteket kan være påkrevet." }
          ]
        },
        {
          type: "sporsmal",
          tekst: "Hvilken enhet registrerer du Cosylan mikstur (180 ml per flaske) i?",
          alternativer: ["stk", "ml", "mg"],
          fasit: "ml",
          forklaring: "Hovedregel er at flytende legemidler på 10 ml eller mer registreres som ml."
        },
        {
          type: "sporsmal",
          tekst: "Hvilken enhet registrerer du Oxycodone Hameln inj 2 ml i?",
          alternativer: ["stk", "ml", "mg"],
          fasit: "stk",
          forklaring: "Hovedregel er at flytende legemidler UNDER 10 ml registreres som stk."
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
      kortTekst: "Finn igjen registreringene du har gjort, og fullfør dobbeltsignaturene",
      steg: [
        {
          type: "registrer",
          tittel: "Signere som bruker 2",
          // R2-22: knappen har fått nytt navn i appen 2.1. Rad 1 sier hvor deltakeren går inn, så teksten
          // gjentar det ikke. Tipset står på steg 3, så «Ferdig, neste» får plass uten å rulle (økt 11)
          tekst: "Noen registreringer mangler dobbeltsignatur. Tenk deg at det er en annen kollega som har registrert disse, og at du nå er den som skal kontrollsignere.",
          punkter: [
            "I opplæringsmodus finnes bare dine egne registreringer. Derfor spiller du kollegaen her."
          ],
          rekke: [
            { tekst: "Trykk på **Signeringsoppgaver og nylig historikk**.", merknad: "Du må tæppe ID-kortet fordi du her får tilgang til pasientopplysninger." },
            { tekst: "Se over knapper og funksjoner." },
            { tekst: "Kontroller det øverste kortet på fanen Signeringsoppgaver (den eldste hendelsen som mangler SIGN2). **Langtrykk** på registreringen.", merknad: "Du får opp ulike valg for **etterbehandling av hendelsen.**" },
            { tekst: "Trykk på **Kontrollsignere** og bekreft opplysningene. Bekrefte at tallet på Beholdning NÅ er korrekt, ved å tæppe ID-kortet.", merknad: "I opplæringsmodus tæpper du ditt eget kort igjen. Da signerer en testkollega." },
            { tekst: "Gjenta til det ikke er flere signeringsoppgaver igjen. Gå tilbake til startmenyen. Det røde varslet forsvinner når alle dobbeltsigneringer er gjort." }
          ]
        },
        {
          // R2-23: to faner i stedet for tre. Fanenavnene og Avvik/Siste 14 dager venter på svar (README, spørsmål 5–6)
          type: "registrer",
          tittel: "Se gjennom fanene",
          tekst: "Signeringsoppgaver og nylig historikk har to faner. Du kan filtrere i begge visningene ved å bruke skanning eller skrive inn legemiddelnavn. I fanen Nylig historikk kan du også filtrere på hendelsestype.",
          punkter: [],
          // R2-23: avvikspunktet er flyttet hit, så kontrollspørsmålet har grunnlag i teksten (README, spørsmål 7)
          tips: "Kommentarer på AVVIK er skjult i appen slik at du kan føle deg trygg på å skrive om de faktiske forholdene som du tror er årsaken. Medisinromansvarlige og ledere ser kommentarene og behandler avvik i NarKontroll-portalen.",
          rekke: [
            { tekst: "Gå tilbake inn på fanen **Nylig historikk**" },
            { kode: "PROD-SOBRIL-10", tekst: "Trykk på knapp for å søke med kamera og skanne produktkoden ➡️", merknad: "" },
            { tekst: "Du kan skrive en etterkommentar på alle registreringer. Langtrykk på en registrering, og skriv kommentar:", merknad: "\"Pas. tok bare en halv tab.\"" },
            // Fagekspert (kommentar på skjermbilde av steg 2): Etterkassere ligger i langtrykkmenyen på UTTAK til pasient
            { tekst: "Langtrykk på registreringen med **UTTAK** til pasient, og velg **Etterkassere**. Skriv inn restmengden på 0,5 som ble kassert, hvis pasienten likevel ikke fikk hele mengden.", merknad: "0,5 stk. Registrering av etterkassering påvirker IKKE lagerbeholdningen, men dokumenterer at legemidlet som allerede var registrert som uttak til pasient måtte kasseres." }
          ]
        },
        {
          type: "obs",
          tittel: "Utsatt utsettelse",
          tekst: "En utsatt dobbeltkontroll gir det røde varselet på **Signeringsoppgaver og nylig historikk**.",
          punkter: [
            "Begrense bruken av utsatt dobbeltsignering.",
            "Ikke overlat signeringsoppgaver til neste skift!"
          ],
          tips: "Hvis du registrerer en hendelse på et legemiddel som mangler dobbeltsignatur på forrige registrering, får du tilbud om å dobbeltsignere også denne forrige registreringen. Det gjelder selvsagt ikke hvis det er din egen registrering."
        },
        {
          type: "sporsmal",
          tekst: "Hvem kan lese kommentarene på et avvik?",
          alternativer: ["Alle brukere på lageret", "Kun lageransvarlige (medisinromsansvarlige og ledere)", "Bare den som registrerte avviket"],
          fasit: "Kun lageransvarlige (medisinromsansvarlige og ledere)",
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
      kortTekst: "Intern transaksjon - Overfør frem og tilbake mellom medisinrommet og underlageret",
      steg: [
        {
          type: "registrer",
          tittel: "Noen enheter har fremskutt(e) underlagre som for eksempel en medisintralle lokalisert nærmere pasienten.",
          tekst: "I Opplæringsmodus heter underlageret **Test Underlager (opplæring)**.",
          rekke: [
            { tekst: "Trykk på **OVERFØRE** til eget underlager." },
            { kode: "PROD-OXYNORM-5", mengde: 5, enhet: "stk", tekst: "Skann produktkoden ➡️, og skriv inn mengden." },
            { kode: "UNDERLAGER-01", tekst: "Skann koden til underlageret ➡️." },
            { tekst: "Merk at du også får opp ny beholdning på inntakslageret. Kontroller oppsummeringen, og tæpp ID-kortet for å signere." }
          ]
        },
        {
          // R2-3: tittelen sier «til/fra», så casen øver også TILBAKEFØRE
          type: "registrer",
          tittel: "Reversere transaksjonen",
          tekst: "Du får høre fra en kollega at det er en bestemmelse om maksimalt 10 stk av hvert legemiddel på underlageret, og du må **TILBAKEFØRE** til medisinrommet",
          rekke: [
            { tekst: "Start med å bytte lager. Trykk på knappen for lager, og skann eller velg underlageret. Deretter trykk på **TILBAKEFØRE** fra eget underlager.", merknad: "Se at andre funksjonsknapper er deaktiverte på underlagre." },
            { kode: "UNDERLAGER-01", tekst: "Skann koden til underlageret ➡️." },
            { kode: "PROD-OXYNORM-5", mengde: 2, enhet: "stk", tekst: "Skann produktkoden ➡️, og skriv inn mengden.", merknad: "10 stk" },
            { tekst: "Kontroller oppsummeringen, og tæpp ID-kortet for å signere." }
          ]
        },
        {
          // Fagekspert (rød skrift på skjermbilde): nytt steg «Bytt lager». Panelet til høyre skal være tomt («SLETT»),
          // så steget er et infosteg uten panel
          type: "info",
          tittel: "Bytt angitt lager tilbake til medisinrommet.",
          tekst: "Har din enhet underlagre eller jobber du på flere enheter, må du være spesielt oppmerksom på at du er på riktig lager/narkotikaregnskap.",
          punkter: [
            "Transaksjoner med apoteket kan bare registreres på medisinrom, ikke på underlagre.",
            "Det samme gjelder lån til og fra annen enhet.",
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
      kortTekst: "En kollega har spart på to halve tabletter som du heller vil kassere. Registrere KASSERE for å dokumentere kassasjon som skal regnes som en transaksjon i regnskapet.",   // R2-27
      steg: [
        {
          type: "registrer",
          tittel: "Når bruker du KASSERE?",
          tekst: "KASSERE brukes for å dokumentere lokal kassasjon av små mengder, der **mengden skal trekkes fra beholdningen**. Hvis kassasjonen skal knyttes til en pasient velger du det. Eksempler:",
          punkter: [
            "En tablett du må erstatte med en ny fordi du mistet den på gulvet",
            "En halv tablett du vil bli kvitt fra beholdningen",
            "En skvett mikstur som ikke er noe å samle på",
            "En ampulle som knuser ved anbrudd"
          ],
          rekke: [
            { tekst: "Trykk på **KASSERE** rester / endose." },
            { kode: "PROD-SOBRIL-10", mengde: 1, enhet: "stk", tekst: "Skann produktkoden ➡️, og skriv inn mengden.", merknad: "Mengden kan også være et desimaltall, for eksempel 0,5 stk for en halv tablett. Desimaltall skrives med komma." }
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
          tekst: "ETTERKASSERE brukes for å dokumentere lokal kassasjon av små mengder, som det nylig er registrert uttak til pasient på. Da registrerer du etterkassere på selve hendelseskortet - ikke på funksjonsknappen KASSERE. Langtrykk på registreringen med **UTTAK** til pasient, og velg **Etterkassere**. Skriv inn mengden som ble kassert. Eksempler:",
          punkter: [
            "Pasienten tok bare imot deler av dosen",
            "Pasienten spyttet ut medisinen",
            "Kassasjon av rester fra Standard EDA",
            "Kassasjon etter titreringsuttak"
          ],
          tips: "På enkelte legemidler som Standard EDA kan du registrere 1 stk som uttak til pasient og 100 ml som etterkassere."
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
          tekst: "",
          punkter: [
            "Utlån må gjøres fra medisinrom, ikke fra underlager.",
            "Medarbeiderne fra de to enhetene må møtes fysisk for kontroll, dokumentasjon og overlevering.",
            "Den som mottar (låner inn), må fremvise sin QR-kode til sitt medisinrom, helst i sin påloggede app eller eventuelt på en utskrift.",
            "Den som mottar (låner inn) må dobbeltsignere registreringen av utlånet."
          ],
          // Tipset om ID-kortet står under kortet i skannesonen, så «Ferdig, neste» får plass i 1280 × 650 (økt 11)
          panel: { type: "idkort", idkort: "IDKORT-02", tekst: "Kontroller ID-kortet til den som skal låne, før du registrerer lånet. Sjekk at navn og bilde stemmer med personen foran deg." }
        },
        {
          type: "registrer",
          tittel: "Registrer utlån til annen enhet",
          tekst: "",
          rekke: [
            { tekst: "Trykk først på **LÅN** til/fra annen enhet, og deretter **UTLÅN**" },
            { kode: "PROD-OXYCODONE-INJ", mengde: 2, enhet: "stk", tekst: "Skann produktkoden ➡️, og skriv inn mengden." },
            { kode: "LAGER-02", tekst: "Skann lager-QR til mottaker ➡️." },
            { tekst: "LÅN er en rød knapp. Du og den som låner må begge signere med en gang. I Opplæringsmodus tæpper du ditt eget kort **to ganger**. SIGN2 blir en testkollega." }
          ]
        },
        {
          type: "info",
          tittel: "Innlånsenheten får en ny signeringsoppgave",
          tekst: "Når låneregistreringen lagres, får mottakerenheten en signeringsoppgave på sitt lager: Dobbeltsignering for INNLÅN. Den må signeres av en tredje bruker.",
          punkter: [
            "Du som låner ut, signerer bare for selve utlånet og din egen nye beholdning.",
            "Den som låner inn, dobbeltsignerer utlånet, og for sin egen nye beholdning.",
            "En tredje bruker dobbeltsignerer INNLÅNET på mottakerens lager."
          ],
          tips: "Hvis du vil kan du bytte lager til Medisinrom 2 og dobbeltsignere innlånet der."   // R2-31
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
      kortTekst: "Tell beholdningen, sjekk holdbarheten og registrer KONTROLL.",
      steg: [
        {
          type: "registrer",
          tittel: "Regelmessig telle- og holdbarhetskontroll",
          tekst: "Bruk den gule knappen for å dokumentere KONTROLL av beholdning. Kontroll av alle beholdninger skal gjøres regelmessig i henhold til lokale bestemmelser. Hvis det kun er en gang i måneden anbefaler NarKontroll at det gjøres rett før månedsskifte.",
          // R2-32: fagekspertenes tekst om skanning. Resten står i neste steg, så steget får plass uten rulling
          punkter: [
            "Det er mest effektivt og sikkert å skanne legemidlene. Da går appen direkte tilbake til **Skann legemiddel** etter hver signering. Velger du fra listen, går appen tilbake til listen."
          ],
          tips: "Hvor ofte det kontrolleres, følger enhetens rutine.",
          rekke: [
            { tekst: "Trykk på **KONTROLL** av beholdning." },
            { kode: "PROD-FENTANYL-50", tekst: "Skann produktkoden ➡️." },
            { tekst: "Tell beholdningen, og sammenlign med det appen viser. Her stemmer det. Sjekk holdbarheten på pakningene." },
            { tekst: "Tæpp ID-kortet for å signere og lagre kontrollen.", merknad: "Du vil fort se at kontroll av beholdning går unna på rekordtid." }
          ]
        },
        {
          // R2-32
          type: "info",
          tittel: "Er alt kontrollert?",
          tekst: "Legemidler som er KONTROLL-signert de siste 12 timene, skjules fra listen. Slå på den grønne bryteren for å se alle. De som er kontrollert, har grønn check.",
          punkter: [
            "Bruk gjerne filter for reseptgruppene.",
            "Se til slutt over listen at alle legemidlene i beholdningen er KONTROLL-signert de siste 12 timene."
          ]
        },
        {
          type: "sporsmal",
          tekst: "Tellingen stemmer ikke med beholdningen i appen. Hva gjør du?",
          alternativer: ["Registrerer et avvik med det du tror er årsaken og kommentar", "Retter tallet uten kommentar", "Venter til neste kontroll"],
          fasit: "Registrerer et avvik med det du tror er årsaken og kommentar",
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
          tekst: "Kameraet kan lett fange opp andre produktkoder og fødselsnumre\" i skuddlinjen\" enn det du siktet mot.",
          punkter: [
            // R2-2: fagekspertens tekst (skjermbilde med rød tekst, des. 2026)
            "Skanning er sikrest og går fortest. Hvis mulig skann produktkoden på dosen du skal benytte, fremfor å velge manuelt fra listen.",
            "Kun hvis produktkode mangler eller ikke kan skannes, skal du velge fra listen. Vis da aktsomhet, fordi navnelikhet gir fare for forveksling.",
            "Pasient-ID bør også som hovedregel skannes med kode, fordi mobiltelefonens optiske tegngjenkjenning kan feiltolke tall."
          ]
        },
        {
          type: "info",
          tittel: "Hvis appen henger",
          // Fagekspertens tekst (des. 2026): sjekk dette først ved trøbbel
          tekst: "Gjør dette først hvis appen henger: Avslutt og start appen på nytt.",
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
            "Når nedetiden er over, etterregistreres alt i appen. Skriv kommentar på disse etterregistreringene: «Etterregistrert, fra kl. [klokkeslett], [brukernavn]». Brukernavnet er til kollegaen som signerte på papirskjemaet."
          ]
        },
        {
          type: "sporsmal",
          tekst: "NarKontroll er nede. Hva gjør du?",
          alternativer: ["Venter til appen virker igjen", "Fører registreringene løpende på «Nødskjema ved nedetid»", "Bruker post-it lapp"],
          fasit: "Fører registreringene løpende på «Nødskjema ved nedetid»",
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
      kortTekst: "Kurset i opplæringsmodus er ferdig. Til slutt sjekker du at du har tilgang med din egen bruker.",
      steg: [
        {
          type: "instruks",
          tittel: "Logg inn med ekte bruker",   // R2-39
          tekst: "Trykk **Avslutt** i den oransje stripen på forsiden. Alt du registrerte i opplæringen, nullstilles. Logg så inn i appen med ditt ekte brukernavn og passord.",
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
      tittel: "Etterfylle akuttvogn",
      valgfri: true,
      kortTekst: "Akuttvognen etterfylles etter bruk til pasient og når holdbarheten er utløpt. Her er anbefalt fremgangsmåte for å registrere dette tydelig:",
      steg: [
        {
          type: "info",
          tittel: "Hvordan dokumentere etterfylling av akuttvogn? Ulik fremgangsmåte for ulik årsak:",
          tekst: "Fra hovedlageret:",
          punkter: [
            "**Etterfylle etter bruk til pasient:**\nRegistrere «UTTAK til pasient» med pasient-ID og legg til kommentar: «Akuttvogn etterfylling».\nHvis legemidlet kun ble anbrudd og ikke gitt til pasient bruk også funksjonen for ETTERKASSERE.",
            "**Etterfylle grunnet utløpt holdbarhet:**\nRegistrere KASSERE små mengder lokalt (hvis du kaster det lokalt), eller RETUR til APOTEKET (hvis du sender det til apoteket). Følge lokale rutiner."
          ],
          tips: "Altså etterfyller du akuttvognen med beholdningen som du registrerer ut av regnskapet."
        }
      ]
    },

    {
      id: "d-rette-opp-feil",
      nr: "D2",
      eyebrow: "Valgfri",
      tittel: "Håndtering av feil",
      valgfri: true,
      kortTekst: "Brukerfeil og feil i regnskapsføring skal forbi synlige. Ikke forsøke å dekke over eller skjule feilen. I NarKontroll-appen kan man ikke endre på tidligere registreringer - kun registrere avvik og skrive kommentar og etterkommentar som forklarer feilen.",
      steg: [
        {
          type: "info",
          tittel: "Ikke dekk over andres feil",
          tekst: "Har en kollega glemt å registrere noe, skal det rapporteres! Det er ikke angiveri. Det sørger for at regnskapet stemmer, og forebygger slurv og mulighetsrommet for misbruk og underslag.",
          tips: "Bruk avvik når det er avvik!",
          punkter: [
            "Årsaken til avvik skyldes oftere forglemmelser enn tyveri, men enkelte kolleger kan glemme vel mye, og trenger å få klar beskjed om å bedre sine rutiner. Vi må ha i minnet at hvert eneste år blir helsepersonell tatt for rusbruk og tyveri, og det kan skje overalt."
          ]
        },
        {
          type: "info",
          tittel: "MOTTAK må stemme",
          tekst: "Registrere mottak fra apoteket nøyaktig med en gang leveransen ankommer. Summen av MOTTAK brukes i månedsrapporter som samstemmes mot levert mengde fra apoteket.",
          punkter: [
            "Hvis du har et stort pluss-avvik (alt for mye i beholdning) kan årsaken være at det ikke er registrert MOTTAK. Registrere i så fall mottaket først!"
          ]
        },
        {
          type: "info",
          tittel: "Dokumenter i sanntid",
          tekst: "Registrere i appen samtidig med transaksjonen - ikke tenke at du gjør det etterpå. Da er det fort gjort å glemme det."
        }
      ]
    },

    {
      id: "d-glemmekort",
      nr: "D3",
      eyebrow: "Valgfri",
      tittel: "Nytt ansattkort eller glemmekort?",
      valgfri: true,
      kortTekst: "Synkronisering av knytningen mellom bruker og nytt personlig ansattkort kan ta opptil 60 minutter, men ofte går det fortere. Følge fremgangsmåten under om du må bruke glemmekort som ditt midlertidig kort, eller om din bruker-ID i NarKontroll er manuelt opprettet.",
      steg: [
        {
          type: "info",
          tittel: "Sett/resett knytning til ansattkort",
          tekst: "Logg inn som vanlig. Hvis din NarKontroll-bruker mangler knytning til ansatt ID-kortet må du koble det først for å få bruke appen.",
          punkter: [
            "Klikk på ditt eget navn (**Profil**), klikk **Nullstill eget ansattkort**, og **Bekreft**. Du logges ut. **Logg inn på nytt**, og du blir bedt om å tæppe ditt nye/midlertidige ansattkort.",
            "Om nødvendig gjenta på neste vakt."
          ],
          tips: "Når du igjen besitter ditt eget ansattkort, må du gjenta prosessen."
        }
      ],
      kortTittel: "Ansatt ID-kort"
    },

    {
      id: "d-kjekt-a-vite",
      nr: "D4",
      eyebrow: "Valgfri",
      tittel: "Kjekt å vite",
      valgfri: true,
      kortTekst: "",
      steg: [
        {
          type: "info",
          tittel: "Mer enn en mobilapp",
          tekst: "",
          punkter: [
            "NarKontroll er altså ikke bare en mobilapp. I et webgrensesnitt kalt **NarKontroll-portalen** får ledere og/eller lageransvarlige full oversikt, med rapporter og filtrering av registreringene.",
            "Det er mekanismer i NarKontroll som kan identifisere mistenkelig aktivitet, men detaljene for det er ikke åpen informasjon.",
            "Apotekpersonell, kontrollører og forvaltere jobber også med kontrollvirksomhet i NarKontroll-portalen.",
            "For de teknisk interesserte: NarKontroll bor i Sykehuspartners skyløsning HSØ Almen Sky og driftes med Azure fra Microsoft."
          ]
        },
        {
          type: "info",
          tittel: "Detaljer i appen",
          punkter: [
            "Hvis du glemmer å fullføre en påbegynt registrering, varsler appen via operativsystemet etter kort tid.",
            "En stjerne (*) etter legemiddelnavnet betyr at enhetsmengden er overstyrt. Eksempel: «Metadon DNE mikst oppl 50 mg/flaske (40)*» er 1 stk, og ikke 40 ml.",
            "Det er eget regnskap for alle legemidler med unike navn eller unike styrker/mengder. Synonympreparatene «Zopiclone tab 7,5 mg» og «Imovane tab 7,5 mg» er eksempelvis ulike regnskap.",
            "Det samme gjelder «Oxycodone Hameln inj/inf, oppl 10 mg/ml (1)» og «Oxycodone Hameln inj/inf, oppl 10 mg/ml (2)» som er ulike regnskap.",
            "På registreringer med pasient-ID kan du skanne pasient og legemiddel i motsatt rekkefølge ved å trykke på vendepilene. [AVKLARES: Kan man også det på overføring?]"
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
          tekst: "Melde feil, endringsønsker og forslag til din lokale forvalter først! Kontaktmail til arbeidsgruppen ved Sykehuset Østfold er: narkontroll@so-hf.no",
          tips: "NarKontroll har foreløpig ikke integrasjon mot andre kliniske - eller logistikksystemer."
        }
      ]
    }
  ]
};
