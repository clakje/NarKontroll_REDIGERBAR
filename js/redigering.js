/*
 * redigering.js — fagekspertene redigerer tekstene i kurset, og endringene lagres i Google Sheets.
 * Se REDIGERING_INSTRUKS.md.
 *
 * Hver tekst i content/kurs.js har en tekst-id, for eksempel «case-1.2.tekst» (modul, stegnummer, felt).
 * app.js lager registeret over tekstene (lagTekstregister) og setter data-tekst="<tekst-id>" på elementet
 * som viser teksten. I redigeringsmodus blir hvert slikt element en tekstboks (Quill).
 *
 * Tekstene lagres i samme format som i kurs.js: **fet**, og én linje per punkt, avsnitt eller linjeskift.
 * Visningen går gjennom fmt() i app.js som før, så arket kan ikke legge inn HTML i kurset.
 *
 * Typer (fra registeret):
 *   linje    tekst med fet skrift. Enter gir linjeskift (\n i kurs.js, <br> i kurset)
 *   ren      én linje uten formatering (vises med esc() i app.js: merkelapper, gruppenavn)
 *   liste    ett punkt per linje (punkter)
 *   avsnitt  ett avsnitt per linje (ingressen i hovedmenyen)
 *
 * To moduser, styrt av js/tekster-data.js:
 *   TEKSTER_DATA = null     Redigeringsversjonen (GitHub Pages). Tekstene hentes fra Google Sheets når
 *                           siden lastes. Panelet nede til høyre veksler mellom lesemodus og
 *                           redigeringsmodus, og «Lagre endringer» sender de endrede tekstene til arket.
 *   TEKSTER_DATA = { … }    SCORM-pakken, laget av scripts/pakk-scorm.py. Tekstene er bakt inn,
 *                           kurset kontakter ikke Google, og det finnes ingen redigering.
 */
