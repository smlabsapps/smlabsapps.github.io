(() => {
  // Use only approved screenshots without private data; each screen has two themes.
  const screenshots = [
    { file: "imagenes", label: "Estados", theme: "Imágenes" },
    { file: "videos", label: "Estados", theme: "Videos" },
    { file: "guardados", label: "Guardados", theme: "Archivos guardados" },
    { file: "seleccion", label: "Selección múltiple", theme: "Archivos guardados" },
    { file: "reproductor", label: "Reproductor de video", theme: "Visor multimedia" },
    { file: "idioma", label: "Selección de idioma", theme: "Personalización" }
  ];
  const capturePath = (item, folder) => `${folder}/${item.file}-${document.documentElement.dataset.saviTheme === "light" ? "claro" : "oscuro"}.webp`;
  const updatePaths = item => {
    item.src = capturePath(item, "capturas-miniaturas");
    item.original = capturePath(item, "capturas-nuevas");
  };
  screenshots.forEach(updatePaths);
  const gallery = document.querySelector(".gallery");
  const track = document.querySelector(".gallery-track");
  const controls = document.querySelector(".gallery-controls");
  const indicators = document.querySelector(".gallery-indicators");
  const previous = document.querySelector(".gallery-previous");
  const next = document.querySelector(".gallery-next");
  const pauseButton = document.querySelector(".gallery-pause");
  const art = document.querySelector(".art");
  const hero = document.querySelector(".hero-phone");
  const dialog = document.querySelector(".gallery-dialog");
  if (!gallery || !track || !controls || !indicators || !previous || !next || !pauseButton || !art || !hero || !dialog) return;

  const load = item => new Promise(resolve => {
    if (!item.src) return resolve({ ...item, ready: false });
    const image = new Image();
    image.onload = () => resolve({ ...item, ready: true });
    image.onerror = () => resolve({ ...item, ready: false });
    image.src = item.src;
  });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const enlarged = dialog.querySelector("img");
  const caption = dialog.querySelector(".gallery-dialog-caption");
  const dialogPrevious = dialog.querySelector(".gallery-dialog-previous");
  const dialogNext = dialog.querySelector(".gallery-dialog-next");
  dialog.querySelector(".gallery-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target.closest(".gallery-close, .gallery-dialog-arrow")) return;
    if (event.target === enlarged && enlarged.naturalWidth && enlarged.naturalHeight) {
      const rect = enlarged.getBoundingClientRect();
      const scale = Math.min(rect.width / enlarged.naturalWidth, rect.height / enlarged.naturalHeight);
      const width = enlarged.naturalWidth * scale;
      const height = enlarged.naturalHeight * scale;
      const left = rect.left + (rect.width - width) / 2;
      const top = rect.top + (rect.height - height) / 2;
      if (event.clientX >= left && event.clientX <= left + width &&
          event.clientY >= top && event.clientY <= top + height) return;
    }
    dialog.close();
  });

  Promise.all(screenshots.map(load)).then(results => {
    const available = results.filter(item => item.ready);
    let dialogIndex = 0;
    const showCapture = index => {
      const item = available[index];
      if (!item) return;
      dialogIndex = index;
      const description = item.theme ? `${item.label} · ${item.theme}` : item.label;
      enlarged.src = item.original || item.src;
      enlarged.alt = description;
      caption.textContent = description;
      dialogPrevious.disabled = index === 0;
      dialogNext.disabled = index === available.length - 1;
      dialogPrevious.hidden = dialogNext.hidden = available.length < 2;
    };
    dialogPrevious.addEventListener("click", () => showCapture(dialogIndex - 1));
    dialogNext.addEventListener("click", () => showCapture(dialogIndex + 1));
    dialog.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showCapture(dialogIndex + (event.key === "ArrowLeft" ? -1 : 1));
      }
    });
    const items = results.map(item => {
      const article = document.createElement("article");
      article.className = "gallery-item";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "phone gallery-phone";
      const description = item.theme ? `${item.label} · ${item.theme}` : item.label;
      button.disabled = !item.ready;
      button.setAttribute("aria-label", item.ready ? `Ampliar captura: ${description}` : `${description}: captura pendiente`);
      const camera = document.createElement("span");
      camera.className = "phone-camera";
      camera.setAttribute("aria-hidden", "true");
      const screen = document.createElement("span");
      screen.className = "phone-screen";
      if (item.ready) {
        const image = document.createElement("img");
        image.src = item.src;
        image.dataset.capture = item.file;
        image.alt = description;
        image.loading = "lazy";
        screen.append(image);
      } else {
        const placeholder = document.createElement("span");
        placeholder.className = "phone-placeholder";
        const title = document.createElement("strong");
        title.textContent = item.label;
        const status = document.createElement("span");
        status.textContent = "Captura pendiente";
        placeholder.append(title, status);
        screen.append(placeholder);
      }
      button.append(camera, screen);
      const title = document.createElement("span");
      title.className = "gallery-caption";
      title.textContent = item.label;
      article.append(button, title);
      if (item.theme) {
        const theme = document.createElement("span");
        theme.className = "gallery-theme";
        theme.textContent = item.theme;
        article.append(theme);
      }
      if (item.ready) {
        button.addEventListener("click", () => {
          stop();
          showCapture(available.indexOf(item));
          dialog.showModal();
          scheduleGallery();
        });
      }
      track.append(article);
      return article;
    });

    if (available.length) {
      document.querySelector(".gallery-hint").textContent = available.length === results.length
        ? "Desliza para explorar y toca una captura para ampliarla."
        : "Desliza para explorar; algunas capturas estarán disponibles próximamente.";
    }

    // Only keep positions that can actually be reached at the current width.
    let stops = [];
    let current = 0;
    let signature = "";
    const update = () => {
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      const edge = track.getBoundingClientRect().left;
      stops = [];
      items.forEach((item, index) => {
        const x = Math.min(max, Math.max(0, track.scrollLeft + item.getBoundingClientRect().left - edge));
        if (!stops.some(stop => Math.abs(stop.x - x) < 2)) stops.push({ x, label: `${results[index].label} · ${results[index].theme}` });
      });
      current = stops.reduce((best, stop, index) =>
        Math.abs(stop.x - track.scrollLeft) < Math.abs(stops[best].x - track.scrollLeft) ? index : best, 0);
      const nextSignature = stops.map(stop => `${Math.round(stop.x)}:${stop.label}`).join("|");
      if (signature !== nextSignature) {
        signature = nextSignature;
        indicators.replaceChildren();
        stops.forEach((stop, index) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "gallery-indicator";
          dot.setAttribute("aria-label", `Ir a ${stop.label}`);
          dot.addEventListener("click", () => moveTo(index));
          indicators.append(dot);
        });
      }
      [...indicators.children].forEach((dot, index) => dot.setAttribute("aria-current", String(index === current)));
      controls.hidden = stops.length < 2;
      previous.disabled = current === 0;
      next.disabled = current === stops.length - 1;
    };
    const moveTo = index => {
      if (!stops[index]) return;
      track.scrollTo({ left: stops[index].x, behavior: reducedMotion.matches ? "auto" : "smooth" });
    };
    previous.addEventListener("click", () => moveTo(current - 1));
    next.addEventListener("click", () => moveTo(current + 1));
    let frame = 0;
    track.addEventListener("scroll", () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { update(); frame = 0; });
    }, { passive: true });
    window.addEventListener("resize", update);
    update();

    // Stop while off-screen or interacting; resume from the current snap position.
    let galleryVisible = false;
    let galleryPaused = false;
    let pointerDown = false;
    let galleryTimer = null;
    const scheduleGallery = (delay = 2000) => {
      if (galleryTimer !== null) clearTimeout(galleryTimer);
      galleryTimer = null;
      pauseButton.hidden = reducedMotion.matches || stops.length < 2;
      if (!galleryVisible || galleryPaused || pointerDown || document.hidden || reducedMotion.matches || dialog.open || stops.length < 2) return;
      galleryTimer = setTimeout(() => {
        galleryTimer = null;
        update();
        if (current === stops.length - 1) {
          // A long smooth scroll can snap to intermediate cards on the way back.
          track.scrollTo({ left: 0, behavior: "instant" });
        } else {
          moveTo(current + 1);
        }
        scheduleGallery(2000);
      }, delay);
    };
    pauseButton.addEventListener("click", () => {
      galleryPaused = !galleryPaused;
      if (galleryPaused) track.scrollTo({ left: track.scrollLeft, behavior: "instant" });
      pauseButton.textContent = galleryPaused ? "Reanudar movimiento" : "Pausar movimiento";
      scheduleGallery(galleryPaused ? 2000 : 3000);
    });
    gallery.addEventListener("pointerdown", event => {
      if (event.target.closest(".gallery-pause")) return;
      pointerDown = true;
      scheduleGallery();
    });
    window.addEventListener("pointerup", () => {
      if (!pointerDown) return;
      pointerDown = false;
      scheduleGallery(3000);
    });
    window.addEventListener("pointercancel", () => {
      if (!pointerDown) return;
      pointerDown = false;
      scheduleGallery(3000);
    });
    gallery.addEventListener("wheel", () => scheduleGallery(3000), { passive: true });
    gallery.addEventListener("touchend", () => scheduleGallery(3000), { passive: true });
    gallery.addEventListener("keydown", () => scheduleGallery(3000));
    window.addEventListener("resize", () => scheduleGallery(3000));
    document.addEventListener("visibilitychange", () => scheduleGallery(3000));
    reducedMotion.addEventListener("change", () => scheduleGallery(3000));
    dialog.addEventListener("close", () => scheduleGallery(3000));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => {
        galleryVisible = entries[0].isIntersecting;
        scheduleGallery();
      }, { threshold: .1 }).observe(gallery);
    } else {
      galleryVisible = true;
      scheduleGallery();
    }

    const layers = [...hero.querySelectorAll("img")];
    let activeLayer = 0;
    let imageIndex = 0;
    document.addEventListener("savi-theme-change", () => {
      results.forEach(updatePaths);
      track.querySelectorAll("img[data-capture]").forEach(image => {
        const item = results.find(entry => entry.file === image.dataset.capture);
        if (item) image.src = item.src;
      });
      if (available[imageIndex]) layers[activeLayer].src = available[imageIndex].src;
      if (dialog.open) showCapture(dialogIndex);
      update();
      scheduleGallery(3000);
    });
    if (available.length) {
      layers[0].src = available[0].src;
      layers[0].hidden = false;
      layers[0].classList.add("is-active");
      hero.querySelector(".phone-placeholder").hidden = true;
      art.setAttribute("aria-label", "Vista de la aplicación Savi");
    }
    let visible = false;
    let timer = null;
    const stop = () => { if (timer !== null) clearInterval(timer); timer = null; };
    const start = () => {
      stop();
      if (!visible || document.hidden || reducedMotion.matches || available.length < 2 || dialog.open) return;
      timer = setInterval(() => {
        imageIndex = (imageIndex + 1) % available.length;
        const other = 1 - activeLayer;
        layers[other].src = available[imageIndex].src;
        layers[other].hidden = false;
        requestAnimationFrame(() => {
          layers[activeLayer].classList.remove("is-active");
          layers[other].classList.add("is-active");
          activeLayer = other;
        });
      }, 6000);
    };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => { visible = entries[0].isIntersecting; start(); }, { threshold: .1 }).observe(art);
    } else { visible = true; start(); }
    document.addEventListener("visibilitychange", start);
    reducedMotion.addEventListener("change", start);
    dialog.addEventListener("close", start);
  });
})();
