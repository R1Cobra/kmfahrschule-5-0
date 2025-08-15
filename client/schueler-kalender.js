// schueler_kalender.js

const users = JSON.parse(localStorage.getItem('users') || '{}');
const user = localStorage.getItem("user");
const role = localStorage.getItem("role");

window.addEventListener("DOMContentLoaded", () => {
  // Begrüßung
  const w = document.getElementById('welcomeTitle');
  const r = document.getElementById('roleinfoText');
  if (users[user] && users[user].profil) {
    w.textContent = `Hallo, ${users[user].profil.vorname} ${users[user].profil.nachname}!`;
  } else {
    w.textContent = `Hallo, ${user || "Schüler"}!`;
  }
  r.textContent = 'Du bist als Schüler angemeldet.';

  // Logout
  document.getElementById("navLogout").onclick = function () {
    localStorage.clear();
    location.href = "index.html";
  };

  // ICS Export
  document.getElementById("navICS").onclick = exportICS;

  // Navigation Buttons
  document.getElementById("kalender-prev").onclick = prevWeek;
  document.getElementById("kalender-next").onclick = nextWeek;

  renderWeekTitle();
  renderTable();
});

// -------- Woche berechnen ---------
const today = new Date();
let currentMonday = getMonday(today);

function getMonday(d) {
  d = new Date(d);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0,0,0,0);
  return d;
}

function formatDate(date) {
  return date.toLocaleDateString('de-CH', { weekday: 'short', day: '2-digit', month: '2-digit' });
}

