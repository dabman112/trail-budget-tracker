/*
  REAL AUTH LOGIC — powered by Supabase.
  Sign up sends a verification email (Supabase handles this automatically
  since "Confirm email" is enabled). The user can only log in after
  clicking the link in that email.
*/

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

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

if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const confirm = document.getElementById("signupConfirm").value;
    const errorEl = document.getElementById("signupError");
    const noteEl = document.getElementById("signupNote");
    const submitBtn = signupForm.querySelector("button[type=submit]");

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

    submitBtn.disabled = true;
    submitBtn.textContent = "Creating account…";

    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name }
      }
    });

    submitBtn.disabled = false;
    submitBtn.textContent = "Create account";

    if (error) {
      errorEl.textContent = error.message;
      errorEl.hidden = false;
      return;
    }

    // Email confirmation is on, so there's no session yet.
    noteEl.textContent = "Account created! Check your email for a verification link, then sign in.";
    noteEl.hidden = false;
    signupForm.reset();
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const errorEl = document.getElementById("loginError");
    const submitBtn = loginForm.querySelector("button[type=submit]");

    errorEl.hidden = true;

    if (!email || !password) {
      errorEl.textContent = "Enter your email and password.";
      errorEl.hidden = false;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Signing in…";

    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

    submitBtn.disabled = false;
    submitBtn.textContent = "Sign in";

    if (error) {
      // Supabase returns "Email not confirmed" if they haven't clicked the link yet
      errorEl.textContent = error.message;
      errorEl.hidden = false;
      return;
    }

    window.location.href = "dashboard.html";
  });
}
