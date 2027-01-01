// Idioma: el guardado, o el del navegador. Va en <head> para que no se vea el cambio.
const root = document.documentElement;
let saved; try { saved = localStorage.getItem("idioma"); } catch {}
function setLang(l) {
  root.lang = l;
  const $ = (q) => document.querySelectorAll(q);
  const title = document.querySelector("title"); if (title?.dataset[l]) document.title = title.dataset[l];
  $("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === l));
  $("video").forEach((v) => { v.src = v.dataset.src + l + ".mp4"; if (v.dataset.on && !quiet.matches) v.play().catch(() => {}); });
}
const quiet = matchMedia("(prefers-reduced-motion: reduce)");
root.lang = saved === "es" || saved === "en" ? saved : /^(es|ca|gl|eu)/.test(navigator.language) ? "es" : "en";

addEventListener("DOMContentLoaded", () => {
  setLang(root.lang);
  document.querySelectorAll("[data-lang]").forEach((b) => b.onclick = () => { try { localStorage.setItem("idioma", b.dataset.lang); } catch {} setLang(b.dataset.lang); });

  // Los vídeos solo se mueven mientras se ven; sin movimiento, se ofrecen los controles.
  const seen = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => {
    v.dataset.on = on ? "1" : ""; if (quiet.matches) v.controls = true; else on ? v.play().catch(() => {}) : v.pause();
  }), { threshold: .3 });
  document.querySelectorAll("video").forEach((v) => seen.observe(v));

  // YouTube no se carga hasta pulsar.
  document.querySelectorAll(".trailer").forEach((t) => t.onclick = () => {
    const f = document.createElement("iframe"), box = document.createElement("div");
    f.src = `https://www.youtube-nocookie.com/embed/${t.dataset[root.lang]}?autoplay=1&rel=0`; f.title = "YouTube"; f.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    box.className = t.className; box.append(f); t.replaceWith(box); f.focus();
  });

  // Versión y descargas: la última publicada en GitHub. Si falla, se queda lo escrito en la página.
  document.querySelectorAll("[data-repo]").forEach(async (el) => {
    try {
      const r = await fetch(`https://api.github.com/repos/MarcoTecDev/${el.dataset.repo}/releases/latest`); if (!r.ok) return;
      const { tag_name, assets } = await r.json();
      const files = [...el.querySelectorAll("[data-file]")].map((a) => [a, assets.find((x) => x.name.includes(a.dataset.file))]);
      if (files.some(([, x]) => !x?.browser_download_url.startsWith("https://github.com/MarcoTecDev/"))) return;
      files.forEach(([a, x]) => { a.href = x.browser_download_url; a.querySelectorAll("[data-mb]").forEach((s) => s.textContent = Math.round(x.size / 1e6)); });
      el.querySelectorAll("[data-version]").forEach((s) => s.textContent = tag_name.replace(/^v/, ""));
    } catch {}
  });
});
