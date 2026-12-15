(function () {
  const dictionary = {
    "Karnataka Soil Intelligence": "Crop Planner",
    "Crop Planner": "ಬೆಳೆ ಯೋಜಕ",
    "Home": "ಮುಖಪುಟ",
    "Soil Map": "ಮಣ್ಣಿನ ನಕ್ಷೆ",
    "Crop Recommendations": "ಬೆಳೆ ಶಿಫಾರಸು",
    "Soil Prediction": "ಮಣ್ಣಿನ ಮುನ್ಸೂಚನೆ",
    "About": "ಬಗ್ಗೆ",
    "Sign In": "ಸೈನ್ ಇನ್",
    "Create Account": "ಖಾತೆ ರಚಿಸಿ",
    "ICAR & NBSS&LUP Spatial Atlas": "ICAR ಮತ್ತು NBSS&LUP ಸ್ಥಳೀಯ ಅಟ್ಲಾಸ್",
    "Save district soil reports, crop comparisons, and field predictions.": "ಜಿಲ್ಲಾ ಮಣ್ಣಿನ ವರದಿಗಳು, ಬೆಳೆ ಹೋಲಿಕೆಗಳು ಮತ್ತು ಕ್ಷೇತ್ರ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಉಳಿಸಿ.",
    "Use your email and password to access saved reports.": "ಉಳಿಸಿದ ವರದಿಗಳನ್ನು ನೋಡಲು ನಿಮ್ಮ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್ವರ್ಡ್ ಬಳಸಿ.",
    "Create one account to save your soil reports and predictions.": "ಮಣ್ಣಿನ ವರದಿಗಳು ಮತ್ತು ಮುನ್ಸೂಚನೆಗಳನ್ನು ಉಳಿಸಲು ಖಾತೆ ರಚಿಸಿ.",
    "At least 12 characters for new accounts.": "ಹೊಸ ಖಾತೆಗಳಿಗೆ ಕನಿಷ್ಠ 12 ಅಕ್ಷರಗಳು.",
    "Choose a password": "ಪಾಸ್ವರ್ಡ್ ಆಯ್ಕೆಮಾಡಿ",
    "Enter your password": "ನಿಮ್ಮ ಪಾಸ್ವರ್ಡ್ ನಮೂದಿಸಿ",
    "Go to Karnataka Soil Map": "ಕರ್ನಾಟಕ ಮಣ್ಣಿನ ನಕ್ಷೆಗೆ ಹೋಗಿ",
    "New to Crop Planner?": "Crop Planner ಗೆ ಹೊಸಬರೇ?",
    "Email and password sign-in is available for this local app.": "ಈ ಸ್ಥಳೀಯ ಅಪ್ಲಿಕೇಶನ್‌ನಲ್ಲಿ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್ವರ್ಡ್ ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಬಹುದು.",
    "Account created": "ಖಾತೆ ರಚಿಸಲಾಗಿದೆ",
    "Signed in": "ಸೈನ್ ಇನ್ ಆಗಿದೆ",
    "Signed out": "ಸೈನ್ ಔಟ್ ಆಗಿದೆ",
    "Farmer name *": "ರೈತರ ಹೆಸರು *",
    "Mobile number *": "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *",
    "Village *": "ಗ್ರಾಮ *",
    "Taluk *": "ತಾಲ್ಲೂಕು *",
    "District *": "ಜಿಲ್ಲೆ *",
    "Farm area (acres) *": "ಕೃಷಿ ಭೂಮಿ (ಎಕರೆ) *",
    "Main crop *": "ಮುಖ್ಯ ಬೆಳೆ *",
    "Irrigation *": "ನೀರಾವರಿ *",
    "Save farmer information": "ರೈತರ ಮಾಹಿತಿಯನ್ನು ಉಳಿಸಿ",
    "Farmer information saved on this device.": "ರೈತರ ಮಾಹಿತಿಯನ್ನು ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.",
    "10-digit mobile number": "10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    "Know your soil.": "ನಿಮ್ಮ ಮಣ್ಣನ್ನು ಅರಿಯಿರಿ.",
    "Grow with confidence.": "ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಬೆಳೆಯಿರಿ.",
    "Know your soil. Grow with confidence.": "ನಿಮ್ಮ ಮಣ್ಣನ್ನು ಅರಿಯಿರಿ. ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಬೆಳೆಯಿರಿ.",
    "Explore the soil map": "ಮಣ್ಣಿನ ನಕ್ಷೆ ಅನ್ವೇಷಿಸಿ",
    "Try crop recommendations": "ಬೆಳೆ ಶಿಫಾರಸು ಪ್ರಯತ್ನಿಸಿ",
    "Interactive Soil Map": "ಸಂವಾದಾತ್ಮಕ ಮಣ್ಣಿನ ನಕ್ಷೆ",
    "Soil Prediction & Crops": "ಮಣ್ಣು ಮುನ್ಸೂಚನೆ ಮತ್ತು ಬೆಳೆಗಳು",
    "About & Data Sources": "ಬಗ್ಗೆ ಮತ್ತು ದತ್ತಾಂಶ ಮೂಲಗಳು",
    "Farmer Information": "ರೈತರ ಮಾಹಿತಿ",
    "Understand Your Soil. Grow Smarter.": "ನಿಮ್ಮ ಮಣ್ಣನ್ನು ಅರಿತುಕೊಳ್ಳಿ. ಬುದ್ಧಿವಂತಿಕೆಯಿಂದ ಬೆಳೆಯಿರಿ.",
    "Explore Karnataka's soil diversity and discover the crops best suited to your land.": "ಕರ್ನಾಟಕದ ಮಣ್ಣಿನ ವೈವಿಧ್ಯವನ್ನು ನೋಡಿ ಮತ್ತು ನಿಮ್ಮ ಭೂಮಿಗೆ ಸೂಕ್ತವಾದ ಬೆಳೆಗಳನ್ನು ತಿಳಿಯಿರಿ.",
    "Explore Karnataka Soil Map": "ಕರ್ನಾಟಕ ಮಣ್ಣಿನ ನಕ್ಷೆ ನೋಡಿ",
    "Predict Soil & Crops": "ಮಣ್ಣು ಮತ್ತು ಬೆಳೆ ಮುನ್ಸೂಚನೆ",
    "Interactive Karnataka District & Soil Map": "ಸಂವಾದಾತ್ಮಕ ಕರ್ನಾಟಕ ಜಿಲ್ಲೆ ಮತ್ತು ಮಣ್ಣಿನ ನಕ್ಷೆ",
    "About Crop Planner": "ಬೆಳೆ ಯೋಜಕ ಕುರಿತು",
    "Soil Prediction & Crop Recommendation Engine": "ಮಣ್ಣು ಮುನ್ಸೂಚನೆ ಮತ್ತು ಬೆಳೆ ಶಿಫಾರಸು ಎಂಜಿನ್",
    "Soil & Climate Parameters": "ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ಮಾಹಿತಿ",
    "Predict Soil & Recommend Crops": "ಮಣ್ಣು ಮುನ್ಸೂಚನೆ ಮತ್ತು ಬೆಳೆ ಶಿಫಾರಸು",
    "Top 5 Suitable Crops": "ಸೂಕ್ತವಾದ ಶ್ರೇಷ್ಠ 5 ಬೆಳೆಗಳು",
    "Best Crop Recommendations": "ಉತ್ತಮ ಬೆಳೆ ಶಿಫಾರಸುಗಳು",
    "Suitable Crops by Category": "ವರ್ಗಗಳ ಅನುಗುಣವಾದ ಬೆಳೆಗಳು",
    "Crop Comparison Matrix": "ಬೆಳೆ ಹೋಲಿಕೆ ಕೋಷ್ಟಕ",
    "Your Saved Soil Reports": "ನಿಮ್ಮ ಉಳಿಸಿದ ಮಣ್ಣು ವರದಿಗಳು",
    "Save Current Prediction": "ಪ್ರಸ್ತುತ ಮುನ್ಸೂಚನೆಯನ್ನು ಉಳಿಸಿ",
    "Sign in to your account": "ನಿಮ್ಮ ಖಾತೆಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ",
    "Create your account": "ನಿಮ್ಮ ಖಾತೆಯನ್ನು ರಚಿಸಿ",
    "Create account": "ಖಾತೆ ರಚಿಸಿ",
    "Sign in instead": "ಬದಲಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ",
    "Email address": "ಇಮೇಲ್ ವಿಳಾಸ",
    "Password": "ಪಾಸ್ವರ್ಡ್",
    "Sign out": "ಸೈನ್ ಔಟ್",
    "Back to Karnataka Soil Map": "ಕರ್ನಾಟಕ ಮಣ್ಣಿನ ನಕ್ಷೆಗೆ ಹಿಂತಿರುಗಿ",
    "Download Soil Report (PDF)": "ಮಣ್ಣು ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ (PDF)",
    "Switch district": "ಜಿಲ್ಲೆ ಬದಲಿಸಿ",
    "District Details": "ಜಿಲ್ಲಾ ವಿವರಗಳು"
  };

  const storageKey = "cropPlannerLanguage";
  let isKannada = localStorage.getItem(storageKey) === "kn";

  const originals = new WeakMap();
  const renderedTexts = new WeakMap();
  const originalPlaceholders = new WeakMap();
  const renderedPlaceholders = new WeakMap();
  const originalAriaLabels = new WeakMap();
  const renderedAriaLabels = new WeakMap();

  function translateElement(element) {
    if (element.children.length === 0) {
      if (!originals.has(element) || element.textContent !== renderedTexts.get(element)) {
        originals.set(element, element.textContent);
      }
      const original = originals.get(element).trim();
      const translated = isKannada && dictionary[original] ? dictionary[original] : originals.get(element);
      if (element.textContent !== translated) element.textContent = translated;
      renderedTexts.set(element, translated);
    }

    if (element.hasAttribute("placeholder")) {
      if (!originalPlaceholders.has(element) || element.getAttribute("placeholder") !== renderedPlaceholders.get(element)) {
        originalPlaceholders.set(element, element.getAttribute("placeholder"));
      }
      const original = originalPlaceholders.get(element);
      const translated = isKannada && dictionary[original] ? dictionary[original] : original;
      if (element.getAttribute("placeholder") !== translated) {
        element.setAttribute("placeholder", translated);
      }
      renderedPlaceholders.set(element, translated);
    }

    if (element.hasAttribute("aria-label")) {
      if (!originalAriaLabels.has(element) || element.getAttribute("aria-label") !== renderedAriaLabels.get(element)) {
        originalAriaLabels.set(element, element.getAttribute("aria-label"));
      }
      const original = originalAriaLabels.get(element);
      const translated = isKannada && dictionary[original] ? dictionary[original] : original;
      if (element.getAttribute("aria-label") !== translated) {
        element.setAttribute("aria-label", translated);
      }
      renderedAriaLabels.set(element, translated);
    }
  }

  function applyLanguage() {
    document.documentElement.lang = isKannada ? "kn" : "en";
    document.querySelectorAll("body *").forEach(translateElement);
    document.querySelectorAll("#langToggleBtn span:last-child, #langLabel").forEach((element) => {
      const label = isKannada ? "ಕನ್ನಡ / EN" : "EN / ಕನ್ನಡ";
      if (element.textContent !== label) element.textContent = label;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("langToggleBtn");
    if (toggle) {
      toggle.addEventListener("click", () => {
        isKannada = !isKannada;
        localStorage.setItem(storageKey, isKannada ? "kn" : "en");
        applyLanguage();
      });
    }

    applyLanguage();
  });

  const observer = new MutationObserver(() => {
    if (isKannada) document.querySelectorAll("body *").forEach(translateElement);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
