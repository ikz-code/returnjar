import { supabase } from "./supabase-client.js";

const loginUrl = new URL("./login.html", window.location.href);
const nextPath = (window.location.pathname === "/" ? "/index.html" : window.location.pathname)
  + window.location.search + window.location.hash;
loginUrl.searchParams.set("next", nextPath);

try {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    window.location.replace(loginUrl.href);
  } else {
    document.body.classList.remove("auth-pending");
    const accountEmail = document.querySelector("#account-email");
    if (accountEmail) accountEmail.textContent = data.user.email || "Account";

    document.querySelector("#sign-out")?.addEventListener("click", async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        button.disabled = false;
        window.alert("Unable to sign out. Please try again.");
        return;
      }
      window.location.replace("./login.html");
    });
  }
} catch {
  window.location.replace(loginUrl.href);
}
