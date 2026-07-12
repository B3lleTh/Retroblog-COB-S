/* ─────────────────────────────────────────────
       On load: redirect if session exists
    ───────────────────────────────────────────── */
window.addEventListener("DOMContentLoaded", () => {
  if (Auth.isLoggedIn()) window.location.href = "dashboard.html";
});

/* ─────────────────────────────────────────────
       TABS
    ───────────────────────────────────────────── */
function switchTab(tab) {
  const isL = tab === "login";
  document.getElementById("tab-login").classList.toggle("active", isL);
  document.getElementById("tab-register").classList.toggle("active", !isL);
  document.getElementById("panel-login").classList.toggle("active", isL);
  document.getElementById("panel-register").classList.toggle("active", !isL);
  clearAlert("al-login");
  clearAlert("al-reg");
}

/* ─────────────────────────────────────────────
       ALERTS
    ───────────────────────────────────────────── */
function showAlert(id, msg, type) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.className = "alert " + type;
}

function clearAlert(id) {
  const el = document.getElementById(id);
  el.textContent = "";
  el.className = "alert";
}

/* ─────────────────────────────────────────────
       TOAST
    ───────────────────────────────────────────── */
function showToast(message) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('leaving');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3200);
}

/* ─────────────────────────────────────────────
       LOADING
    ───────────────────────────────────────────── */
function setLoading(btnId, spId, on) {
  const btn = document.getElementById(btnId);
  btn.disabled = on;
  btn.classList.toggle("loading", on);
  document.getElementById(spId).style.display = on ? "block" : "none";
}

/* ─────────────────────────────────────────────
       FIELD VALIDATION HELPERS
    ───────────────────────────────────────────── */
function fieldOk(inputId, fieldId) {
  const inp = document.getElementById(inputId);
  inp.classList.remove("invalid");
  inp.classList.add("valid");
  const err = document.getElementById("e-" + fieldId.replace("f-", ""));
  if (err) {
    err.textContent = "";
    err.classList.remove("show");
  }
  return true;
}

function fieldErr(inputId, fieldId, msg) {
  const inp = document.getElementById(inputId);
  inp.classList.remove("valid");
  inp.classList.add("invalid");
  const errId = "e-" + fieldId.replace("f-", "");
  const err = document.getElementById(errId);
  if (err) {
    err.textContent = msg;
    err.classList.add("show");
  }
  return false;
}

function validateRequired(inputId, fieldId, msg) {
  const val = document.getElementById(inputId).value.trim();
  if (!val) return fieldErr(inputId, fieldId, msg);
  return fieldOk(inputId, fieldId);
}

function validateEmail(inputId, fieldId) {
  const val = document.getElementById(inputId).value.trim();
  if (!val) return true; // no mostrar error mientras está vacío
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  if (!ok) return fieldErr(inputId, fieldId, "Ingresa un email válido.");
  return fieldOk(inputId, fieldId);
}

/* ─────────────────────────────────────────────
       PASSWORD RULES  (indicador de fuerza)
    ───────────────────────────────────────────── */
const RULES = {
  "rule-len": (v) => v.length >= 8,
  "rule-up": (v) => /[A-Z]/.test(v),
  "rule-num": (v) => /[0-9]/.test(v),
  "rule-sp": (v) => /[^A-Za-z0-9]/.test(v),
};

function onPwInput(val) {
  const rulesEl = document.getElementById("pw-rules");
  rulesEl.classList.toggle("visible", val.length > 0);
  Object.entries(RULES).forEach(([id, fn]) => {
    // FIX: usar "valid" para que coincida con loginDesign.css
    document.getElementById(id).classList.toggle("valid", fn(val));
  });
  const inp = document.getElementById("r-pw");
  if (val.length === 0) {
    inp.classList.remove("valid", "invalid");
  } else if (Object.values(RULES).every((fn) => fn(val))) {
    inp.classList.remove("invalid");
    inp.classList.add("valid");
  } else {
    inp.classList.remove("valid");
    inp.classList.add("invalid");
  }
}

function validatePw() {
  const val = document.getElementById("r-pw").value;
  if (!val) return fieldErr("r-pw", "f-r-pw", "Ingresa una contraseña.");
  if (!Object.values(RULES).every((fn) => fn(val)))
    return fieldErr(
      "r-pw",
      "f-r-pw",
      "La contraseña no cumple los requisitos.",
    );
  return fieldOk("r-pw", "f-r-pw");
}

