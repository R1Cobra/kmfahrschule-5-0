// ===========================
// DEV-Login-Button (nur Entwicklung)
document.getElementById('devLoginBtn')?.addEventListener('click', function () {
  localStorage.setItem('role', 'admin');
  localStorage.setItem('user', 'marco@kmf.ch');
  localStorage.setItem('name', 'Marco');
  alert('TEST-LOGIN gesetzt!\n\nJetzt Seite neu laden.');
});

// Zugriffsschutz NUR für Admin
if (localStorage.getItem('role') !== 'admin') {
  window.location.href = "index.html";
}

// Logout-Funktion
document.getElementById('logoutBtn')?.addEventListener('click', function (e) {
  e.preventDefault();
  localStorage.clear();
  window.location.href = "index.html";
});

// --- DEMO-DATEN (ersetze durch echten localStorage-Betrieb) ---
const BLATT_VORLAGEN = {
  B: [
    { haupt: "Vorschulung", unter: [
      "Sitzposition, Spiegel einstellen",
      "Bedienelemente kennenlernen",
      "Sicherheitskontrolle (Checkliste)",
      "Anfahren/Anhalten auf Platz",
      "Lenktechnik (Kreis/Slalom)",
      "Rückwärtsrollen/Fahren (Platz)",
      "Kuppeln/Bremsen (Grundlagen)"
    ]},
    { haupt: "Grundschulung", unter: [
      "Anfahren am Berg",
      "Gangwechsel, Schalten/Kuppeln im Verkehr",
      "Verkehrsregeln/Schilder",
      "Rechtsvortritt, Einfädeln",
      "Parkieren einfach (längs/quer)",
      "Ruhiges Einordnen, Spur halten"
    ]},
    { haupt: "Hauptschulung", unter: [
      "Kreisverkehr",
      "Komplexe Vortrittssituationen",
      "Spurwechsel, Einspuren bei viel Verkehr",
      "Stadtverkehr, dichte Situationen",
      "Autobahn/Schnellstraße",
      "Nachtfahrt",
      "Rückwärtsfahren um Kurven",
      "Parkieren (schwierig, eng)",
      "Steigung/Gefälle",
      "Verhalten an Fußgängerstreifen/ÖV",
      "Fahrerassistenz: Tempomat",
      "Fahrerassistenz: Abstandstempomat",
      "Fahrerassistenz: Spurhalteassistent",
      "Fahrerassistenz: Notbremsassistent",
      "Fahrerassistenz: Einparkassistent",
      "Fahrerassistenz: Toter-Winkel-Assistent"
    ]},
    { haupt: "Perfektionsschulung", unter: [
      "Selbstständige Fahrten (Navigation)",
      "Prüfungssimulation (komplett)",
      "Fahren bei Regen/Schnee/Dunkelheit",
      "Fahrökonomie (Eco-Drive)",
      "Notbremsung, Gefahrensituation",
      "Verhalten bei Notfällen/Panne"
    ]}
  ],
  BE: [
    { haupt: "Vorschulung", unter: [
      "Fahrzeugkontrolle (Auto & Anhänger)",
      "Anhänger korrekt an-/abkuppeln",
      "Ladungssicherung, Stützlast",
      "Sicherheitskontrolle Zug & Ladung",
      "Kreis fahren, Rückwärts üben (Platz)"
    ]},
    { haupt: "Grundschulung", unter: [
      "Anfahren, Anhalten mit Anhänger",
      "Kurvenfahren, Ausschwenken",
      "Abbiegen mit Anhänger",
      "Rückwärtsfahren gerade",
      "Einparken vorwärts/rückwärts"
    ]},
    { haupt: "Hauptschulung", unter: [
      "Rückwärtsfahren um Ecken",
      "Manövrieren auf engem Raum",
      "Fahren im Verkehr mit Anhänger",
      "Bremsweg, Bremsen mit Last",
      "Autobahn/Schnellstraße (Zug)",
      "Verhalten bei Seitenwind",
      "Fahrerassistenz: Stabilitätskontrolle",
      "Fahrerassistenz: Rückfahrkamera/Zusatzspiegel"
    ]},
    { haupt: "Perfektionsschulung", unter: [
      "Komplexe Manöver (enge Plätze, Prüfungsmanöver)",
      "Selbstständiges Kuppeln/Abkuppeln",
      "Notfallverhalten mit Zug",
      "Eco-Drive mit Anhänger",
      "Prüfungsvorbereitung Anhänger"
    ]}
  ],
  C: [
    { haupt: "Vorschulung", unter: [
      "Fahrzeugkontrolle (LKW, Technik)",
      "Sicherheitsprüfung, Bremsprobe",
      "Spiegel/Sitz einstellen, Sichtprüfung",
      "Ladungssicherung, Kontrolle Aufbau",
      "Kuppelvorgang (nur bei Sattel, sonst leer)"
    ]},
    { haupt: "Grundschulung", unter: [
      "Anfahren, Anhalten (Lastwagen)",
      "Schalten, Fahren im Verkehr",
      "Bremssysteme (Retarder, Motorbremse)",
      "Abbiegen mit LKW",
      "Kurven, Spurhalten (breites Fahrzeug)",
      "Parkieren, Rangieren"
    ]},
    { haupt: "Hauptschulung", unter: [
      "Fahren in Stadt und Überland",
      "Komplexe Verkehrssituationen",
      "Autobahn, Schnellstraße",
      "Rückwärtsfahren, Spiegelmanöver",
      "Fahren mit Steigung/Gefälle",
      "Umgang mit kritischen Situationen",
      "Fahrerassistenz: Notbremsassistent",
      "Fahrerassistenz: Abstandsregeltempomat",
      "Fahrerassistenz: Spurhalteassistent",
      "Fahrerassistenz: Rückfahrkamera/Toter-Winkel"
    ]},
    { haupt: "Perfektionsschulung", unter: [
      "Selbstständige Fahrten, Navigation",
      "Eco-Drive (Lastwagen)",
      "Prüfungssimulation (komplett)",
      "Verhalten bei Notfällen, Unfall/Panne",
      "Spezialtransporte, Sondermanöver"
    ]}
  ],
  CE: [
    { haupt: "Vorschulung", unter: [
      "Fahrzeugkontrolle Zug & Anhänger",
      "Kuppeln, Sicherheitsprüfung",
      "Ladungssicherung, Achslasten",
      "Bremsprobe Zug/Anhänger",
      "Platzmanöver (Rückwärts, Kreise)"
    ]},
    { haupt: "Grundschulung", unter: [
      "Anfahren/Anhalten mit Anhänger",
      "Kurven, Ausschwenken Zug/Anhänger",
      "Abbiegen, Einspuren",
      "Schalten, Fahren mit Gespann",
      "Parkieren, Rangieren"
    ]},
    { haupt: "Hauptschulung", unter: [
      "Rückwärtsfahren (Gerade, Kurve, Ziel)",
      "Verkehrssituationen mit Zug/Anhänger",
      "Fahren auf Autobahn/Schnellstraße",
      "Spiegelmanöver, Engstellen",
      "Spezialmanöver Anhänger",
      "Fahrerassistenz: Stabilitätskontrolle",
      "Fahrerassistenz: Rückfahrkamera/Toter-Winkel"
    ]},
    { haupt: "Perfektionsschulung", unter: [
      "Komplexe Prüfungsmanöver",
      "Selbstständige Fahrten, Navigation",
      "Eco-Drive mit Anhänger",
      "Notfälle, Unfall/Panne mit Zug",
      "Sonderfahrten"
    ]}
  ]
};


