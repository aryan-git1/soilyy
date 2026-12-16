(function () {
  let isSignUp = false;
  const form = document.getElementById("emailAuthForm");
  const passwordInput = document.getElementById("authPassword");
  const submitButton = form.querySelector('button[type="submit"]');
  const feedback = document.getElementById("authFeedback");
  const submitLabel = submitButton.querySelector("span:last-child");
  let hasInteracted = false;

  function showMessage(title, message) {
    document.getElementById("authFeedbackTitle").textContent = title;
    document.getElementById("authFeedbackMsg").textContent = message;
    feedback.hidden = false;
  }

  function updateMode() {
    document.getElementById("auth-heading").textContent = isSignUp
      ? "Create your account"
      : "Sign in to your account";
    submitLabel.textContent = isSignUp ? "Create Account" : "Sign In";
    document.getElementById("toggleModeBtn").textContent = isSignUp
      ? "Sign in instead"
      : "Create account";
    document.getElementById("authModeHint").textContent = isSignUp
      ? "Create one account to save your soil reports and predictions."
      : "Use your email and password to access saved reports.";
    document.getElementById("passwordHint").textContent = isSignUp
      ? "At least 12 characters for new accounts."
      : "";
    passwordInput.minLength = isSignUp ? 12 : 1;
    passwordInput.autocomplete = isSignUp ? "new-password" : "current-password";
    passwordInput.placeholder = isSignUp ? "Choose a password" : "Enter your password";
  }

  document.getElementById("togglePassBtn").addEventListener("click", () => {
    hasInteracted = true;
    const hidden = passwordInput.type === "password";
    passwordInput.type = hidden ? "text" : "password";
    document.getElementById("togglePassIcon").textContent = hidden
      ? "visibility_off"
      : "visibility";
  });

  document.getElementById("toggleModeBtn").addEventListener("click", () => {
    hasInteracted = true;
    isSignUp = !isSignUp;
    feedback.hidden = true;
    updateMode();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    hasInteracted = true;
    if (!form.reportValidity()) {
      return;
    }

    feedback.hidden = true;
    submitButton.disabled = true;
    submitLabel.textContent = isSignUp ? "Creating account…" : "Signing in…";

    try {
      const email = document.getElementById("authEmail").value.trim();
      const password = passwordInput.value;
      const creatingAccount = isSignUp;
      const user = await window.KsiApi.post(
        creatingAccount ? "/api/v1/auth/register" : "/api/v1/auth/login",
        { email, password }
      );
      if (creatingAccount) {
        isSignUp = false;
      }
      showMessage(
        creatingAccount ? "Account created" : "Signed in",
        `Signed in as ${user.email}. Your session is protected by an HttpOnly cookie.`
      );
      document.getElementById("logoutBtn").hidden = false;
    } catch (error) {
      if (error instanceof window.KsiApi.ApiError && error.status === 409) {
        showMessage("Account already exists", "This email already has an account. Choose Sign In instead.");
      } else {
        showMessage(
          "Could not complete sign-in",
          error instanceof window.KsiApi.ApiError
            ? error.message
            : "The local API is unavailable. Start the backend and try again."
        );
      }
    } finally {
      submitButton.disabled = false;
      updateMode();
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    hasInteracted = true;
    try {
      await window.KsiApi.post("/api/v1/auth/logout", {});
      document.getElementById("logoutBtn").hidden = true;
      showMessage("Signed out", "Your local session has ended.");
    } catch (error) {
      showMessage(
        "Could not sign out",
        error instanceof window.KsiApi.ApiError
          ? error.message
          : "The local API is unavailable. Try again."
      );
    }
  });

  window.KsiApi.get("/api/v1/auth/status")
    .then((status) => {
      if (hasInteracted) {
        return;
      }
      if (status.authenticated && status.user) {
        showMessage("You are signed in", `Signed in as ${status.user.email}.`);
        document.getElementById("logoutBtn").hidden = false;
      }
    })
    .catch((error) => {
      if (!hasInteracted && (!(error instanceof window.KsiApi.ApiError) || error.status !== 401)) {
        showMessage(
          "Backend unavailable",
          "Start the local API to use account sign-in and saved reports."
        );
      }
    });

  updateMode();
})();