function renderWeekTitle() {
  const start = new Date(currentMonday);
  const end = new Date(currentMonday);
  end.setDate(end.getDate() + 6);
  const f = d => d.toLocaleDateString('de-CH', {weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric'});
  document.getElementById("kalender-week-title").textContent = `${f(start)} – ${f(end)}`;
}

function prevWeek() {
  const prev = new Date(currentMonday);
  prev.setDate(prev.getDate() - 7);
  const thisMonday = getMonday(today);
  if (prev >= thisMonday) {
    currentMonday = prev;
    renderWeekTitle();
    renderTable();
  }
}
function nextWeek() {
  const next = new Date(currentMonday);
  next.setDate(next.getDate() + 7);
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 2);
  if (next <= maxDate) {
    currentMonday = next;
    renderWeekTitle();
    renderTable();
  }
}

// -------- Kalender-Raster dynamisch füllen ----------
function renderTable() {
  // Raster in DOM: tbody alle Zeilen, Zellen = Stunden x 7 Tage
  const tbody = document.querySelector('.kalender-tabelle tbody');
  // Lösche alle Zellen
  [...tbody.rows].forEach(row => {
    for (let i = 1; i < row.cells.length; i++) {
      row.cells[i].innerHTML = "";
      row.cells[i].className = "";
    }
  });

  // Alle Buchungen für diese Woche aus Storage
  let weekDates = [];
  for (let i = 0; i < 7; i++) {
    let d = new Date(currentMonday);
    d.setDate(d.getDate() + i);
    weekDates.push(d);
  }

  // Alle Buchungen für User
  for (let h = 6; h <= 21; h++) {
    for (let d = 0; d < 7; d++) {
      let datum = weekDates[d].toISOString().slice(0, 10);
      let uhrzeit = String(h).padStart(2,'0') + ":00";
      // Key-Schema: datum_stunde:viertel (hier immer 0 für volle Stunde)
      let key = datum + "_" + h + ":0";
      let val = localStorage.getItem(key);
      if (val) {
        const parts = val.split("|");
        const isMain = parts[5] === 'true';
        if (isMain) {
          // Farbschema
          const farbe = {
            "auto": "farbe-auto",
            "anhaenger": "farbe-anhaenger",
            "lkw": "farbe-lkw",
            "lkwanhaenger": "farbe-lkwanhaenger"
          }[parts[2]] || "farbe-default";
          // Anzeige
          let text = "";
          if (parts[1] === user) {
            text = `<b>Meine Buchung</b><br>${parts[2]}<br>${parts[3]} min`;
          } else {
            text = "Belegt";
          }
          tbody.rows[h - 6].cells[d + 1].innerHTML = text;
          tbody.rows[h - 6].cells[d + 1].className = farbe + (parts[1] === user ? " meine-buchung" : " belegt");
        }
      }
    }
  }
}

// -------- MODAL Buchungsformular (vereinfachte Version) --------

// Modal öffnen: auf freie Zelle klicken
document.querySelectorAll('.kalender-tabelle tbody td').forEach((td, i) => {
  // Ignoriere Zeitspalte
  if (i % 8 === 0) return;
  td.onclick = function () {
    // Spalte (Wochentag), Zeile (Stunde)
    const row = td.parentElement.rowIndex;
    const col = td.cellIndex;
    // Modal anzeigen, Buchungslogik
    openModal(row, col);
  };
});

function openModal(row, col) {
  // Einfache Buchungsabfrage: Startzeit, Datum
  // row = Zeile (Stunde), col = Tag+1
  const stunde = 6 + row - 1;
  const wochentag = col - 1;
  let datum = new Date(currentMonday);
  datum.setDate(datum.getDate() + wochentag);
  let datumStr = datum.toISOString().slice(0, 10);

  // Hier kannst du per prompt oder Modal die Fahrzeugauswahl, Dauer usw. einbauen.
  let fahrzeug = prompt("Fahrzeugtyp (auto/anhaenger/lkw/lkwanhaenger):", "auto");
  if (!fahrzeug) return;
  let dauer = parseInt(prompt("Dauer in Minuten (45, 90, 135, 180):", "45"), 10);
  if (![45, 90, 135, 180].includes(dauer)) {
    alert("Ungültige Dauer.");
    return;
  }
  let slot = stunde * 4; // immer voller Stundenbeginn, viertel = 0
  let key = datumStr + "_" + stunde + ":0";
  // Prüfe, ob belegt
  if (localStorage.getItem(key)) {
    alert("Slot bereits belegt.");
    return;
  }
  localStorage.setItem(key, `schueler|${user}|${fahrzeug}|${dauer}|${slot}|true|`);
  renderTable();
  alert("Buchung gespeichert!");
}

// --------- ICS Export (wie gehabt) ----------
function exportICS() {
  let ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//KMFahrschule//Schülerkalender//DE\r\nCALSCALE:GREGORIAN\r\n`;
  for (let i = 0, len = localStorage.length; i < len; i++) {
    const key = localStorage.key(i);
    const val = localStorage.getItem(key);
    if (!val) continue;
    const parts = val.split("|");
    if (parts[0] === "schueler" && parts[1] === user && parts[5] === "true") {
      // Termin-Daten
      const datum = key.split("_")[0];
      const uhrzeit = key.split("_")[1];
      const fahrzeug = parts[2];
      const dauer = parseInt(parts[3]);
      // Start und Ende
      const [hour, quarter] = uhrzeit.split(":").map(Number);
      const start = new Date(datum + "T" + String(hour).padStart(2,'0') + ":" + String(quarter*15).padStart(2,'0') + ":00");
      const end = new Date(start.getTime() + dauer*60000);
      function formatICSdate(d) {
        return d.getFullYear() + ("0"+(d.getMonth()+1)).slice(-2) + ("0"+d.getDate()).slice(-2) + "T" +
               ("0"+d.getHours()).slice(-2) + ("0"+d.getMinutes()).slice(-2) + "00";
      }
      ics += `BEGIN:VEVENT\r\n`;
      ics += `DTSTART:${formatICSdate(start)}\r\n`;
      ics += `DTEND:${formatICSdate(end)}\r\n`;
      ics += `SUMMARY:Fahrlektion (${fahrzeug})\r\n`;
      ics += `LOCATION:\r\n`;
      ics += `DESCRIPTION:Reserviert via KMFahrschule\r\n`;
      ics += `END:VEVENT\r\n`;
    }
  }
  ics += "END:VCALENDAR\r\n";
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "meine_fahrstunden.ics";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),500);
}

// ---------- Debug-Test-Login-Schüler ----------
document.getElementById("testSchuelerBtn").onclick = function () {
  let name = prompt('Vorname (z.B. Kevin):', 'Kevin');
  if (!name) return;
  let nachname = prompt('Nachname:', 'Muster');
  if (!nachname) return;
  let email = prompt('E-Mail:', (name+'.'+nachname+'@example.com').toLowerCase());
  if (!email) return;
  localStorage.setItem('role', 'schueler');
  localStorage.setItem('user', email);
  localStorage.setItem('name', name + ' ' + nachname);
  let users = JSON.parse(localStorage.getItem('users') || '{}');
  users[email] = {
    role: 'schueler',
    profil: {
      vorname: name,
      nachname: nachname,
      email: email,
      telefon: '079 123 45 67'
    }
  };
  localStorage.setItem('users', JSON.stringify(users));
  alert('TEST-LOGIN als Schüler gesetzt!\n\nJetzt Seite neu laden.');
};