const BEMERK_FELDER = ["Allgemein"];

// --- DEMO: Schülerstruktur (ersetzbar durch echten Speicher) ---
let SCHUELER = [
  {
    username: "maxmuster",
    vorname: "Max",
    nachname: "Muster",
    kategorie: "B",
    buchungen: [
      {datum: "2025-07-02", uhrzeit: "09:00", fahrzeug: "Auto"},
      {datum: "2025-07-09", uhrzeit: "10:45", fahrzeug: "Auto"},
      {datum: "2025-07-16", uhrzeit: "08:15", fahrzeug: "Auto"}
    ],
    bewertungen: {},
    bemerkungen: {}
  },
  {
    username: "laraschmidt",
    vorname: "Lara",
    nachname: "Schmidt",
    kategorie: "BE",
    buchungen: [
      {datum: "2025-07-03", uhrzeit: "10:00", fahrzeug: "Auto+Anhänger"},
      {datum: "2025-07-10", uhrzeit: "09:30", fahrzeug: "Auto+Anhänger"}
    ],
    bewertungen: {},
    bemerkungen: {}
  }
  // ... weitere Schüler ...
];

// ----------------------------
// User-Auswahl Dropdown bauen
function getUserList() {
  return SCHUELER.map(s => s.username);
}
function getUserProfil(user) {
  return SCHUELER.find(s => s.username === user) || SCHUELER[0];
}
function getKategorieForUser(user) {
  return getUserProfil(user).kategorie || "B";
}

function renderUserSelect() {
  let users = getUserList();
  let selected = users[0];
  let select = document.getElementById("userSelect");
  select.innerHTML = users.map(u =>
    `<option value="${u}">${getUserProfil(u).vorname} ${getUserProfil(u).nachname} (${getUserProfil(u).kategorie})</option>`
  ).join("");
  select.onchange = renderSchuelerBlatt;
  select.value = selected;
  return selected;
}

