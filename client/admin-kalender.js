// === Zugriffsschutz: Nur Admin darf diese Seite sehen! ===
if (localStorage.getItem('role') !== 'admin') {
  window.location.href = "index.html";
}

// ====== Variablen und Hilfsfunktionen ======
let currentMonday = getMonday(new Date());
const maxDate = new Date();
maxDate.setMonth(maxDate.getMonth() + 24);

// Feiertage Schweiz (nur für Sperrlogik)

function istFeiertag(date) {
  const y = date.getFullYear();
  // Fixe CH-Feiertage (ZH variiert; hier nur generisch)
  const fixed = [
    [0, 1, "Neujahr"],
    [0, 2, "Berchtoldstag"],
    [7, 1, "Bundesfeier"],
    [11, 25, "Weihnachten"],
    [11, 26, "Stephanstag"]
  ];
  for (let [m, d, n] of fixed) {
    if (date.getMonth() === m && date.getDate() === d) return n;
  }
  // Bewegliche Feiertage um Ostern
  const ostern = calcOstern(y);
  const feiertage = [
    { d: addDays(ostern, -2), n: "Karfreitag" },
    { d: addDays(ostern, 1),  n: "Ostermontag" },
    { d: addDays(ostern, 39), n: "Auffahrt" },
    { d: addDays(ostern, 50), n: "Pfingstmontag" }
  ];
  const datStr = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
  for (let f of feiertage) {
    const d = f.d;
    const fStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    if (fStr === datStr) return f.n;
  }
  return false;
}
function calcOstern(year) {
  const f = Math.floor, G = year % 19, C = f(year / 100), H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30,
    I = H - f(H / 28) * (1 - f(H / 28) * f(29 / (H + 1)) * f((21 - G) / 11)),
    J = (year + f(year / 4) + I + 2 - C + f(C / 4)) % 7,
    L = I - J, month = 3 + f((L + 40) / 44), day = L + 28 - 31 * f(month / 4);
  return new Date(year, month - 1, day);
}
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}
function getMonday(d) {
  d = new Date(d);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}
function formatDate(date) {
  return date.toLocaleDateString('de-CH', { weekday: 'short', day: '2-digit', month: '2-digit' });
}
function fillTimeDropdown(selectedHour = 0, selectedMinute = 0) {
  const select = document.getElementById("timewahl");
  select.innerHTML = "";
  for (let h = 0; h <= 23; h++) {
    for (let m = 0; m < 60; m += 15) {
      const hourStr = String(h).padStart(2, '0');
      const minStr = String(m).padStart(2, '0');
      const val = `${hourStr}:${minStr}`;
      const isSelected = (h === selectedHour && m === selectedMinute);
      select.innerHTML += `<option value="${val}"${isSelected ? " selected" : ""}>${val}</option>`;
    }
  }
}

// Standort-Optionen
const STANDORTE_AUTO = [
  { value: "Bahnhof Turbenthal", label: "Bahnhof Turbenthal" },
  { value: "Bahnhof Wila", label: "Bahnhof Wila" },
  { value: "Bahnhof Kollbrunn", label: "Bahnhof Kollbrunn" },
  { value: "Platz Rosengarten, Wila", label: "Platz Rosengarten, Wila" },
  { value: "andere", label: "Andere Adresse eingeben…" }
];
const STANDORT_LKW = [
  { value: "Platz Rosengarten, Wila", label: "Platz Rosengarten, Wila" }
];