(function () {
  "use strict";

  // Nettapp-URL-en fra Apps Script (Implementer → Administrer implementeringer). Se REDIGERING_INSTRUKS.md.
  // Tom: redigeringen kan prøves, men ingenting lagres.
  var APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwZC5U047CGq_wyTCCAfZp8oXYqQcRMuMUoonpnbS-2mBbhhxCihIApM6NqcvzMRWqM/exec";

  var TIDSAVBRUDD_MS = 20000;
  var SKJUL_MAKS_MS = 3000;   // så lenge standardtekstene skjules mens arket svarer
  var SKRIPT_URL = document.currentScript.src.replace(/[^/]*$/, "");
  var INNBAKT = window.TEKSTER_DATA && typeof window.TEKSTER_DATA === "object" ? window.TEKSTER_DATA : null;

  var LAGER_NAVN = "nk-tekster.navn";
  var LAGER_MODUS = "nk-tekster.modus";

  function lesLokalt(nokkel) {
    try { return localStorage.getItem(nokkel); } catch (e) { return null; }
  }
  function skrivLokalt(nokkel, verdi) {
    try {
      if (verdi == null) localStorage.removeItem(nokkel);
      else localStorage.setItem(nokkel, verdi);
    } catch (e) { /* privat vindu o.l. */ }
  }

  function esc(t) {
    return String(t == null ? "" : t)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // =========================================================================
  // Tekstene: registeret fra app.js og verdiene i kurs.js
  // =========================================================================
  var reg = {};          // tekst-id → { type, hent(), sett(verdi) }
  var opts = null;       // { register, tegn(), side() } fra app.js
  var standard = {};     // tekst-id → teksten i kurs.js (til «Opprinnelig tekst» i historikken)
  var lagret = {};       // tekst-id → teksten slik den sist ble hentet fra eller lagret i arket
  var info = {};         // tekst-id → { innhold, navn, tidspunkt } fra arket

  // Verdien i kurs.js som tekst: lister og avsnitt får én linje per element
  function lesModell(id) {
    var v = reg[id].hent();
    if (Array.isArray(v)) return v.join("\n");
    return String(v == null ? "" : v);
  }

  function skrivModell(id, tekst) {
    var r = reg[id];
    tekst = String(tekst == null ? "" : tekst).replace(/\r/g, "");
    var linjer = tekst.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    if (r.type === "ren") r.sett(linjer.join(" "));
    else if (r.type === "linje") r.sett(linjer.join("\n"));
    else r.sett(linjer);
  }

  function endret(id) { return lesModell(id) !== lagret[id]; }
  function endrede() { return Object.keys(reg).filter(endret); }

  function brukData(data) {
    var ukjente = [];
    Object.keys(data).forEach(function (id) {
      if (!reg[id]) { ukjente.push(id); return; }
      var post = data[id];
      var innhold = post && typeof post === "object" ? post.innhold : post;
      if (post && typeof post === "object") info[id] = post;
      skrivModell(id, innhold);
      lagret[id] = lesModell(id);
    });
    // Teksten finnes ikke lenger i kurs.js (steget er flyttet eller slettet). Den står fortsatt i arket
    if (ukjente.length) console.warn("Tekster i arket som kurset ikke har:", ukjente.join(", "));
  }

  // =========================================================================
  // Quill-innhold ↔ tekst med **fet**
  // =========================================================================
  function tilDelta(tekst) {
    var ops = [];
    String(tekst || "").split("\n").forEach(function (linje, i) {
      if (i) ops.push({ insert: "\n" });
      var re = /\*\*(.+?)\*\*/g, sist = 0, t;
      while ((t = re.exec(linje))) {
        if (t.index > sist) ops.push({ insert: linje.slice(sist, t.index) });
        ops.push({ insert: t[1], attributes: { bold: true } });
        sist = re.lastIndex;
      }
      if (sist < linje.length) ops.push({ insert: linje.slice(sist) });
    });
    ops.push({ insert: "\n" });
    return ops;
  }

  function fraDelta(innhold, type) {
    var linjer = [[]];
    (innhold.ops || []).forEach(function (op) {
      if (typeof op.insert !== "string") return;
      var fet = !!(op.attributes && op.attributes.bold) && type !== "ren";
      op.insert.split("\n").forEach(function (del, i) {
        if (i) linjer.push([]);
        if (del) linjer[linjer.length - 1].push({ t: del, fet: fet });
      });
    });
    var ut = linjer.map(function (biter) {
      var samlet = [];
      biter.forEach(function (b) {
        var forrige = samlet[samlet.length - 1];
        if (forrige && forrige.fet === b.fet) forrige.t += b.t;
        else samlet.push({ t: b.t, fet: b.fet });
      });
      var s = "";
      samlet.forEach(function (b) {
        if (!b.fet || !b.t.trim()) { s += b.t; return; }
        // Mellomrom står utenfor stjernene, ellers tolkes ikke **fet** riktig
        var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(b.t);
        s += m[1] + "**" + m[2] + "**" + m[3];
      });
      return s.replace(/[ \t ]+/g, " ").trim();
    }).filter(function (l) { return l !== ""; });
    return type === "ren" ? ut.join(" ") : ut.join("\n");
  }

  // Til historikken: samme formatering som i kurset
  function visHtml(type, tekst) {
    var linjer = String(tekst || "").split("\n").filter(Boolean).map(function (l) {
      return esc(l).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    });
    if (!linjer.length) return "<em>(tom)</em>";
    if (type === "liste") return "<ul>" + linjer.map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul>";
    return linjer.map(function (l) { return "<p>" + l + "</p>"; }).join("");
  }

  // =========================================================================
  // Kontakt med Google Sheets (apps-script/Code.gs)
  // =========================================================================
  function hentJson(url, valg) {
    var kontroll = new AbortController();
    var tidtaker = setTimeout(function () { kontroll.abort(); }, TIDSAVBRUDD_MS);
    return fetch(url, Object.assign({ signal: kontroll.signal }, valg || {}))
      .then(function (svar) {
        if (!svar.ok) throw new Error("HTTP " + svar.status);
        return svar.json();
      })
      .then(function (json) {
        if (!json || !json.success) throw new Error((json && json.error) || "Ukjent svar fra Google Sheets");
        return json;
      })
      .catch(function (e) {
        if (e.name === "AbortError") throw new Error("Google Sheets svarte ikke");
        throw e;
      })
      .finally(function () { clearTimeout(tidtaker); });
  }

  var GAMMEL_KODE = "Apps Script kjører en eldre versjon av Code.gs. Publiser apps-script/Code.gs som ny versjon " +
    "(se REDIGERING_INSTRUKS.md, steg 1)";

  function hentTekster() {
    return hentJson(APPS_SCRIPT_URL + "?t=" + Date.now()).then(function (json) {
      var data = json.data || {};
      var gyldig = Object.keys(data).every(function (id) { return data[id] && typeof data[id] === "object" && "innhold" in data[id]; });
      if (!gyldig) throw new Error(GAMMEL_KODE);
      return data;
    });
  }

  function hentHistorikk(id) {
    return hentJson(APPS_SCRIPT_URL + "?historikk=" + encodeURIComponent(id) + "&t=" + Date.now())
      .then(function (json) { return json.data || []; });
  }

  function sendEndringer(navn, endringer) {
    // text/plain gir en «enkel» forespørsel uten CORS-forhåndssjekk, som Apps Script ikke støtter
    return hentJson(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ navn: navn, side: opts.side ? opts.side() : "", endringer: endringer })
    }).then(function (json) {
      if (typeof json.lagret !== "number") throw new Error(GAMMEL_KODE);
      return json;
    });
  }

  // =========================================================================
  // Tekstboksene (Quill)
  // =========================================================================
  var quillLaster = null;

  function lastQuill() {
    if (window.Quill) return Promise.resolve();
    if (quillLaster) return quillLaster;
    quillLaster = new Promise(function (ok, feil) {
      var css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = SKRIPT_URL + "vendor/quill.snow.css";
      document.head.insertBefore(css, document.head.querySelector('link[href$="redigering.css"]'));

      var skript = document.createElement("script");
      skript.src = SKRIPT_URL + "vendor/quill.js";
      skript.onload = function () { ok(); };
      skript.onerror = function () { quillLaster = null; feil(new Error("Fant ikke js/vendor/quill.js")); };
      document.head.appendChild(skript);
    });
    return quillLaster;
  }

  var editorer = {};   // tekst-id → { el, quill } for boksene på siden som vises nå
  var aktivId = null;

  function lagEditor(el, id) {
    var type = reg[id].type;
    el.innerHTML = "";
    el.classList.add("tekstboks-redigerer");
    el.setAttribute("data-tekst-type", type);

    var holder = document.createElement("div");
    el.appendChild(holder);

    // «ren» er alltid én linje. I «linje» gir Enter linjeskift
    var bindinger = { tab: false };   // Tab flytter fokus i stedet for å sette inn tabulator
    if (type === "ren") bindinger.enter = { key: "Enter", shiftKey: null, handler: function () { return false; } };

    var quill = new window.Quill(holder, {
      theme: "snow",
      placeholder: el.getAttribute("data-tekst-tom") || "Tom – klikk for å skrive",
      formats: type === "ren" ? [] : ["bold"],
      modules: {
        toolbar: type === "ren" ? false : [["bold"], ["clean"]],
        keyboard: { bindings: bindinger }
      }
    });

    // Verktøylinjen under teksten, så teksten man klikker i ikke flytter seg
    var verktoy = quill.getModule("toolbar");
    if (verktoy) {
      el.appendChild(verktoy.container);
      var fet = verktoy.container.querySelector(".ql-bold");
      var rens = verktoy.container.querySelector(".ql-clean");
      if (fet) fet.title = "Fet (Ctrl+B)";
      if (rens) rens.title = "Fjern formatering";
    }

    quill.setContents(tilDelta(lesModell(id)), "silent");
    quill.history.clear();
    editorer[id] = { el: el, quill: quill };

    quill.on("text-change", function () {
      skrivModell(id, fraDelta(quill.getContents(), type));
      planleggStatus();
    });
    quill.on("selection-change", function (omrade) { if (omrade) settAktiv(id); });
  }

  function settAktiv(id) {
    if (aktivId === id) return;
    if (aktivId && editorer[aktivId]) editorer[aktivId].el.classList.remove("aktiv");
    aktivId = id;
    if (id && editorer[id]) editorer[id].el.classList.add("aktiv");
    if (ui) {
      ui.historikk.disabled = !id;
      ui.valgt.textContent = id ? "Valgt tekst: " + id : "";
    }
  }

  // app.js kaller denne hver gang en side er tegnet. Elementene er nye, så boksene lages på nytt
  function tegnet(rot) {
    editorer = {};
    aktivId = null;
    if (ui) { ui.historikk.disabled = true; ui.valgt.textContent = ""; }
    if (!redigerer || !window.Quill || !rot) return;
    Array.prototype.forEach.call(rot.querySelectorAll("[data-tekst]"), function (el) {
      var id = el.getAttribute("data-tekst");
      // Samme tekst to steder på siden: bare den første blir tekstboks
      if (!reg[id] || editorer[id]) return;
      lagEditor(el, id);
    });
  }

  // =========================================================================
  // Panelet: bryter, navn, lagre, historikk og status
  // =========================================================================
  var ui = null;
  var redigerer = false;
  var hentet = false;        // tekstene er hentet fra arket
  var ikkeOppsatt = false;   // APPS_SCRIPT_URL er tom: redigering kan prøves, men ikke lagres
  var statusTidtaker = null;

  function lagPanel() {
    var panel = document.createElement("div");
    panel.className = "red-panel";
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "Redigering av tekster");
    panel.innerHTML =
      '<div class="red-rad">' +
      '  <span class="red-bryter-etikett" aria-hidden="true">Lesemodus</span>' +
      '  <label class="red-bryter">' +
      '    <input type="checkbox" role="switch" class="red-bryter-input" aria-label="Redigeringsmodus">' +
      '    <span class="red-bryter-spor" aria-hidden="true"></span>' +
      "  </label>" +
      '  <span class="red-bryter-etikett" aria-hidden="true">Redigeringsmodus</span>' +
      "</div>" +
      '<div class="red-verktoy">' +
      '  <label class="red-navn"><span>Ditt navn</span><input type="text" autocomplete="name" maxlength="100" placeholder="Fornavn Etternavn"></label>' +
      '  <p class="red-valgt" aria-live="polite"></p>' +
      '  <div class="red-knapper">' +
      '    <button type="button" class="red-knapp red-historikk" disabled title="Tidligere versjoner av teksten du sist klikket i">Historikk</button>' +
      '    <button type="button" class="red-knapp red-lagre" title="Ctrl+S">Lagre endringer</button>' +
      "  </div>" +
      "</div>" +
      '<div class="red-status" role="status" aria-live="polite"></div>';
    document.body.appendChild(panel);
    document.documentElement.classList.add("har-red-panel");

    ui = {
      panel: panel,
      bryter: panel.querySelector(".red-bryter-input"),
      navn: panel.querySelector(".red-navn input"),
      lagre: panel.querySelector(".red-lagre"),
      historikk: panel.querySelector(".red-historikk"),
      valgt: panel.querySelector(".red-valgt"),
      status: panel.querySelector(".red-status")
    };
    ui.navn.value = lesLokalt(LAGER_NAVN) || "";
    ui.navn.addEventListener("change", function () { skrivLokalt(LAGER_NAVN, ui.navn.value.trim() || null); });
    ui.bryter.addEventListener("change", function () { if (ui.bryter.checked) startRedigering(); else stoppRedigering(); });
    ui.lagre.addEventListener("click", lagre);
    ui.historikk.addEventListener("click", function () { if (aktivId) visHistorikk(aktivId); });
  }

  function visStatus(tekst, type) {
    clearTimeout(statusTidtaker);
    ui.status.textContent = tekst || "";
    ui.status.className = "red-status" + (type ? " status-" + type : "");
  }

  // Antall ulagrede tekster, oppdatert litt etter hvert tastetrykk
  function planleggStatus() {
    clearTimeout(statusTidtaker);
    statusTidtaker = setTimeout(oppdaterStatus, 250);
  }

  function oppdaterStatus() {
    if (!redigerer) return;
    var n = endrede().length;
    if (n) visStatus(n === 1 ? "1 tekst er ikke lagret." : n + " tekster er ikke lagret.", "ulagret");
    else if (!/status-(ok|advarsel|feil)/.test(ui.status.className)) visStatus("Ingen ulagrede endringer.");
  }

  function startRedigering() {
    if (!hentet && !ikkeOppsatt) {
      ui.bryter.checked = false;
      visStatus("Tekstene er ikke hentet fra Google Sheets, så redigering er slått av. Last siden på nytt for å prøve igjen.", "feil");
      return;
    }
    ui.bryter.disabled = true;
    lastQuill().then(function () {
      redigerer = true;
      document.documentElement.classList.add("redigeringsmodus");
      ui.bryter.disabled = false;
      skrivLokalt(LAGER_MODUS, "rediger");
      opts.tegn();   // app.js tegner siden med tekstboksene og kaller tegnet()
      if (ikkeOppsatt) {
        visStatus("Google Sheets er ikke koblet til ennå (APPS_SCRIPT_URL i js/redigering.js). Du kan prøve redigeringen, men ingenting blir lagret.", "advarsel");
      } else {
        visStatus("Klikk i en tekst for å endre den. Endringene blir med når du blar i kurset. Trykk «Lagre endringer» før du lukker siden.");
        oppdaterStatus();
      }
    }).catch(function (e) {
      ui.bryter.checked = false;
      ui.bryter.disabled = false;
      visStatus("Kunne ikke starte redigeringsverktøyet: " + e.message, "feil");
    });
  }

  function stoppRedigering() {
    var n = endrede().length;
    if (n && !ikkeOppsatt) {
      var lagreNa = window.confirm(
        (n === 1 ? "Du har 1 tekst som ikke er lagret." : "Du har " + n + " tekster som ikke er lagret.") +
        "\n\nOK: lagre og gå til lesemodus.\nAvbryt: fortsett å redigere.");
      if (!lagreNa) { ui.bryter.checked = true; return; }
      lagre().then(function (ok) {
        if (ok) avsluttRedigering();
        else ui.bryter.checked = true;
      });
      return;
    }
    avsluttRedigering();
  }

  function avsluttRedigering() {
    redigerer = false;
    document.documentElement.classList.remove("redigeringsmodus");
    skrivLokalt(LAGER_MODUS, null);
    opts.tegn();
    if (!/status-(ok|advarsel)/.test(ui.status.className) || ikkeOppsatt) visStatus("");
  }

  function klokkeslett(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d)) return "";
    return d.toLocaleString("nb-NO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  var lagrer = false;
  function lagre() {
    if (lagrer) return Promise.resolve(false);
    var liste = endrede();
    if (!liste.length) {
      visStatus("Ingen endringer å lagre.");
      return Promise.resolve(true);
    }
    if (ikkeOppsatt) {
      visStatus("Kan ikke lagre: Google Sheets er ikke koblet til ennå (APPS_SCRIPT_URL i js/redigering.js).", "feil");
      return Promise.resolve(false);
    }
    var navn = ui.navn.value.trim();
    if (!navn) {
      visStatus("Skriv inn navnet ditt før du lagrer. Navnet står i loggen sammen med endringen.", "feil");
      ui.navn.focus();
      return Promise.resolve(false);
    }
    skrivLokalt(LAGER_NAVN, navn);
    var endringer = liste.map(function (id) {
      return { id: id, innhold: lesModell(id), grunnlag: info[id] ? info[id].tidspunkt : null };
    });

    lagrer = true;
    ui.lagre.disabled = true;
    visStatus("Lagrer …");
    return sendEndringer(navn, endringer).then(function (svar) {
      endringer.forEach(function (en) {
        lagret[en.id] = en.innhold;
        info[en.id] = (svar.data && svar.data[en.id]) || { innhold: en.innhold, navn: navn, tidspunkt: null };
      });
      var konflikter = svar.konflikter || [];
      if (konflikter.length) {
        var hvem = konflikter.map(function (k) { return k.navn + " (" + klokkeslett(k.tidspunkt) + ")"; }).join(", ");
        visStatus("Lagret. Merk: " + hvem + " lagret også endringer i " +
          (konflikter.length === 1 ? "samme tekst" : "de samme tekstene") +
          " mens du redigerte. Din versjon gjelder nå. Den andre versjonen finner du under «Historikk».", "advarsel");
      } else {
        visStatus((liste.length === 1 ? "1 tekst" : liste.length + " tekster") + " lagret kl. " +
          new Date().toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" }) + ".", "ok");
      }
      return true;
    }).catch(function (e) {
      visStatus("Kunne ikke lagre (" + e.message + "). Endringene er IKKE lagret. Prøv igjen.", "feil");
      return false;
    }).finally(function () {
      lagrer = false;
      ui.lagre.disabled = false;
    });
  }

  // ------------------------------------------------------------ Historikk
  function visHistorikk(id) {
    var type = reg[id].type;
    var tilbake = document.activeElement;
    var overlay = document.createElement("div");
    overlay.className = "red-historikk-overlay";
    overlay.innerHTML =
      '<div class="red-historikk-dialog" role="dialog" aria-modal="true" aria-labelledby="redHistorikkTittel">' +
      '  <div class="red-historikk-topp">' +
      '    <h2 id="redHistorikkTittel">Tidligere versjoner</h2>' +
      '    <button type="button" class="red-knapp red-lukk" aria-label="Lukk">✕</button>' +
      "  </div>" +
      '  <p class="red-historikk-id"></p>' +
      '  <div class="red-historikk-liste"><p>Henter versjoner …</p></div>' +
      "</div>";
    document.body.appendChild(overlay);
    overlay.querySelector(".red-historikk-id").textContent = "Tekst-id: " + id;
    var liste = overlay.querySelector(".red-historikk-liste");

    function lukk() {
      overlay.remove();
      document.removeEventListener("keydown", vedTast, true);
      if (editorer[id]) editorer[id].quill.focus();
      else if (tilbake && tilbake.focus) tilbake.focus();
    }
    function vedTast(e) {
      if (e.key === "Escape") { e.stopPropagation(); lukk(); }
    }
    overlay.querySelector(".red-lukk").addEventListener("click", lukk);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) lukk(); });
    document.addEventListener("keydown", vedTast, true);
    overlay.querySelector(".red-lukk").focus();

    function versjon(tittel, tekst) {
      var rad = document.createElement("div");
      rad.className = "red-versjon";
      var topp = document.createElement("div");
      topp.className = "red-versjon-topp";
      var t = document.createElement("span");
      t.textContent = tittel;
      var knapp = document.createElement("button");
      knapp.type = "button";
      knapp.className = "red-knapp";
      knapp.textContent = "Bruk denne";
      knapp.addEventListener("click", function () {
        skrivModell(id, tekst);
        if (editorer[id]) editorer[id].quill.setContents(tilDelta(lesModell(id)), "silent");
        lukk();
        planleggStatus();
        visStatus("Versjonen er lagt inn i tekstboksen. Trykk «Lagre endringer» for å ta den i bruk.", "ulagret");
      });
      topp.appendChild(t);
      topp.appendChild(knapp);
      var innhold = document.createElement("div");
      innhold.className = "red-versjon-innhold";
      innhold.innerHTML = visHtml(type, tekst);
      rad.appendChild(topp);
      rad.appendChild(innhold);
      return rad;
    }

    var hent = ikkeOppsatt ? Promise.resolve([]) : hentHistorikk(id);
    hent.then(function (versjoner) {
      liste.innerHTML = "";
      versjoner.forEach(function (v, i) {
        liste.appendChild(versjon(klokkeslett(v.tidspunkt) + " – " + v.navn + (i === 0 ? " (gjeldende)" : ""), v.innhold));
      });
      if (!versjoner.length) {
        var p = document.createElement("p");
        p.textContent = "Teksten er ikke endret i arket ennå.";
        liste.appendChild(p);
      }
      liste.appendChild(versjon("Opprinnelig tekst i kurset", standard[id]));
    }).catch(function (e) {
      liste.innerHTML = "";
      var p = document.createElement("p");
      p.textContent = "Kunne ikke hente versjonene (" + e.message + ").";
      liste.appendChild(p);
      liste.appendChild(versjon("Opprinnelig tekst i kurset", standard[id]));
    });
  }

  // =========================================================================
  // Oppstart (kalles av app.js før kurset tegnes første gang)
  // =========================================================================
  function ferdigLastet() {
    document.documentElement.classList.remove("tekster-laster");
  }

  function start(o) {
    opts = o;
    reg = o.register || {};
    Object.keys(reg).forEach(function (id) {
      standard[id] = lesModell(id);
      lagret[id] = standard[id];
    });

    // SCORM-pakken: tekstene er bakt inn, ingen kontakt med Google og ingen redigering
    if (INNBAKT) {
      brukData(INNBAKT);
      return;
    }

    lagPanel();

    window.addEventListener("beforeunload", function (e) {
      if (!ikkeOppsatt && endrede().length) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
    document.addEventListener("keydown", function (e) {
      if (redigerer && (e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        lagre();
      }
    });

    if (!APPS_SCRIPT_URL) {
      ikkeOppsatt = true;
      if (lesLokalt(LAGER_MODUS) === "rediger") { ui.bryter.checked = true; startRedigering(); }
      return;
    }

    // Standardtekstene skjules kort, så de ikke blinker forbi før tekstene fra arket er på plass
    document.documentElement.classList.add("tekster-laster");
    var skjul = setTimeout(ferdigLastet, SKJUL_MAKS_MS);
    ui.bryter.disabled = true;
    visStatus("Henter tekster …");

    hentTekster().then(function (data) {
      hentet = true;
      brukData(data);
      clearTimeout(skjul);
      opts.tegn();
      ferdigLastet();
      ui.bryter.disabled = false;
      visStatus("");
      if (lesLokalt(LAGER_MODUS) === "rediger") {
        ui.bryter.checked = true;
        startRedigering();
      }
    }).catch(function (e) {
      clearTimeout(skjul);
      ferdigLastet();
      ui.bryter.disabled = false;
      visStatus("Fikk ikke hentet tekstene fra Google Sheets (" + e.message + "). Du ser kursets opprinnelige tekst, " +
        "og redigering er slått av. Last siden på nytt for å prøve igjen.", "feil");
    });
  }

  window.NK_REDIGERING = {
    start: start,
    tegnet: tegnet,
    redigerer: function () { return redigerer; },
    // Redigeringsmodus var på sist: app.js hopper da over introfilmen
    husketRedigering: function () { return !INNBAKT && lesLokalt(LAGER_MODUS) === "rediger"; }
  };
})();
