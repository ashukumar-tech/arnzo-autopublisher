// Private-by-default edge gate. Authentication endpoints remain disabled until
// Google OAuth, encrypted sessions, and tenant authorization are implemented.
const LOGIN_HTML = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"theme-color\" content=\"#09090b\"><title>Sign in · ARNZO AutoPublisher</title><style>*{box-sizing:border-box}body{margin:0;background:#09090b;color:#f5f5f5;font:15px Inter,system-ui,sans-serif;min-height:100vh;display:grid;place-items:center;padding:24px}.shell{width:min(100%,430px)}.brand{display:flex;align-items:center;gap:12px;margin-bottom:32px}.mark{width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#ff3038,#8f0715);display:grid;place-items:center;font-weight:900}.brand strong{letter-spacing:.13em;font-size:14px}.brand small{display:block;color:#777;font-size:11px;letter-spacing:.18em;margin-top:3px}.panel{border:1px solid #29292d;background:linear-gradient(145deg,#151518,#0e0e10);border-radius:22px;padding:30px;box-shadow:0 28px 90px #0009}.eyebrow{color:#fb515a;font-size:11px;letter-spacing:.2em;font-weight:800}.panel h1{font-size:30px;line-height:1.12;margin:12px 0}.muted{color:#a1a1aa;line-height:1.65}.btn{display:flex;justify-content:center;align-items:center;width:100%;padding:14px;border-radius:12px;background:#f4f4f5;color:#111;font-weight:750;margin-top:22px;opacity:.55}.notice{border:1px solid #4a3510;background:#211a0b;color:#e8c77a;border-radius:12px;padding:12px;font-size:12px;line-height:1.55;margin-top:18px}.foot{color:#52525b;font-size:11px;margin-top:22px;text-align:center}.shield{display:flex;gap:9px;align-items:flex-start;color:#a1a1aa;font-size:12px;line-height:1.5;margin-top:20px}.shield b{color:#e4e4e7}</style></head><body><main class=\"shell\"><div class=\"brand\"><div class=\"mark\">A</div><div><strong>ARNZO</strong><small>AUTOPUBLISHER</small></div></div><section class=\"panel\"><div class=\"eyebrow\">PRIVATE WORKSPACE</div><h1>Sign in to continue.</h1><p class=\"muted\">Your YouTube channels, Drive folders, publishing queues and upload history are private to your account.</p><div class=\"btn\">Continue with Google · Setup pending</div><div class=\"notice\"><b>Private access is enforced.</b><br>Google sign-in is not connected yet. No dashboard or customer data is exposed until authentication and authorization are configured.</div><div class=\"shield\"><span>▣</span><span><b>Account isolation</b><br>Each account will only access its own connected channels, Drive folders, schedules and upload history.</span></div></section><div class=\"foot\">© 2026 ARNZO · Secure creator workspace</div></main></body></html>";
addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  const htmlHeaders = {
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
  if (url.pathname === "/" || url.pathname === "/login") {
    return event.respondWith(new Response(LOGIN_HTML, {headers: htmlHeaders}));
  }
  if (url.pathname.startsWith("/api/")) {
    return event.respondWith(new Response(JSON.stringify({error: "Authentication is not configured. Access denied."}), {
      status: 503, headers: {"content-type": "application/json", "cache-control": "no-store"}
    }));
  }
  return event.respondWith(Response.redirect(new URL("/login", url), 302));
});