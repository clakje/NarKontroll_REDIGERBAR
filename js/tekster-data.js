/*
 * tekster-data.js — tekstene som er bakt inn i kurset.
 *
 * null: redigeringsversjonen. Tekstene hentes fra Google Sheets, og fagekspertene kan redigere dem
 * (js/redigering.js). Slik skal filen stå i prosjektet og på GitHub Pages.
 *
 * I SCORM-pakken erstatter scripts/pakk-scorm.py denne filen med tekstene fra arket:
 * window.TEKSTER_DATA = { "<tekst-id>": "<tekst>", … }. Da kontakter ikke kurset Google, og det
 * finnes ingen redigering. Tekster som ikke er endret i arket, kommer fra content/kurs.js.
 */
window.TEKSTER_DATA = null;