// ==== Initialisierung nach DOM-Load ====
window.addEventListener('DOMContentLoaded', () => {
  // Logout-Button
  document.getElementById("logoutBtn").onclick = logout;
  // Woche navigieren
  document.getElementById("prevWeekBtn").onclick = prevWeek;
  document.getElementById("nextWeekBtn").onclick = nextWeek;
  // Sperren/Entsperren
  document.getElementById("sperrenBtn").onclick = sperreZeitraum;
  document.getElementById("entsperrenBtn").onclick = entsperreZeitraum;

  // Modal-Button
  document.getElementById("abbrechenBtn").onclick = closeModal;
  document.getElementById("buchenBtn").onclick = confirmBuchung;
  document.getElementById("editSchuelerBtn").onclick = editSchueler;
  document.getElementById("schuelerSelect").onchange = autoFillSchuelerFields;
  document.getElementById("standortwahl").onchange = toggleAdressfeld;

  // Fahrzeugaustausch im Modal
  document.querySelectorAll('.fahrzeug-btn').forEach(btn => {
    btn.onclick = () => fahrzeugSelect(btn);
  });

  // Felder im Modal aktualisieren Info
  document.getElementById("dauerwahl").onchange = updateZeitinfo;
  document.getElementById("timewahl").onchange = updateZeitinfo;
  document.getElementById("datewahl").onchange = updateZeitinfo;

  // Startanzeige
  renderTableAndUebersicht();
});

// ========== KALENDER ==========

function renderTableAndUebersicht() {
  renderTable();
  renderUebersicht();
}

