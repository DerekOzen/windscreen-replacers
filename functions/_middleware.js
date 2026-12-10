// Nifty — redirect handler (Cloudflare Pages Function). v3
// Managed by the dashboard — 301 Redirect Bulk Delete & Replace. Do not edit by hand.
//
// Jobs (all run ONLY after normal serving, and only when a request would otherwise 404 — real pages,
// assets and existing redirects are never touched; a path that looks like a file is left alone):
//  1) If this site has a live custom domain, send the Cloudflare *.pages.dev duplicate address to that
//     domain with a 301 (so the pages.dev copy doesn't linger or get indexed).
//  2) Old/deleted URL -> its redirect target, DIRECTLY. These sites use trailing-slash URLs, so an old
//     link requested without its slash (or in the wrong case) — exactly what Google indexed and what
//     people click — matches neither an asset nor Cloudflare's slash/case-sensitive _redirects, and
//     404s. REDIRECTS below is this site's own redirect map, keyed by the canonical (lowercase + single
//     trailing slash) old path; we send the visitor STRAIGHT to the final target in ONE 301 — no
//     /old -> /old/ -> /target chain, whatever capitalisation or trailing slash they used.
//  3) Otherwise, if only the slash/case differs from a real page, send them to its canonical form.

const REDIRECTS = {"/audi-windscreen-replacement/":"/car-brands/audi-windscreen-replacement/","/bmw-windscreen-replacement/":"/car-brands/bmw-windscreen-replacement/","/ford-windscreen-replacement/":"/car-brands/ford-windscreen-replacement/","/honda-windscreen-replacement/":"/car-brands/honda-windscreen-replacement/","/hyundai-windscreen-replacement/":"/car-brands/hyundai-windscreen-replacement/","/kia-windscreen-replacement/":"/car-brands/kia-windscreen-replacement/","/land-rover-windscreen-replacement/":"/car-brands/land-rover-windscreen-replacement/","/mazda-windscreen-replacement/":"/car-brands/mazda-windscreen-replacement/","/mercedes-windscreen-replacement/":"/car-brands/mercedes-windscreen-replacement/","/mitsubishi-windscreen-replacement/":"/car-brands/mitsubishi-windscreen-replacement/","/nissan-navara-windscreen-replacement/":"/car-brands/nissan-windscreen-replacement/","/nissan-windscreen-replacement/":"/car-brands/nissan-windscreen-replacement/","/subaru-windscreen-replacement/":"/car-brands/subaru-windscreen-replacement/","/ford-ranger-windscreen-replacement/":"/car-brands/ford-ranger-windscreen-replacement/","/toyota-hilux-windscreen-replacement/":"/car-brands/toyota-hilux-windscreen-replacement/","/car-side-window-replacement/":"/services/car-side-window-replacement/","/rear-window-replacement/":"/services/rear-window-replacement/","/truck-windscreen-replacement/":"/services/truck-windscreen-replacement/","/windscreen-chip-repair/":"/services/windscreen-chip-repair/","/windscreen-seal-replacement/":"/services/windscreen-seal-replacement/","/wiper-blade-replacement/":"/services/wiper-blade-replacement/","/does-mazda-windscreen-replacement-require-special-glass/":"/car-brands/mazda-windscreen-replacement/","/is-driving-with-a-cracked-rear-window-illegal/":"/services/rear-window-replacement/","/windscreen-replacement-cost-factors-sydney/":"/windscreen-replacement-cost-sydney/"};

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  // Health check — lets the dashboard confirm the handler is live on a site.
  if (url.pathname.toLowerCase() === "/__nifty-redirect-handler") {
    return new Response("nifty-redirect-handler-ok", {
      status: 200,
      headers: { "content-type": "text/plain", "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  }

  // 1) Send the Cloudflare *.pages.dev duplicate address to the live domain (301).
  if (url.hostname.endsWith(".pages.dev")) {
    url.protocol = "https:";
    url.hostname = "windscreenreplacers.com.au";
    return Response.redirect(url.toString(), 301);
  }

  const res = await next();
  if (res.status !== 404) return res;

  const path = url.pathname;
  const last = path.split("/").pop() || "";
  if (/\.[a-z0-9]{1,8}$/i.test(last)) return res; // looks like a file — leave alone

  // Canonical page form on these trailing-slash sites: lowercase, exactly one trailing slash.
  const canonical = path.toLowerCase().replace(/\/+$/, "") + "/";

  // 2) Old/deleted URL with a redirect -> straight to the final target (one hop), any case/slash.
  const target = REDIRECTS[canonical];
  if (target) return Response.redirect(new URL(target, url).toString(), 301);

  // 3) Only slash/case differs from a real page -> canonical form (the page itself then serves it).
  if (canonical !== path && canonical !== "/") {
    const u = new URL(url.toString());
    u.pathname = canonical;
    return Response.redirect(u.toString(), 301);
  }
  return res;
}
