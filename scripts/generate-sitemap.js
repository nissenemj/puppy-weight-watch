import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseHTML } from "linkedom";

const root = fileURLToPath(new URL("../", import.meta.url));
const { origin, pages } = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/sitePages.json"), "utf8"),
);

if (process.argv.includes("--html")) {
  const dist = path.join(root, "dist");
  const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  for (const [route, photo] of [["/", "editorial-home.webp"], ["/puppy-book-landing", "editorial-book-hero.webp"]]) {
    fs.copyFileSync(path.join(root, "src/assets", photo), path.join(dist, pages[route].shareImage.path));
  }

  function writePage(file, { heading, description, type, shareImage }, url, links = []) {
    const { document } = parseHTML(template);
    const title = url === origin + "/" ? "Ruokalaskuri, painonseuranta ja pentukirja | Pentulaskuri"
      : heading === "Pentulaskuri" ? heading : `${heading} | Pentulaskuri`;
    document.title = title;
    const meta = (selector, value) =>
      document.head.querySelector(selector)?.setAttribute("content", value);

    for (const selector of ['[property="og:title"]', '[name="twitter:title"]']) {
      meta(selector, title);
    }
    for (const selector of ['[name="description"]', '[property="og:description"]', '[name="twitter:description"]']) {
      meta(selector, description);
    }
    if (type) meta('[property="og:type"]', type);
    if (shareImage) {
      const imageUrl = new URL(shareImage.path, origin).href;
      meta('[property="og:image"]', imageUrl);
      meta('[name="twitter:image"]', imageUrl);
      for (const [attribute, name, value] of [
        ["property", "og:image:alt", shareImage.alt],
        ["property", "og:image:width", shareImage.width],
        ["property", "og:image:height", shareImage.height],
        ["property", "og:image:type", shareImage.type],
        ["name", "twitter:image:alt", shareImage.alt],
      ]) {
        const tag = document.createElement("meta");
        tag.setAttribute("data-rh", "true");
        tag.setAttribute(attribute, name);
        tag.setAttribute("content", String(value));
        document.head.insertBefore(tag, document.head.querySelector('[property="og:url"]'));
      }
    }
    const canonical = document.head.querySelector('[rel="canonical"]');
    if (url) {
      canonical.setAttribute("href", url);
      meta('[property="og:url"]', url);
      meta('[name="robots"]', "index, follow, max-image-preview:large");
    } else {
      canonical.remove();
      document.head.querySelector('[property="og:url"]')?.remove();
      meta('[name="robots"]', "noindex, nofollow");
    }

    const intro = document.createElement("main");
    const h1 = document.createElement("h1");
    h1.textContent = heading;
    const paragraph = document.createElement("p");
    paragraph.textContent = description;
    intro.append(h1, paragraph);
    if (url === origin + "/guides/royal-canin-mini-puppy") {
      const note = document.createElement("p");
      note.textContent = "Kukin ruokintatapa kattaa koko päivän. Yhdistelmäohjeessa yksi 85 gramman märkäruokapussi korvaa osan nappuloista. Tarkista annos omasta pakkauksesta.";
      intro.append(note);
    }
    if (file === "index.html") {
      intro.className = "homepage-fallback";
      const styles = document.createElement("style");
      styles.textContent = `
        .homepage-fallback { box-sizing: border-box; min-height: 100vh; padding: clamp(1.25rem, 7vw, 5rem); background: #f8f3e8; color: #292b23; font: 1rem/1.65 system-ui, sans-serif; }
        .homepage-fallback > * { max-width: 42rem; margin: 0 auto 1rem; }
        .homepage-fallback h1 { color: #223e32; font: 400 clamp(2.5rem, 7vw, 4.5rem)/1.1 Georgia, serif; margin-bottom: 1.25rem; }
        .homepage-fallback a { display: inline-flex; align-items: center; min-height: 44px; color: #223e32; font-weight: 650; text-decoration: underline; text-underline-offset: 0.2em; }
        .homepage-fallback a:focus-visible { outline: 3px solid #223e32; outline-offset: 3px; }
      `;
      document.head.append(styles);

      const retry = document.createElement("p");
      retry.id = "app-startup-error";
      retry.hidden = true;
      retry.setAttribute("role", "status");
      retry.textContent = "Sivu ei latautunut loppuun. ";
      const reload = document.createElement("a");
      reload.href = "/";
      reload.textContent = "Lataa etusivu uudelleen";
      retry.append(reload);
      intro.append(retry);
    }
    for (const route of links) {
      const link = document.createElement("a");
      link.setAttribute("href", route);
      link.textContent = pages[route].heading;
      const row = document.createElement("p");
      row.append(link);
      intro.append(row);
    }
    document.getElementById("root").append(intro);

    const output = path.join(dist, file);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, document.toString());
  }

  const mainLinks = ["/calculator", "/weight-tracker", "/guides", "/puppy-book-landing"];
  const guideLinks = Object.keys(pages).filter((route) => route.startsWith("/guides/"));
  for (const [route, page] of Object.entries(pages)) {
    const links = route === "/guides" || route === "/info" ? guideLinks
      : route === "/guides/feeding" ? ["/guides/royal-canin-mini-puppy", "/guides/puppy-guide", ...mainLinks]
      : route === "/guides/puppy-guide" ? ["/guides/royal-canin-mini-puppy", ...mainLinks]
      : route === "/guides/royal-canin-mini-puppy" ? ["/guides/puppy-guide", ...mainLinks]
      : mainLinks;
    writePage(route === "/" ? "index.html" : `.${route}.html`, page, origin + route,
      links.filter((link) => link !== route));
  }
  writePage("_app.html", {
    heading: "Pentulaskuri",
    description: "Ota JavaScript käyttöön käyttääksesi tätä Pentulaskurin sivua.",
  });
  writePage("404.html", {
    heading: "Sivua ei löytynyt",
    description: "Palaa etusivulle ja valitse etsimäsi työkalu tai opas.",
  }, undefined, ["/"]);
  console.log(`Generated ${Object.keys(pages).length} public HTML pages`);
} else {
  const urls = Object.keys(pages).map((route) => `  <url><loc>${origin}${route}</loc></url>`);
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls, '</urlset>', ''].join("\n");
  fs.writeFileSync(path.join(root, "public/sitemap.xml"), xml);
  console.log(`Generated sitemap with ${urls.length} canonical URLs`);
}
