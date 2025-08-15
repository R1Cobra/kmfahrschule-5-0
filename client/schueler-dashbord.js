// ==== TEST-LOGIN-BUTTON (nur für Entwicklung, später entfernen!) ====
function testLoginSchueler() {
  let name = prompt('Vorname (z.B. Kevin):', 'Kevin');
  if (!name) return;
  let nachname = prompt('Nachname:', 'Muster');
  if (!nachname) return;
  let email = prompt('E-Mail:', (name+'.'+nachname+'@example.com').toLowerCase());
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
}

// ==== Rollenprüfung (nur SCHÜLER erlaubt) ====
if (localStorage.getItem('role') !== 'schueler') {
  window.location.href = "index.html";
}

// Profil aus localStorage
const user = localStorage.getItem("user");
const users = JSON.parse(localStorage.getItem("users")||"{}");

// Begrüßung im Header und Nav-Bar aufbauen
document.addEventListener("DOMContentLoaded", function() {
  const profil = users[user]?.profil || {};
  const gruss = document.getElementById("schueler-gruss");
  if(gruss) gruss.textContent = "Hallo, " + (profil.vorname || user) + (profil.nachname ? " " + profil.nachname : "") + "!";
  renderNavBar();
  renderUserInfo();
  renderSchuelerTermine();
});

function logout() {
  localStorage.clear();
  window.location.href = "index.html";
}

// Navigation Bar (immer identisch auf allen Seiten)
function renderNavBar() {
  document.getElementById("dashboard-nav").innerHTML = `
    <a href="schueler-kalender.html">Kalender</a>
    <a href="meine-termine.html">Meine Termine</a>
    <a href="schuelerprofil.html">Mein Profil</a>
    <a href="schuelerblatt.html">Schülerblatt</a>
  `;
}

// Userinfos anzeigen
function renderUserInfo() {
  const profil = users[user]?.profil || {};
  document.getElementById("user-info").innerHTML = `
    <div class="username">Hallo, ${profil.vorname || user} ${profil.nachname || ""}!</div>
    <div class="userrole">Du bist als Schüler angemeldet.</div>
    <div class="userdetails">
      Halternummer: <b>${profil.halternummer || "–"}</b><br>
      Führerscheinklasse: <b>${(Array.isArray(profil.klasse) ? profil.klasse.join(', ') : profil.klasse)||'-'}</b><br>
      Email: <b>${profil.email||'-'}</b><br>
      Telefon: <b>${profil.phone||profil.telefon||'-'}</b>
    </div>
  `;
}

// Dummy-Termine anzeigen
function renderSchuelerTermine() {
  let termine = [];
  for(let i=0;i<localStorage.length;i++) {
    let key = localStorage.key(i);
    let val = localStorage.getItem(key);
    if(val && val.startsWith("schueler|"+user+"|")) {
      const parts = key.split("_");
      if(parts.length === 2) {
        termine.push({
          datum: parts[0],
          zeit: parts[1].replace(":", ":") + "0",
          info: val
        });
      }
    }
  }
  if(termine.length) {
    termine.sort((a,b)=>a.datum.localeCompare(b.datum));
    document.getElementById("dash-list").innerHTML = `<h4>Nächste Buchungen:</h4>
      <ul>`+termine.map(t=>`<li>${t.datum}, ${t.zeit.replace(':',':')} Uhr</li>`).join("")+`</ul>`;
  } else {
    document.getElementById("dash-list").innerHTML = "<i>Keine gebuchten Termine.</i>";
  }
}