function pwAllOk() {
  return Object.values(RULES).every((fn) =>
    fn(document.getElementById("r-pw").value),
  );
}

/* ─────────────────────────────────────────────
       PASSWORD TOGGLE
    ───────────────────────────────────────────── */
const EYE_OPEN = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
const EYE_OFF = `<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>`;

function togglePw(inputId, btn) {
  const inp = document.getElementById(inputId);
  const show = inp.type === "password";
  inp.type = show ? "text" : "password";
  btn.querySelector("svg").innerHTML = show ? EYE_OFF : EYE_OPEN;
}

/* ─────────────────────────────────────────────
       API
    ───────────────────────────────────────────── */
async function apiPost(path, body) {
  const res = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { ok: res.ok, data: await res.json() };
}

/* ─────────────────────────────────────────────
       LOGIN  (única definición — el toast se
       dispara ANTES de mandar el form, si faltan
       campos)
    ───────────────────────────────────────────── */
async function doLogin() {
  clearAlert("al-login");

  const emailVal = document.getElementById("l-email").value.trim();
  const pwVal = document.getElementById("l-pw").value;

  const emailOk = validateEmail("l-email", "f-l-email");
  const pwOk = validateRequired("l-pw", "f-l-pw", "Ingresa tu contraseña.");

  if (!emailVal) fieldErr("l-email", "f-l-email", "El email es requerido.");
  if (!pwVal) fieldErr("l-pw", "f-l-pw", "Ingresa tu contraseña.");

  if (!emailVal || !pwVal) {
    showToast("Missing fields — fill in your email and password to continue");
    return;
  }

  setLoading("btn-login", "sp-login", true);
  try {
    const { ok, data } = await apiPost("/auth/login", {
      email: emailVal,
      password: pwVal,
    });
    if (!ok) {
      showAlert("al-login", data.error || "No se pudo iniciar sesión.", "err");
      return;
    }
    Auth.saveSession(data);
    window.location.href = "dashboard.html";
  } catch {
    showAlert("al-login", "No se pudo conectar con el servidor.", "err");
  } finally {
    setLoading("btn-login", "sp-login", false);
  }
}

/* ─────────────────────────────────────────────
       REGISTER
    ───────────────────────────────────────────── */
async function doRegister() {
  clearAlert("al-reg");

  const nameVal = document.getElementById("r-name").value.trim();
  const emailVal = document.getElementById("r-email").value.trim();
  const pwVal = document.getElementById("r-pw").value;

  const n = nameVal
    ? fieldOk("r-name", "f-r-name")
    : fieldErr("r-name", "f-r-name", "El nombre es requerido.");
  const e = emailVal
    ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)
      ? fieldOk("r-email", "f-r-email")
      : fieldErr("r-email", "f-r-email", "Ingresa un email válido.")
    : fieldErr("r-email", "f-r-email", "El email es requerido.");
  const p = pwVal
    ? pwAllOk()
      ? fieldOk("r-pw", "f-r-pw")
      : fieldErr("r-pw", "f-r-pw", "La contraseña no cumple los requisitos.")
    : fieldErr("r-pw", "f-r-pw", "Ingresa una contraseña.");

  if (!n || !e || !p) {
    if (pwVal) document.getElementById("pw-rules").classList.add("visible");
    showToast("Missing fields — check the highlighted inputs");
    return;
  }

  setLoading("btn-reg", "sp-reg", true);
  try {
    const { ok, data } = await apiPost("/auth/register", {
      name: nameVal,
      email: emailVal,
      password: pwVal,
    });
    if (!ok) {
      showAlert("al-reg", data.error || "No se pudo crear la cuenta.", "err");
      return;
    }
    showAlert("al-reg", "Cuenta creada. Revisa tu email para el código.", "ok");
    sessionStorage.setItem("bp_pending_email", emailVal);
    setTimeout(() => {
      window.location.href = "verify.html";
    }, 1800);
  } catch {
    showAlert("al-reg", "No se pudo conectar con el servidor.", "err");
  } finally {
    setLoading("btn-reg", "sp-reg", false);
  }
}

/* Enter key */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  document.getElementById("panel-login").classList.contains("active")
    ? doLogin()
    : doRegister();
});