# Redigerbare tekster: oppsett og bruk

Kurset finnes i to versjoner:

| Versjon | Hvor | Tekstene |
|---|---|---|
| **Redigeringsversjonen** (denne mappen) | GitHub Pages | Hentes fra Google Sheets hver gang siden lastes. Alle som har lenken, kan redigere og lagre. |
| **SCORM-pakken** | Sykehusets LMS | Bakt inn av `scripts/pakk-scorm.py`. Ingen redigering og ingen kontakt med Google. |

Google Sheets er både database og logg. Hver lagring legger til én rad per tekst som ble endret
(tidspunkt, navn, side, tekst-id og innhold). Ingenting overskrives, så alle tidligere versjoner kan
hentes fram igjen.

Tekstene står i arket i samme format som i `content/kurs.js`: `**fet**` gir fet skrift, punktlister
har ett punkt per linje, og vanlige tekster kan ha linjeskift (ny linje i cellen). Tekster som ingen har
endret, står ikke i arket. Da gjelder teksten i `kurs.js`.

> **V6 (23.12.2026):** Alle endringene fra første redigeringsrunde er skrevet inn i `content/kurs.js`.
> Den gamle fanen heter nå **Tekster før V6** og er bare arkiv. Kurset leser den ikke, og tekst-id-ene
> der gjelder den gamle rekkefølgen. Fanen **Tekster** startet tom for V6. Kopi av den gamle fanen:
> `Endringer/tekster-ark-for-V6-2026-12-23.json`.

---

## Steg 1: Koble regnearket til kurset (én gang)

1. Åpne regnearket i Google Sheets.
2. Velg **Utvidelser → Apps Script**.
3. Slett koden som står i `Code.gs`, og lim inn alt fra [apps-script/Code.gs](apps-script/Code.gs).
4. Trykk **Lagre** (Ctrl+S).
5. Trykk **Implementer → Ny implementering**.
   1. Trykk tannhjulet ved «Velg type», og velg **Nettapp**.
   2. **Kjør som**: Meg. **Hvem har tilgang**: Alle.
   3. Trykk **Implementer**.
6. Google ber om tillatelser første gang. Trykk **Gi tilgang** og velg kontoen din. Trykk så
   **Avansert** → **Gå til … (usikker)** → **Tillat**. Advarselen vises fordi skriptet er ditt eget og
   ikke gjennomgått av Google.
7. Kopier **nettapp-URL-en** (slutter på `/exec`).
8. Lim den inn i `APPS_SCRIPT_URL` øverst i [js/redigering.js](js/redigering.js):
   ```js
   var APPS_SCRIPT_URL = "https://script.google.com/macros/s/…/exec";
   ```
9. Test: åpne nettapp-URL-en i nettleseren. Du skal se `{"success":true,"data":{}}`.

Skriptet lager selv fanen **Tekster** første gang noen lagrer. Andre faner i arket blir ikke rørt.

> **Endrer du Code.gs senere?** Publiser med **samme** URL: **Implementer → Administrer
> implementeringer** → blyanten → **Ny versjon** → **Implementer**. Velger du «Ny implementering»,
> får du en ny URL som må limes inn i `js/redigering.js`.

---

## Steg 2: Publiser redigeringsversjonen på GitHub Pages

1. Push prosjektet til GitHub (repoet `NarKontroll_REDIGERBAR`).
2. Gå til **Settings → Pages** i repoet. Under «Build and deployment» velger du **Deploy from a branch**,
   **main** og **/ (root)**. Trykk **Save**.
3. Etter et minutt eller to står adressen øverst på siden, for eksempel
   `https://clakje.github.io/NarKontroll_REDIGERBAR/`. Den sender du til fagekspertene.

GitHub Pages er gratis for **offentlige** repoer. Er repoet privat, krever Pages et betalt abonnement.
Repoet inneholder bare kursinnhold og testkoder fra Opplæringsmodus. Men husk at alle som finner
nettsiden, kan lagre tekster i arket.

Du kan også teste ved å dobbeltklikke `index.html`. Henting og lagring virker da også.

---

## Steg 3: Slik redigerer fagekspertene

Denne teksten kan sendes til fagekspertene:

> 1. Åpne lenken. Nede til høyre er en bryter mellom **Lesemodus** og **Redigeringsmodus**.
> 2. Slå på **Redigeringsmodus**. Alle tekster du kan endre, får en stiplet ramme. Tomme rammer er
>    felt som ikke er i bruk. Skriv i dem for å legge til tekst, for eksempel et tips eller punkter.
> 3. Klikk i en tekst og skriv. Knappen **B** under teksten gir fet skrift (eller Ctrl+B). Enter gir
>    ny linje (i punktlister: nytt punkt). Skriv linjeskift slik, ikke med tegn som # eller [linjeskift].
> 4. I punktlister er hver linje ett punkt. Trykk Enter for et nytt punkt.
> 5. Skriv navnet ditt i feltet **Ditt navn** (bare første gang), og trykk **Lagre endringer**
>    (eller Ctrl+S). Du kan bla i kurset med «Neste» og «Tilbake» før du lagrer. Endringene blir med.
>    Lagre før du lukker siden. Nettleseren varsler hvis du glemmer det.
> 6. Har du gjort en feil? Klikk i teksten, og trykk **Historikk**. Der ligger alle tidligere
>    versjoner og den opprinnelige teksten. Velg **Bruk denne**, og lagre.
> 7. Tømmer du en tekst helt, vises den ikke for deltakerne.
>
> Ikke slett koder som `{ikon:opplaeringsmodus}` eller `[AVKLARES: …]`. De blir til et bilde og en
> gul merkelapp i kurset.
>
> Titlene på kortene i hovedmenyen endrer du inne i hver modul, øverst på første side. I kontroll-
> spørsmålene kan du skrive om svaralternativene, men hvilket svar som er riktig, endres ikke her.

