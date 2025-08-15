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

// Schülerliste aus localStorage laden und anzeigen
function loadSchueler() {
  const schuelerBody = document.getElementById('schuelerTableBody');
  const emptyMsg = document.getElementById('emptyMsg');
  schuelerBody.innerHTML = "";
  let users = JSON.parse(localStorage.getItem('users') || '{}');
  let found = false;

  for (let uname in users) {
    // Rolle muss "schueler" sein, sonst ignorieren
    if (users[uname].role === "schueler") {
      found = true;
      const profil = users[uname].profil || {};
      schuelerBody.innerHTML += `
        <tr>
          <td>${(profil.vorname || "")} ${(profil.nachname || uname)}</td>
          <td>${profil.email || ""}</td>
          <td>${profil.telefon || ""}</td>
          <td>
            <a class="btn" href="admin-schueler-profil.html?user=${encodeURIComponent(uname)}">Profil</a>
            <a class="btn" href="admin-schuelerblatt.html?user=${encodeURIComponent(uname)}">Schülerblatt</a>
          </td>
        </tr>
      `;
    }
  }
  emptyMsg.style.display = found ? "none" : "block";
}

// Beim Laden der Seite Schüler anzeigen
window.addEventListener('DOMContentLoaded', loadSchueler);

// Optional: Auch nach Back/Forward im Browser neu laden
window.onpageshow = function() {
  loadSchueler();
};