// ----------------------------
// Schülerblatt (Tabelle) rendern
function renderSchuelerBlatt() {
  let user = document.getElementById("userSelect").value || renderUserSelect();
  let profil = getUserProfil(user);
  let kat = profil.kategorie || "B";
  document.getElementById("blatt-title").innerText = `Admin: Schülerblatt – Ausbildungsstand & Bewertungen (${kat})`;
  let vorlage = BLATT_VORLAGEN[kat] || BLATT_VORLAGEN.B;
  let buchungen = profil.buchungen.slice();
  buchungen.sort((a, b) => new Date(a.datum) - new Date(b.datum));
  let bewertungen = profil.bewertungen || {};
  let bemerkungen = profil.bemerkungen || {};
  // Tabelle bauen
  let html = `<table class="bewertung-table" id="pdfTable"><thead><tr>
    <th style="min-width:135px">Ausbildungsbereich</th>
    <th style="min-width:200px">Unterpunkt</th>`;
  for (let i = 0; i < buchungen.length; i++) {
    html += `<th style="min-width:78px">${buchungen[i].datum}<br>${buchungen[i].uhrzeit}</th>`;
  }
  for (let b of BEMERK_FELDER) {
    html += `<th style="min-width:110px">${b}</th>`;
  }
  html += `</tr></thead><tbody>`;
  for (let bereich of vorlage) {
    html += `<tr><td colspan="${2 + buchungen.length + BEMERK_FELDER.length}" class="bereich-header">${bereich.haupt}</td></tr>`;
    for (let j = 0; j < bereich.unter.length; j++) {
      html += `<tr>
        <td></td>
        <td class="unterpunkt-label">${bereich.unter[j]}</td>`;
      for (let i = 0; i < buchungen.length; i++) {
        const buchID = `${buchungen[i].datum}_${buchungen[i].uhrzeit}`;
        const k = `${bereich.haupt}||${bereich.unter[j]}||${buchID}`;
        const val = (bewertungen[k] !== undefined) ? bewertungen[k] : 0;
        html += `<td class="bewertung-cell">
            <span class="bewertung-stars">`;
        for (let n = 1; n <= 5; n++) {
          html += `<button class="bewertung-btn${val>=n?" selected":""}" type="button"
                    title="${n} von 5"
                    onclick="rateLesson('${user}','${k}',${n})">${n}</button>`;
        }
        html += `</span></td>`;
      }
      for (let bidx=0; bidx<BEMERK_FELDER.length; bidx++) {
        const bemerkKey = `${bereich.haupt}||${bereich.unter[j]}||${BEMERK_FELDER[bidx]}`;
        const bemerkVal = bemerkungen[bemerkKey] || "";
        html += `<td class="bemerkung-cell">
            <textarea class="bemerkung-input" rows="1"
              oninput="saveBemerkung('${user}','${bemerkKey}', this.value)">${bemerkVal}</textarea>
          </td>`;
      }
      html += `</tr>`;
    }
  }
  html += `</tbody></table>`;
  document.getElementById("schuelerblatt-table").innerHTML = html;
  setTimeout(() => {
    document.querySelectorAll('.bemerkung-input').forEach(autoResize);
  }, 30);
}

// ----------------------------
// Bewertungslogik
window.rateLesson = function(username, key, value) {
  const user = SCHUELER.find(s => s.username === username);
  if (!user) return;
  user.bewertungen[key] = value;
  renderSchuelerBlatt();
};

window.saveBemerkung = function(username, key, value) {
  const user = SCHUELER.find(s => s.username === username);
  if (!user) return;
  user.bemerkungen[key] = value;
};

// Hilfsfunktion für automatische Textarea-Höhe
function autoResize(textarea) {
  textarea.style.height = "auto";
  textarea.style.height = (textarea.scrollHeight) + "px";
}

// ----------------------------
// PDF-Export-Funktion
document.getElementById('btnExportPDF')?.addEventListener('click', function () {
  const pdfTable = document.getElementById('pdfTable');
  if (!pdfTable) return alert("Tabelle nicht gefunden!");
  // Alle Buttons vorübergehend ausblenden
  pdfTable.querySelectorAll('.bewertung-btn').forEach(btn => btn.style.display = 'none');
  html2canvas(pdfTable, {backgroundColor: "#fff", scale: 2}).then(function(canvas) {
    const imgData = canvas.toDataURL('image/png');
    const pdf = new window.jspdf.jsPDF({orientation: "landscape", unit: "pt", format: "a4"});
    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgWidth = pageWidth - 40;
    const imgHeight = canvas.height * imgWidth / canvas.width;
    pdf.addImage(imgData, 'PNG', 20, 40, imgWidth, imgHeight);
    pdf.save('Schuelerblatt.pdf');
    // Buttons wieder anzeigen
    pdfTable.querySelectorAll('.bewertung-btn').forEach(btn => btn.style.display = '');
  });
});

// ----------------------------
// Init: Dropdown & Schülerblatt beim Laden
window.addEventListener('DOMContentLoaded', function() {
  renderUserSelect();
  renderSchuelerBlatt();
});
