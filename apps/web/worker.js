const HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#09090b"><title>ARNZO AutoPublisher</title><style>*{box-sizing:border-box}body{margin:0;background:#09090b;color:#f5f5f5;font:15px Inter,system-ui,sans-serif;min-height:100vh;padding:28px;display:grid;place-items:center}.wrap{width:min(100%,920px)}header{display:flex;align-items:center;gap:12px;margin-bottom:48px}.mark{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#ff3038,#8f0715);display:grid;place-items:center;font-weight:900}.brand{font-weight:850;letter-spacing:.14em}.brand small{display:block;color:#777;font-size:10px;letter-spacing:.2em;margin-top:4px}.panel{border:1px solid #29292d;background:linear-gradient(145deg,#171719,#0e0e10);border-radius:24px;padding:clamp(24px,5vw,52px);box-shadow:0 28px 90px #0008}.tag{color:#fb515a;font-size:11px;letter-spacing:.2em;font-weight:800}.panel h1{font-size:clamp(34px,6vw,58px);line-height:1.02;margin:16px 0}.muted{color:#a1a1aa;line-height:1.7;max-width:620px}.btn{display:inline-flex;align-items:center;justify-content:center;margin-top:24px;padding:14px 20px;border-radius:12px;background:#f4f4f5;color:#111;text-decoration:none;font-weight:800}.status{color:#a1a1aa;font-size:12px;margin-top:16px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-top:28px}.tile{border:1px solid #29292d;border-radius:14px;padding:18px;background:#111114}.tile b{display:block;margin-bottom:7px}.tile span{color:#85858e;font-size:12px;line-height:1.5}footer{color:#555;font-size:11px;margin-top:24px}</style></head><body><main class="wrap"><header><div class="mark">A</div><div class="brand">ARNZO<small>AUTOPUBLISHER</small></div></header><section class="panel"><div class="tag">PERSONAL PUBLISHING WORKSPACE</div><h1>Your publishing<br>control room.</h1><p class="muted">Connect your Google account once to authorize YouTube and Drive access. Then choose the channel and its video folder. No separate app login or customer accounts.</p><a class="btn" href="/api/google/connect">Connect Google Account</a><div class="status">Google connection required · Publishing is not enabled yet</div><div class="grid"><div class="tile"><b>YouTube channels</b><span>Discover channels linked to your Google account and select the target.</span></div><div class="tile"><b>Google Drive</b><span>Choose a video folder for each connected channel.</span></div><div class="tile"><b>Publishing queue</b><span>Review videos and configure daily upload slots.</span></div></div></section><footer>© 2026 ARNZO · Single-owner workspace</footer></main></body></html>`;

