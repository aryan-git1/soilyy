(function () {
  const menuButton = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");

  if (!menuButton || !mobileNav) {
    return;
  }

  function setMenuOpen(isOpen) {
    mobileNav.hidden = !isOpen;
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    const icon = menuButton.querySelector(".material-symbols-outlined");
    if (icon) {
      icon.textContent = isOpen ? "close" : "menu";
    }
  }

  menuButton.addEventListener("click", () => {
    setMenuOpen(mobileNav.hidden);
  });

  mobileNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1201px)").matches) {
      setMenuOpen(false);
    }
  });
})();
