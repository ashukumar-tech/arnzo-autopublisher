// Single-owner preview. No sign-in UI; data APIs remain fail-closed until owner-only
// authorization and secure storage are implemented. Do not put private data in this page.
const HOME_HTML = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"theme-color\" content=\"#09090b\"><title>ARNZO AutoPublisher</title><style>*{box-sizing:border-box}body{margin:0;background:#09090b;color:#f5f5f5;font:15px Inter,system-ui,sans-serif;min-height:100vh;padding:28px;display:grid;place-items:center}.wrap{width:min(100%,920px)}header{display:flex;align-items:center;gap:12px;margin-bottom:56px}.mark{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#ff3038,#8f0715);display:grid;place-items:center;font-weight:900}.brand{font-weight:850;letter-spacing:.14em}.brand small{display:block;color:#777;font-size:10px;letter-spacing:.2em;margin-top:4px}.panel{border:1px solid #29292d;background:linear-gradient(145deg,#171719,#0e0e10);border-radius:24px;padding:clamp(24px,5vw,52px);box-shadow:0 28px 90px #0008}.tag{color:#fb515a;font-size:11px;letter-spacing:.2em;font-weight:800}.panel h1{font-size:clamp(34px,6vw,58px);line-height:1.02;margin:16px 0}.muted{color:#a1a1aa;line-height:1.7;max-width:620px}.status{display:inline-flex;gap:9px;align-items:center;border:1px solid #4a3510;background:#211a0b;color:#e8c77a;border-radius:99px;padding:9px 13px;font-size:12px;margin-top:22px}.dot{width:7px;height:7px;border-radius:50%;background:#e8b94d}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-top:28px}.tile{border:1px solid #29292d;border-radius:14px;padding:18px;background:#111114}.tile b{display:block;margin-bottom:7px}.tile span{color:#85858e;font-size:12px;line-height:1.5}footer{color:#555;font-size:11px;margin-top:24px}</style></head><body><main class=\"wrap\"><header><div class=\"mark\">A</div><div class=\"brand\">ARNZO<small>AUTOPUBLISHER</small></div></header><section class=\"panel\"><div class=\"tag\">SINGLE-OWNER WORKSPACE</div><h1>Your publishing<br>control room.</h1><p class=\"muted\">ARNZO AutoPublisher is being configured for personal use. Connect your Google account, select your YouTube channel, organize videos from Drive, and set your publishing schedule.</p><div class=\"status\"><i class=\"dot\"></i> Setup in progress · Publishing APIs locked</div><div class=\"grid\"><div class=\"tile\"><b>YouTube channels</b><span>Connect and select the channel you want to publish to.</span></div><div class=\"tile\"><b>Google Drive</b><span>Choose a separate video folder for each channel.</span></div><div class=\"tile\"><b>Publishing queue</b><span>Prepare upload order and daily publishing times.</span></div></div></section><footer>© 2026 ARNZO · Personal workspace preview</footer></main></body></html>";
addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  const headers = {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store, max-age=0",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-frame-options": "DENY",
    "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
  };
  if (url.pathname === "/health") {
    return event.respondWith(new Response("ok", {headers: {"content-type": "text/plain", "cache-control": "no-store"}}));
  }
  if (url.pathname === "/" || url.pathname === "/app") {
    return event.respondWith(new Response(HOME_HTML, {headers}));
  }
  if (url.pathname.startsWith("/api/")) {
    return event.respondWith(new Response(JSON.stringify({error: "Publishing APIs are locked until owner authentication and authorization are configured."}), {
      status: 503, headers: {"content-type": "application/json", "cache-control": "no-store"}
    }));
  }
  return event.respondWith(Response.redirect(new URL("/", url), 302));
});