(function () {
  const form = document.getElementById("farmerProfileForm");
  const status = document.getElementById("profileStatus");
  const storageKey = "cropPlannerFarmerProfile";

  const fields = ["farmerName", "phone", "village", "taluk", "district", "farmArea", "mainCrop", "irrigation"];

  function loadProfile() {
    try {
      const profile = JSON.parse(localStorage.getItem(storageKey) || "{}");
      fields.forEach((field) => {
        const input = document.getElementById(field);
        if (input && profile[field] !== undefined) input.value = profile[field];
      });
    } catch (_) {
      localStorage.removeItem(storageKey);
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const profile = {};
    fields.forEach((field) => {
      profile[field] = document.getElementById(field).value.trim();
    });
    localStorage.setItem(storageKey, JSON.stringify(profile));
    status.hidden = false;
    status.textContent = "Farmer information saved on this device.";
  });

  loadProfile();
})();
