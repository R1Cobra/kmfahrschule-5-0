// Zugriffsschutz: Nur Admin darf hier rein
if (localStorage.getItem('role') !== 'admin') {
  window.location.href = "index.html";
}

// Hilfsfunktion: GET-Parameter aus URL holen
function getParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

const username = getParam('user');
let users = JSON.parse(localStorage.getItem("users") || '{}');

// Fehleranzeige
function showFehler(text) {
  document.getElementById('profilCard').style.display = 'none';
  const errorDiv = document.getElementById('errorMsg');
  if (errorDiv) {
    errorDiv.textContent = text;
    errorDiv.style.display = 'block';
    setTimeout(function(){
      window.location.href = "admin-schueler-profil.html";
    }, 1800);
  }
}

// Initiales Rendering
function renderProfil() {
  if (!username || !users[username]) {
    showFehler("Schüler nicht gefunden oder kein User-Parameter übergeben.");
    return;
  }

  document.getElementById('profilCard').style.display = '';
  const errorDiv = document.getElementById('errorMsg');
  if (errorDiv) errorDiv.style.display = 'none';
  const profil = users[username].profil || {};

  document.getElementById("vorname").value = profil.vorname || "";
  document.getElementById("nachname").value = profil.nachname || "";
  document.getElementById("telefon").value = profil.telefon || "";
  document.getElementById("halternummer").value = profil.halternummer || "";
  document.getElementById("email").value = profil.email || "";
  document.getElementById("kategorie").value = profil.kategorie || "";

  // Ausweisbild anzeigen (falls schon vorhanden)
  let imgData = users[username].ausweisImg || (profil.ausweisBild || "");
  if (imgData) {
    showAusweisImg(imgData);
  }
}

// Bildvorschau beim Upload
function previewAusweis() {
  const input = document.getElementById('ausweis');
  if (input && input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      showAusweisImg(e.target.result);
    }
    reader.readAsDataURL(input.files[0]);
  }
}

// Vorschau-Bild im DOM anzeigen
function showAusweisImg(dataURL) {
  const preview = document.getElementById('ausweisPreview');
  if (preview) {
    preview.innerHTML =
      `<img src="${dataURL}" class="ausweis-img-thumb" alt="Lernfahrausweis">
       <span class="ausweis-link-icon" title="Bild in Originalgröße öffnen" onclick="window.open('${dataURL}','_blank')">🔍</span>`;
  }
}

// Profil speichern
function saveProfil(e) {
  if (e) e.preventDefault();
  if (!users[username]) {
    showFehler("Schüler nicht gefunden.");
    return false;
  }
  const profil = users[username].profil || {};
  profil.vorname = document.getElementById("vorname").value.trim();
  profil.nachname = document.getElementById("nachname").value.trim();
  profil.telefon = document.getElementById("telefon").value.trim();
  profil.halternummer = document.getElementById("halternummer").value.trim();
  profil.email = document.getElementById("email").value.trim();
  profil.kategorie = document.getElementById("kategorie").value;
  users[username].profil = profil;

  // Ausweis-Bild speichern (als DataURL im localStorage)
  const ausweisInput = document.getElementById('ausweis');
  if (ausweisInput && ausweisInput.files && ausweisInput.files[0]) {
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
    }
    reader.readAsDataURL(file);
    return false;
  } else {
    // Kein neues Bild, ggf. altes lassen
    localStorage.setItem("users", JSON.stringify(users));
    alert("Profil gespeichert.");
    window.location.href = "admin-schueler-profil.html";
  }
  return false;
}

// DEV-TEST-LOGIN-Knopf (optional, Debug-Only!)
document.getElementById('devLoginBtn')?.addEventListener('click', function(){
  localStorage.setItem('role', 'admin');
  window.location.reload();
});

// EventListener nach DOM-Load setzen
window.addEventListener('DOMContentLoaded', function(){
  // Initial rendering
  renderProfil();

  // Save-Funktion an Formular anhängen
  const profilForm = document.getElementById('profilForm');
  if (profilForm) {
    profilForm.onsubmit = saveProfil;
  }
  // Bildvorschau bei Upload
  const ausweisInput = document.getElementById('ausweis');
  if (ausweisInput) {
    ausweisInput.addEventListener('change', previewAusweis);
  }
});