function renderTable() {
  const headerRow = document.getElementById("date-header");
  headerRow.innerHTML = "<th>Zeit</th>";
  const tbody = document.getElementById("table-body");
  tbody.innerHTML = "";
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(currentMonday);
    d.setDate(d.getDate() + i);
    dates.push(d);
    headerRow.innerHTML += `<th>${formatDate(d)}</th>`;
  }
  for (let h = 0; h < 24; h++) {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${h.toString().padStart(2, '0')}:00</td>`;
    for (let d = 0; d < 7; d++) {
      const realDate = dates[d];
      const keyPrefix = realDate.toDateString() + "_" + h + ":";
      let anyForceopen = false;
      let cellFeiertag = istFeiertag(realDate);
      let cellSonntag = realDate.getDay() === 0;
      for (let q = 0; q < 4; q++) {
        const key = keyPrefix + q;
        if (localStorage.getItem(key) === "forceopen") { anyForceopen = true; }
      }
      const td = document.createElement("td");
      td.style.position = "relative";
      if (!anyForceopen && (cellSonntag || cellFeiertag)) {
        td.className = "blocked";
        td.innerText = "Gesperrt" + (cellFeiertag ? " (" + cellFeiertag + ")" : "");
      } else {
        let bookings = [];
        for (let q = 0; q < 4; q++) {
          const slot = h * 4 + q;
          const key = keyPrefix + q;
          const val = localStorage.getItem(key);
          if (val && val !== "sperre" && val !== "forceopen") {
            const parts = val.split("|");
            if ((parts[0] === "schueler")) {
              const startSlot = parseInt(parts[4]);
              const duration = parseInt(parts[3], 10);
              const isMain = parts[5] === 'true';
              const standort = parts[6] || "";
              const adresse = parts[7] || "";
              const telefon = parts[8] || "";
              const fahrzeug = parts[2];
              if (isMain && Math.floor(startSlot / 4) === h) {
                bookings.push({
                  user: parts[1],
                  fahrzeug,
                  duration,
                  startSlot,
                  startMinute: (startSlot % 4) * 15,
                  key: key,
                  standort: standort,
                  adresse: adresse,
                  telefon: telefon
                });
              }
            }
          }
          if (val === "sperre" && !td.classList.contains("sperre")) {
            td.classList.add("sperre");
            td.innerText = "GESPERRT";
          }
        }
        if (bookings.length > 0) {
          bookings.forEach(booking => {
            
            // Pixel-Skalierung: 1 Minute = Zellenhöhe/15
            const cellHeight = td.clientHeight || 60; // Fallback falls noch nicht gerendert
            const pxPerMinute = cellHeight / 15;
            const topPx = booking.startMinute * pxPerMinute;
            const heightPx = booking.duration * pxPerMinute;

            const boxDiv = document.createElement("div");
            boxDiv.className = "buchung-box " + booking.fahrzeug;
            boxDiv.style.top = topPx + "px";
            boxDiv.style.height = heightPx + "px";
            boxDiv.innerHTML = `
              <img src='assets/${booking.fahrzeug}.png' alt='' title='${booking.fahrzeug}'>
              <span class="buchung-name">${booking.user}</span>
              <span class="buchung-dauer">${booking.duration} Min</span>
              <button onclick="deleteBooking('${booking.key}');event.stopPropagation();" title="Löschen">🗑</button>
            `;
            boxDiv.onclick = function(e) {
              if (e.target.tagName.toLowerCase() !== "button") {
                showBookingDetailModal(booking);
              }
            };
            td.appendChild(boxDiv);
          });
        }
        td.onclick = (e) => {
          if (e.target === td) {
            const y = e.offsetY;
            const quarter = Math.floor(y / 15);
            openModal(realDate, h * 4 + quarter);
          }
        };
      }
      row.appendChild(td);
    }
    tbody.appendChild(row);
  }
}

function renderUebersicht() {
  const output = document.getElementById("buchungsUebersicht");
  const jetzt = new Date();
  const inZweiWochen = new Date();
  inZweiWochen.setDate(jetzt.getDate() + 14);
  let buchungen = [];
  for (let i = 0; i < 24 * 4 * 15; i++) {
    const d = new Date(jetzt);
    d.setDate(d.getDate() + Math.floor(i / (24 * 4)));
    if (d > inZweiWochen) break;
    const hour = Math.floor((i % (24 * 4)) / 4);
    const quarter = i % 4;
    const key = d.toDateString() + "_" + hour + ":" + quarter;
    const val = localStorage.getItem(key);
    if (val && val !== "sperre" && val !== "forceopen") {
      const parts = val.split("|");
      if ((parts[0] === "schueler")) {
        const startSlot = parseInt(parts[4]);
        const duration = parseInt(parts[3], 10);
        const isMain = parts[5] === 'true';
        const standort = parts[6] || "";
        const adresse = parts[7] || "";
        const telefon = parts[8] || "";
        const fahrzeug = parts[2];
        const slotDate = new Date(d);
        slotDate.setHours(0, 0, 0, 0);
        if (isMain) {
          const dt = new Date(slotDate);
          dt.setHours(Math.floor(startSlot / 4), (startSlot % 4) * 15, 0, 0);
          if (dt >= jetzt && dt <= inZweiWochen) {
            buchungen.push({
              user: parts[1],
              fahrzeug,
              duration,
              date: dt,
              standort,
              adresse,
              telefon
            });
          }
        }
      }
    }
  }
  buchungen.sort((a, b) => a.date - b.date);
  if (buchungen.length === 0) {
    output.innerHTML = '<div class="buchungs-uebersicht-wrap"><div class="buchungs-uebersicht-title">Keine künftigen Termine gebucht.</div></div>';
    return;
  }
  let html = `<div class="buchungs-uebersicht-wrap"><div class="buchungs-uebersicht-title">Termine nächste 14 Tage</div>
  <table class="buchungs-uebersicht-table">
    <tr>
      <th>Datum</th>
      <th>Uhrzeit</th>
      <th>Schüler</th>
      <th>Fahrzeug</th>
      <th>Dauer</th>
      <th>Telefon</th>
      <th>Adresse</th>
      <th>Standort</th>
    </tr>`;
  for (let b of buchungen) {
    html += `<tr>
      <td>${b.date.toLocaleDateString("de-CH")}</td>
      <td>${b.date.toLocaleTimeString("de-CH", { hour: '2-digit', minute: '2-digit' })}</td>
      <td>${b.user}</td>
      <td><img src="assets/${b.fahrzeug}.png" alt="" />${b.fahrzeug.toUpperCase()}</td>
      <td>${b.duration} Min</td>
      <td>${b.telefon}</td>
      <td>${b.adresse}</td>
      <td>${b.standort}</td>
    </tr>`;
  }
  html += "</table></div>";
  output.innerHTML = html;
}

// ========== MODAL / BUCHUNG ==========

function openModal(realDate, slotIndex) {
  document.getElementById("modalContainer").style.display = "flex";
  loadSchuelerListe();
  const yyyy = realDate.getFullYear();
  const mm = String(realDate.getMonth() + 1).padStart(2, '0');
  const dd = String(realDate.getDate()).padStart(2, '0');
  document.getElementById("datewahl").value = `${yyyy}-${mm}-${dd}`;
  const hour = Math.floor(slotIndex / 4);
  const minute = (slotIndex % 4) * 15;
  fillTimeDropdown(hour, minute);

  document.querySelectorAll('.fahrzeug-btn').forEach(el => el.classList.remove("selected"));
  document.querySelector('.fahrzeug-btn[data-type="auto"]').classList.add("selected");
  const dauerSelect = document.getElementById("dauerwahl");
  dauerSelect.innerHTML = [45, 90, 135, 180].map(v => `<option value="${v}">${v} Minuten</option>`).join("");
  fillStandortDropdown("auto");
  document.getElementById("adressfeld-block").style.display = "none";
  document.getElementById("adressfeld").value = "";
  updateZeitinfo();
}
function closeModal() {
  document.getElementById("modalContainer").style.display = "none";
}
function fahrzeugSelect(el) {
  document.querySelectorAll('.fahrzeug-btn').forEach(btn => btn.classList.remove('selected'));
  el.classList.add('selected');
  const fahrzeug = el.getAttribute('data-type');
  const erlaubte = fahrzeug === "auto" ? [45, 90, 135, 180] : [90, 135, 180];
  const dauerSelect = document.getElementById("dauerwahl");
  dauerSelect.innerHTML = erlaubte.map(v => `<option value="${v}">${v} Minuten</option>`).join("");
  fillStandortDropdown(fahrzeug);
  updateZeitinfo();
}
function updateZeitinfo() {
  const dauer = parseInt(document.getElementById("dauerwahl").value || 0, 10);
  const time = document.getElementById("timewahl").value || "00:00";
  const [startHour, startMin] = time.split(':').map(Number);
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = startMinutes + dauer;
  const endHour = Math.floor(endMinutes / 60).toString().padStart(2, '0');
  const endMin = (endMinutes % 60).toString().padStart(2, '0');
  document.getElementById("zeitinfo").innerText =
    `Start: ${time} Uhr – Ende: ${endHour}:${endMin} Uhr`;
}
function fillStandortDropdown(fahrzeug) {
  const standortSelect = document.getElementById("standortwahl");
  let opts = [];
  if (fahrzeug === "lkw" || fahrzeug === "lkwanhaenger") {
    opts = STANDORT_LKW;
  } else {
    opts = STANDORTE_AUTO;
  }
  standortSelect.innerHTML = "";
  for (let o of opts) {
    standortSelect.innerHTML += `<option value="${o.value}">${o.label}</option>`;
  }
  toggleAdressfeld();
}
function toggleAdressfeld() {
  const block = document.getElementById("adressfeld-block");
  const sel = document.getElementById("standortwahl");
  const fahrzeug = document.querySelector('.fahrzeug-btn.selected')?.dataset.type || "auto";
  if ((fahrzeug === "lkw" || fahrzeug === "lkwanhaenger")) {
    block.style.display = "none";
  } else if (sel.value === "andere") {
    block.style.display = "block";
  } else {
    block.style.display = "none";
  }
}
function loadSchuelerListe() {
  const users = JSON.parse(localStorage.getItem("users") || '{}');
  const schuelerSelect = document.getElementById("schuelerSelect");
  schuelerSelect.innerHTML = "<option value=''>– Schüler auswählen –</option>";
  Object.keys(users).forEach(key => {
    const p = users[key].profil;
    schuelerSelect.innerHTML += `<option value="${key}">${p.vorname} ${p.nachname} (${p.halternummer || ''})</option>`;
  });
  autoFillSchuelerFields();
}
function autoFillSchuelerFields() {
  const users = JSON.parse(localStorage.getItem("users") || '{}');
  const selected = document.getElementById("schuelerSelect").value;
  const p = users[selected]?.profil || {};
  document.getElementById("schuelerVorname").value = p.vorname || "";
  document.getElementById("schuelerNachname").value = p.nachname || "";
  document.getElementById("schuelerHalternummer").value = p.halternummer || "";
  document.getElementById("schuelerTelefon").value = p.telefon || "";
  document.getElementById("schuelerEmail").value = p.email || "";
  document.getElementById("schuelerAdresse").value = p.adresse || "";
}
function editSchueler() {
  const selected = document.getElementById("schuelerSelect").value;
  if (!selected) return alert("Bitte zuerst einen Schüler auswählen.");
  window.open('admin-schueler-profil-edit.html?user=' + encodeURIComponent(selected), '_blank');
}
function confirmBuchung(e) {
  e?.preventDefault();
  const users = JSON.parse(localStorage.getItem("users") || '{}');
  const selected = document.getElementById("schuelerSelect").value;
  if (!selected || !users[selected] || !users[selected].profil) return alert("Bitte einen Schüler auswählen.");
  const p = users[selected].profil;

  const fahrzeug = document.querySelector('.fahrzeug-btn.selected')?.dataset.type;
  if (!fahrzeug) return alert("Bitte Fahrzeug wählen.");
  const erlaubteDauern = fahrzeug === "auto" ? [45, 90, 135, 180] : [90, 135, 180];
  const minutes = parseInt(document.getElementById("dauerwahl").value);
  if (!erlaubteDauern.includes(minutes)) return alert("Ungültige Dauer.");
  const blocks = Math.ceil(minutes / 15);

  const dateStr = document.getElementById("datewahl").value;
  const [yyyy, mm, dd] = dateStr.split('-').map(Number);
  const time = document.getElementById("timewahl").value || "00:00";
  const [hour, min] = time.split(':').map(Number);
  const bookingDate = new Date(yyyy, mm - 1, dd);
  const slot = hour * 4 + Math.floor(min / 15);
  let standort = document.getElementById("standortwahl").value;
  if (standort === "andere") { standort = document.getElementById("adressfeld").value; }
  if ((fahrzeug === "lkw" || fahrzeug === "lkwanhaenger") && standort !== "Platz Rosengarten, Wila") {
    alert("LKW und LKW-Anhänger können nur am Standort 'Platz Rosengarten, Wila' gebucht werden!"); return;
  }
  if (!standort) { alert("Bitte einen Standort auswählen oder Adresse eingeben!"); return; }
  for (let i = 0; i < blocks; i++) {
    const s = slot + i;
    const h = Math.floor(s / 4);
    const q = s % 4;
    const key = bookingDate.toDateString() + "_" + h + ":" + q;
    const val = localStorage.getItem(key);
    if (val === "sperre" || (val && val.startsWith("schueler|"))) {
      alert("Ein oder mehrere Slots sind bereits belegt oder gesperrt."); return;
    }
  }
  for (let i = 0; i < blocks; i++) {
    const s = slot + i;
    const h = Math.floor(s / 4);
    const q = s % 4;
    const key = bookingDate.toDateString() + "_" + h + ":" + q;
    const isMain = (i === 0);
    localStorage.setItem(key, [
      "schueler",
      `${p.vorname} ${p.nachname}`,
      fahrzeug,
      minutes,
      slot,
      isMain,
      standort,
      p.adresse || "",
      p.telefon || "",
      p.halternummer || "",
      p.email || ""
    ].join("|"));
  }
  closeModal();
  renderTableAndUebersicht();
}

// ========== SPERRLOGIK ==========

function sperreEinzelTag(datum, start, ende) {
  const [stundeStart, minStart] = start.split(":").map(Number);
  const [stundeEnde, minEnde] = ende.split(":").map(Number);
  const startSlot = stundeStart * 4 + Math.floor(minStart / 15);
  const endSlot = stundeEnde * 4 + Math.floor(minEnde / 15);
  for (let s = startSlot; s < endSlot; s++) {
    const h = Math.floor(s / 4);
    const q = s % 4;
    const key = datum.toDateString() + "_" + h + ":" + q;
    if (localStorage.getItem(key) === "forceopen") { localStorage.removeItem(key); }
    localStorage.setItem(key, "sperre");
  }
}
function entsperreEinzelTag(datum, start, ende) {
  const [stundeStart, minStart] = start.split(":").map(Number);
  const [stundeEnde, minEnde] = ende.split(":").map(Number);
  const startSlot = stundeStart * 4 + Math.floor(minStart / 15);
  const endSlot = stundeEnde * 4 + Math.floor(minEnde / 15);
  for (let s = startSlot; s < endSlot; s++) {
    const h = Math.floor(s / 4);
    const q = s % 4;
    const key = datum.toDateString() + "_" + h + ":" + q;
    localStorage.setItem(key, "forceopen");
  }
}
function sperreZeitraum() {
  const datumVon = document.getElementById('kalenderDatumVon').value;
  const datumBis = document.getElementById('kalenderDatumBis').value;
  const start = document.getElementById('kalenderStart').value;
  const ende = document.getElementById('kalenderEnde').value;
  if (!datumVon || !datumBis || !start || !ende) return alert("Bitte alle Felder ausfüllen!");
  let startDate = new Date(datumVon);
  const endDate = new Date(datumBis);
  while (startDate <= endDate) {
    sperreEinzelTag(new Date(startDate), start, ende);
    startDate.setDate(startDate.getDate() + 1);
  }
  renderTableAndUebersicht();
}
function entsperreZeitraum() {
  const datumVon = document.getElementById('kalenderDatumVon').value;
  const datumBis = document.getElementById('kalenderDatumBis').value;
  const start = document.getElementById('kalenderStart').value;
  const ende = document.getElementById('kalenderEnde').value;
  if (!datumVon || !datumBis || !start || !ende) return alert("Bitte alle Felder ausfüllen!");
  let startDate = new Date(datumVon);
  const endDate = new Date(datumBis);
  while (startDate <= endDate) {
    entsperreEinzelTag(new Date(startDate), start, ende);
    startDate.setDate(startDate.getDate() + 1);
  }
  renderTableAndUebersicht();
}

// ========== TERMIN LÖSCHEN ==========

function deleteBooking(key) {
  localStorage.removeItem(key);
  renderTableAndUebersicht();
}

// ========== WOCHE NAVIGIEREN ==========

function prevWeek() {
  const prev = new Date(currentMonday);
  prev.setDate(prev.getDate() - 7);
  currentMonday = prev;
  renderTableAndUebersicht();
}
function nextWeek() {
  const next = new Date(currentMonday);
  next.setDate(next.getDate() + 7);
  if (next <= maxDate) {
    currentMonday = next;
    renderTableAndUebersicht();
  }
}

// ========== LOGOUT ==========

function logout() {
  localStorage.clear();
  window.location.href = "index.html";
}

// ========== BUCHUNG-DETAILMODAL ==========

function showBookingDetailModal(booking) {
  document.querySelectorAll('.modal-overlay.booking-detail').forEach(m => m.remove());
  const modalHtml = `
    <div class="modal-overlay booking-detail" style="display:flex;">
      <div class="modal" style="padding:24px;max-width:410px;">
        <h3 style="margin-top:0;margin-bottom:17px;">Buchungsdetails</h3>
        <div style="font-size:1.07em;line-height:1.65;">
          <b>Schüler:</b> ${booking.user}<br>
          <b>Fahrzeug:</b> ${booking.fahrzeug}<br>
          <b>Dauer:</b> ${booking.duration} Minuten<br>
          <b>Start:</b> ${String(Math.floor(booking.startSlot / 4)).padStart(2,'0')}:${String((booking.startSlot % 4)*15).padStart(2,'0')} Uhr<br>
          <b>Standort:</b> ${booking.standort}<br>
          <b>Adresse:</b> ${booking.adresse}<br>
          <b>Telefon:</b> ${booking.telefon}<br>
        </div>
        <button onclick="document.body.querySelector('.modal-overlay.booking-detail').remove()" style="margin-top:18px;background:#007acc;color:#fff;border:none;padding:8px 19px;border-radius:7px;">Schliessen</button>
      </div>
    </div>
  `;
  const modal = document.createElement('div');
  modal.className = "modal-overlay booking-detail";
  modal.innerHTML = modalHtml;
  document.body.appendChild(modal);
}