const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}});
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const random = (n=32) => { const b=new Uint8Array(n); crypto.getRandomValues(b); return b64url(b); };
const decodeKey = (s) => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
async function encrypt(value, keyText) {
  const key=await crypto.subtle.importKey("raw",decodeKey(keyText),{name:"AES-GCM"},false,["encrypt"]);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(JSON.stringify(value)));
  return JSON.stringify({iv:b64url(iv),data:b64url(data)});
}
async function decrypt(value, keyText) {
  const box=JSON.parse(value);
  const key=await crypto.subtle.importKey("raw",decodeKey(keyText),{name:"AES-GCM"},false,["decrypt"]);
  const raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:decodeKey(box.iv)},key,decodeKey(box.data));
  return JSON.parse(new TextDecoder().decode(raw));
}
function cookie(request,name) {
  const found=(request.headers.get("cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="));
  return found ? decodeURIComponent(found.slice(name.length+1)) : "";
}
async function ownerSession(request,env) {
  const sid=cookie(request,"arnzo_sid");
  if(!sid) return null;
  const raw=await env.AUTH_KV.get("session:"+sid);
  if(!raw) return null;
  return {sid,account:JSON.parse(raw)};
}
async function accessToken(env,token) {
  if(token.expires_at>Date.now()+60000) return token.access_token;
  const body=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,refresh_token:token.refresh_token,grant_type:"refresh_token"});
  const res=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});
  const data=await res.json();
  if(!res.ok) throw new Error(data.error_description||data.error||"Google token refresh failed");
  token.access_token=data.access_token; token.expires_at=Date.now()+data.expires_in*1000;
  await env.AUTH_KV.put("owner:google_tokens",await encrypt(token,env.TOKEN_ENCRYPTION_KEY));
  return token.access_token;
}
async function handle(request,env) {
  const url=new URL(request.url);
  const baseHeaders={"cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin","x-frame-options":"DENY"};
  if(url.pathname==="/health") return new Response("ok",{headers:{"content-type":"text/plain",...baseHeaders}});
  if(url.pathname==="/"||url.pathname==="/app") return new Response(HTML,{headers:{"content-type":"text/html; charset=utf-8","content-security-policy":"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",...baseHeaders}});
  if(url.pathname==="/api/google/connect" && request.method==="GET") {
    if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_REDIRECT_URI||!env.AUTH_KV) return json({error:"Google OAuth setup is incomplete. Configure Client ID, Redirect URI and AUTH_KV binding."},503);
    const state=random(32); await env.AUTH_KV.put("oauth_state:"+state,"pending",{expirationTtl:600});
    const scope=["openid","email","https://www.googleapis.com/auth/youtube.readonly","https://www.googleapis.com/auth/youtube.upload","https://www.googleapis.com/auth/drive.readonly"].join(" ");
    const q=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:env.GOOGLE_REDIRECT_URI,response_type:"code",scope,access_type:"offline",prompt:"consent",include_granted_scopes:"true",state});
    return Response.redirect("https://accounts.google.com/o/oauth2/v2/auth?"+q.toString(),302);
  }
  if(url.pathname==="/api/google/callback" && request.method==="GET") {
    if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_CLIENT_SECRET||!env.GOOGLE_REDIRECT_URI||!env.TOKEN_ENCRYPTION_KEY||!env.SESSION_SIGNING_SECRET||!env.OWNER_GOOGLE_EMAIL||!env.AUTH_KV) return json({error:"Server OAuth configuration is incomplete."},503);
    const state=url.searchParams.get("state")||"", code=url.searchParams.get("code")||"";
    if(!state||!code||!await env.AUTH_KV.get("oauth_state:"+state)) return json({error:"Invalid or expired OAuth state."},400);
    await env.AUTH_KV.delete("oauth_state:"+state);
    const body=new URLSearchParams({code,client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,redirect_uri:env.GOOGLE_REDIRECT_URI,grant_type:"authorization_code"});
    const tr=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});
    const td=await tr.json(); if(!tr.ok) return json({error:td.error_description||td.error||"OAuth token exchange failed"},400);
    const ur=await fetch("https://openidconnect.googleapis.com/v1/userinfo",{headers:{authorization:"Bearer "+td.access_token}});
    const user=await ur.json(); if(!ur.ok||String(user.email||"").toLowerCase()!==env.OWNER_GOOGLE_EMAIL.toLowerCase()) return json({error:"This Google account is not the configured owner account."},403);
    const previous=await env.AUTH_KV.get("owner:google_tokens"); let refresh=td.refresh_token;
    if(!refresh&&previous){try{refresh=(await decrypt(previous,env.TOKEN_ENCRYPTION_KEY)).refresh_token}catch{}}
    if(!refresh) return json({error:"Google did not return a refresh token. Revoke app access in Google Account permissions and reconnect."},400);
    const token={access_token:td.access_token,refresh_token:refresh,expires_at:Date.now()+td.expires_in*1000,email:user.email,sub:user.sub};
    await env.AUTH_KV.put("owner:google_tokens",await encrypt(token,env.TOKEN_ENCRYPTION_KEY));
    const sid=random(32); await env.AUTH_KV.put("session:"+sid,JSON.stringify({email:user.email,sub:user.sub}),{expirationTtl:2592000});
    return new Response(null,{status:302,headers:{location:"/", "set-cookie":"arnzo_sid="+sid+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000",...baseHeaders}});
  }
  if(url.pathname==="/api/google/status" && request.method==="GET") {
    const session=await ownerSession(request,env); if(!session) return json({connected:false});
    const encrypted=await env.AUTH_KV.get("owner:google_tokens"); if(!encrypted) return json({connected:false});
    const token=await decrypt(encrypted,env.TOKEN_ENCRYPTION_KEY); return json({connected:true,email:token.email});
  }
  if(url.pathname==="/api/youtube/channels" && request.method==="GET") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Connect the owner Google account first."},401);
    const encrypted=await env.AUTH_KV.get("owner:google_tokens"); if(!encrypted) return json({error:"Google account is not connected."},401);
    const token=await decrypt(encrypted,env.TOKEN_ENCRYPTION_KEY); const bearer=await accessToken(env,token);
    const res=await fetch("https://youtube.googleapis.com/youtube/v3/channels?part=snippet,contentDetails&mine=true",{headers:{authorization:"Bearer "+bearer}});
    const data=await res.json(); if(!res.ok) return json({error:data.error?.message||"YouTube channel lookup failed"},res.status);
    return json({items:(data.items||[]).map(x=>({id:x.id,title:x.snippet?.title,thumbnail:x.snippet?.thumbnails?.default?.url}))});
  }
  if(url.pathname.startsWith("/api/")) return json({error:"This API route is not implemented yet."},501);
  return Response.redirect(new URL("/",url),302);
}
export default {async fetch(request,env){try{return await handle(request,env)}catch(e){return json({error:"Request failed safely.",detail:String(e.message||e)},500)}}};
