// Kurzfunktion für sichere Element-Auswahl
function $(id) { return document.getElementById(id); }

// ================== DEV-TEST-LOGIN (ADMIN) ==================
if ($("testAdminBtn")) {
  $("testAdminBtn").onclick = function() {
    localStorage.setItem('role', 'admin');
    localStorage.setItem('user', 'marco@kmf.ch');
    localStorage.setItem('name', 'Marco');
    alert('TEST-LOGIN gesetzt!\n\nJetzt Seite neu laden.');
    window.location.href = "admin-dashboard.html";
  };
}

// ================== DEV-TEST-LOGIN (SCHÜLER) ==================
if ($("testSchuelerBtn")) {
  $("testSchuelerBtn").onclick = function() {
    let name = prompt('Vorname (z.B. Kevin):', 'Kevin');
    if (!name) return;
    let nachname = prompt('Nachname:', 'Muster');
    if (!nachname) return;
    let email = prompt('E-Mail:', (name+'.'+nachname+'@example.com').toLowerCase());
    if (!email) return;
    localStorage.setItem('role', 'schueler');
    localStorage.setItem('user', email);
    localStorage.setItem('name', name + ' ' + nachname);
    // Optional: Dummy-Profil speichern (lokal)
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
    window.location.href = "schueler-dashboard.html";
  };
}

// ================== LOGIN ==================
if ($("loginBtn")) {
  $("loginBtn").onclick = async function() {
    const email = $("username").value.trim();
    const passwort = $("password").value;
    if (!email || !passwort) {
      alert("Bitte E-Mail und Passwort eingeben!");
      return;
    }
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, passwort })
      });
      const data = await res.json();
      if (!data || typeof data !== "object" || !data.success) {
        alert(data && data.message ? data.message : "Login fehlgeschlagen.");
        return;
      }
      if (!data.rolle) {
        alert("Der Server hat keine Rolle geliefert. Bitte Support kontaktieren.");
        return;
      }
      let backendRole = (data.rolle || "").toLowerCase();
      let role = backendRole === "admin" ? "admin" : backendRole === "schueler" ? "schueler" : null;
      if (!role) {
        alert("Unbekannte Rolle erhalten: '" + data.rolle + "'.");
        return;
      }
      localStorage.setItem("role", role);
      localStorage.setItem("user", data.email || email);
      localStorage.setItem("name", data.name || "");
      // Weiterleitung je nach Rolle
      if (role === "admin") {
        window.location.href = "admin-dashboard.html";
      } else {
        window.location.href = "schueler-dashboard.html";
      }
    } catch (e) {
      alert("Verbindung zum Server fehlgeschlagen!");
    }
  };
}

// ================== REGISTRIERUNG anzeigen/ausblenden ==================
if ($("toggleRegisterBtn")) {
  $("toggleRegisterBtn").onclick = function() {
    const form = $("registerForm");
    if (!form) return;
    form.reset();
    $("registerMsg").innerHTML = "";
    form.style.display = (form.style.display === "flex") ? "none" : "flex";
    if (form.style.display === "flex") {
      $("reg-username").focus();
    }
  };
}
if ($("cancelRegisterBtn")) {
  $("cancelRegisterBtn").onclick = function() {
    $("registerForm").style.display = "none";
    $("registerMsg").innerHTML = "";
  };
}

// ================== REGISTRIERUNG absenden ==================
if ($("registerForm")) {
  $("registerForm").onsubmit = async function(event) {
    event.preventDefault();
    const name = $("reg-username").value.trim();
    const email = $("reg-email").value.trim();
    const passwort = $("reg-password").value;
    const msgDiv = $("registerMsg");
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, passwort })
      });
      const data = await res.json();
      if (data.success) {
        msgDiv.innerHTML = '<span class="success-msg">' + data.message + '</span>';
        setTimeout(() => {
          $("registerForm").style.display = "none";
          $("registerMsg").innerHTML = "";
          $("username").value = name;
          $("password").value = "";
          $("username").focus();
        }, 1600);
      } else {
        msgDiv.innerHTML = '<span class="error-msg">' + data.message + '</span>';
      }
    } catch (e) {
      msgDiv.innerHTML = '<span class="error-msg">Verbindung zum Server fehlgeschlagen!</span>';
    }
  };
}

// ================== ENTER-Taste zum Einloggen ==================
document.addEventListener("keydown", function(e){
  if(e.key === "Enter" && document.activeElement.tagName !== "TEXTAREA") {
    if ($("loginBtn")) $("loginBtn").click();
  }
});

// ================== Autofokus auf Username beim Laden ==================
window.onload = function() {
  if ($("username")) $("username").focus();
};
