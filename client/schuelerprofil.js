// schuelerprofil.js

// ========== Begrüßung im Header ==========
document.addEventListener("DOMContentLoaded", function() {
  const user = localStorage.getItem("user") || "";
  const users = JSON.parse(localStorage.getItem("users")||"{}");
  const profil = users[user]?.profil || {};

  // Begrüßung setzen
  const gruss = document.getElementById("schueler-gruss");
  if(gruss) gruss.textContent = "Hallo, " + (profil.vorname || user) + (profil.nachname ? " " + profil.nachname : "") + "!";

  // Navigation korrekt markieren
  renderNavBar();

  // Profil-Daten anzeigen
  renderProfil();
});

// ========== Navigation ==========

function renderNavBar() {
  let nav = `
    <a href="schueler-kalender.html">Kalender</a>
    <a href="meine-termine.html">Meine Termine</a>
    <a href="schuelerprofil.html" class="active">Mein Profil</a>
    <a href="schuelerblatt.html">Schülerblatt</a>
  `;
  const navBar = document.getElementById("navBar");
  if (navBar) navBar.innerHTML = nav;
}

// ========== Logout Funktion ==========
document.addEventListener("DOMContentLoaded", function() {
  const logoutBtn = document.querySelector(".logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function() {
      localStorage.clear();
      window.location.href = "index.html";
    });
  }
});

// ========== Profil anzeigen ==========

function renderProfil() {
  const user = localStorage.getItem("user") || "";
  const users = JSON.parse(localStorage.getItem("users")||"{}");
  let daten = {};
  if (users[user] && users[user].profil) {
    daten = users[user].profil;
  } else {
    daten = {};
  }
  let html = '';

  // Persönliche Angaben
  html += `
    <div class="profil-section">
      <div class="profil-title">Persönliche Angaben</div>
      <div class="profil-row">
        <div>
          <label class="profil-label">Name</label>
          <input class="profil-input" id="profil-name" value="${daten.vorname ? (daten.vorname + " " + (daten.nachname || "")) : (daten.name || '')}" readonly>
        </div>
        <div>
          <label class="profil-label">Geburtsdatum</label>
          <input class="profil-input" id="profil-geb" type="date" value="${daten.geburtsdatum || ''}" readonly>
        </div>
      </div>
      <div class="profil-row">
        <div>
          <label class="profil-label">Telefon</label>
          <input class="profil-input" id="profil-tel" value="${daten.telefon || ''}" readonly>
        </div>
        <div>
          <label class="profil-label">E-Mail</label>
          <input class="profil-input" id="profil-mail" value="${daten.email || ''}" readonly>
        </div>
      </div>
      <label class="profil-label">Adresse</label>
      <input class="profil-input" id="profil-adr" value="${daten.adresse || ''}" readonly>
      <label class="profil-label">Halter-/Personennummer</label>
      <input class="profil-input" id="profil-halternr" value="${daten.halternummer || ''}" readonly placeholder="Nummer vom Lernfahrausweis">
    </div>
  `;

  // Lernfahrausweis
  html += `
    <div class="profil-section">
      <div class="profil-title">Lernfahrausweis</div>
      ${daten.ausweis ? `<img src="${daten.ausweis}" class="profil-img" alt="Ausweis">` : '<span class="hinweis">Kein Lernfahrausweis hochgeladen.</span>'}
    </div>
  `;

  html += `
    <div class="profil-section">
      <div class="profil-title">Feedback / Kommentar</div>
      <label class="profil-label">Kommentar / Hinweise</label>
      <textarea class="profil-textarea" id="profil-kommentar" readonly>${daten.kommentar || ''}</textarea>
    </div>
  `;

  const profilbereich = document.getElementById('profilbereich');
  if (profilbereich) profilbereich.innerHTML = html;
  // User-Wechsel-Block (wenn gewünscht)
  const changeuser = document.getElementById("changeuser");
  if (changeuser) changeuser.innerHTML = "";
}
