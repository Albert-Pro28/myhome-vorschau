/* =====================================================================
   My Home – kleine Skripte für die Website (ohne Bibliotheken)
   1. Einstellungen
   2. Mobiles Menü
   3. Header-Schatten & aktiver Menüpunkt
   4. Sanftes Einblenden beim Scrollen
   5. Hero-Video (nur auf großen Bildschirmen)
   6. Kontaktformular
   7. Karte erst nach Klick laden
   8. Jahreszahl im Footer
   ===================================================================== */

/* ---------- 1. Einstellungen – hier anpassen ---------- */
const SETTINGS = {
  // E-Mail-Adresse, an die Anfragen gehen (Platzhalter ersetzen!)
  email: "info@my-home-reinigung.de", // VORLÄUFIG (fiktiv) – durch die echte Adresse ersetzen!

  // "mailto"  = Formular öffnet das E-Mail-Programm des Besuchers (funktioniert überall, kein Server nötig)
  // "netlify" = Formular wird an Netlify Forms gesendet (nur bei Hosting auf Netlify)
  formMode: "mailto",

  // Kartenausschnitt (OpenStreetMap) – Region Karlsruhe bis Stuttgart, Markierung in Sindelfingen
  mapSrc: "https://www.openstreetmap.org/export/embed.html?bbox=8.30%2C48.50%2C9.40%2C49.10&layer=mapnik&marker=48.7133%2C9.0028",
};

document.documentElement.classList.add("js");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 2. Mobiles Menü ---------- */
const navToggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("main-nav");

if (navToggle && nav) {
  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
  };
  navToggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  // Menü schließen, wenn ein Link angeklickt oder Escape gedrückt wird
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
}

/* ---------- 3. Header-Schatten & aktiver Menüpunkt ---------- */
const header = document.querySelector(".site-header");
const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
if ("IntersectionObserver" in window && navLinks.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((a) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (target) sectionObserver.observe(target);
  });
}

/* ---------- 4. Sanftes Einblenden beim Scrollen ---------- */
const revealEls = document.querySelectorAll(".reveal");
if (!reduceMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  // leichte Verzögerung für Elemente, die nebeneinander stehen (Karten, Schritte)
  revealEls.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    const idx = siblings.indexOf(el);
    if (siblings.length > 1) el.style.transitionDelay = (idx % 3) * 90 + "ms";
    revealObserver.observe(el);
  });
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

/* ---------- 5. Hero-Video ----------
   Das Video läuft auf allen Geräten (auch auf dem Handy), außer wenn:
   - in den Systemeinstellungen "Bewegung reduzieren" aktiv ist,
   - der Datensparmodus aktiv ist.
   Dann (oder falls der Browser Autoplay blockiert) bleibt das Standbild sichtbar. */
const heroVideo = document.querySelector(".hero-video");
if (heroVideo) {
  const saveData = navigator.connection && navigator.connection.saveData;
  if (!reduceMotion && !saveData) {
    heroVideo.src = heroVideo.dataset.src;
    heroVideo.addEventListener("playing", () => heroVideo.classList.add("is-playing"), { once: true });
    heroVideo.play().catch(() => { /* Autoplay blockiert → Standbild bleibt */ });
  }
}

/* ---------- 6b. Bewertungs-Slider: Pfeil-Buttons scrollen um eine Karte ---------- */
const reviewTrack = document.getElementById("review-track");
if (reviewTrack) {
  document.querySelectorAll(".review-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = reviewTrack.querySelector(".review-card");
      const step = card ? card.getBoundingClientRect().width + 20 : reviewTrack.clientWidth;
      const start = reviewTrack.scrollLeft;
      const delta = step * Number(btn.dataset.dir);
      reviewTrack.scrollBy({ left: delta, behavior: reduceMotion ? "auto" : "smooth" });
      // Sicherheitsnetz: Falls der Browser die weiche Animation nicht ausführt, direkt springen
      setTimeout(() => {
        if (Math.abs(reviewTrack.scrollLeft - start) < 5) reviewTrack.scrollBy({ left: delta, behavior: "auto" });
      }, 700);
    });
  });
}

/* ---------- 6. Kontaktformular ---------- */
const form = document.getElementById("contact-form");
if (form) {
  const status = form.querySelector(".form-status");
  const showStatus = (msg, ok) => { status.textContent = msg; status.className = "form-status " + (ok ? "ok" : "err"); };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Pflichtfelder prüfen
    let firstInvalid = null;
    form.querySelectorAll("[required]").forEach((field) => {
      const valid = field.type === "checkbox" ? field.checked : field.checkValidity() && field.value.trim() !== "";
      field.classList.toggle("is-invalid", !valid);
      field.setAttribute("aria-invalid", String(!valid));
      if (!valid && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      showStatus("Bitte füllen Sie alle Pflichtfelder korrekt aus.", false);
      firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    if (data.get("website")) return; // Spam-Schutz (verstecktes Feld)

    if (SETTINGS.formMode === "netlify") {
      try {
        const res = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(data).toString(),
        });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        showStatus("Vielen Dank! Ihre Anfrage wurde gesendet. Wir melden uns schnellstmöglich.", true);
      } catch {
        showStatus("Senden leider fehlgeschlagen. Bitte rufen Sie uns an: 0157 881 57 201", false);
      }
      return;
    }

    // Modus "mailto": E-Mail-Programm mit vorausgefüllter Nachricht öffnen
    if (SETTINGS.email.startsWith("[")) {
      showStatus("Hinweis: Die E-Mail-Adresse ist noch nicht hinterlegt. Bitte rufen Sie uns an: 0157 881 57 201", false);
      return;
    }
    const subject = "Anfrage über die Website" + (data.get("leistung") ? " – " + data.get("leistung") : "");
    const body = [
      "Name: " + data.get("name"),
      "Telefon: " + (data.get("telefon") || "-"),
      "E-Mail: " + data.get("email"),
      "Leistung: " + (data.get("leistung") || "-"),
      "",
      data.get("nachricht"),
    ].join("\n");
    window.location.href = "mailto:" + SETTINGS.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    showStatus("Ihr E-Mail-Programm wurde geöffnet – bitte senden Sie die Nachricht dort ab.", true);
  });

  // Fehlermarkierung entfernen, sobald der Nutzer tippt
  form.addEventListener("input", (e) => {
    if (e.target.classList.contains("is-invalid")) {
      e.target.classList.remove("is-invalid");
      e.target.removeAttribute("aria-invalid");
    }
  });
}

/* ---------- 7. Karte erst nach Klick laden (Datenschutz) ---------- */
const mapBtn = document.getElementById("map-load");
if (mapBtn) {
  mapBtn.addEventListener("click", () => {
    const box = document.getElementById("map-box");
    const iframe = document.createElement("iframe");
    iframe.src = SETTINGS.mapSrc;
    iframe.title = "Karte: Einsatzgebiet Region Stuttgart und Karlsruhe";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer";
    box.replaceChildren(iframe);
  });
}

/* ---------- 8. Jahreszahl im Footer automatisch ---------- */
document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
