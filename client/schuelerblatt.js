// Begrüßung und Rolle anzeigen
const users = JSON.parse(localStorage.getItem('users') || '{}');
const user = localStorage.getItem("user");
const role = localStorage.getItem("role");
if (users[user] && users[user].profil) {
  document.getElementById('welcomeTitle').textContent = `Hallo, ${users[user].profil.vorname} ${users[user].profil.nachname}!`;
} else {
  document.getElementById('welcomeTitle').textContent = `Hallo, ${user || "Schüler"}!`;
}
document.getElementById('roleinfoText').textContent = 'Du bist als Schüler angemeldet.';

if (role !== "schueler") {
  alert("Keine Berechtigung! Du wirst ausgeloggt.");
  localStorage.clear();
  setTimeout(() => { location.href = "index.html"; }, 1200);
}

document.getElementById("navLogout").addEventListener("click", () => {
  localStorage.removeItem("user");
  localStorage.removeItem("role");
  location.href = "index.html";
});

// Kategorien-Vorlagen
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

function renderSchuelerBlatt() {
  const users = JSON.parse(localStorage.getItem('users') || '{}');
  const user = localStorage.getItem("user");
  const profil = users[user]?.profil || {};
  const kat = profil.kategorie || "B";
  document.getElementById("blatt-title").innerText = `Mein Schülerblatt – Ausbildungsstand & Bewertungen (${kat})`;
  let vorlage = BLATT_VORLAGEN[kat] || BLATT_VORLAGEN.B;

  // Buchungen des Schülers:
  let buchungen = [];
  for (let i = 0, len = localStorage.length; i < len; i++) {
    const key = localStorage.key(i);
    const val = localStorage.getItem(key);
    if (!val) continue;
    const parts = val.split("|");
    if (parts[0] === "schueler" && parts[1] === user && parts[5] === "true") {
      buchungen.push({
        datum: key.split("_")[0],
        uhrzeit: key.split("_")[1]?.replace(":", ":") + "0",
        fahrzeug: parts[2]
      });
    }
  }
  buchungen.sort((a, b) => new Date(a.datum) - new Date(b.datum));

  // Bewertungen und Bemerkungen:
  let bewertungen = JSON.parse(localStorage.getItem("bewertungen_" + user) || "{}");
  let bemerkungen = JSON.parse(localStorage.getItem("bemerkungen_" + user) || "{}");

  document.getElementById("userBlock").innerHTML =
    `<span class="user-label">Schüler: <b>${profil.vorname || user}</b> (${kat})</span>`;

  // Tabelle bauen
  let html = `<table class="bewertung-table"><thead><tr>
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
          html += `<button class="bewertung-btn${val>=n?" selected":""}" type="button" disabled title="${n} von 5">${n}</button>`;
        }
        html += `</span></td>`;
      }
      for (let bidx=0; bidx<BEMERK_FELDER.length; bidx++) {
        const bemerkKey = `${bereich.haupt}||${bereich.unter[j]}||${BEMERK_FELDER[bidx]}`;
        const bemerkVal = bemerkungen[bemerkKey] || "";
        html += `<td class="bemerkung-cell">
            <textarea class="bemerkung-input" rows="1" disabled>${bemerkVal}</textarea>
          </td>`;
      }
      html += `</tr>`;
    }
  }
  html += `</tbody></table>`;
  document.getElementById("schuelerblatt-table").innerHTML = html;
}

renderSchuelerBlatt();
