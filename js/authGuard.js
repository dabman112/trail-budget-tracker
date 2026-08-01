/*
  DASHBOARD ROUTE GUARD
  Runs before the dashboard renders. If there's no logged-in Supabase
  session, bounce back to the login page immediately.
*/
(async function guardDashboard() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    window.location.href = "login.html";
    return;
  }

  // Show the signed-in user's email in the header, and wire up sign out.
  const userEmailEl = document.getElementById("userEmail");
  if (userEmailEl) {
    userEmailEl.textContent = session.user.email;
  }

  const signOutBtn = document.getElementById("signOutBtn");
  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      await supabaseClient.auth.signOut();
      window.location.href = "login.html";
    });
  }

  document.body.style.visibility = "visible";
})();
