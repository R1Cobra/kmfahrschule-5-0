// DEV-LOGIN-BUTTON (nur für Entwicklung)
document.getElementById('devLoginBtn')?.addEventListener('click', function() {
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
function logout() {
  localStorage.clear();
  window.location.href = "index.html";
}
document.getElementById('logoutBtn')?.addEventListener('click', function(e) {
  e.preventDefault();
  logout();
});

// Dummy-Daten für Demo (werden nur einmal angelegt)
function ensureDummyUsers() {
  if (!localStorage.getItem("users")) {
    const dummy = {
      "schueler1": { profil: { vorname: "Luca", nachname:"Muster", telefon: "+41791234567", halternummer: "M1245309", email: "luca@demo.ch", kategorie: "Kat. B" }},
      "schueler2": { profil: { vorname: "Maya", nachname:"Test", telefon: "+41761239876", halternummer: "M8932742", email: "maya@testmail.ch", kategorie: "Kat. BE" }},
      "schueler3": { profil: { vorname: "Jonas", nachname:"Beispiel", telefon: "+41761112233", halternummer: "M3322111", email: "jonas@beispiel.ch", kategorie: "Kat. C" }},
    };
    localStorage.setItem("users", JSON.stringify(dummy));
  }
}

// Schülerliste anzeigen
function renderSchuelerliste() {
  ensureDummyUsers();
  const users = JSON.parse(localStorage.getItem("users") || '{}');
  let keys = Object.keys(users).filter(k => users[k].profil);

  // Suche nach Suchbegriff
  const search = (document.getElementById("searchInput")?.value || "").toLowerCase();
  if (search) {
    keys = keys.filter(username => {
      const p = users[username].profil;
      return (
        (p.vorname && p.vorname.toLowerCase().includes(search)) ||
        (p.nachname && p.nachname.toLowerCase().includes(search)) ||
        (p.telefon && p.telefon.toLowerCase().includes(search)) ||
        (p.halternummer && p.halternummer.toLowerCase().includes(search)) ||
        (p.email && p.email.toLowerCase().includes(search)) ||
        (p.kategorie && p.kategorie.toLowerCase().includes(search))
      );
    });
  }

  // Sortierung (alphabetisch nach Vorname)
  keys.sort((a, b) => {
    const aN = (users[a].profil.vorname || "").toLowerCase();
    const bN = (users[b].profil.vorname || "").toLowerCase();
    return aN.localeCompare(bN);
  });

  let html = "";
  if (keys.length === 0) {
    html = '<div class="empty-hint">Keine Schüler gefunden.</div>';
  } else {
    html = `<table>
      <thead>
        <tr>
          <th>Vorname</th>
          <th>Nachname</th>
          <th>Telefon</th>
          <th>Halternummer</th>
          <th>E-Mail</th>
          <th>Kategorie</th>
          <th>Aktion</th>
        </tr>
      </thead>
      <tbody>`;
    keys.forEach(username => {
      const p = users[username].profil;
      html += `<tr>
        <td>${p.vorname || ""}</td>
        <td>${p.nachname || ""}</td>
        <td>${p.telefon || ""}</td>
        <td>${p.halternummer || ""}</td>
        <td>${p.email || ""}</td>
        <td>${p.kategorie || ""}</td>
        <td>
          <a class="action-btn btn-profil" href="admin_schueler_profil_view.html?user=${encodeURIComponent(username)}">Profil</a>
          <a class="action-btn btn-blatt" href="admin_schuelerblatt.html?user=${encodeURIComponent(username)}">Schülerblatt</a>
          <button class="action-btn btn-archiv" onclick="archiveUser('${username}')">Archivieren</button>
        </td>
      </tr>`;
    });
    html += "</tbody></table>";
  }
  document.getElementById("schuelerlisteTable").innerHTML = html;
}

// Archivieren = ins "archiv" verschieben, nicht löschen!
function archiveUser(username) {
  if (confirm("Möchtest du diesen Schüler wirklich archivieren?")) {
    const users = JSON.parse(localStorage.getItem("users") || '{}');
    const archiv = JSON.parse(localStorage.getItem("archiv") || '{}');
    archiv[username] = users[username];
    archiv[username].archiviertAm = new Date().toISOString();
    delete users[username];
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("archiv", JSON.stringify(archiv));
    renderSchuelerliste();
  }
}

// EventListener für Suche
document.getElementById("searchInput")?.addEventListener("input", renderSchuelerliste);

// Initial render
window.addEventListener("DOMContentLoaded", renderSchuelerliste);

// Auch bei Seitenwiederherstellung (z.B. zurück-Button)
window.onpageshow = function() {
  renderSchuelerliste();
};
