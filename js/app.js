/*
 * NarKontroll opplæring · Konsept A «Veileder ved siden av»
 *
 * Venstre kolonne: modul, historie og det ene steget deltakeren skal gjøre nå.
 * Høyre kolonne («skannesonen»): det steget trenger. I et registrer-steg er det hele registreringen
 * i appens rekkefølge, med QR-kodene og mengden på samme side. Ellers er det QR-koden eller ID-kortet.
 *
 * Hovedmenyen (#meny) er startsiden. Der velger deltakeren modul eller case, og dit kommer
 * de tilbake når en modul er fullført.
 *
 * Adresse: #meny, eller #<modul-id>/<steg-nr>, for eksempel #case-1/3.
 * Utviklermodus: index.html?dev=1 eller Alt+Shift+D.
 */
(function () {
  "use strict";

  var KURS = window.KURS;
  var KODER = window.KODER || {};
  var SKJERMER = window.SKJERMER || {};
  var MODULER = KURS.moduler;
  // R2-3: del A–C. Del D (valgfri) teller ikke for at kurset er fullført
  var OBLIGATORISKE = MODULER.filter(function (m) { return !m.valgfri; });
  var SISTE_OBLIGATORISKE = MODULER.indexOf(OBLIGATORISKE[OBLIGATORISKE.length - 1]);
  var SCORM = window.SCORM;
  // Redigerbare tekster (js/redigering.js, REDIGERING_INSTRUKS.md). Uten den viser kurset tekstene i kurs.js
  var RED = window.NK_REDIGERING || {
    start: function () {}, tegnet: function () {},
    redigerer: function () { return false; }, husketRedigering: function () { return false; }
  };

  var APPKNAPPER = {
    uttak:        { merke: "UTTAK til pasient",               farge: "var(--app-uttak)",    navn: "UTTAK",           under: "til pasient",            ikon: "minus" },
    tilbakelegge: { merke: "TILBAKELEGGE fra pasient",        farge: "var(--app-uttak)",    navn: "TILBAKELEGGE",    under: "fra pasient",            ikon: "pluss" },
    overfore:     { merke: "OVERFØRE til eget underlager",    farge: "var(--app-overfore)", navn: "OVERFØRE til",    under: "eget underlager",        ikon: "skuff" },
    tilbakefore:  { merke: "TILBAKEFØRE fra eget underlager", farge: "#C9C9CE",             navn: "TILBAKEFØRE fra", under: "eget underlager",        ikon: "skuff", deaktivert: true },
    apotek:       { merke: "APOTEKET",                        farge: "var(--app-apotek)",   navn: "APOTEKET",        under: "Mottak fra / Retur til", ikon: "kors", hel: true, underForst: true },
    kassere:      { merke: "KASSERE",                         farge: "var(--app-rod)",      navn: "KASSERE",         under: "rester / endose",        ikon: "soppel" },
    lan:          { merke: "LÅN til/fra annen enhet",         farge: "var(--app-rod)",      navn: "LÅN",             under: "til/fra annen enhet",    ikon: "retur" },
    kontroll:     { merke: "KONTROLL av beholdning",          farge: "var(--app-kontroll)", navn: "KONTROLL",        under: "av beholdning",          ikon: "merke" },
    // R2-4: knappen heter «Signeringsoppgaver og nylig historikk» i appen 2.1. Nøkkelen er fortsatt oversikt.
    // Myk bindestrek i navn, så det lange ordet kan deles på den smale appknappen i QR-arket
    oversikt:     { merke: "Signeringsoppgaver og nylig historikk", farge: "var(--app-oversikt)", navn: "Signerings­oppgaver og nylig historikk", under: "hendelser venter på signatur", hel: true }
  };
  // Rekkefølgen i appens startmeny 2.1, ovenfra og ned
  var MENYREKKEFOLGE = ["oversikt", "uttak", "tilbakelegge", "overfore", "tilbakefore", "apotek", "kassere", "lan", "kontroll"];

  // Hvor NFC-leseren sitter på telefonen
  var LESERE = [
    ["iphone", "iPhone", "Øverst, ved kameraet"],
    ["samsung", "Samsung Galaxy", "Midt på"],
    ["pixel", "Google Pixel", "Under kamerastripen"]
  ];

  var STEGTYPER = {
    fortelling: { etikett: "Situasjon",        ikon: "i-bok" },
    registrer:  { etikett: "Beskrivelse",      ikon: "i-trykk" },
    instruks:   { etikett: "Beskrivelse",      ikon: "i-trykk" },
    skann:      { etikett: "Skann",            ikon: "i-qr" },
    mengde:     { etikett: "Angi mengde",      ikon: "i-tall" },
    appskjerm:  { etikett: "Se i appen",       ikon: "i-oye" },
    signer:     { etikett: "Signer",           ikon: "i-nfc" },
    valg:       { etikett: "Velg i appen",     ikon: "i-bryter" },
    sporsmal:   { etikett: "Kontrollspørsmål", ikon: "i-sporsmal" },
    obs:        { etikett: "Obs",              ikon: "i-obs" },
    info:       { etikett: "Godt å vite",      ikon: "i-info" }
  };

  /* ───────────── Tilstand ───────────── */

  var tilstand = nyTilstand();
  var visning = "meny";      // "meny" eller "modul"
  var nyligFerdig = null;    // modul-ID som hovedmenyen gratulerer med
  // Utformingen av hovedmenyen: "kort" (rutenett, del A–D under hverandre) eller "liste" (lister i kort,
  // fremdriften øverst til høyre). Valget huskes bare i denne nettleseren.
  var MENYUTFORMINGER = [["kort", "Kort", "i-rutenett"], ["liste", "Liste", "i-liste"]];
  var menyUtforming = "kort";
  var dev = false;
  var devLukket = true;       // panelet starter sammenfoldet, så det ikke dekker steget
  var signerte = 0;          // ID-kort-tæpp på gjeldende steg (dev)
  var skannet = {};          // rader i et registrer-steg som er skannet (dev)
  var venter = false;       // skann-animasjon pågår

  function nyTilstand() {
    return { m: 0, s: 0, ferdig: {}, sett: {}, svar: {} };
  }

  var $ = function (sel, rot) { return (rot || document).querySelector(sel); };

  /* ───────────── Hjelpere ───────────── */

  function esc(t) {
    return String(t == null ? "" : t)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Tekst fra innholdet: **fet**, [AVKLARES: …], {ikon:opplaeringsmodus} (bilde fra assets/) og linjeskift (\n)
  function fmt(t) {
    return esc(t)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>")
      .replace(/\[AVKLARES:\s*([^\]]*)\]/g, '<mark class="avklares">AVKLARES: $1</mark>')
      .replace(/\{ikon:([a-z-]+)\}/g, '<img class="tekstikon" src="assets/ikon-$1.svg" alt="">');
  }

  function ren(t) {
    return String(t || "").replace(/\s*\n\s*/g, " ").replace(/\*\*/g, "").replace(/\s*\[AVKLARES:[^\]]*\]/g, "").replace(/\s*\{ikon:[a-z-]+\}/g, "");
  }

  /* ───────────── Redigerbare tekster ───────────── */

  // Redigeringsmodus: tomme felt vises også, så fagekspertene kan fylle dem
  function red() { return RED.redigerer(); }
  function har(v) { return Array.isArray(v) ? v.length > 0 : !!v; }
  function vis(v) { return red() || har(v); }

  // Elementet viser teksten med denne tekst-id-en og blir en tekstboks i redigeringsmodus.
  // tom: hjelpeteksten i en tom tekstboks. Elementet skal bare inneholde teksten
  function tb(id, tom) {
    return ' data-tekst="' + esc(id) + '"' + (tom ? ' data-tekst-tom="' + esc(tom) + '"' : "");
  }

  // «case-1.2»: modul-ID og stegnummer (som i adressen #case-1/2)
  function stegId(m, s) { return modul(m).id + "." + ((s == null ? tilstand.s : s) + 1); }

  // Bare i redigeringsmodus: en tekst som ikke vises på siden ellers
  function redEkstraHtml(etikett, id, tom) {
    return '<div class="red-ekstra"><span class="red-ekstra-etikett">' + esc(etikett) + "</span><p" + tb(id, tom) + "></p></div>";
  }

  /* Alle tekstene i kurs.js med tekst-id. js/redigering.js leser og endrer dem her, så endringene fra
     Google Sheets havner rett i KURS, og resten av app.js viser dem som før.
     Tekst-id-ene følger plasseringen: modul-ID, stegnummer (fra 1) og feltet, for eksempel
     «case-1.2.tekst», «case-1.1.rad3.merknad», «case-4.4.svar2». Legges et steg eller en rad til midt i
     en modul, flytter tekstene etter seg et hakk (se REDIGERING_INSTRUKS.md).
     Typer: linje (med **fet**), ren (uten formatering, vises med esc), liste (punkter), avsnitt. */
  function lagTekstregister() {
    var reg = {};
    function felt(id, type, obj, nokkel) {
      reg[id] = {
        type: type,
        hent: function () { return obj[nokkel]; },
        sett: function (v) { obj[nokkel] = v; }
      };
    }

    var hm = KURS.hovedmeny = KURS.hovedmeny || {};
    hm.deler = hm.deler || {};
    felt("meny.tittel", "linje", hm, "tittel");
    felt("meny.ingress", "avsnitt", hm, "ingress");
    felt("meny.del.obligatorisk", "ren", hm.deler, "obligatorisk");
    felt("meny.del.valgfri", "ren", hm.deler, "valgfri");

    (KURS.grupper || []).forEach(function (g, gi) {
      var p = gruppeNokkel(g, gi);
      felt(p + ".tittel", "ren", g, "tittel");
      felt(p + ".tekst", "ren", g, "tekst");
      felt(p + ".listetekst", "ren", g, "listeTekst");
    });

    MODULER.forEach(function (m) {
      felt(m.id + ".eyebrow", "ren", m, "eyebrow");
      felt(m.id + ".tittel", "linje", m, "tittel");
      felt(m.id + ".korttittel", "linje", m, "kortTittel");
      felt(m.id + ".korttekst", "linje", m, "kortTekst");

      m.steg.forEach(function (s, si) {
        var p = m.id + "." + (si + 1);
        felt(p + ".tittel", "linje", s, "tittel");
        felt(p + ".tekst", "linje", s, "tekst");
        felt(p + ".punkter", "liste", s, "punkter");
        felt(p + ".tips", "linje", s, "tips");
        (s.rekke || []).forEach(function (r, ri) {
          felt(p + ".rad" + (ri + 1) + ".tekst", "linje", r, "tekst");
          felt(p + ".rad" + (ri + 1) + ".merknad", "linje", r, "merknad");
        });
        if (s.type === "sporsmal") {
          // Riktig svar er nummeret på alternativet, så alternativene kan skrives om uten å flytte fasiten
          s.fasitNr = s.alternativer.indexOf(s.fasit);
          s.alternativer.forEach(function (a, ai) { felt(p + ".svar" + (ai + 1), "linje", s.alternativer, ai); });
          felt(p + ".forklaring", "linje", s, "forklaring");
        }
        var pa = s.panel;
        if (pa && pa.type === "fakta") {
          felt(p + ".panel.tittel", "ren", pa, "tittel");
          (pa.rader || []).forEach(function (r, ri) {
            felt(p + ".panel.rad" + (ri + 1) + ".etikett", "linje", r, 0);
            felt(p + ".panel.rad" + (ri + 1) + ".verdi", "linje", r, 1);
          });
          felt(p + ".panel.merknad", "linje", pa, "merknad");
        } else if (pa && pa.type === "idkort") {
          felt(p + ".panel.tekst", "linje", pa, "tekst");
        }
      });
    });
    return reg;
  }

  function gruppeNokkel(g, gi) { return "gruppe." + (g.del || gi + 1); }

  function ikon(id, klasse) {
    return '<svg class="ikon' + (klasse ? " " + klasse : "") + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }

  function tall(v) { return String(v).replace(".", ","); }

  function modul(i) { return MODULER[i == null ? tilstand.m : i]; }
  function steg(m, s) { return modul(m).steg[s == null ? tilstand.s : s]; }
  function svarNokkel(m, s) { return modul(m).id + ":" + s; }
  // R2-3: «Fullfør kurset» står på siste obligatoriske modul (M13), ikke på siste valgfrie
  function erSisteModul(m) { return m === SISTE_OBLIGATORISKE; }
  function erSisteSteg(m, s) { return s === modul(m).steg.length - 1; }

  function modulIndeks(id) {
    for (var i = 0; i < MODULER.length; i++) if (MODULER[i].id === id) return i;
    return -1;
  }

  function modulStatus(i) {
    var m = MODULER[i], sett = tilstand.sett[m.id];
    // kort: teksten ved statusmerket på modulkortet i hovedmenyen (kortene er smale)
    if (tilstand.ferdig[m.id]) return { kode: "ferdig", tekst: "Fullført", kort: "", handling: "Ta på nytt" };
    if (sett != null) return { kode: "pabegynt", tekst: "Påbegynt, steg " + (sett + 1) + " av " + m.steg.length, kort: (sett + 1) + "/" + m.steg.length, handling: "Fortsett" };
    return { kode: "ikke", tekst: "Ikke startet", kort: "", handling: "Start" };
  }

  // Gruppene i hovedmenyen. Moduler som ikke står i noen gruppe, havner til slutt.
  function grupper() {
    var brukt = {}, liste = [];
    (KURS.grupper || []).forEach(function (g, gi) {
      var idx = g.moduler.map(modulIndeks).filter(function (i) { return i >= 0; });
      idx.forEach(function (i) { brukt[i] = true; });
      if (idx.length) liste.push({ nokkel: gruppeNokkel(g, gi), del: g.del, tittel: g.tittel, tekst: g.tekst, listeTekst: g.listeTekst, valgfri: !!g.valgfri, moduler: idx });
    });
    var rest = MODULER.map(function (m, i) { return i; }).filter(function (i) { return !brukt[i]; });
    if (rest.length) liste.push({ tittel: liste.length ? "Andre moduler" : "Moduler", moduler: rest });
    return liste;
  }

  // Påbegynt modul der deltakeren sist var, ellers første ufullførte i anbefalt rekkefølge.
  // R2-3: en valgfri modul anbefales aldri før alle obligatoriske er fullført.
  function anbefaltNeste() {
    var id = modul().id, alle = kursFullfort();
    if (!tilstand.ferdig[id] && tilstand.sett[id] != null && (alle || !modul().valgfri)) return tilstand.m;
    var rekke = [].concat.apply([], grupper().map(function (g) { return g.moduler; }));
    for (var i = 0; i < rekke.length; i++) {
      var m = MODULER[rekke[i]];
      if (!tilstand.ferdig[m.id] && (alle || !m.valgfri)) return rekke[i];
    }
    return -1;
  }

  function modulNavn(m) { return m.eyebrow + ": " + ren(m.tittel); }

  function antallSporsmal() {
    var n = 0;
    MODULER.forEach(function (m) { m.steg.forEach(function (s) { if (s.type === "sporsmal") n++; }); });
    return n;
  }

  // R2-11: tilstand.svar[nøkkel] = [første valg, 1/0 riktig, siste valg]. Poengsummen bygger på første
  // valg. Siste valg lagres bare når det er et annet enn det første, så suspend_data holdes kort.
  function sisteSvar(m, s) {
    var svar = tilstand.svar[svarNokkel(m, s)];
    if (!svar) return null;
    return svar.length > 2 ? svar[2] : svar[0];
  }

  function poeng() {
    var totalt = antallSporsmal(), riktige = 0, besvart = 0;
    Object.keys(tilstand.svar).forEach(function (k) {
      besvart++;
      if (tilstand.svar[k][1] === 1) riktige++;
    });
    return { totalt: totalt, riktige: riktige, besvart: besvart, prosent: totalt ? Math.round((riktige / totalt) * 100) : 0 };
  }

  // R2-3: bare obligatoriske moduler (del A–C) teller. Del D er valgfri.
  function antallFerdig() {
    return OBLIGATORISKE.filter(function (m) { return tilstand.ferdig[m.id]; }).length;
  }

  function kursFullfort() { return antallFerdig() === OBLIGATORISKE.length; }

  /* ───────────── QR ───────────── */

  var qrBuffer = {};
  function qrSvg(payload, merkelapp) {
    if (!qrBuffer[payload]) {
      var q = window.qrcode(0, "M");
      q.addData(payload);
      q.make();
      var n = q.getModuleCount(), marg = 4, str = n + marg * 2, d = "";
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          if (q.isDark(r, c)) d += "M" + (c + marg) + " " + (r + marg) + "h1v1h-1z";
        }
      }
      qrBuffer[payload] = '<svg viewBox="0 0 ' + str + " " + str + '" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect width="' + str + '" height="' + str + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
    }
    return qrBuffer[payload];
  }

  /* EAN-13-strekkode for legemidlene (test-EAN fra Opplæringsmodus). 95 moduler med 11 modulers
     stillesone til venstre og 7 til høyre, og sifrene under. Ingen crispEdges: avrunding til hele
     piksler gjør strekene ulikt brede, og det tåler skanneren dårligere enn myke kanter. */
  var EAN_L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
  var EAN_PARITET = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
  var eanBuffer = {};
  function eanSvg(ean) {
    if (eanBuffer[ean]) return eanBuffer[ean];
    if (!/^\d{13}$/.test(ean)) return qrSvg(ean);
    function r(s) { return s.replace(/./g, function (b) { return b === "1" ? "0" : "1"; }); }
    var d = ean.split("").map(Number), par = EAN_PARITET[d[0]];
    // [mønster, lang strek (vaktstrek)]
    var deler = [["101", 1]];
    for (var i = 1; i <= 6; i++) deler.push([par[i - 1] === "L" ? EAN_L[d[i]] : r(EAN_L[d[i]]).split("").reverse().join(""), 0]);
    deler.push(["01010", 1]);
    for (i = 7; i <= 12; i++) deler.push([r(EAN_L[d[i]]), 0]);
    deler.push(["101", 1]);
    var venstre = 11, bredde = venstre + 95 + 7, hoyde = 46, vakt = 5, x = venstre, sti = "";
    deler.forEach(function (del) {
      for (var j = 0; j < del[0].length; j++, x++) {
        if (del[0][j] === "1") sti += "M" + x + " 4h1v" + (hoyde - 4 + (del[1] ? vakt : 0)) + "h-1z";
      }
    });
    var tekst = function (s, x0) { return '<text x="' + x0 + '" y="' + (hoyde + 10) + '">' + s + "</text>"; };
    eanBuffer[ean] = '<svg class="ean" viewBox="0 0 ' + bredde + " " + (hoyde + 13) + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect width="' + bredde + '" height="' + (hoyde + 13) + '" fill="#fff"/><path d="' + sti + '" fill="#000"/>' +
      '<g fill="#000" font-family="ui-monospace, Consolas, monospace" font-size="9.5" text-anchor="middle">' +
      tekst(ean[0], venstre - 5) + tekst(ean.slice(1, 7), venstre + 3 + 21) + tekst(ean.slice(7), venstre + 50 + 21) + "</g></svg>";
    return eanBuffer[ean];
  }

  // Koden slik den skal skannes: QR for lager og pasient, strekkode for legemidler
  function kodeSvg(k) { return k.format === "ean13" ? eanSvg(k.payload) : qrSvg(k.payload); }
  function kodeType(k) { return k.format === "ean13" ? "Strekkode" : "QR-kode"; }

  /* ───────────── Lagring (SCORM) ───────────── */

  function lagre() {
    var data = {
      v: 1,
      k: KURS.versjon,
      m: modul().id,
      s: tilstand.s,
      f: Object.keys(tilstand.ferdig),
      x: tilstand.sett,
      q: tilstand.svar
    };
    SCORM.set("cmi.suspend_data", JSON.stringify(data));
    SCORM.set("cmi.core.lesson_location", modul().id + ":" + tilstand.s);

    // Score først når noe er besvart, ellers ser 0 ut som et resultat i LMS-et
    var p = poeng();
    if (p.besvart > 0) {
      SCORM.set("cmi.core.score.min", "0");
      SCORM.set("cmi.core.score.max", "100");
      SCORM.set("cmi.core.score.raw", String(p.prosent));
    }

    if (kursFullfort() && SCORM.get("cmi.core.lesson_status") !== "completed") {
      SCORM.set("cmi.core.lesson_status", "completed");
    }
    SCORM.commit();
  }

  function hent() {
    var raa = SCORM.get("cmi.suspend_data");
    if (!raa) return;
    try {
      var d = JSON.parse(raa);
      // Ny kursversjon kan ha nummerert stegene på nytt. Da gjelder ikke lagrede stegnummer og svar
      // lenger, men fullførte moduler står seg.
      var sammeVersjon = d.k === KURS.versjon;
      var mi = modulIndeks(d.m);
      tilstand.m = mi >= 0 ? mi : 0;
      tilstand.s = sammeVersjon ? Math.min(Math.max(0, d.s | 0), modul().steg.length - 1) : 0;
      (d.f || []).forEach(function (id) { if (modulIndeks(id) >= 0) tilstand.ferdig[id] = true; });
      tilstand.sett = sammeVersjon ? d.x || {} : {};
      // En modul kan ha fått færre steg siden fremdriften ble lagret
      MODULER.forEach(function (m) { if (tilstand.sett[m.id] != null) tilstand.sett[m.id] = Math.min(tilstand.sett[m.id], m.steg.length - 1); });
      tilstand.svar = sammeVersjon ? d.q || {} : {};
    } catch (e) {
      console.warn("Kunne ikke lese suspend_data", e);
    }
  }

  /* ───────────── Navigasjon ───────────── */

  function gaTil(m, s, opts) {
    opts = opts || {};
    m = Math.max(0, Math.min(MODULER.length - 1, m));
    s = Math.max(0, Math.min(modul(m).steg.length - 1, s));
    visning = "modul";
    nyligFerdig = null;
    tilstand.m = m;
    tilstand.s = s;
    var id = modul(m).id;
    tilstand.sett[id] = Math.max(tilstand.sett[id] == null ? -1 : tilstand.sett[id], s);
    signerte = 0;
    skannet = {};
    venter = false;
    try { history.replaceState(null, "", "#" + id + "/" + (s + 1)); } catch (e) { /* file:// i enkelte nettlesere */ }
    lagre();
    tegn(opts.fokus !== false);
  }

  function neste() {
    if (venter) return;
    // R2-11: «Fortsett» krever et svar, men ikke riktig svar. I redigeringsmodus blar fagekspertene fritt
    if (steg().type === "sporsmal" && sisteSvar(tilstand.m, tilstand.s) == null && !red()) return;
    if (!erSisteSteg(tilstand.m, tilstand.s)) {
      gaTil(tilstand.m, tilstand.s + 1);
      return;
    }
    // Ferdig modul: tilbake til hovedmenyen, som viser hva som er neste
    tilstand.ferdig[modul().id] = true;
    visMeny({ ferdig: modul().id });
  }

  function forrige() {
    if (venter) return;
    if (tilstand.s > 0) gaTil(tilstand.m, tilstand.s - 1);
    else visMeny();
  }

  function visMeny(opts) {
    opts = opts || {};
    visning = "meny";
    nyligFerdig = opts.ferdig || null;
    signerte = 0;
    venter = false;
    try { history.replaceState(null, "", "#meny"); } catch (e) { /* file:// i enkelte nettlesere */ }
    lagre();
    tegn(opts.fokus !== false);
  }

  // R2-11: umiddelbar svarrespons. Svaret låses ikke, og deltakeren kan prøve et annet.
  // Siden tegnes ikke på nytt, så fokus blir på radioknappen og piltastene bytter fortsatt svar.
  function velgSvar(i) {
    var st = steg(), nokkel = svarNokkel(tilstand.m, tilstand.s);
    var svar = tilstand.svar[nokkel] || [i, i === st.fasitNr ? 1 : 0];
    if (i !== svar[0]) svar[2] = i; else svar.length = 2;
    tilstand.svar[nokkel] = svar;
    lagre();

    Array.prototype.forEach.call(document.querySelectorAll(".svar-liste .svar"), function (el, j) {
      var res = svarResultat(st, j, i);
      if (res) el.setAttribute("data-resultat", res); else el.removeAttribute("data-resultat");
      $(".svar-status", el).innerHTML = svarStatus(res);
    });
    $("#tilbakemelding").innerHTML = tilbakemeldingHtml(st, i);
    var knapp = $("#knapp-neste");
    if (knapp) knapp.disabled = false;
  }

  function kunngjor(tekst) {
    var el = $("#kunngjoring");
    el.textContent = "";
    setTimeout(function () { el.textContent = tekst; }, 30);
  }

  /* ───────────── Tegning ───────────── */

  function tegn(flyttFokus) {
    document.body.setAttribute("data-visning", visning);
    $("#app").setAttribute("data-visning", visning);
    tegnPlassering();

    if (visning === "meny") {
      document.title = "Hovedmeny – NarKontroll opplæring";
      $("#app").innerHTML = menyHtml();
      RED.tegnet($("#app"));
      if (dev) tegnDev();
      if (flyttFokus) {
        var mal = $("#meny-fremdrift-tittel") && nyligFerdig ? $("#meny-fremdrift-tittel") : $("#meny-tittel");
        mal.focus({ preventScroll: true });
        window.scrollTo(0, 0);
        kunngjor("Hovedmeny. " + (nyligFerdig ? mal.textContent : "Velg en modul eller et case."));
      }
      return;
    }

    var mod = modul(), st = steg();
    document.title = ren(mod.eyebrow) + ": " + ren(mod.tittel) + " – NarKontroll opplæring";

    $("#app").innerHTML = veilederHtml(mod, st) + soneHtml(mod, st);
    RED.tegnet($("#app"));
    if (dev) tegnDev();

    if (flyttFokus) {
      var kort = $("#steg");
      if (kort) kort.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      kunngjor("Steg " + (tilstand.s + 1) + " av " + mod.steg.length + ". " + ren(st.tittel || st.tekst));
    }
  }

  function veilederHtml(mod, st) {
    var t = STEGTYPER[st.type] || STEGTYPER.info;
    var n = mod.steg.length;
    var knapp = mod.knapp && APPKNAPPER[mod.knapp];

    var prikker = "";
    for (var i = 0; i < n; i++) {
      var s = i < tilstand.s ? "ferdig" : i === tilstand.s ? "aktiv" : "";
      prikker += '<span data-s="' + s + '"></span>';
    }

    var h = '<section class="veileder" aria-labelledby="modul-tittel">';

    // Case: merkelappen viser allerede tittelen, så h1 skjules visuelt og raden forstørres.
    // CASE-etiketten står da som overskrift i historieboksen i stedet for i toppraden.
    // R2-9: historieboksen vises bare på steg 1. Senere står CASE-etiketten i toppraden igjen.
    var visHistorie = tilstand.s === 0 && vis(mod.kortTekst);
    var caseIHistorie = knapp && visHistorie;
    h += '<div class="modul-topp' + (knapp ? " modul-topp--case" : "") + '"><div class="eyebrow-rad">';
    if (!caseIHistorie) h += '<span class="eyebrow"' + tb(mod.id + ".eyebrow", "Merkelapp") + ">" + esc(mod.eyebrow) + "</span>";
    if (knapp) h += '<span class="appmerke" style="--f:' + knapp.farge + '">' + esc(knapp.merke) + "</span>";
    // Case: tittelen er skjult (merkelappen viser den), men vises i redigeringsmodus
    h += '</div><h1 class="modul-tittel' + (knapp && !red() ? " sr" : "") + '" id="modul-tittel"' + tb(mod.id + ".tittel", "Tittel") + ">" + fmt(mod.tittel) + "</h1>";
    if (red()) h += redEkstraHtml("Tittel på kortet i hovedmenyen", mod.id + ".korttittel", "Tom: tittelen over brukes");
    h += "</div>";

    if (caseIHistorie) {
      h += '<div class="historie historie--case"><p class="historie-tittel"' + tb(mod.id + ".eyebrow") + ">" + esc(mod.eyebrow) + "</p>" +
        "<p" + tb(mod.id + ".korttekst", "Situasjonen") + ">" + fmt(mod.kortTekst) + "</p></div>";
    } else if (visHistorie) {
      h += '<div class="historie">' + ikon(mod.knapp ? "i-bok" : "i-info") + "<p" + tb(mod.id + ".korttekst", "Kort tekst øverst på side 1. Tom: vises ikke") + ">" + fmt(mod.kortTekst) + "</p></div>";
    }
    var sid = stegId();

    // Stegtelleren står øverst inne i stegkortet
    var teller = '<div class="stegteller"><span>Steg <strong>' + (tilstand.s + 1) + "</strong> av " + n + '</span><div class="stegprikker" aria-hidden="true">' + prikker + "</div></div>";

    if (st.utenKort) {
      // R2-8: case-boksen og radene til høyre sier hva som skal gjøres. Kortet har bare stegtelleren,
      // og tittelen står der for skjermleseren
      h += '<article class="stegkort stegkort--lav inn" id="steg" tabindex="-1" data-type="' + st.type + '" aria-labelledby="steg-tittel">' + teller;
      if (red()) {
        h += '<div class="red-ekstra" id="steg-tittel"><span class="red-ekstra-etikett">Overskrift, leses bare av skjermleseren på dette steget</span>' +
          "<p" + tb(sid + ".tittel", "Overskrift") + "></p></div>";
      } else {
        h += '<h2 class="sr" id="steg-tittel"' + tb(st.tittel ? sid + ".tittel" : sid + ".tekst") + ">" + fmt(st.tittel || st.tekst) + "</h2>";
      }
    } else if (st.type === "sporsmal") {
      h += '<article class="stegkort inn" id="steg" tabindex="-1" data-type="' + st.type + '" aria-labelledby="steg-tittel">' + teller;
      h += '<p class="stegtype">' + ikon(t.ikon) + esc(t.etikett) + "</p>";
      h += '<h2 class="stegtittel" id="steg-tittel"' + tb(sid + ".tekst", "Spørsmålet") + ">" + fmt(st.tekst) + "</h2>";
      h += red() ? sporsmalRedHtml(st, sid) : sporsmalHtml(st);
    } else {
      h += '<article class="stegkort inn" id="steg" tabindex="-1" data-type="' + st.type + '" aria-labelledby="steg-tittel">' + teller;
      // Infosteg har ingen typeetikett («Godt å vite»). Tittelen står alene
      if (st.type !== "info") h += '<p class="stegtype">' + ikon(t.ikon) + esc(t.etikett) + "</p>";
      // Uten tittel blir teksten overskrift. I redigeringsmodus står begge, så tittelen kan fylles inn
      if (st.tittel || red()) {
        h += '<h2 class="stegtittel" id="steg-tittel"' + tb(sid + ".tittel", "Overskrift. Tom: teksten under blir overskrift") + ">" + fmt(st.tittel) + "</h2>";
        if (vis(st.tekst)) h += '<p class="stegtekst"' + tb(sid + ".tekst", "Tekst") + ">" + fmt(st.tekst) + "</p>";
      } else {
        h += '<h2 class="stegtittel" id="steg-tittel"' + tb(sid + ".tekst") + ">" + fmt(st.tekst) + "</h2>";
      }
      if (red()) h += '<div class="punkter"' + tb(sid + ".punkter", "Punkter, ett per linje") + "></div>";
      else if (har(st.punkter)) h += '<ul class="punkter"' + tb(sid + ".punkter") + ">" + st.punkter.map(function (p) { return "<li>" + fmt(p) + "</li>"; }).join("") + "</ul>";
      if (vis(st.tips)) h += '<p class="tips">' + ikon("i-info") + "<span" + tb(sid + ".tips", "Tips") + ">" + fmt(st.tips) + "</span></p>";
    }
    h += "</article>";

    h += navradHtml(st);

    h += "</section>";
    return h;
  }

  function navradHtml(st) {
    var forste = tilstand.s === 0;
    var sist = erSisteSteg(tilstand.m, tilstand.s);
    var label, ikonId = "i-neste";
    // R2-11: kontrollspørsmål har «Fortsett», som virker så snart et svar er valgt
    var deaktivert = st.type === "sporsmal" && sisteSvar(tilstand.m, tilstand.s) == null && !red();

    if (sist && erSisteModul(tilstand.m)) {
      if (kursFullfort()) { label = "Til hovedmenyen"; ikonId = "i-hjem"; }
      else { label = "Fullfør kurset"; ikonId = "i-sjekk"; }
    } else if (sist) {
      label = modul().knapp ? "Fullfør casen" : "Fullfør modulen";
      ikonId = "i-sjekk";
    } else {
      label = { skann: "Skannet, neste", signer: "Signert, neste", registrer: "Ferdig, neste", instruks: "Ferdig, neste", mengde: "Ferdig, neste", valg: "Ferdig, neste", sporsmal: "Fortsett" }[st.type] || "Neste";
    }

    return '<div class="navrad">' +
      (forste
        ? '<button class="knapp knapp-sekundar" type="button" data-handling="meny">' + ikon("i-hjem") + "<span>Hovedmeny</span></button>"
        : '<button class="knapp knapp-sekundar" type="button" data-handling="forrige">' + ikon("i-forrige") + "<span>Tilbake</span></button>") +
      '<div class="navrad-hoyre">' +
      '<button class="knapp knapp-primar knapp-stor" type="button" id="knapp-neste" data-handling="neste"' + (deaktivert ? " disabled" : "") + "><span>" + esc(label) + "</span>" + ikon(ikonId) + "</button></div>" +
      "</div>";
  }

  // R2-11: bare det valgte alternativet merkes. Fasiten vises ikke etter et feil svar.
  function sporsmalHtml(st) {
    var valgt = sisteSvar(tilstand.m, tilstand.s);
    var h = '<fieldset class="svar-liste"><legend class="sr">Velg ett svar</legend>';
    st.alternativer.forEach(function (alt, i) {
      var res = svarResultat(st, i, valgt);
      h += '<label class="svar"' + (res ? ' data-resultat="' + res + '"' : "") + ">" +
        '<input type="radio" name="svar" value="' + i + '"' + (valgt === i ? " checked" : "") + ">" +
        '<span class="svar-markor" aria-hidden="true"></span><span>' + fmt(alt) + "</span>" +
        '<span class="svar-status">' + svarStatus(res) + "</span></label>";
    });
    h += "</fieldset>";
    // Statusfeltet står der fra start, så skjermleseren leser opp når tilbakemeldingen kommer
    return h + '<div class="tilbakemelding-rot" id="tilbakemelding" role="status">' + tilbakemeldingHtml(st, valgt) + "</div>";
  }

  // Redigeringsmodus: alternativene som tekstbokser (ikke radioknapper), riktig svar merket,
  // og forklaringen som deltakeren ser etter riktig svar
  function sporsmalRedHtml(st, sid) {
    var h = '<ol class="svar-liste red-svar">';
    st.alternativer.forEach(function (alt, i) {
      var riktig = i === st.fasitNr;
      h += '<li class="svar"' + (riktig ? ' data-resultat="riktig"' : "") + '><span class="svar-markor" aria-hidden="true"></span>' +
        "<span" + tb(sid + ".svar" + (i + 1), "Svaralternativ") + ">" + fmt(alt) + "</span>" +
        (riktig ? '<span class="svar-status">' + ikon("i-sjekk") + "Riktig svar</span>" : "") + "</li>";
    });
    h += "</ol>";
    return h + '<div class="tilbakemelding" data-resultat="riktig">' + ikon("i-sjekk") +
      '<div class="red-forklaring"><p><strong>Riktig.</strong> Forklaringen under vises etter riktig svar:</p>' +
      "<p" + tb(sid + ".forklaring", "Forklaring") + ">" + fmt(st.forklaring) + "</p></div></div>" +
      '<p class="red-hjelp">Ved feil svar står det «Ikke helt. Prøv et annet svar.» Hvilket svar som er riktig, endres i content/kurs.js.</p>';
  }

  function svarResultat(st, i, valgt) {
    return valgt !== i ? "" : i === st.fasitNr ? "riktig" : "feil";
  }

  function svarStatus(res) {
    return res === "riktig" ? ikon("i-sjekk") + "Riktig" : res === "feil" ? ikon("i-kryss") + "Ikke riktig" : "";
  }

  // Forklaringene i kurs.js røper fasiten, så de vises bare ved riktig svar
  function tilbakemeldingHtml(st, valgt) {
    if (valgt == null) return "";
    var ok = valgt === st.fasitNr;
    return '<div class="tilbakemelding" data-resultat="' + (ok ? "riktig" : "feil") + '">' + ikon(ok ? "i-sjekk" : "i-info") +
      "<p><strong>" + (ok ? "Riktig." : "Ikke helt.") + "</strong> " + (ok ? fmt(st.forklaring || "") : "Prøv et annet svar.") + "</p></div>";
  }

  /* ───────────── Skannesonen ───────────── */

  function soneHtml(mod, st) {
    var panel = velgPanel(st);
    var h = '<aside class="sone" aria-label="Skannesone"' + (panel.stille ? " data-stille" : "") + (panel.rekke ? " data-rekke" : "") + ">";
    if (panel.etikett) h += '<div class="sone-eyebrow"><span class="eyebrow">' + ikon(panel.ikon) + esc(panel.etikett) + "</span></div>";
    h += '<div class="sone-innhold inn">' + panel.html + "</div>";
    h += "</aside>";
    return h;
  }

  function velgPanel(st) {
    var p = st.panel, sid = stegId();
    if (st.type === "registrer") {
      return { etikett: "Gjør dette i appen", ikon: "i-trykk", rekke: true, html: rekkeHtml(st.rekke || [], sid) };
    }
    if (p && p.type === "fakta") return { etikett: "Til hjelp", ikon: "i-info", html: faktaHtml(p, sid + ".panel") };
    if (p && p.type === "idkort") return { etikett: "Kontroller ID-kortet", ikon: "i-kort", html: idkortHtml(p.idkort, { kunKort: true, tekst: p.tekst, tekstId: sid + ".panel.tekst" }) };

    if (st.type === "skann") return qrPanel(st);
    if (st.type === "signer") return { etikett: "Tæpp ID-kortet", ikon: "i-nfc", html: idkortHtml(st.idkort, { antall: st.antall || 1, forklar: st.forklar }) };
    if (st.type === "mengde") return { etikett: "Skriv inn i appen", ikon: "i-tall", html: mengdeHtml(st) };
    if (st.type === "valg") return { etikett: "Velg i appen", ikon: "i-bryter", html: valgHtml(st.valg) };
    if (st.meny) return { etikett: "Startmenyen i appen", ikon: "i-trykk", html: startmenyHtml(st.meny, st.type === "instruks") };
    if (st.skjerm) return { etikett: "Slik ser det ut i appen", ikon: "i-oye", html: plassholderHtml(st.skjerm) };
    // R2-8: kontrollspørsmål uten eget panel får en rolig flate, så kolonnene står stille
    if (st.type === "sporsmal") return { etikett: "Kontrollspørsmål", ikon: "i-sporsmal", stille: true, html: stilleHtml("i-sporsmal", "Velg ett svar.") };
    if (st.type === "obs") return { etikett: "Obs", ikon: "i-obs", stille: true, html: stilleHtml("i-obs", "Les dette før du går videre.") };
    // Steg uten noe å vise i panelet: tom, rolig flate, så kolonnene står stille
    return { etikett: "", stille: true, html: "" };
  }

  // QR-koden som knapp i utviklermodus (klikk = skannet), ellers som bilde.
  // rad: radnummer i et registrer-steg. Uten rad går klikket videre til neste steg.
  function qrFlateHtml(kodeId, rad) {
    var k = KODER[kodeId], navn = esc(k.navn);
    var ferdig = rad != null && skannet[rad];
    var format = k.format === "ean13" ? ' data-format="ean13"' : "";
    var flate = dev
      ? '<button class="qr-flate' + (ferdig ? " skannet" : "") + '"' + format + ' type="button" data-handling="skann"' + (rad != null ? ' data-rad="' + rad + '"' : "") + ' aria-label="Simuler skanning av ' + navn + '">'
      : '<div class="qr-flate"' + format + ' role="img" aria-label="' + kodeType(k) + " for " + navn + (k.dummy ? ", plassholder" : "") + '">';
    flate += kodeSvg(k) + '<span class="skannelinje"></span><span class="skannet-hake">' + ikon("i-sjekk") + "</span>";
    return flate + (dev ? "</button>" : "</div>");
  }

  // Under navnet: bare plassholderkoder får merkelapp. Testkodene fra Opplæringsmodus står uten,
  // og strekkoden har sifrene i selve koden. Pasienter får fødselsnummeret, så appen kan OCR-lese det
  function kodeMetaHtml(kodeId) {
    var k = KODER[kodeId];
    if (k.type === "pasient" && !k.dummy) return '<p class="fnr" aria-label="Fødselsnummer ' + esc(k.payload.split("").join(" ")) + '">' + esc(k.payload) + "</p>";
    if (!k.dummy) return "";
    return '<p class="qr-meta"><span class="kode-id">' + esc(kodeId) + '</span><span class="dummy" title="Plassholderkode. Appen kjenner den ikke igjen ennå.">DUMMY</span></p>';
  }

  function qrPanel(st) {
    var k = KODER[st.kode];
    if (!k) return { etikett: "Mangler kode", ikon: "i-obs", html: stilleHtml("i-obs", "Koden " + st.kode + " finnes ikke i koder.js.") };
    var html = '<div class="sokeramme">' + qrFlateHtml(st.kode) + "</div>" +
      '<div class="qr-etikett"><p class="qr-navn">' + esc(k.navn) + "</p>" + kodeMetaHtml(st.kode) + "</div>";
    if (dev) html += '<span class="dev-hint">' + ikon("i-verktoy") + "Klikk koden for å skanne</span>";
    return { etikett: "Skann med NarKontroll", ikon: "i-qr", html: html };
  }

  // Hele registreringen på én side: det deltakeren gjør i appen, i appens rekkefølge,
  // med QR-koden og mengden på raden der de trengs.
  // Rad: { tekst, kode?, mengde?, enhet?, merknad?, utenQr? }. utenQr: navn og fødselsnummer uten QR-kode
  function rekkeHtml(rekke, sid) {
    var h = '<ol class="rekke">' + rekke.map(function (r, i) {
      var k = r.kode && KODER[r.kode];
      var pid = sid + ".rad" + (i + 1);
      var medQr = k && !r.utenQr;
      var rad = '<li class="rekke-rad"' + (medQr ? " data-qr" : "") + '><span class="rekke-nr" aria-hidden="true">' + (i + 1) + "</span>" +
        '<div class="rekke-tekst"><p' + tb(pid + ".tekst", "Det deltakeren gjør i appen") + ">" + fmt(r.tekst) + "</p>";
      if (r.kode && !k) rad += '<p class="rekke-merknad">' + ikon("i-obs") + "Koden " + esc(r.kode) + " finnes ikke i koder.js.</p>";
      if (k) rad += '<p class="rekke-navn">' + esc(k.navn) + "</p>" + kodeMetaHtml(r.kode);
      if (r.mengde != null) {
        rad += '<p class="rekke-mengde"><span class="rekke-mengde-etikett">Mengde</span><b>' + esc(tall(r.mengde)) + "</b> " + fmt(r.enhet || "") + "</p>";
      }
      if (vis(r.merknad)) rad += '<p class="rekke-merknad"' + tb(pid + ".merknad", "Merknad") + ">" + fmt(r.merknad) + "</p>";
      rad += "</div>";
      if (medQr) rad += '<div class="rekke-qr">' + qrFlateHtml(r.kode, i) + "</div>";
      return rad + "</li>";
    }).join("") + "</ol>";
    if (dev && rekke.some(function (r) { return r.kode && !r.utenQr; })) h += '<span class="dev-hint">' + ikon("i-verktoy") + "Klikk en kode for å skanne</span>";
    return h;
  }

  // R2-13: tegningen av ID-kortet vises når kortet skal kontrolleres (kunKort) og første gang deltakeren
  // signerer (forklar). Senere står bare teksten, lenken og indikatorene for signaturene.
  function idkortHtml(kortId, opts) {
    var k = KODER[kortId] || { navn: "Deg", rolle: "" };
    var antall = opts.antall || 1;
    var visKort = opts.kunKort || opts.forklar;
    var kanKlikke = dev && !opts.kunKort;
    var tag = kanKlikke ? "button" : "div";
    var attr = kanKlikke
      ? ' type="button" data-handling="taepp" aria-label="Simuler at ID-kortet tæppes' + (antall > 1 ? ", " + (signerte + 1) + " av " + antall : "") + '"'
      : ' role="img" aria-label="ID-kort: ' + esc(k.navn) + '"';

    var h = '<div class="idkort-scene">';
    if (visKort) {
      h += "<" + tag + ' class="idkort"' + attr + ">" +
        '<span class="idkort-topp"><span>ID-kort</span>' + ikon("i-nfc") + "</span>" +
        '<span class="idkort-foto">' + ikon("i-person") + "</span>" +
        '<span class="idkort-navn">' + esc(k.navn) + "</span>" +
        '<span class="idkort-rolle">' + esc(k.rolle) + "</span></" + tag + ">";
    }

    if (opts.kunKort) {
      h += '<p class="sone-tekst"' + (opts.tekstId ? tb(opts.tekstId, "Tekst under ID-kortet") : "") + ">" +
        fmt(opts.tekst || (red() ? "" : "Sjekk at navn og bilde stemmer med personen foran deg.")) + "</p>";
    } else {
      // Hvor leseren sitter, forklares én gang (steget har forklar: true). Senere ligger det bak en lenke.
      var modellHtml = '<ul class="taepp-modeller">' +
        LESERE.map(function (m) {
          return '<li><span class="taepp-tlf" data-modell="' + m[0] + '" aria-hidden="true"><span class="taepp-kamera"></span></span>' +
            "<b>" + m[1] + "</b><span>" + m[2] + "</span></li>";
        }).join("") +
        '</ul><p class="taepp-merknad">Andre Android-telefoner: prøv midt på baksiden.</p>';
      var linje = "Tæpp kortet mot <strong>baksiden</strong> av telefonen" + (antall > 1 ? ", to ganger" : "");
      h += opts.forklar
        ? '<div class="taepp"><p class="taepp-tekst">' + linje + ". Hvor leseren sitter, varierer:</p>" + modellHtml + "</div>"
        : '<div class="taepp"><p class="taepp-tekst">' + linje + '.</p><details class="taepp-mer"><summary>Hvor sitter leseren?</summary>' + modellHtml + "</details></div>";
      // Uten kortet er indikatorene det eneste å klikke på i utviklermodus, så de vises også ved én signatur
      if (antall > 1 || !visKort) {
        h += '<div class="signaturer" aria-label="Signaturer">';
        for (var i = 0; i < antall; i++) {
          var ok = i < signerte;
          var navn = antall > 1 ? "Bruker " + (i + 1) : "Signatur";
          var innhold = ikon(ok ? "i-sjekk" : "i-nfc") + navn + (ok ? ", signert" : "");
          h += dev && !visKort && i === signerte
            ? '<button class="signatur" type="button" data-handling="taepp" aria-label="Simuler at ID-kortet tæppes for ' + navn.toLowerCase() + '">' + innhold + "</button>"
            : '<span class="signatur"' + (ok ? " data-signert" : "") + ">" + innhold + "</span>";
        }
        h += "</div>";
      }
      if (dev) h += '<span class="dev-hint">' + ikon("i-verktoy") + (visKort ? "Klikk kortet for å tæppe" : "Klikk " + (antall > 1 ? "Bruker " + (Math.min(signerte, antall - 1) + 1) : "Signatur") + " for å tæppe") + "</span>";
    }
    return h + "</div>";
  }

  function mengdeHtml(st) {
    return '<div class="mengde" role="img" aria-label="Mengde: ' + esc(tall(st.verdi)) + " " + esc(ren(st.enhet)) + '">' +
      '<span class="mengde-etikett">Mengde</span>' +
      '<span class="mengde-verdi"><b>' + esc(tall(st.verdi)) + "</b><span>" + fmt(st.enhet) + "</span></span></div>" +
      '<p class="sone-tekst">Desimaltall skrives med komma, for eksempel 1,5.</p>';
  }

  function valgHtml(v) {
    var h = '<div class="valgark" role="img" aria-label="Skjematisk: ' + esc(v.form === "bryter" ? v.etikett + " slått på" : "velg " + v.velg) + '">';
    if (v.form === "bryter") {
      h += '<div class="valgark-rad" data-valgt><span>' + esc(v.etikett) + '</span><span style="display:flex;align-items:center"><span class="bryter-tekst">PÅ</span><span class="bryter"></span></span></div>';
    } else {
      v.alternativer.forEach(function (a) {
        var valgt = a === v.velg;
        h += '<div class="valgark-rad"' + (valgt ? " data-valgt" : "") + "><span>" + esc(a) + "</span>" + (valgt ? ikon("i-sjekk") : "") + "</div>";
      });
    }
    h += "</div>";
    return h + '<p class="bildetekst"><span class="merkelapp">Skjematisk</span>Tekstene i appen kan avvike</p>';
  }

  function faktaHtml(p, pid) {
    return '<div class="fakta"><p class="fakta-tittel"' + tb(pid + ".tittel", "Overskrift") + ">" + esc(p.tittel || "") + "</p><dl>" +
      p.rader.map(function (r, i) {
        var rid = pid + ".rad" + (i + 1);
        return '<div class="fakta-rad"><dt' + tb(rid + ".etikett") + ">" + fmt(r[0]) + "</dt><dd" + tb(rid + ".verdi") + ">" + fmt(r[1]) + "</dd></div>";
      }).join("") +
      "</dl>" + (vis(p.merknad) ? '<p class="fakta-merknad"' + tb(pid + ".merknad", "Merknad") + ">" + fmt(p.merknad) + "</p>" : "") + "</div>";
  }

  function stilleHtml(ikonId, tekst) {
    return '<div class="slik-ikon" style="width:72px;height:72px;border-radius:24px">' + ikon(ikonId) + '</div><p class="sone-tekst">' + esc(tekst) + "</p>";
  }

  function plassholderHtml(id) {
    var s = SKJERMER[id] || { beskrivelse: "Ukjent skjerm" };
    var innhold = s.bilde
      ? '<img src="assets/skjermbilder/' + esc(s.bilde) + '" alt="' + esc(s.beskrivelse) + '">'
      : '<div class="plassholder">' + ikon("i-skjerm") + '<span class="plassholder-id">SKJERM ' + esc(id) + '</span><span class="plassholder-tekst">' + esc(s.beskrivelse) + "</span></div>";
    return '<div class="telefon"' + (s.bilde ? "" : ' role="img" aria-label="Plassholder for skjermbilde: ' + esc(s.beskrivelse) + '"') + '><div class="telefon-skjerm">' + innhold + "</div></div>" +
      (s.bilde ? "" : '<p class="bildetekst"><span class="merkelapp">Plassholder</span>Ekte skjermbilde kommer</p>');
  }

  var SM_IKON = {
    minus: "M5 12h14",
    pluss: "M12 5v14M5 12h14",
    skuff: "M3 13l3-8h12l3 8v6H3zM3 13h5l1 2h6l1-2h5",
    kors: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
    soppel: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
    retur: "M9 14l-4-4 4-4M5 10h10a4 4 0 0 1 0 8h-3",
    merke: "M12 3l2.4 1.8 3-.2.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3-.2L12 21l-2.4-1.8-3 .2-.9-2.9-2.4-1.8 1-2.8-1-2.8 2.4-1.8.9-2.9 3 .2zM8.5 12l2.5 2.5 4.5-5"
  };

  function startmenyHtml(meny, visPeker) {
    var fremhev = meny.skjulFremhev ? [] : (meny.fremhev || []);
    var badge = meny.badge || 0;
    var h = '<div class="startmeny"' + (fremhev.length ? " data-fokus" : "") + ">";
    h += '<div class="sm-topp"><div class="sm-bruker">Pålogget bruker:<strong>Opplæringsmodus</strong></div>' +
      '<div class="sm-logg"><svg aria-hidden="true"><use href="#nk-mark"/></svg>Logg av</div></div>';
    h += '<div class="sm-lager">Test Medisinrom (opplæring)</div><div class="sm-rutenett">';
    MENYREKKEFOLGE.forEach(function (id) {
      var k = APPKNAPPER[id];
      var fr = fremhev.indexOf(id) >= 0;
      var ik = k.ikon ? '<svg class="ikon" style="width:16px;height:16px" viewBox="0 0 24 24" aria-hidden="true"><path d="' + SM_IKON[k.ikon] + '"/></svg>' : "";
      var tekst = k.underForst ? "<small>" + k.under + "</small><b>" + k.navn + "</b>" : "<b>" + k.navn + "</b><small>" + k.under + "</small>";
      h += '<div class="sm-knapp sm-' + id + (k.hel ? " sm-hel" : "") + '"' + (fr ? " data-fremhev" : "") + ">" + ik + tekst +
        (id === "oversikt" && badge ? '<span class="sm-badge">' + badge + "</span>" : "") +
        (fr && visPeker ? '<span class="sm-peker">Trykk her</span>' : "") + "</div>";
    });
    h += '</div><div class="sm-bunn"><span>⚙︎</span><span>ⓘ 4.0</span></div></div>';

    var beskr = "Skjematisk startmeny for Test Medisinrom (opplæring).";
    if (fremhev.length) beskr += " Fremhevet: " + fremhev.map(function (id) { return APPKNAPPER[id].merke; }).join(" og ") + ".";
    if (badge) beskr += " " + APPKNAPPER.oversikt.navn + " viser et rødt varsel med tallet " + badge + ".";
    else if (meny.badge === 0) beskr += " " + APPKNAPPER.oversikt.navn + " har ikke noe varsel.";

    return '<div class="telefon" role="img" aria-label="' + esc(beskr) + '"><div class="telefon-skjerm">' + h + "</div></div>" +
      '<p class="bildetekst"><span class="merkelapp">Skjematisk</span>Bygget etter skjermbildet av appen</p>';
  }

  /* ───────────── Toppfeltet: hvor er jeg? ───────────── */

  function tegnPlassering() {
    var el = $("#plassering-tekst");
    // Valget Kort | Liste står i toppfeltet, og bare på hovedmenyen
    $("#topp-utforming").innerHTML = visning === "meny" ? utformingsvalgHtml() : "";
    if (visning === "meny") { el.innerHTML = ""; return; }
    var m = modul();
    el.innerHTML = '<span class="sr">Du er i </span><strong>' + esc(m.eyebrow) + "</strong> · " + esc(ren(m.tittel));
  }

  /* ───────────── Hovedmenyen ───────────── */

  // Hele menyen skal få plass på én skjerm uten å rulle, også på en 16"-bærbar (tilbakemelding H-04):
  // kort tittel og ingress, gruppene åpne under hverandre, lave kort og en smal fremdriftslinje nederst.
  function menyHtml() {
    if (menyUtforming === "liste") return menyListeHtml();
    var hm = KURS.hovedmeny || {};
    var h = '<section class="meny" aria-labelledby="meny-tittel">';

    h += menyHodeHtml();

    // R2-3: «Obligatoriske moduler» over del A–B og D, «Valgfrie moduler» over del C (nest sist).
    // Overskriften gjentas når gruppetypen skifter. Gruppene er h3 under dem
    var deler = hm.deler || {}, forrigeDel = null;
    grupper().forEach(function (g, gi) {
      var ferdige = g.moduler.filter(function (i) { return tilstand.ferdig[MODULER[i].id]; }).length;
      var del = g.valgfri ? "valgfri" : "obligatorisk";
      if (del !== forrigeDel && vis(deler[del])) h += '<h2 class="meny-del-tittel"' + tb("meny.del." + del, "Overskrift") + ">" + esc(deler[del]) + "</h2>";
      forrigeDel = del;
      h += '<section class="meny-gruppe" aria-labelledby="gruppe-' + gi + '">' +
        '<div class="gruppe-hode"><h3 class="gruppe-tittel" id="gruppe-' + gi + '"><span class="gruppe-nr" aria-hidden="true">' + esc(g.del || gi + 1) + "</span>" +
        (g.del ? '<span class="sr">Del ' + esc(g.del) + ": </span>" : "") + "<span" + tb(g.nokkel + ".tittel", "Navn på delen") + ">" + esc(g.tittel) + "</span></h3>" +
        (vis(g.tekst) ? '<p class="gruppe-ingress"' + tb(g.nokkel + ".tekst", "Kort tekst om delen") + ">" + esc(g.tekst) + "</p>" : "") +
        '<p class="gruppe-teller"' + (ferdige === g.moduler.length ? " data-ferdig" : "") + ">" + ferdige + " av " + g.moduler.length + '<span class="gruppe-teller-ord"> fullført</span></p></div>' +
        '<ol class="kortgrid">' + g.moduler.map(modulkortHtml).join("") + "</ol></section>";
    });

    return h + fremdriftHtml() + "</section>";
  }

  // Tittelen og ingressen under. Felles for begge utformingene. Valget av utforming står i toppfeltet
  function menyHodeHtml() {
    var hm = KURS.hovedmeny || {};
    var avsnitt = [].concat(hm.ingress || []);
    return '<div class="meny-hode"><div class="meny-tittelrad"><h1 class="meny-tittel" id="meny-tittel" tabindex="-1"' + tb("meny.tittel", "Tittel") + ">" + fmt(hm.tittel || KURS.tittel) + "</h1></div>" +
      (vis(avsnitt) ? '<div class="meny-ingress"' + tb("meny.ingress", "Ingress, ett avsnitt per linje") + ">" + avsnitt.map(function (p) { return "<p>" + fmt(p) + "</p>"; }).join("") + "</div>" : "") +
      (red() ? '<p class="red-hjelp">Titlene på kortene endrer du inne i hver modul (øverst på første side).</p>' : "") + "</div>";
  }

  function utformingsvalgHtml() {
    return '<div class="utformingsvalg" role="group" aria-label="Utforming av hovedmenyen">' +
      MENYUTFORMINGER.map(function (u) {
        return '<button class="utformingsvalg-knapp" type="button" data-handling="menyutforming" data-verdi="' + u[0] + '" aria-pressed="' + (menyUtforming === u[0]) + '">' +
          ikon(u[2]) + "<span>" + esc(u[1]) + "</span></button>";
      }).join("") + "</div>";
  }

  function byttMenyutforming(verdi) {
    if (verdi === menyUtforming) return;
    menyUtforming = verdi;
    try { localStorage.setItem("nk-menyutforming", verdi); } catch (e) { /* privat modus */ }
    tegn(false);
    var knapp = $('[data-handling="menyutforming"][data-verdi="' + verdi + '"]');
    if (knapp) knapp.focus();
    kunngjor(verdi === "liste" ? "Hovedmenyen vises som liste." : "Hovedmenyen vises som kort.");
  }

  // Overskriften i fremdriften: gratulasjon eller status
  function fremdriftTittel(ferdige, alle, neste) {
    if (nyligFerdig && modulIndeks(nyligFerdig) >= 0) {
      var nm = MODULER[modulIndeks(nyligFerdig)];
      return alle && !nm.valgfri ? "Gratulerer, kurset er fullført!" : "Bra! Du har fullført " + modulNavn(nm) + ".";
    }
    if (alle) return "Kurset er fullført";
    if (ferdige === 0 && neste === 0 && tilstand.sett[MODULER[0].id] == null) return "Klar til å begynne?";
    return "Din fremdrift";
  }


  // Smal linje nederst: gratulasjon eller status, fremdriften, hvor den lagres, og én knapp videre
  function fremdriftHtml() {
    var ferdige = antallFerdig(), n = OBLIGATORISKE.length, alle = ferdige === n;
    var neste = anbefaltNeste();
    var tittel = fremdriftTittel(ferdige, alle, neste);
    var meta = "<span><strong>" + ferdige + "</strong> av " + n + " moduler fullført", knapp = "";

    // R2-40: ingen poengsum i kurset. LMS-et får den fortsatt (lagre)
    if (!alle && neste >= 0) {
      var m = MODULER[neste], st = modulStatus(neste);
      var verb = st.kode === "pabegynt" ? "Fortsett" : ferdige === 0 && neste === 0 ? "Start kurset" : "Neste";
      knapp = '<button class="knapp knapp-primar" type="button" data-gaa="' + neste + '"><span>' + esc(verb === "Start kurset" ? verb : verb + ": " + modulNavn(m)) + "</span>" + ikon("i-neste") + "</button>";
    }

    meta += "</span>";

    var spor = "";
    OBLIGATORISKE.forEach(function (m) { spor += "<span" + (tilstand.ferdig[m.id] ? " data-ferdig" : "") + "></span>"; });

    return '<div class="meny-fremdrift"' + (alle ? " data-alle" : nyligFerdig ? " data-nylig" : "") + ">" +
      '<div class="fremdrift-tekst"><h2 id="meny-fremdrift-tittel" tabindex="-1">' + (nyligFerdig || alle ? ikon("i-sjekk") : "") + esc(tittel) + "</h2>" +
      "<p>" + meta + "</p></div>" +
      '<div class="fremdrift-spor" aria-hidden="true">' + spor + "</div>" +
      knapp + "</div>";
  }

  // Lavt kort: merkelapp og status øverst, tittelen under. Beskrivelsen (kortTekst) står inne i modulen.
  function modulkortHtml(i) {
    var m = MODULER[i], st = modulStatus(i);
    var anbefalt = i === anbefaltNeste();
    var id = "mk-" + i;
    // Anbefalt neste vises med rammen rundt kortet og knappen i fremdriftslinjen
    var merke = st.kode === "ferdig" ? ikon("i-sjekk")
      : '<span class="statusring" style="--p:' + Math.round(((tilstand.sett[m.id] + 1) / m.steg.length) * 100) + '%"></span>';
    var status = st.kode === "ikke" ? ""
      : '<span class="modulkort-status" data-status="' + st.kode + '" title="' + esc(st.tekst) + '" aria-hidden="true">' + merke + esc(st.kort) + "</span>";

    // Appfargen vises ikke på kortet (urolig med ni farger i rutenettet). Den står i casen og på QR-arket
    return '<li><button class="modulkort" type="button" data-gaa="' + i + '" data-status="' + st.kode + '"' +
      (anbefalt ? " data-anbefalt" : "") +
      ' aria-labelledby="' + id + "-e " + id + "-t " + id + '-s">' +
      '<span class="modulkort-topp"><span class="eyebrow" id="' + id + '-e">' + esc(m.eyebrow) + "</span>" +
      status + "</span>" +
      '<span class="modulkort-tittel" id="' + id + '-t">' + fmt(m.kortTittel || m.tittel) + "</span>" +
      '<span class="sr" id="' + id + '-s">. ' + esc(st.tekst) + (anbefalt ? ", anbefalt neste" : "") + ". " + esc(st.handling) + "</span>" +
      "</button></li>";
  }

  /* ───────────── Hovedmenyen som liste ───────────── */

  // Alternativ utforming: del A–D som lister i hvert sitt kort i samme rekkefølge som kortvisningen,
  // og fremdriften med knappen videre øverst til høyre. Ruller på lave skjermer.
  function menyListeHtml() {
    var deler = (KURS.hovedmeny || {}).deler || {};
    var grupperHtml = "", forrigeDel = null;
    grupper().forEach(function (g, gi) {
      // Overskriftene «Obligatoriske moduler» og «Valgfrie moduler» er bare for skjermleseren her
      var del = g.valgfri ? "valgfri" : "obligatorisk";
      if (del !== forrigeDel && deler[del]) grupperHtml += '<h2 class="sr">' + esc(deler[del]) + "</h2>";
      forrigeDel = del;
      grupperHtml += listegruppeHtml(g, gi);
    });
    // To spalter, så del A starter rett under ingressen og ikke venter på at fremdriftskortet slutter
    return '<section class="meny meny--liste" aria-labelledby="meny-tittel">' +
      '<div class="meny-spalte">' + menyHodeHtml() +
      '<div class="meny-kolonne">' + grupperHtml + "</div></div>" +
      '<div class="meny-spalte meny-spalte--side">' + fremdriftKortHtml() + "</div></section>";
  }

  // Kortet øverst til høyre: status, hvor mange obligatoriske som er fullført, og én knapp videre
  function fremdriftKortHtml() {
    var ferdige = antallFerdig(), n = OBLIGATORISKE.length, alle = ferdige === n;
    var neste = anbefaltNeste(), knapp = "";
    if (!alle && neste >= 0) {
      var verb = modulStatus(neste).kode === "pabegynt" ? "Fortsett der du slapp" : ferdige === 0 && neste === 0 ? "Start kurset" : "Neste";
      knapp = '<button class="knapp knapp-primar fremdrift-kort-knapp" type="button" data-gaa="' + neste + '">' +
        '<span><span class="fremdrift-kort-verb">' + esc(verb) + '</span><span class="fremdrift-kort-modul">' + esc(modulNavn(MODULER[neste])) + "</span></span>" +
        ikon("i-neste") + "</button>";
    }
    return '<div class="fremdrift-kort"' + (alle ? " data-alle" : nyligFerdig ? " data-nylig" : "") + ">" +
      '<div class="fremdrift-kort-topp"><h2 id="meny-fremdrift-tittel" tabindex="-1">' + (nyligFerdig || alle ? ikon("i-sjekk") : "") + esc(fremdriftTittel(ferdige, alle, neste)) + "</h2>" +
      '<p class="fremdrift-kort-tall"><strong>' + ferdige + "</strong> av " + n + " obligatoriske</p></div>" +
      '<div class="fremdrift-linje" aria-hidden="true"><span style="width:' + Math.round((ferdige / n) * 100) + '%"></span></div>' +
      knapp + "</div>";
  }

  function listegruppeHtml(g, gi) {
    var ferdige = g.moduler.filter(function (i) { return tilstand.ferdig[MODULER[i].id]; }).length;
    var nummerert = g.moduler.some(function (i) { return caseNr(MODULER[i]); });
    // listeTekst gjelder bare i listevisningen. Uten den brukes samme tekst som i kortvisningen
    var tekst = g.listeTekst || g.tekst;
    var tekstId = g.nokkel + (g.listeTekst ? ".listetekst" : ".tekst");
    return '<section class="listegruppe"' + (g.valgfri ? " data-valgfri" : "") + ' aria-labelledby="gruppe-' + gi + '">' +
      '<div class="listegruppe-hode"><span class="gruppe-nr" aria-hidden="true">' + esc(g.del || gi + 1) + "</span>" +
      '<h3 class="listegruppe-tittel" id="gruppe-' + gi + '">' + (g.del ? '<span class="sr">Del ' + esc(g.del) + ": </span>" : "") + "<span" + tb(g.nokkel + ".tittel", "Navn på delen") + ">" + esc(g.tittel) + "</span></h3>" +
      (g.valgfri ? "" : '<p class="gruppe-teller"' + (ferdige === g.moduler.length ? " data-ferdig" : "") + ">" + ferdige + " av " + g.moduler.length + " fullført</p>") +
      (vis(tekst) ? '<p class="listegruppe-ingress"' + tb(tekstId, "Kort tekst om delen") + ">" + esc(tekst) + "</p>" : "") + "</div>" +
      '<ol class="modulliste"' + (nummerert ? " data-nummerert" : "") + ">" + g.moduler.map(modulradHtml).join("") + "</ol></section>";
  }

  // «Case 5» → "5". Casene får nummeret i en egen kolonne i listen
  function caseNr(m) {
    var treff = /^Case (\d+)$/.exec(m.eyebrow || "");
    return treff ? treff[1] : "";
  }

  // Tittelen i listen: casene og del D med bare tittelen, de andre med merkelappen foran («Gode råd: skanning …»)
  function radTittel(m) {
    if (m.kortTittel) return m.kortTittel;
    if (caseNr(m) || m.valgfri) return m.tittel;
    var t = m.tittel;
    if (/^[A-ZÆØÅ][a-zæøå]/.test(t)) t = t.charAt(0).toLowerCase() + t.slice(1);
    return m.eyebrow + ": " + t;
  }

  // Én rad: statusmerke, nummer (casene), tittel og status til høyre. Anbefalt neste er fremhevet med «Fortsett» eller «Start».
  // Del D har ingen statusmerke, men en pil til høyre.
  function modulradHtml(i) {
    var m = MODULER[i], st = modulStatus(i), nr = caseNr(m);
    var anbefalt = i === anbefaltNeste();
    var id = "mr-" + i;

    var merke = "";
    if (!m.valgfri) {
      merke = st.kode === "pabegynt"
        ? '<span class="modulrad-merke" data-status="pabegynt" style="--p:' + Math.round(((tilstand.sett[m.id] + 1) / m.steg.length) * 100) + '%" aria-hidden="true"></span>'
        : '<span class="modulrad-merke" data-status="' + st.kode + '" aria-hidden="true">' + (st.kode === "ferdig" ? ikon("i-sjekk") : "") + "</span>";
    }

    var hoyre = "";
    if (st.kode === "ferdig") hoyre += '<span class="modulrad-status" data-status="ferdig">Fullført</span>';
    else if (st.kode === "pabegynt") hoyre += '<span class="modulrad-status">' + (tilstand.sett[m.id] + 1) + " av " + m.steg.length + " steg</span>";
    if (anbefalt) hoyre += '<span class="modulrad-pille">' + (st.kode === "pabegynt" ? "Fortsett" : "Start") + "</span>";
    if (m.valgfri) hoyre += ikon("i-hoyre", "modulrad-pil");

    return '<li><button class="modulrad" type="button" data-gaa="' + i + '" data-status="' + st.kode + '"' + (anbefalt ? " data-anbefalt" : "") +
      ' aria-labelledby="' + id + "-t " + id + '-s">' + merke +
      (nr ? '<span class="modulrad-nr" aria-hidden="true">' + esc(nr) + "</span>" : "") +
      '<span class="modulrad-tittel" id="' + id + '-t">' + (nr ? '<span class="sr">Case ' + esc(nr) + ": </span>" : "") + fmt(radTittel(m)) + "</span>" +
      '<span class="modulrad-hoyre" aria-hidden="true">' + hoyre + "</span>" +
      '<span class="sr" id="' + id + '-s">. ' + esc(st.tekst) + (anbefalt ? ", anbefalt neste" : "") + ". " + esc(st.handling) + "</span>" +
      "</button></li>";
  }

  function apneModul(i) {
    var id = MODULER[i].id;
    var s = 0;
    if (!tilstand.ferdig[id] && tilstand.sett[id] != null) s = tilstand.sett[id];
    gaTil(i, s);
  }

  /* ───────────── QR-ark for utskrift ───────────── */

  function koderIModul(m) {
    var sett = {}, liste = [];
    function legg(kode) {
      if (kode && !sett[kode] && KODER[kode]) { sett[kode] = true; liste.push(kode); }
    }
    m.steg.forEach(function (s) {
      if (s.type === "skann") legg(s.kode);
      if (s.type === "registrer") (s.rekke || []).forEach(function (r) { if (!r.utenQr) legg(r.kode); });
    });
    return liste;
  }

  function apneQrArk() {
    var denne = visning === "modul" ? koderIModul(modul()).length : 0;
    var alle = MODULER.filter(function (m) { return koderIModul(m).length; }).length;
    var radDenne = $('#qrark-skjema input[value="denne"]');
    radDenne.disabled = denne === 0;
    radDenne.checked = denne > 0;
    $('#qrark-skjema input[value="alle"]').checked = denne === 0;
    $("#qrark-denne").textContent = denne ? denne + (denne === 1 ? " kode" : " koder") : visning === "meny" ? "Åpne en modul først" : "Ingen koder i denne modulen";
    $("#qrark-alle").textContent = alle + " ark";
    $("#dlg-qrark").showModal();
  }

  // Et ark per modul, satt opp som en tegneserie: situasjonen øverst, så hvert steg i sin egen rute,
  // med QR-koden i ruta der den skal skannes. Laget for dem som gjør kurset sammen rundt ett ark.
  function skrivUt(omfang) {
    var moduler = omfang === "alle" ? MODULER : [modul()];
    $("#utskrift").innerHTML = moduler.filter(function (m) { return koderIModul(m).length; }).map(arkHtml).join("");
    $("#dlg-qrark").close();
    setTimeout(function () { window.print(); }, 50);
  }

  function arkHtml(m) {
    var nr = 0, fasit = [], deler = [];
    var knapp = m.knapp && APPKNAPPER[m.knapp];

    m.steg.forEach(function (st) {
      if (st.type === "registrer") {
        deler.push({ html: '<div class="ark-del"><h2>' + fmt(st.tittel || st.tekst) + "</h2>" + (st.tittel && st.tekst ? "<p>" + fmt(st.tekst) + "</p>" : "") +
          arkPunkter(st.punkter) + (st.tips ? '<p class="ark-tips">' + fmt(st.tips) + "</p>" : "") + "</div>" });
        (st.rekke || []).forEach(function (r) {
          var k = r.kode && KODER[r.kode];
          deler.push({ nr: ++nr, bilde: ruteBilde(r), innhold:
            (k ? '<p class="rute-navn">' + esc(k.navn) + (k.dummy ? " <span>" + esc(r.kode) + " · DUMMY</span>" : "") + "</p>" +
              (k.type === "pasient" && !k.dummy ? '<p class="fnr">' + esc(k.payload) + "</p>" : "") : "") +
            (r.mengde != null ? '<p class="rute-mengde">Mengde <b>' + esc(tall(r.mengde)) + "</b> " + fmt(r.enhet || "") + "</p>" : "") +
            '<p class="rute-tekst">' + fmt(r.tekst) + "</p>" + (r.merknad ? '<p class="rute-merknad">' + fmt(r.merknad) + "</p>" : "") });
        });
      } else if (st.type === "sporsmal") {
        fasit.push("Steg " + (++nr) + ": " + fmt(st.alternativer[st.fasitNr]) + ".");
        deler.push({ nr: nr, etikett: "Snakk sammen", type: st.type, innhold:
          '<p class="rute-tekst"><strong>' + fmt(st.tekst) + "</strong></p>" +
          '<ul class="rute-svar">' + st.alternativer.map(function (a) { return "<li>" + fmt(a) + "</li>"; }).join("") + "</ul>" });
      } else {
        var signer = st.type === "signer";
        var p = st.panel && st.panel.type === "fakta" ? st.panel : null;
        deler.push({ nr: ++nr, etikett: (STEGTYPER[st.type] || STEGTYPER.info).etikett, type: st.type, bredde: p ? 2 : 1,
          bilde: signer ? kortTegning(st.antall || 1) : "", innhold:
          (st.tittel ? "<h3>" + fmt(st.tittel) + "</h3>" : "") + (st.tekst ? '<p class="rute-tekst">' + fmt(st.tekst) + "</p>" : "") + arkPunkter(st.punkter) +
          (signer && st.forklar ? '<p class="rute-merknad">Leseren sitter: ' + LESERE.map(function (l) { return l[1] + " " + l[2].toLowerCase(); }).join(". ") + ".</p>" : "") +
          (p ? '<dl class="rute-fakta">' + p.rader.map(function (r) { return "<div><dt>" + fmt(r[0]) + "</dt><dd>" + fmt(r[1]) + "</dd></div>"; }).join("") + "</dl>" : "") +
          (st.tips ? '<p class="ark-tips">' + fmt(st.tips) + "</p>" : "") +
          (st.panel && st.panel.type === "idkort" && st.panel.tekst ? '<p class="ark-tips">' + fmt(st.panel.tekst) + "</p>" : "") });
      }
    });

    // Rutene står tre i bredden. Den siste ruta i en ufullstendig rad strekkes ut, så raden ikke får hull
    var pos = 0, forrige = null;
    function fyll() { if (pos && forrige) forrige.bredde += 3 - pos; pos = 0; }
    deler.forEach(function (d) {
      if (!d.nr) { fyll(); forrige = null; return; }
      d.bredde = d.bredde || 1;
      if (pos + d.bredde > 3) fyll();
      pos = (pos + d.bredde) % 3;
      forrige = d;
    });
    fyll();

    // Hver del får sitt eget rutenett, med overskriften som egen blokk foran. Da kan utskriften
    // skifte side mellom radene, og overskriften blir stående sammen med første rad
    var serie = "", apen = false;
    deler.forEach(function (d) {
      if (!d.nr) { serie += (apen ? "</div>" : "") + d.html; apen = false; return; }
      if (!apen) { serie += '<div class="ark-rutenett">'; apen = true; }
      serie += ruteHtml(d);
    });
    if (apen) serie += "</div>";

    return '<section class="ark-side"' + (knapp ? ' style="--f:' + knapp.farge + '"' : "") + ">" +
      '<header class="ark-hode"><div><p class="eyebrow">NarKontroll opplæring · Case-ark</p>' +
      "<h1>" + esc(m.eyebrow + ": " + ren(m.tittel)) + "</h1></div>" +
      '<svg style="width:14mm;height:14mm" aria-hidden="true"><use href="#nk-mark"/></svg></header>' +
      // R2-7: M0 har ingen situasjon (kortTekst)
      (m.kortTekst ? '<div class="ark-situasjon">' + (knapp ? appknappHtml(m.knapp) : "") +
        '<div><p class="ark-etikett">Situasjon</p><p>' + fmt(m.kortTekst) + "</p></div></div>" : "") +
      '<p class="ark-slik">' + (m.kortTekst ? "Les situasjonen høyt. " : "") + 'Én gjør stegene i appen og skanner kodene rett fra arket, de andre følger med. Bytt på hvem som skanner.' +
      "<span>Versjon " + esc(KURS.versjon) + ". Kodene er testkoder og virker bare i Opplæringsmodus. Koder merket DUMMY er plassholdere som appen ikke kjenner igjen ennå. Skriv ut i 100 % størrelse (ikke «tilpass til side») for riktig kodestørrelse.</span></p>" +
      serie + (fasit.length ? '<p class="ark-fasit"><b>Fasit</b> ' + fasit.join(" ") + "</p>" : "") + "</section>";
  }

  // Rute: { nr, etikett?, type?, bilde?, innhold, bredde }. En bred rute har bildet til venstre for teksten
  function ruteHtml(d) {
    return '<div class="rute" data-bredde="' + d.bredde + '"' + (d.type ? ' data-type="' + d.type + '"' : "") + ">" +
      '<p class="rute-nr"><b>Steg ' + d.nr + "</b>" + (d.etikett ? "<span>" + esc(d.etikett) + "</span>" : "") + "</p>" +
      '<div class="rute-kropp">' + (d.bilde ? '<div class="rute-bilde">' + d.bilde + "</div>" : "") + '<div class="rute-innhold">' + d.innhold + "</div></div></div>";
  }

  function arkPunkter(punkter) {
    return har(punkter) ? '<ul class="ark-punkter">' + punkter.map(function (p) { return "<li>" + fmt(p) + "</li>"; }).join("") + "</ul>" : "";
  }

  // Tegningen i ruta: QR-koden, appknappen som skal trykkes, ID-kortet, eller en telefon med et ikon for handlingen
  function ruteBilde(r) {
    var k = r.kode && KODER[r.kode];
    if (k && !r.utenQr) return '<div class="rute-qr">' + kodeSvg(k) + "</div>";
    if (/tæpp/i.test(r.tekst)) return kortTegning(1);
    var trykk = /Trykk på \*\*([^*]+)\*\*/.exec(r.tekst);
    var knapp = trykk && MENYREKKEFOLGE.filter(function (id) { var m = APPKNAPPER[id].merke; return m === trykk[1] || m.split(" ")[0] === trykk[1]; })[0];
    if (knapp) return '<div class="rute-tlf">' + appknappHtml(knapp) + "</div>";
    var ikonId = /Tell/.test(r.tekst) ? "i-tall" : /Velg|Slå på/.test(r.tekst) ? "i-bryter" : /Se |oppsummering|fanen/.test(r.tekst) ? "i-oye" : "i-trykk";
    return '<div class="rute-tlf">' + ikon(ikonId) + "</div>";
  }

  function appknappHtml(id) {
    var k = APPKNAPPER[id];
    return '<span class="ark-appknapp" style="--f:' + k.farge + '"' + (id === "kontroll" ? " data-lys" : "") + (k.navn.length > 20 ? " data-lang" : "") + "><b>" + k.navn + "</b><small>" + k.under.replace(/<br>/g, " · ") + "</small></span>";
  }

  function kortTegning(antall) {
    var h = "";
    for (var i = 0; i < antall; i++) {
      h += '<span class="ark-kort">' + ikon("i-kort") + ikon("i-nfc") + (antall > 1 ? "<small>Bruker " + (i + 1) + "</small>" : "") + "</span>";
    }
    return '<div class="ark-kortrad">' + h + "</div>";
  }

  /* ───────────── Utviklermodus ───────────── */

  function settDev(pa) {
    dev = pa;
    try { sessionStorage.setItem("nk-dev", pa ? "1" : "0"); } catch (e) { /* ignorer */ }
    if (!pa) $("#dev-rot").innerHTML = "";
    tegn(false);
  }

  function tegnDev() {
    var mod = modul();
    var suspend = SCORM.get("cmi.suspend_data") || "";
    var avklares = samleAvklares();
    var h = '<aside class="dev" aria-label="Utviklerpanel"' + (devLukket ? " data-lukket" : "") + ">" +
      '<div class="dev-topp">' + ikon("i-verktoy") + "<b>UTVIKLERMODUS</b>" +
      '<button class="knapp-ikon" type="button" data-dev="lukk" aria-expanded="' + !devLukket + '" aria-label="' + (devLukket ? "Vis" : "Skjul") + ' utviklerpanelet">' + ikon(devLukket ? "i-liste" : "i-lukk") + "</button></div>" +
      '<div class="dev-innhold">' +
      '<label>Modul<select id="dev-modul">' + MODULER.map(function (m, i) {
        return '<option value="' + i + '"' + (i === tilstand.m ? " selected" : "") + ">" + esc(m.nr + " · " + m.eyebrow + ": " + ren(m.tittel)) + "</option>";
      }).join("") + "</select></label>" +
      '<label>Steg<select id="dev-steg">' + mod.steg.map(function (s, i) {
        return '<option value="' + i + '"' + (i === tilstand.s ? " selected" : "") + ">" + (i + 1) + " · " + esc(s.type + ": " + ren(s.tittel || s.tekst).slice(0, 48)) + "</option>";
      }).join("") + "</select></label>" +
      '<div class="dev-rad"><button class="dev-knapp" type="button" data-dev="nullstill">Nullstill fremdrift</button>' +
      '<button class="dev-knapp" type="button" data-dev="fullfor-obl">Merk A, B og D fullført</button>' +
      '<button class="dev-knapp" type="button" data-dev="fullfor">Merk alle fullført</button></div>' +
      '<div class="dev-rad"><button class="dev-knapp" type="button" data-dev="skjermer">Skjermbilder (' + Object.keys(SKJERMER).length + ")</button>" +
      '<button class="dev-knapp" type="button" data-dev="avklares">AVKLARES (' + avklares.length + ")</button>" +
      '<button class="dev-knapp" type="button" data-dev="koder">Koder (' + Object.keys(KODER).length + ")</button></div>" +
      '<p class="dev-info">SCORM <code>' + SCORM.modus + "</code> · status <code>" + esc(SCORM.get("cmi.core.lesson_status")) + "</code> · score <code>" + esc(SCORM.get("cmi.core.score.raw") || "–") +
      "</code> · suspend_data <code>" + suspend.length + "</code>/4096</p>" +
      '<p class="dev-info">Klikk QR-koden = skannet. Klikk ID-kortet eller Bruker 1/2 = tæppet. <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> slår av.</p>' +
      "</div></aside>";
    $("#dev-rot").innerHTML = h;
  }

  function samleAvklares() {
    var funn = [];
    var re = /\[AVKLARES:\s*([^\]]*)\]/g, t;
    function sok(verdi, sted) {
      if (typeof verdi === "string") {
        re.lastIndex = 0;
        while ((t = re.exec(verdi))) funn.push({ tekst: t[1], sted: sted });
      } else if (verdi && typeof verdi === "object") {
        Object.keys(verdi).forEach(function (k) { sok(verdi[k], sted); });
      }
    }
    MODULER.forEach(function (m) {
      // Del D har samme eyebrow («Valgfri») på alle kortene, så tittelen skiller dem
      var navn = m.valgfri ? ren(m.tittel) : m.eyebrow;
      sok(m.kortTekst, navn + ", kort");
      m.steg.forEach(function (s, i) { sok(s, navn + ", steg " + (i + 1)); });
    });
    Object.keys(KODER).forEach(function (id) { sok(KODER[id], "koder.js: " + id); });
    return funn;
  }

  function visRegister(hva) {
    var tittel, rader, hode;
    if (hva === "skjermer") {
      var bruk = {};
      MODULER.forEach(function (m, mi) {
        m.steg.forEach(function (s, si) {
          if (s.skjerm) (bruk[s.skjerm] = bruk[s.skjerm] || []).push('<a href="#' + m.id + "/" + (si + 1) + '" data-lukk>' + esc(m.eyebrow) + " · " + (si + 1) + "</a>");
        });
      });
      tittel = "Skjermbilder som må tas";
      hode = ["ID", "Beskrivelse", "Brukt i", "Status"];
      rader = Object.keys(SKJERMER).map(function (id) {
        var s = SKJERMER[id];
        return ["<code>" + esc(id) + "</code>", esc(s.beskrivelse), (bruk[id] || ['<span class="register-tom">Ikke brukt</span>']).join("<br>"), s.bilde ? "Bilde" : "Plassholder"];
      });
    } else if (hva === "avklares") {
      tittel = "Må avklares";
      hode = ["Hva", "Hvor"];
      rader = samleAvklares().map(function (a) { return [esc(a.tekst), esc(a.sted)]; });
    } else {
      tittel = "Koderegister (koder.js)";
      hode = ["ID", "Navn", "Kode", "Start medisinrom / underlager"];
      rader = Object.keys(KODER).map(function (id) {
        var k = KODER[id], s = k.start;
        return ["<code>" + esc(id) + "</code>", esc(k.navn) + (k.ab ? " <span class=\"register-tom\">(" + esc(k.ab) + ")</span>" : ""),
          k.payload ? esc(kodeType(k)) + "<br><code>" + esc(k.payload) + "</code>" + (k.dummy ? ' <span class="register-tom">DUMMY</span>' : "") : '<span class="register-tom">NFC, ingen kode</span>',
          s ? esc(tall(s.medisinrom != null ? s.medisinrom : "–") + " / " + tall(s.underlager != null ? s.underlager : "–") + " " + k.enhet) : ""];
      });
    }
    var dlg = $("#dlg-register");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "dlg-register";
      dlg.className = "ark";
      dlg.style.width = "min(860px, calc(100vw - 32px))";
      dlg.setAttribute("aria-labelledby", "dlg-register-tittel");
      document.body.appendChild(dlg);
    }
    dlg.innerHTML = '<div class="ark-topp"><h2 id="dlg-register-tittel">' + esc(tittel) + '</h2><button class="knapp-ikon" type="button" data-lukk aria-label="Lukk">' + ikon("i-lukk") + "</button></div>" +
      '<div class="register"><table><thead><tr>' + hode.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rader.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") +
      "</tbody></table></div>";
    dlg.showModal();
  }

  /* ───────────── Hendelser ───────────── */

  function simulerSkann(knapp) {
    if (venter) return;
    // I et registrer-steg merkes bare raden. Deltakeren går videre med «Ferdig, neste».
    if (knapp.hasAttribute("data-rad")) {
      skannet[knapp.getAttribute("data-rad")] = true;
      knapp.classList.add("skannet");
      kunngjor("Skannet.");
      return;
    }
    venter = true;
    knapp.classList.add("skannet");
    var reduser = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    kunngjor("Skannet.");
    setTimeout(function () { venter = false; neste(); }, reduser ? 250 : 900);
  }

  function simulerTaepp() {
    if (venter) return;
    var st = steg();
    var antall = st.antall || 1;
    signerte = Math.min(antall, signerte + 1);
    if (signerte < antall) {
      tegn(false);
      kunngjor("Bruker " + signerte + " har signert. Tæpp igjen for bruker " + (signerte + 1) + ".");
      var kort = $('.sone [data-handling="taepp"]');
      if (kort) kort.focus();
      return;
    }
    tegn(false);
    venter = true;
    kunngjor(antall > 1 ? "Begge har signert." : "Signert.");
    setTimeout(function () { venter = false; neste(); }, 600);
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-handling],[data-gaa],[data-dev],[data-lukk]");
    if (!el) return;

    if (el.hasAttribute("data-lukk")) {
      var d = el.closest("dialog");
      if (d) d.close();
      return;
    }
    if (el.hasAttribute("data-gaa")) {
      var dlg = el.closest("dialog");
      if (dlg) dlg.close();
      apneModul(+el.getAttribute("data-gaa"));
      return;
    }
    if (el.hasAttribute("data-dev")) {
      var hva = el.getAttribute("data-dev");
      if (hva === "lukk") {
        devLukket = !devLukket;
        try { sessionStorage.setItem("nk-dev-lukket", devLukket ? "1" : "0"); } catch (e2) { /* ignorer */ }
        tegnDev();
        $('[data-dev="lukk"]').focus();
      }
      else if (hva === "nullstill") {
        if (!confirm("Nullstille all fremdrift og alle svar?")) return;
        tilstand = nyTilstand();
        if (SCORM.modus === "lokal") SCORM.nullstillLokalt();
        SCORM.set("cmi.core.lesson_status", "incomplete");
        visMeny();
      } else if (hva === "fullfor" || hva === "fullfor-obl") {
        (hva === "fullfor" ? MODULER : OBLIGATORISKE).forEach(function (m) { tilstand.ferdig[m.id] = true; tilstand.sett[m.id] = m.steg.length - 1; });
        lagre();
        tegn(false);
      } else visRegister(hva);
      return;
    }

    var h = el.getAttribute("data-handling");
    if (h === "neste") neste();
    else if (h === "forrige") forrige();
    else if (h === "skann") simulerSkann(el);
    else if (h === "taepp") simulerTaepp();
    else if (h === "qrark") apneQrArk();
    else if (h === "meny") visMeny();
    else if (h === "menyutforming") byttMenyutforming(el.getAttribute("data-verdi"));
  });

  document.addEventListener("change", function (e) {
    if (e.target.name === "svar") {
      velgSvar(+e.target.value);
    } else if (e.target.id === "dev-modul") {
      gaTil(+e.target.value, 0, { fokus: false });
    } else if (e.target.id === "dev-steg") {
      gaTil(tilstand.m, +e.target.value, { fokus: false });
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.altKey && e.shiftKey && (e.key === "D" || e.key === "d")) {
      e.preventDefault();
      settDev(!dev);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector("dialog[open]")) return;
    var t = e.target;
    if (t.closest && t.closest("input, select, textarea, [contenteditable], .dev")) return;
    if (visning !== "modul") return;
    if (e.key === "ArrowRight") {
      var k = $("#knapp-neste");
      if (k && !k.disabled) { e.preventDefault(); neste(); }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      forrige();
    }
  });

  window.addEventListener("hashchange", function () {
    var mal = lesAdresse();
    if (!mal) return;
    if (mal.meny) { if (visning !== "meny") visMeny(); }
    else if (visning !== "modul" || mal.m !== tilstand.m || mal.s !== tilstand.s) gaTil(mal.m, mal.s);
  });

  $("#knapp-qrark").addEventListener("click", apneQrArk);
  $("#qrark-skjema").addEventListener("submit", function (e) {
    e.preventDefault();
    skrivUt(new FormData(e.target).get("omfang"));
  });
  window.addEventListener("afterprint", function () { $("#utskrift").innerHTML = ""; });

  // Klikk på bakgrunnen lukker dialoger
  Array.prototype.forEach.call(document.querySelectorAll("dialog"), function (d) {
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  });
  document.addEventListener("click", function (e) {
    if (e.target.id === "dlg-register") e.target.close();
  });

  function lesAdresse() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!h) return null;
    if (h === "meny") return { meny: true };
    var deler = h.split("/");
    var mi = modulIndeks(deler[0]);
    if (mi < 0) return null;
    var s = Math.max(1, parseInt(deler[1], 10) || 1) - 1;
    return { m: mi, s: Math.min(s, MODULER[mi].steg.length - 1) };
  }

  /* ───────────── Introfilm ───────────── */

  // Spilles over hovedmenyen når kurset åpnes. Etterpå kommer deltakeren rett til hovedmenyen.
  // Filmen er uten lyd, så nettleseren tillater autoavspilling. Står den siste rammen litt før den
  // tones ut. «Hopp over», Esc eller klikk utenfor filmen lukker med en gang.
  // Står filmen stille i 3 s, lukkes den. Det skjer når den ikke starter (blokkert autoavspilling,
  // treg lasting), og når den henger på første bilde, slik den gjorde i Arbeidsflate (tilbakemelding H-01).
  function visIntro() {
    var dlg = $("#dlg-intro");
    var film = $(".intro-film", dlg);
    var ferdig = false;
    var sist = 0, stille = 0;

    function lukk() {
      if (ferdig) return;
      ferdig = true;
      if (dlg.open) dlg.close();
    }

    var vakt = setInterval(function () {
      if (ferdig || film.ended) return;
      if (film.currentTime > sist + 0.1) { sist = film.currentTime; stille = 0; }
      else if (++stille >= 3) lukk();
    }, 1000);

    dlg.addEventListener("close", function () {
      ferdig = true;
      clearInterval(vakt);
      film.pause();
      dlg.removeAttribute("data-ut");
      tegn(true); // flytter fokus til hovedmenyen og leser den opp
    }, { once: true });

    film.addEventListener("ended", function () {
      setTimeout(function () {
        if (ferdig) return;
        dlg.setAttribute("data-ut", "");
        setTimeout(lukk, 450);
      }, 700);
    });
    film.addEventListener("error", lukk);

    dlg.showModal();
    var p = film.play();
    if (p && p.catch) p.catch(lukk);
  }

  /* ───────────── Oppstart ───────────── */

  SCORM.start();
  hent();

  // Tekstene fra Google Sheets (redigeringsversjonen) eller tekster-data.js (SCORM-pakken) legges inn i KURS
  // før kurset tegnes. Redigeringen tegner siden på nytt når tekstene er hentet og når modusen skiftes
  RED.start({
    register: lagTekstregister(),
    tegn: function () { tegn(false); },
    side: function () { return visning === "meny" ? "meny" : modul().id + "/" + (tilstand.s + 1); }
  });

  var sok = new URLSearchParams(location.search);
  var lagretDev = null;
  try { lagretDev = sessionStorage.getItem("nk-dev"); } catch (e) { /* ignorer */ }
  dev = sok.get("dev") === "1" || (sok.get("dev") !== "0" && lagretDev === "1");
  try { devLukket = sessionStorage.getItem("nk-dev-lukket") !== "0"; } catch (e) { /* ignorer */ }
  if (sok.get("dev") === "0") { try { sessionStorage.setItem("nk-dev", "0"); } catch (e) { /* ignorer */ } }
  try { if (localStorage.getItem("nk-menyutforming") === "liste") menyUtforming = "liste"; } catch (e) { /* ignorer */ }

  // Kurset åpner alltid i hovedmenyen, med «Fortsett» til der deltakeren slapp.
  // Adressen (#modul/steg) blir liggende ved omlasting, så den følges bare i utviklermodus.
  var mal = dev ? lesAdresse() : null;
  if (mal && !mal.meny) gaTil(mal.m, mal.s, { fokus: false });
  else visMeny({ fokus: false });

  // Introfilmen vises ikke i utviklermodus (med mindre ?intro=1), og ?intro=0 hopper over den.
  // Den vises også når Windows har slått av animasjoner (redusert bevegelse). Det er vanlig på
  // jobb-PC-er og i Arbeidsflate, og fagekspertene vil ha filmen der (H-01). Den er kort, uten blink,
  // og kan hoppes over.
  // Fagekspertene som redigerer, slipper filmen hver gang siden lastes
  if (sok.get("intro") === "1" || (!dev && sok.get("intro") !== "0" && !RED.husketRedigering())) visIntro();
})();
