// === DEV-TEST-LOGIN (SCHÜLER) ===
document.getElementById("testSchuelerBtn").onclick = function () {
  let name = prompt('Vorname (z.B. Kevin):', 'Kevin');
  if (!name) return;
  let nachname = prompt('Nachname:', 'Muster');
  if (!nachname) return;
  let email = prompt('E-Mail:', (name + '.' + nachname + '@example.com').toLowerCase());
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
  window.location.reload();
};

// === Begrüßung im Header ===
document.addEventListener("DOMContentLoaded", function () {
  const user = localStorage.getItem("user") || "";
  const users = JSON.parse(localStorage.getItem("users") || "{}");
  const profil = users[user]?.profil || {};
  const gruss = document.getElementById("schueler-gruss");
  if (gruss) gruss.textContent = "Hallo, " + (profil.vorname || user) + (profil.nachname ? " " + profil.nachname : "") + "!";
});

// === Rollenprüfung: Nur Schüler dürfen auf diese Seite! ===
if (localStorage.getItem("role") !== "schueler") {
  alert("Keine Berechtigung. Du wirst ausgeloggt.");
  localStorage.clear();
  window.location.href = "index.html";
}

// === Logout-Button ===
document.getElementById("logoutBtn").onclick = function () {
  localStorage.clear();
  window.location.href = "index.html";
};

// === Buchungen aus LocalStorage holen ===
function getMyBookings() {
  const user = localStorage.getItem("user") || "";
  let bookings = [];
  const now = new Date();
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.match(/^\d{4}-\d{2}-\d{2}_\d+:\d+$/)) continue;
    const val = localStorage.getItem(key);
    if (!val || !val.startsWith("schueler|" + user)) continue;
    const parts = val.split("|");
    const isMain = parts[5] === 'true';
    if (!isMain) continue;
    const fahrzeug = parts[2];
    const dauer = parseInt(parts[3], 10);
    const slot = parseInt(parts[4], 10);
    const standort = parts[6] || "";
    const [dateStr] = key.split("_");
    const dateObj = new Date(dateStr);
    const startHour = Math.floor(slot / 4);
    const startMinute = (slot % 4) * 15;
    dateObj.setHours(startHour, startMinute, 0, 0);
    if (dateObj < now) continue; // Nur künftige Termine
    bookings.push({
      dateObj,
      fahrzeug,
      dauer,
      standort,
      slot,
      id: key
    });
  }
  bookings.sort((a, b) => a.dateObj - b.dateObj);
  return bookings;
}

// === Termine anzeigen ===
function renderTermine() {
  const listDiv = document.getElementById("termineList");
  const hint = document.getElementById("noTermine");
  const bookings = getMyBookings();
  listDiv.innerHTML = "";
  if (bookings.length === 0) {
    hint.style.display = "block";
    return;
  } else {
    hint.style.display = "none";
  }

  bookings.forEach((b) => {
    const tag = b.dateObj.toLocaleDateString('de-CH', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
    const start = b.dateObj.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' });
    const endObj = new Date(b.dateObj.getTime() + b.dauer * 60000);
    const end = endObj.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' });
    const fahrzeugTxt = {
      "auto": "Auto",
      "anhaenger": "Auto mit Anhänger",
      "lkw": "LKW",
      "lkwanhaenger": "LKW mit Anhänger"
    }[b.fahrzeug] || b.fahrzeug;
    const iconFile = {
      "auto": "auto.png",
      "anhaenger": "anhaenger.png",
      "lkw": "lkw.png",
      "lkwanhaenger": "lkwanhaenger.png"
    }[b.fahrzeug] || "auto.png";

    // Termin-Element erzeugen
    const el = document.createElement("div");
    el.className = "termin-item";
    el.innerHTML = `
      <div class="termin-icon-col">
        <img src="assets/${iconFile}" alt="${fahrzeugTxt} Icon" />
        <div class="termin-icon-label">${fahrzeugTxt}</div>
      </div>
      <div class="termin-info">
        <div class="termin-titel">${fahrzeugTxt}</div>
        <div class="termin-datum">${tag}</div>
        <div class="termin-zeit">${start} – ${end} Uhr</div>
        <div class="termin-standort">${b.standort ? "Treffpunkt: " + b.standort : ""}</div>
      </div>
      <button class="btn" onclick="deleteBooking('${b.id}')">Löschen</button>
    `;
    listDiv.appendChild(el);
  });
}

// === Termin löschen ===
window.deleteBooking = function (key) {
  const val = localStorage.getItem(key);
  if (!val) return renderTermine();
  const parts = val.split("|");
  const dauer = parseInt(parts[3], 10);
  const slot = parseInt(parts[4], 10);
  const dateStr = key.split("_")[0];
  const slots = Math.ceil(dauer / 15);
  for (let i = 0; i < slots; i++) {
    const currSlot = slot + i;
    const removeHour = Math.floor(currSlot / 4);
    const removeQuarter = currSlot % 4;
    const removeKey = dateStr + "_" + removeHour + ":" + removeQuarter;
    localStorage.removeItem(removeKey);
  }
  renderTermine();
};

// === Exportieren als iCal (.ics) ===
document.getElementById("exportBtn").onclick = function () {
  const bookings = getMyBookings();
  if (bookings.length === 0) return alert("Keine Termine zum Exportieren.");
  let ical = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//KMFahrschule//DE\r\nCALSCALE:GREGORIAN\r\n";
  bookings.forEach(b => {
    const dtStart = b.dateObj.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const endObj = new Date(b.dateObj.getTime() + b.dauer * 60000);
    const dtEnd = endObj.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const summary = {
      "auto": "Fahrlektion Auto",
      "anhaenger": "Fahrlektion Auto mit Anhänger",
      "lkw": "Fahrlektion LKW",
      "lkwanhaenger": "Fahrlektion LKW mit Anhänger"
    }[b.fahrzeug] || "Fahrlektion";
    let loc = b.standort || "";
    ical += "BEGIN:VEVENT\r\n";
    ical += "UID:" + b.id + "@kmfahrschule\r\n";
    ical += "DTSTAMP:" + (new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z") + "\r\n";
    ical += "DTSTART:" + dtStart + "\r\n";
    ical += "DTEND:" + dtEnd + "\r\n";
    ical += "SUMMARY:" + summary + "\r\n";
    if (loc) ical += "LOCATION:" + loc + "\r\n";
    ical += "END:VEVENT\r\n";
  });
  ical += "END:VCALENDAR";
  const blob = new Blob([ical], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "KMFahrschule-Termine.ics";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 300);
};

// === Initial anzeigen ===
renderTermine();
