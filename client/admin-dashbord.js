// --- Zugriffsschutz: Nur Admin darf diese Seite sehen! ---
if (localStorage.getItem('role') !== 'admin') {
  window.location.href = "index.html";
}

// --- Adminname anzeigen ---
function getAdminName() {
  try {
    const users = JSON.parse(localStorage.getItem("users") || '{}');
    const user = localStorage.getItem("user");
    if (users[user] && users[user].profil) {
      const vorname = users[user].profil.vorname || "";
      const nachname = users[user].profil.nachname || "";
      return (vorname + " " + nachname).trim() || user || "";
    }
    return user || "Admin";
  } catch {
    return localStorage.getItem("user") || "Admin";
  }
}

// --- Adminname einsetzen ---
document.addEventListener("DOMContentLoaded", () => {
  // Name anzeigen
  const adminName = getAdminName();
  document.getElementById("adminName").textContent = adminName;

  // Notizen initialisieren
  const notesEl = document.getElementById('adminNotes');
  if (notesEl) {
    notesEl.value = localStorage.getItem("adminNotes") || "";
    notesEl.oninput = () => localStorage.setItem("adminNotes", notesEl.value);
  }

  // Logout-Button
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.onclick = logout;
  }

  // Suche
  const searchBtn = document.getElementById("searchBtn");
  if (searchBtn) {
    searchBtn.onclick = schuelerSuchen;
  }

  // Enter-Taste in Suche
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("keydown", function(e) {
      if (e.key === "Enter") schuelerSuchen();
    });
  }

  // Termine anzeigen
  renderTermine();
});

// --- Logout-Funktion ---
function logout() {
  localStorage.removeItem("user");
  localStorage.removeItem("role");
  window.location.href = "login.html";
}

// --- Termine laden (Platzhalter für LocalStorage) ---
async function ladeAlleTermine() {
  // Im echten Betrieb vom Server laden!
  return JSON.parse(localStorage.getItem("termine") || "[]");
}

// --- Schüler laden (Platzhalter für LocalStorage) ---
async function ladeAlleSchueler() {
  const users = JSON.parse(localStorage.getItem("users") || '{}');
  return Object.keys(users)
    .filter(k => users[k].role === "schueler")
    .map(k => ({
      username: k,
      ...users[k].profil,
      email: users[k].profil?.email,
      nachname: users[k].profil?.nachname,
      vorname: users[k].profil?.vorname,
      telefon: users[k].profil?.telefon
    }));
}

// --- Nächste Termine anzeigen ---
async function renderTermine() {
  const termine = await ladeAlleTermine();
  const jetzt = new Date();
  const bis = new Date();
  bis.setDate(jetzt.getDate() + 7);

  const kommende = termine.filter(t => {
    const td = new Date(t.datum);
    return td >= jetzt && td <= bis;
  }).sort((a, b) => new Date(a.datum) - new Date(b.datum));

  let html = "";
  if (!kommende.length) {
    html = `<div class="kein">Keine Termine in den nächsten 7 Tagen.</div>`;
  } else {
    for (let t of kommende) {
      html += `<div class="item"><b>${new Date(t.datum).toLocaleDateString("de-CH")}</b> – ${t.schueler || t.name || "Unbekannt"} – ${t.fahrzeug || "Fzg"} (${t.dauer || ""} Min)</div>`;
    }
  }
  const termineList = document.getElementById("termineList");
  if (termineList) termineList.innerHTML = html;
}

// --- Schnellsuche (Schüler) ---
async function schuelerSuchen() {
  const query = (document.getElementById("searchInput").value || "").toLowerCase();
  const schueler = await ladeAlleSchueler();
  const found = schueler.filter(s =>
    (s.vorname || "").toLowerCase().includes(query) ||
    (s.nachname || "").toLowerCase().includes(query) ||
    (s.email || "").toLowerCase().includes(query) ||
    (s.telefon || "").toLowerCase().includes(query) ||
    (s.username || "").toLowerCase().includes(query)
  );

  let html = "";
  if (!found.length) {
    html = "<div style='color:#888; margin-top:6px;'>Kein Schüler gefunden.</div>";
  } else {
    html = "<ul style='margin:8px 0 0 13px;'>";
    found.forEach(s => {
      html += `<li><b>${s.vorname || ""} ${s.nachname || ""}</b> (${s.username})<br><small>${s.email || "-"} / ${s.telefon || "-"}</small></li>`;
    });
    html += "</ul>";
  }
  document.getElementById("searchErgebnis").innerHTML = html;
}
