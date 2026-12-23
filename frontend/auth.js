import { supabase } from "./supabase-client.js";

const form = document.querySelector("#auth-form");
const status = document.querySelector("#auth-status");
const title = document.querySelector("#auth-title");
const intro = document.querySelector("#auth-intro");
const submit = document.querySelector("#auth-submit");
const switchText = document.querySelector("#auth-switch");
const toggle = document.querySelector("#toggle-mode");
const password = document.querySelector("#password");
const params = new URLSearchParams(window.location.search);
let mode = "login";

function safeNextPath() {
  const requested = params.get("next") || "./index.html";
  const target = new URL(requested, window.location.origin);
  return target.origin === window.location.origin
    ? target.pathname + target.search + target.hash
    : "./index.html";
}

function showStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function setMode(nextMode) {
  mode = nextMode;
  const signingUp = mode === "signup";
  title.textContent = signingUp ? "Create your account" : "Welcome back";
  intro.textContent = signingUp
    ? "Create a secure account to keep your returns together."
    : "Sign in to securely access your ReturnJar account.";
  submit.textContent = signingUp ? "Create account" : "Sign in";
  password.autocomplete = signingUp ? "new-password" : "current-password";
  switchText.firstChild.textContent = signingUp
    ? "Already have an account? "
    : "New to ReturnJar? ";
  toggle.textContent = signingUp ? "Sign in" : "Create an account";
  showStatus("");
}

toggle.addEventListener("click", () => setMode(mode === "login" ? "signup" : "login"));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  submit.disabled = true;
  showStatus("Please wait…");

  const email = form.elements.email.value.trim().toLowerCase();
  const passwordValue = form.elements.password.value;

  try {
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: passwordValue,
        options: {
          emailRedirectTo: new URL("./index.html", window.location.href).href,
        },
      });
      if (error) throw error;

      if (data.session) {
        window.location.replace(safeNextPath());
        return;
      }
      showStatus("Check your email for a confirmation link before signing in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: passwordValue,
      });
      if (error) throw error;
      window.location.replace(safeNextPath());
      return;
    }
  } catch (error) {
    showStatus(error.message || "Authentication failed. Please try again.", true);
  } finally {
    submit.disabled = false;
  }
});

const { data: currentUser } = await supabase.auth.getUser();
if (currentUser.user) window.location.replace(safeNextPath());
