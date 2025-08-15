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

// Hilfsfunktion: Bild zu Base64 konvertieren
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Registrierung-Formular verarbeiten
document.getElementById("registerForm").onsubmit = async function(e) {
  e.preventDefault();
  const vorname = document.getElementById("vorname").value.trim();
  const nachname = document.getElementById("nachname").value.trim();
  const telefon = document.getElementById("telefon").value.trim();
  const halternummer = document.getElementById("halternummer").value.trim();
  const email = document.getElementById("email").value.trim();
  const geburtsdatum = document.getElementById("geburtsdatum").value;
  const adresse = document.getElementById("adresse").value.trim();
  const kategorie = document.getElementById("kategorie").value;
  const ausweisInput = document.getElementById("ausweisBild");
  const formMessage = document.getElementById("formMessage");
  formMessage.textContent = "";
  formMessage.className = "";

  // Prüfen auf Pflichtfelder und Kategorie
  if (!vorname || !nachname || !telefon || !halternummer || !email || !geburtsdatum || !adresse || !kategorie) {
    formMessage.textContent = "Bitte alle Felder korrekt ausfüllen!";
    formMessage.className = "form-error";
    return;
  }
  if (!kategorie) {
    formMessage.textContent = "Bitte eine Kategorie auswählen!";
    formMessage.className = "form-error";
    return;
  }

  // Schlüssel generieren (z.B. "muster_m1245309")
  const key = (nachname + "_" + halternummer).toLowerCase().replace(/\s+/g, "");
  const users = JSON.parse(localStorage.getItem("users") || '{}');
  if (users[key]) {
    formMessage.textContent = "Ein Schüler mit diesem Nachnamen und dieser Halternummer ist bereits registriert!";
    formMessage.className = "form-error";
    return;
  }

  // Führerausweis-Bild laden (optional)
  let ausweisBildData = "";
  if (ausweisInput.files && ausweisInput.files[0]) {
    ausweisBildData = await fileToBase64(ausweisInput.files[0]);
  }

  // Daten speichern
  users[key] = {
    profil: {
      vorname,
      nachname,
      telefon,
      halternummer,
      email,
      geburtsdatum,
      adresse,
      kategorie,
      ausweisBild: ausweisBildData
    }
  };
  localStorage.setItem("users", JSON.stringify(users));
  formMessage.textContent = "Schüler erfolgreich registriert!";
  formMessage.className = "form-success";
  setTimeout(() => { window.location.href = "admin-schueler-profil.html"; }, 1200);
};
