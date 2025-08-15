// Zugriffsschutz: Nur Admin darf diese Seite sehen!
if (localStorage.getItem('role') !== 'admin') {
  window.location.href = "index.html";
}

// Hilfsfunktion: Parameter aus URL holen
function getParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

// Profil beim Laden einfügen
document.addEventListener("DOMContentLoaded", function() {
  const username = getParam('user');
  let users = JSON.parse(localStorage.getItem("users") || '{}');

  if (!username || !users[username]) {
    alert("Schüler nicht gefunden."); 
    window.location.href = "admin-schueler-profil.html";
    return;
  }

  const profil = users[username].profil || {};
  document.getElementById("vorname").value = profil.vorname || "";
  document.getElementById("nachname").value = profil.nachname || "";
  document.getElementById("telefon").value = profil.telefon || "";
  document.getElementById("halternummer").value = profil.halternummer || "";
  document.getElementById("email").value = profil.email || "";

  // Vorhandenes Ausweisbild anzeigen, falls vorhanden
  if (users[username].ausweisImg) {
    showAusweisImg(users[username].ausweisImg);
  }

  // File-Input Listener
  document.getElementById("ausweis").addEventListener("change", previewAusweis);

  // Formular-Submit Handler
  document.getElementById("profilForm").addEventListener("submit", function(e) {
    e.preventDefault();

    // Profil-Objekt aktualisieren
    profil.vorname = document.getElementById("vorname").value.trim();
    profil.nachname = document.getElementById("nachname").value.trim();
    profil.telefon = document.getElementById("telefon").value.trim();
    profil.halternummer = document.getElementById("halternummer").value.trim();
    profil.email = document.getElementById("email").value.trim();
    users[username].profil = profil;

    // Datei-Upload prüfen
    const ausweisInput = document.getElementById('ausweis');
    if (ausweisInput.files && ausweisInput.files[0]) {
      const file = ausweisInput.files[0];
      if (file.size > 2 * 1024 * 1024) {
        alert("Bild ist zu groß! (max. 2 MB)");
        return false;
      }
      const reader = new FileReader();
      reader.onload = function(e) {
        users[username].ausweisImg = e.target.result;
        localStorage.setItem("users", JSON.stringify(users));
        alert("Profil gespeichert.");
        window.location.href = "admin-schueler-profil.html";
      };
      reader.readAsDataURL(file);
    } else {
      // Kein neues Bild, ggf. altes bleibt bestehen
      localStorage.setItem("users", JSON.stringify(users));
      alert("Profil gespeichert.");
      window.location.href = "admin-schueler-profil.html";
    }
  });
});

// Bild-Vorschau beim Datei-Upload
function previewAusweis() {
  const input = document.getElementById('ausweis');
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      showAusweisImg(e.target.result);
    };
    reader.readAsDataURL(input.files[0]);
  }
}
function showAusweisImg(dataURL) {
  document.getElementById('ausweisPreview').innerHTML =
    `<img src="${dataURL}" class="ausweis-img" alt="Lernfahrausweis">`;
}
