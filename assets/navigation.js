(() => {
  const header = document.querySelector("header");
  const button = header?.querySelector(".menu-toggle");
  const menu = header?.querySelector(".mobile-menu");
  if (!button || !menu) return;

  const links = [...menu.querySelectorAll("a")];
  const mobile = window.matchMedia("(max-width: 720px)");
  const setOpen = (open, restoreFocus = false) => {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    menu.inert = !open;
    links.forEach(link => {
      if (open) link.removeAttribute("tabindex");
      else link.setAttribute("tabindex", "-1");
    });
    if (!open && restoreFocus) button.focus();
  };

  setOpen(false);
  button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
  links.forEach(link => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("pointerdown", event => {
    if (button.getAttribute("aria-expanded") === "true" && !menu.contains(event.target) && !button.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      setOpen(false, true);
    }
  });
  mobile.addEventListener("change", () => {
    if (!mobile.matches) setOpen(false);
  });
  document.documentElement.classList.add("nav-enhanced");
})();
