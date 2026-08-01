/*
  PLACEHOLDER AUTH LOGIC
  -----------------------
  This is not real authentication yet — no server, no verification email.
  It exists so the sign-up/login pages are functional while we wait to
  wire up Supabase. Once Supabase is set up, the two functions below
  (handleSignup and handleLogin) get replaced with real Supabase calls —
  the HTML/CSS does not need to change.
*/

// Password show/hide toggles
document.querySelectorAll(".password-toggle").forEach(btn => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
    btn.style.opacity = isHidden ? "1" : "0.55";
  });
});

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const confirm = document.getElementById("signupConfirm").value;
    const errorEl = document.getElementById("signupError");
    const noteEl = document.getElementById("signupNote");

    errorEl.hidden = true;
    noteEl.hidden = true;

    if (password !== confirm) {
      errorEl.textContent = "Passwords don't match.";
      errorEl.hidden = false;
      return;
    }
    if (password.length < 6) {
      errorEl.textContent = "Password must be at least 6 characters.";
      errorEl.hidden = false;
      return;
    }

    // Placeholder: store a mock account locally.
    // Real version: supabase.auth.signUp({ email, password })
    const mockUser = { name, email, role: "user" };
    localStorage.setItem("trail-current-user", JSON.stringify(mockUser));

    noteEl.hidden = false;
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1200);
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const errorEl = document.getElementById("loginError");
    errorEl.hidden = true;

    if (!email || !password) {
      errorEl.textContent = "Enter your email and password.";
      errorEl.hidden = false;
      return;
    }

    // Placeholder: accept any email/password combo for now.
    // Real version: supabase.auth.signInWithPassword({ email, password })
    const mockUser = { email, role: "user" };
    localStorage.setItem("trail-current-user", JSON.stringify(mockUser));
    window.location.href = "dashboard.html";
  });
}
