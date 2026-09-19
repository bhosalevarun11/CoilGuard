export function initNav() {
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (!hamburgerBtn || !mobileMenu) return;

  function closeMenu() {
    mobileMenu.classList.remove("open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
    hamburgerBtn.setAttribute("aria-label", "Open menu");
  }

  hamburgerBtn.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("open");
    hamburgerBtn.setAttribute("aria-expanded", open ? "true" : "false");
    hamburgerBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    closeMenu();
  }));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileMenu.classList.contains("open")) {
      closeMenu();
    }
  });

  document.addEventListener("click", (e) => {
    if (mobileMenu.classList.contains("open") &&
        !mobileMenu.contains(e.target) &&
        !hamburgerBtn.contains(e.target)) {
      closeMenu();
    }
  });

  document.querySelectorAll("[data-jump]").forEach(el => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      jumpTo(el.dataset.jump);
    });
  });
}

export function jumpTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
}
