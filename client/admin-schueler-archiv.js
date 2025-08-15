// Zugriffsschutz: Nur Admin darf diese Seite sehen!
if (localStorage.getItem('role') !== 'admin') {
  window.location.href = "index.html";
}

// Logout-Funktion
document.getElementById("logoutBtn").onclick = function() {
  localStorage.clear();
  window.location.href = "index.html";
};

// Archiv anzeigen/rendern
function renderArchiv() {
  const archiv = JSON.parse(localStorage.getItem("archiv") || '{}');
  let keys = Object.keys(archiv).filter(k => archiv[k].profil);

  // Alphabetisch nach Vorname sortieren
  keys.sort((a, b) => {
    const aN = (archiv[a].profil.vorname || "").toLowerCase();
    const bN = (archiv[b].profil.vorname || "").toLowerCase();
    return aN.localeCompare(bN);
  });

  let html = "";
  if (keys.length === 0) {
    html = '<div class="empty-hint">Keine archivierten Schüler.</div>';
  } else {
    html = `<table class="archiv-tabelle" style="width:100%;">
      <thead>
        <tr>
          <th>Vorname</th>
          <th>Nachname</th>
          <th>Telefon</th>
          <th>Halternummer</th>
          <th>E-Mail</th>
          <th>Kategorie</th>
          <th>Führerausweis</th>
          <th>Aktion</th>
        </tr>
      </thead>
      <tbody>`;
    keys.forEach(username => {
      const p = archiv[username].profil;
      html += `<tr>
        <td>${p.vorname || ""}</td>
        <td>${p.nachname || ""}</td>
        <td>${p.telefon || ""}</td>
        <td>${p.halternummer || ""}</td>
        <td>${p.email || ""}</td>
        <td>${p.kategorie || ""}</td>
        <td>${
          p.ausweisBild
            ? `<a href="${p.ausweisBild}" target="_blank" title="Bild öffnen"><img src="${p.ausweisBild}" style="max-height:35px;vertical-align:middle;border-radius:5px;"></a>`
            : '<span style="color:#aaa;">–</span>'
        }</td>
        <td>
          <button class="btn-restore" data-username="${username}">Wiederherstellen</button>
        </td>
      </tr>`;
    });
    html += "</tbody></table>";
  }
  document.getElementById("archivTable").innerHTML = html;

  // Restore-Button EventListener (delegiert)
  document.querySelectorAll(".btn-restore").forEach(btn => {
    btn.onclick = function() {
      const username = this.getAttribute("data-username");
      restoreUser(username);
    };
  });
}

// Wiederherstellen eines Schülers
function restoreUser(username) {
  const archiv = JSON.parse(localStorage.getItem("archiv") || '{}');
  const users = JSON.parse(localStorage.getItem("users") || '{}');
  if (archiv[username]) {
    users[username] = archiv[username];
    delete archiv[username];
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("archiv", JSON.stringify(archiv));
    renderArchiv();
    alert("Schüler wurde wiederhergestellt.");
  }
}

// Initiales Rendering bei Seitenaufruf
renderArchiv();

// Nochmaliges Rendering, falls Seite aus Cache geladen wird (z.B. zurück-Button)
window.onpageshow = function() {
  renderArchiv();
};