Hvis to personer endrer **samme** tekst samtidig, gjelder den som lagrer sist. Den som lagrer sist,
får beskjed om det, og den andre versjonen ligger under **Historikk**.

**Dette kan ikke endres i redigeringsmodus:** knappene og etikettene i selve kurset («Ferdig, neste»,
«Gjør dette i appen» osv.), koder, mengder og enheter, navnene på legemidler og pasienter, og hvilket
svar som er riktig. Det endres i koden (`content/kurs.js`, `content/koder.js` og `js/app.js`).

---

## Steg 4: Lag SCORM-pakken

Når fagekspertene er ferdige:

```
python scripts/pakk-scorm.py
```

Skriptet henter de nyeste tekstene fra arket og legger dem inn i pakken. Det lager

- `dist/NarKontroll-KonseptA-scorm12.zip`, som lastes opp i LMS-et
- `dist/tekster-eksport.json`, en kopi av alle tekstene med navn og tidspunkt (til arkivet)

Prosjektet og arket endres ikke, så du kan kjøre skriptet så ofte du vil. Får ikke skriptet kontakt
med arket, lages det ingen pakke. `python scripts/pakk-scorm.py --uten-ark` lager pakken med bare
tekstene i `kurs.js`.

**Når redigeringen er over,** kan du stenge for flere endringer: arkiver implementeringen i Apps
Script (**Implementer → Administrer implementeringer**). Da viser GitHub-siden tekstene i `kurs.js`
og en feilmelding, men arket og loggen blir liggende.

---

## For utvikleren

### Filene

| Fil | Innhold |
|---|---|
| `js/redigering.js` | Henter, viser og lagrer tekstene. `APPS_SCRIPT_URL` står øverst. |
| `css/redigering.css` | Tekstboksene, panelet og historikken |
| `js/tekster-data.js` | `null` i prosjektet. I SCORM-pakken: tekstene fra arket |
| `js/vendor/quill.js`, `quill.snow.css` | Quill 2.0.3 (teksteditor). Lastes bare i redigeringsmodus, og kommer ikke med i pakken |
| `apps-script/Code.gs` | Koden i Google Apps Script |
| `lagTekstregister()` i `js/app.js` | Alle tekstene i `kurs.js` med tekst-id |

### Slik virker det

`lagTekstregister()` i `app.js` gir hver tekst i `kurs.js` en tekst-id med en funksjon som leser og en
som skriver feltet. `redigering.js` legger tekstene fra arket rett inn i `KURS` før kurset tegnes.
Resten av `app.js` viser dem som før, gjennom `fmt()`. Arket kan altså ikke legge inn HTML i kurset.

Elementet som viser en tekst, har `data-tekst="<tekst-id>"` (hjelperen `tb()` i `app.js`). Hver gang
`tegn()` har tegnet en side, gjør `redigering.js` disse elementene om til tekstbokser hvis
redigeringsmodus er på. Det fagekspertene skriver, havner i `KURS` med en gang. Derfor blir endringene
med når de blar.

Kontrollspørsmålene sammenligner svaret med **nummeret** på det riktige alternativet (`fasitNr`, regnet
ut fra `fasit` i `kurs.js`). Da kan alternativene skrives om uten at fasiten forsvinner.

### Tekst-id-ene

| Hvor | Tekst-id |
|---|---|
| Hovedmenyen | `meny.tittel`, `meny.ingress`, `meny.del.obligatorisk`, `meny.del.valgfri` |
| Delene A–D | `gruppe.<del>.tittel`, `.tekst`, `.listetekst` |
| Modulen | `<modul-id>.eyebrow`, `.tittel`, `.korttittel`, `.korttekst` |
| Steget | `<modul-id>.<steg>.tittel`, `.tekst`, `.punkter`, `.tips` |
| Rader i skannesonen | `<modul-id>.<steg>.rad<nr>.tekst`, `.merknad` |
| Kontrollspørsmål | `<modul-id>.<steg>.svar<nr>`, `.forklaring` (spørsmålet er `.tekst`) |
| Faktapanelet | `<modul-id>.<steg>.panel.tittel`, `.panel.rad<nr>.etikett`, `.panel.rad<nr>.verdi`, `.panel.merknad` |
| Under ID-kortet | `<modul-id>.<steg>.panel.tekst` |

Stegnummeret begynner på 1, som i adressen (`#case-1/2` er `case-1.2`).

**Viktig:** Tekst-id-ene følger plasseringen. Legger du et steg, en rad eller et svaralternativ til
**midt i** en modul i `kurs.js`, havner tekstene fra arket på feil sted. Legg nye steg og rader til
slutt, eller flytt radene i arket (kolonnen Tekst-id) samtidig. Endrer du modul-ID-en, følger ikke
tekstene med. Tekster i arket som kurset ikke finner, står i nettleserens konsoll.

Når du endrer en tekst i `kurs.js` som også er endret i arket, gjelder teksten i arket.

### Ny versjon av kurset (som V6)

Når tekstene fra arket er skrevet inn i `kurs.js`, eller steg og rader er flyttet, må arket starte på
nytt. Ellers legger de gamle tekstene seg over de nye, og på feil sted.

1. Hent tekstene til arkivet (`python scripts/pakk-scorm.py` lager `dist/tekster-eksport.json`).
2. Gi fanen **Tekster** et nytt navn i regnearket, for eksempel «Tekster før V7». Ikke slett den.
3. Skriptet lager en ny, tom fane **Tekster** neste gang siden lastes. Apps Script trenger ingen endring.
4. Push den nye versjonen til GitHub.
