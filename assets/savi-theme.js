(() => {
  const key = "savi-website-theme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  let saved = null;
  try { saved = localStorage.getItem(key); } catch (_) {}
  if (saved !== "light" && saved !== "dark") saved = null;
  const drawing = shape => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`;
  const sun = drawing('<circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.8v1.7M12 19.5v1.7M2.8 12h1.7M19.5 12h1.7M5.5 5.5l1.2 1.2M17.3 17.3l1.2 1.2M5.5 18.5l1.2-1.2M17.3 6.7l1.2-1.2"/>');
  const moon = drawing('<path fill="currentColor" d="M20.2 14.3A8.6 8.6 0 0 1 9.7 3.8a8.6 8.6 0 1 0 10.5 10.5z"/>');
  const current = () => saved || (system.matches ? "dark" : "light");
  const apply = () => {
    document.documentElement.dataset.saviTheme = current();
    const color = document.querySelector('meta[name="theme-color"]');
    if (color) color.content = current() === "dark" ? "#0d1515" : "#f8fafa";
    document.querySelectorAll(".brand img").forEach(image => {
      const file = current() === "dark" ? "sm-labs-logo.svg" : "sm-labs-logo-light.svg";
      const url = new URL(`/assets/${file}`, location.origin).href;
      if (image.src !== url) image.src = url;
    });
    document.querySelectorAll(".savi-theme-toggle").forEach(button => {
      const spanish = document.documentElement.lang.startsWith("es");
      const label = current() === "dark"
        ? (spanish ? "Activar modo claro" : "Switch to light mode")
        : (spanish ? "Activar modo oscuro" : "Switch to dark mode");
      button.setAttribute("aria-label", label);
      button.title = label;
      button.setAttribute("aria-pressed", String(current() === "dark"));
      button.querySelector(".savi-theme-icon").innerHTML = current() === "dark" ? sun : moon;
      const text = button.querySelector(".savi-theme-label");
      if (text) text.textContent = label;
    });
    document.dispatchEvent(new Event("savi-theme-change"));
  };
  apply();
  system.addEventListener("change", () => { if (!saved) apply(); });
  window.addEventListener("storage", event => {
    if (event.key !== key) return;
    saved = event.newValue === "light" || event.newValue === "dark" ? event.newValue : null;
    apply();
  });
  document.addEventListener("DOMContentLoaded", () => {
    const actions = document.querySelector(".nav-actions");
    if (!actions) return;
    const makeButton = (gallery = false) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = gallery ? "savi-theme-toggle savi-theme-gallery" : "savi-theme-toggle";
      const icon = document.createElement("span");
      icon.className = "savi-theme-icon";
      icon.setAttribute("aria-hidden", "true");
      button.append(icon);
      if (gallery) {
        const label = document.createElement("span");
        label.className = "savi-theme-label";
        button.append(label);
      }
      button.addEventListener("click", () => {
        saved = current() === "dark" ? "light" : "dark";
        try { localStorage.setItem(key, saved); } catch (_) {}
        apply();
      });
      return button;
    };
    actions.insertBefore(makeButton(), actions.querySelector(".language-switcher"));
    const intro = document.querySelector(".gallery .section-intro");
    if (intro) intro.append(makeButton(true));
    apply();
  });
})();
