const HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#09090b"><title>ARNZO AutoPublisher</title><style>*{box-sizing:border-box}body{margin:0;background:#09090b;color:#f5f5f5;font:15px Inter,system-ui,sans-serif;min-height:100vh;padding:28px;display:grid;place-items:center}.wrap{width:min(100%,920px)}header{display:flex;align-items:center;gap:12px;margin-bottom:48px}.mark{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#ff3038,#8f0715);display:grid;place-items:center;font-weight:900}.brand{font-weight:850;letter-spacing:.14em}.brand small{display:block;color:#777;font-size:10px;letter-spacing:.2em;margin-top:4px}.panel{border:1px solid #29292d;background:linear-gradient(145deg,#171719,#0e0e10);border-radius:24px;padding:clamp(24px,5vw,52px);box-shadow:0 28px 90px #0008}.tag{color:#fb515a;font-size:11px;letter-spacing:.2em;font-weight:800}.panel h1{font-size:clamp(34px,6vw,58px);line-height:1.02;margin:16px 0}.muted{color:#a1a1aa;line-height:1.7;max-width:620px}.btn{display:inline-flex;align-items:center;justify-content:center;margin-top:24px;padding:14px 20px;border-radius:12px;background:#f4f4f5;color:#111;text-decoration:none;font-weight:800}.status{color:#a1a1aa;font-size:12px;margin-top:16px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-top:28px}.tile{border:1px solid #29292d;border-radius:14px;padding:18px;background:#111114}.tile b{display:block;margin-bottom:7px}.tile span{color:#85858e;font-size:12px;line-height:1.5}footer{color:#555;font-size:11px;margin-top:24px}</style></head><body><main class="wrap"><header><div class="mark">A</div><div class="brand">ARNZO<small>AUTOPUBLISHER</small></div></header><section class="panel"><div class="tag">PERSONAL PUBLISHING WORKSPACE</div><h1>Your publishing<br>control room.</h1><p class="muted">Connect multiple Google accounts. Discover every channel, then manage each channel's Drive folder, queue and schedule independently.</p><a class="btn" href="/api/google/connect">Add Google Account</a><div class="status">Multiple Google accounts supported · Publishing setup in progress</div><div class="grid"><div class="tile"><b>YouTube channels</b><span>Discover channels linked to your Google account and select the target.</span></div><div class="tile"><b>Google Drive</b><span>Choose a video folder for each connected channel.</span></div><div class="tile"><b>Publishing queue</b><span>Review videos and configure daily upload slots.</span></div></div><div class="grid"><div class="tile"><b>Connected accounts</b><div id="accounts">Connect Google accounts above.</div></div><div class="tile"><b>Channels</b><div id="channels">Select an account to load channels.</div></div><div class="tile"><b>Drive videos</b><div id="videos">Choose a channel to view its Drive folder.</div></div></div><div class="grid"><div class="tile"><b>Publishing queue</b><div id="queue">Select a channel to view queued videos.</div></div></div></section><footer>© 2026 ARNZO · Personal publishing workspace</footer></main><script>const byId=id=>document.getElementById(id);let activeAccount="",activeChannel="";async function call(path,options){const r=await fetch(path,options||{});const d=await r.json();if(!r.ok)throw Error(d.error||"Request failed");return d}async function refresh(){try{const d=await call("/api/google/accounts");byId("accounts").innerHTML=d.accounts.map(a=>"<p>"+a.email+" <button data-a=\\""+a.sub+"\\">Load channels</button></p>").join("")||"No accounts connected";document.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>channels(b.getAttribute("data-a")))}catch(e){byId("accounts").textContent=e.message}}async function channels(sub){activeAccount=sub;const d=await call("/api/youtube/channels?account="+encodeURIComponent(sub));byId("channels").innerHTML=d.items.map(x=>"<p>"+x.title+" <button data-c=\\""+x.id+"\\">Select</button></p>").join("")||"No channels found";document.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>selectChannel(b.getAttribute("data-c")))}async function selectChannel(id){activeChannel=id;const d=await call("/api/channel/config?channel="+encodeURIComponent(id)).catch(()=>({config:null}));if(d.config){const v=await call("/api/drive/files?account="+encodeURIComponent(activeAccount)+"&folder="+encodeURIComponent(d.config.folderId));byId("videos").innerHTML=v.items.map(x=>"<p>"+x.name+" <button data-v=\\""+x.id+"\\" data-n=\\""+x.name.replace(/"/g,"&quot;")+"\\">Queue</button></p>").join("")||"No videos in folder";document.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>addQueue(b.dataset.v,b.dataset.n))}else{const f=await call("/api/drive/folders?account="+encodeURIComponent(activeAccount));byId("videos").innerHTML=f.items.map(x=>"<p>"+x.name+" <button data-f=\\""+x.id+"\\" data-name=\\""+x.name.replace(/"/g,"&quot;")+"\\">Use folder</button></p>").join("");document.querySelectorAll("[data-f]").forEach(b=>b.onclick=async()=>{await call("/api/channel/config",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({account:activeAccount,channel:activeChannel,folderId:b.dataset.f,folderName:b.dataset.name})});selectChannel(activeChannel)})}const q=await call("/api/queue?channel="+encodeURIComponent(id));byId("queue").textContent=q.items.map(x=>x.title+" — "+x.status+" — "+x.publishAt).join("\\n")||"Queue is empty"}async function addQueue(fileId,title){const at=prompt("Publish date/time (ISO format)",new Date(Date.now()+3600000).toISOString());if(!at)return;await call("/api/queue",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({account:activeAccount,channel:activeChannel,fileId,title,publishAt:at})});selectChannel(activeChannel)}refresh();</script></body></html>`;

const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}});
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const random = (n=32) => { const b=new Uint8Array(n); crypto.getRandomValues(b); return b64url(b); };
const decodeKey = (s) => { const b=s.replace(/-/g,"+").replace(/_/g,"/"); return Uint8Array.from(atob(b+"=".repeat((4-b.length%4)%4)), c=>c.charCodeAt(0)); };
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
async function accessToken(env,token,sub) {
  if(token.expires_at>Date.now()+60000) return token.access_token;
  const body=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,refresh_token:token.refresh_token,grant_type:"refresh_token"});
  const res=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});
  const data=await res.json();
  if(!res.ok) throw new Error(data.error_description||data.error||"Google token refresh failed");
  token.access_token=data.access_token; token.expires_at=Date.now()+data.expires_in*1000;
  await env.AUTH_KV.put("google_token:"+sub,await encrypt(token,env.TOKEN_ENCRYPTION_KEY));
  return token.access_token;
}

async function publishDriveVideo(env,item) {
  const encrypted=await env.AUTH_KV.get("google_token:"+item.account);
  if(!encrypted) throw new Error("Google account token missing");
  const token=await decrypt(encrypted,env.TOKEN_ENCRYPTION_KEY), bearer=await accessToken(env,token,item.account);
  const mediaRes=await fetch("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(item.fileId)+"?alt=media",{headers:{authorization:"Bearer "+bearer}});
  if(!mediaRes.ok) throw new Error("Drive download failed: "+mediaRes.status);
  const contentType=mediaRes.headers.get("content-type")||"video/mp4";
  const bytes=await mediaRes.arrayBuffer();
  const metadata={snippet:{title:item.title,description:item.description||"",categoryId:"22"},status:{privacyStatus:"public",selfDeclaredMadeForKids:false}};
  const init=await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",{method:"POST",headers:{authorization:"Bearer "+bearer,"content-type":"application/json; charset=UTF-8","x-upload-content-type":contentType,"x-upload-content-length":String(bytes.byteLength)},body:JSON.stringify(metadata)});
  if(!init.ok) throw new Error("YouTube upload initialization failed: "+init.status+" "+(await init.text()).slice(0,400));
  const uploadUrl=init.headers.get("location"); if(!uploadUrl) throw new Error("YouTube did not return resumable upload URL");
  const done=await fetch(uploadUrl,{method:"PUT",headers:{"content-type":contentType},body:bytes});
  const result=await done.json().catch(()=>({}));
  if(!done.ok) throw new Error("YouTube video upload failed: "+done.status+" "+(result.error?.message||""));
  return {videoId:result.id,url:"https://www.youtube.com/watch?v="+result.id};
}
async function processDueQueues(env) {
  const listed=await env.AUTH_KV.list({prefix:"queue:"});
  for(const key of listed.keys) {
    const channel=key.name.slice(6), items=JSON.parse(await env.AUTH_KV.get(key.name)||"[]");
    let changed=false;
    for(const item of items) {
      if(item.status!=="queued"||Date.parse(item.publishAt)>Date.now()) continue;
      item.status="publishing"; item.attempts=(item.attempts||0)+1; item.updatedAt=Date.now(); changed=true;
      await env.AUTH_KV.put(key.name,JSON.stringify(items));
      try {
        const result=await publishDriveVideo(env,item);
        item.status="published"; item.videoId=result.videoId; item.youtubeUrl=result.url; item.publishedAt=Date.now(); item.error=null;
      } catch(e) {
        item.status=item.attempts>=3?"failed":"queued"; item.error=String(e.message||e).slice(0,500);
        if(item.status==="queued") item.publishAt=new Date(Date.now()+Math.min(item.attempts*15,60)*60000).toISOString();
      }
      item.updatedAt=Date.now(); changed=true;
      await env.AUTH_KV.put(key.name,JSON.stringify(items));
    }
    if(changed) await env.AUTH_KV.put(key.name,JSON.stringify(items));
  }
}

async function handle(request,env) {
  const url=new URL(request.url);
  const baseHeaders={"cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin","x-frame-options":"DENY"};
  if(url.pathname==="/health") return new Response("ok",{headers:{"content-type":"text/plain",...baseHeaders}});
  if(url.pathname==="/"||url.pathname==="/app") return new Response(HTML,{headers:{"content-type":"text/html; charset=utf-8","content-security-policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",...baseHeaders}});
  if(url.pathname==="/api/google/connect" && request.method==="GET") {
    if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_REDIRECT_URI||!env.AUTH_KV) return json({error:"Google OAuth setup is incomplete."},503);
    const state=random(32); await env.AUTH_KV.put("oauth_state:"+state,JSON.stringify({created:Date.now()}),{expirationTtl:600});
    const scope=["openid","email","https://www.googleapis.com/auth/youtube.readonly","https://www.googleapis.com/auth/youtube.upload","https://www.googleapis.com/auth/drive.readonly"].join(" ");
    const q=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:env.GOOGLE_REDIRECT_URI,response_type:"code",scope,access_type:"offline",prompt:"consent select_account",include_granted_scopes:"true",state});
    const hint=url.searchParams.get("email"); if(hint) q.set("login_hint",hint);
    return Response.redirect("https://accounts.google.com/o/oauth2/v2/auth?"+q.toString(),302);
  }
  if(url.pathname==="/api/google/callback" && request.method==="GET") {
    if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_CLIENT_SECRET||!env.GOOGLE_REDIRECT_URI||!env.TOKEN_ENCRYPTION_KEY||!env.AUTH_KV) return json({error:"Google OAuth configuration is incomplete."},503);
    const state=url.searchParams.get("state")||"", code=url.searchParams.get("code")||"";
    if(!state||!code||!await env.AUTH_KV.get("oauth_state:"+state)) return json({error:"Invalid or expired OAuth state."},400);
    await env.AUTH_KV.delete("oauth_state:"+state);
    const body=new URLSearchParams({code,client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,redirect_uri:env.GOOGLE_REDIRECT_URI,grant_type:"authorization_code"});
    const tr=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});
    const td=await tr.json(); if(!tr.ok) return json({error:td.error_description||td.error||"OAuth token exchange failed"},400);
    const ur=await fetch("https://openidconnect.googleapis.com/v1/userinfo",{headers:{authorization:"Bearer "+td.access_token}});
    const user=await ur.json(); if(!ur.ok) return json({error:"Google identity verification failed."},400);
    if(!user.email||!user.email_verified||!user.sub) return json({error:"Google did not return a verified account identity."},400);
    const tokenKey="google_token:"+user.sub, previous=await env.AUTH_KV.get(tokenKey); let refresh=td.refresh_token;
    if(!refresh&&previous){try{refresh=(await decrypt(previous,env.TOKEN_ENCRYPTION_KEY)).refresh_token}catch{}}
    if(!refresh) return json({error:"Google did not return a refresh token. Revoke this app in Google Account permissions and reconnect."},400);
    const token={access_token:td.access_token,refresh_token:refresh,expires_at:Date.now()+td.expires_in*1000,email:user.email,sub:user.sub};
    await env.AUTH_KV.put(tokenKey,await encrypt(token,env.TOKEN_ENCRYPTION_KEY));
    const list=JSON.parse(await env.AUTH_KV.get("owner:google_accounts")||"[]");
    const account={sub:user.sub,email:user.email,name:user.name||user.email,picture:user.picture||"",connected_at:Date.now()};
    const next=[account,...list.filter(x=>x.sub!==user.sub)];
    await env.AUTH_KV.put("owner:google_accounts",JSON.stringify(next));
    const sid=random(32); await env.AUTH_KV.put("session:"+sid,JSON.stringify({owner:true}),{expirationTtl:2592000});
    return new Response(null,{status:302,headers:{location:"/", "set-cookie":"arnzo_sid="+sid+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000",...baseHeaders}});
  }
  if(url.pathname==="/api/google/accounts" && request.method==="GET") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Connect an allowed Google account first."},401);
    const accounts=JSON.parse(await env.AUTH_KV.get("owner:google_accounts")||"[]");
    return json({accounts:accounts.map(({sub,email,name,picture,connected_at})=>({sub,email,name,picture,connected_at}))});
  }
  if(url.pathname==="/api/google/disconnect" && request.method==="POST") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Unauthorized."},401);
    const body=await request.json().catch(()=>({})), sub=String(body.sub||"");
    if(!sub) return json({error:"Google account sub is required."},400);
    const accounts=JSON.parse(await env.AUTH_KV.get("owner:google_accounts")||"[]");
    const target=accounts.find(x=>x.sub===sub); if(!target) return json({error:"Account not found."},404);
    await env.AUTH_KV.delete("google_token:"+sub);
    await env.AUTH_KV.put("owner:google_accounts",JSON.stringify(accounts.filter(x=>x.sub!==sub)));
    return json({ok:true,disconnected:target.email});
  }
  if(url.pathname==="/api/google/status" && request.method==="GET") {
    const session=await ownerSession(request,env); if(!session) return json({connected:false,accounts:[]});
    const accounts=JSON.parse(await env.AUTH_KV.get("owner:google_accounts")||"[]");
    return json({connected:accounts.length>0,accounts:accounts.map(({sub,email,name,picture})=>({sub,email,name,picture}))});
  }
  if(url.pathname==="/api/youtube/channels" && request.method==="GET") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Connect an allowed Google account first."},401);
    const sub=url.searchParams.get("account")||"";
    const accounts=JSON.parse(await env.AUTH_KV.get("owner:google_accounts")||"[]");
    if(!accounts.some(x=>x.sub===sub)) return json({error:"Choose a connected Google account."},400);
    const encrypted=await env.AUTH_KV.get("google_token:"+sub); if(!encrypted) return json({error:"Google account token is missing."},401);
    const token=await decrypt(encrypted,env.TOKEN_ENCRYPTION_KEY); const bearer=await accessToken(env,token,sub);
    const res=await fetch("https://youtube.googleapis.com/youtube/v3/channels?part=snippet,contentDetails&mine=true",{headers:{authorization:"Bearer "+bearer}});
    const data=await res.json(); if(!res.ok) return json({error:data.error?.message||"YouTube channel lookup failed"},res.status);
    return json({account:sub,items:(data.items||[]).map(x=>({id:x.id,title:x.snippet?.title,thumbnail:x.snippet?.thumbnails?.default?.url,uploadsPlaylistId:x.contentDetails?.relatedPlaylists?.uploads}))});
  }

  if(url.pathname==="/api/drive/folders" && request.method==="GET") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Connect Google first."},401);
    const sub=url.searchParams.get("account")||"", accounts=JSON.parse(await env.AUTH_KV.get("owner:google_accounts")||"[]");
    if(!accounts.some(x=>x.sub===sub)) return json({error:"Google account not connected."},400);
    const encrypted=await env.AUTH_KV.get("google_token:"+sub); if(!encrypted) return json({error:"Google token missing."},401);
    const token=await decrypt(encrypted,env.TOKEN_ENCRYPTION_KEY), bearer=await accessToken(env,token,sub);
    const params=new URLSearchParams({q:"mimeType = 'application/vnd.google-apps.folder' and trashed = false",pageSize:"100",orderBy:"name",fields:"files(id,name,mimeType),nextPageToken"});
    const res=await fetch("https://www.googleapis.com/drive/v3/files?"+params.toString(),{headers:{authorization:"Bearer "+bearer}});
    const data=await res.json(); if(!res.ok) return json({error:data.error?.message||"Drive folder lookup failed"},res.status);
    return json({items:data.files||[],nextPageToken:data.nextPageToken||null});
  }
  if(url.pathname==="/api/drive/files" && request.method==="GET") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Connect Google first."},401);
    const sub=url.searchParams.get("account")||"", folder=url.searchParams.get("folder")||"";
    const accounts=JSON.parse(await env.AUTH_KV.get("owner:google_accounts")||"[]");
    if(!accounts.some(x=>x.sub===sub)||!folder) return json({error:"Connected account and folder are required."},400);
    const encrypted=await env.AUTH_KV.get("google_token:"+sub); if(!encrypted) return json({error:"Google token missing."},401);
    const token=await decrypt(encrypted,env.TOKEN_ENCRYPTION_KEY), bearer=await accessToken(env,token,sub);
    const params=new URLSearchParams({q:"'"+folder.replace(/'/g,"\\\\'")+"' in parents and trashed = false",pageSize:"100",orderBy:"name",fields:"files(id,name,mimeType,size,videoMediaMetadata,webViewLink),nextPageToken"});
    const res=await fetch("https://www.googleapis.com/drive/v3/files?"+params.toString(),{headers:{authorization:"Bearer "+bearer}});
    const data=await res.json(); if(!res.ok) return json({error:data.error?.message||"Drive file lookup failed"},res.status);
    return json({items:(data.files||[]).filter(x=>x.mimeType?.startsWith("video/")),nextPageToken:data.nextPageToken||null});
  }
  if(url.pathname==="/api/channel/config" && request.method==="POST") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Unauthorized."},401);
    const body=await request.json().catch(()=>({}));
    if(!body.account||!body.channel||!body.folderId) return json({error:"account, channel and folderId are required."},400);
    const accounts=JSON.parse(await env.AUTH_KV.get("owner:google_accounts")||"[]");
    if(!accounts.some(x=>x.sub===body.account)) return json({error:"Google account not connected."},400);
    const config={account:body.account,channel:body.channel,folderId:body.folderId,folderName:body.folderName||"",updated_at:Date.now()};
    await env.AUTH_KV.put("channel_config:"+body.channel,JSON.stringify(config));
    return json({ok:true,config});
  }
  if(url.pathname==="/api/channel/config" && request.method==="GET") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Unauthorized."},401);
    const channel=url.searchParams.get("channel"); if(!channel) return json({error:"channel is required."},400);
    return json({config:JSON.parse(await env.AUTH_KV.get("channel_config:"+channel)||"null")});
  }


  if(url.pathname==="/api/queue" && request.method==="GET") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Unauthorized."},401);
    const channel=url.searchParams.get("channel"); if(!channel) return json({error:"channel is required."},400);
    return json({items:JSON.parse(await env.AUTH_KV.get("queue:"+channel)||"[]")});
  }
  if(url.pathname==="/api/queue" && request.method==="POST") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Unauthorized."},401);
    const body=await request.json().catch(()=>({}));
    if(!body.account||!body.channel||!body.fileId||!body.title||!body.publishAt) return json({error:"account, channel, fileId, title and publishAt are required."},400);
    const config=JSON.parse(await env.AUTH_KV.get("channel_config:"+body.channel)||"null");
    if(!config||config.account!==body.account) return json({error:"Configure this channel's Drive folder first."},400);
    const items=JSON.parse(await env.AUTH_KV.get("queue:"+body.channel)||"[]");
    const publishTime=Date.parse(body.publishAt); if(!Number.isFinite(publishTime)) return json({error:"Invalid publishAt date."},400);
    const item={id:random(12),account:body.account,channel:body.channel,fileId:body.fileId,title:String(body.title).slice(0,100),description:String(body.description||"").slice(0,5000),publishAt:new Date(publishTime).toISOString(),status:"queued",createdAt:Date.now()};
    if(items.some(x=>x.fileId===item.fileId&&x.status!=="failed")) return json({error:"This Drive video is already queued for this channel."},409);
    items.push(item); await env.AUTH_KV.put("queue:"+body.channel,JSON.stringify(items));
    return json({ok:true,item});
  }
  if(url.pathname==="/api/queue" && request.method==="DELETE") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Unauthorized."},401);
    const channel=url.searchParams.get("channel"), id=url.searchParams.get("id"); if(!channel||!id) return json({error:"channel and id are required."},400);
    const items=JSON.parse(await env.AUTH_KV.get("queue:"+channel)||"[]");
    const next=items.filter(x=>x.id!==id||x.status==="publishing"||x.status==="published");
    await env.AUTH_KV.put("queue:"+channel,JSON.stringify(next)); return json({ok:true});
  }
  if(url.pathname==="/api/schedule" && request.method==="GET") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Unauthorized."},401);
    const channel=url.searchParams.get("channel"); if(!channel) return json({error:"channel is required."},400);
    return json({schedule:JSON.parse(await env.AUTH_KV.get("schedule:"+channel)||"null")});
  }
  if(url.pathname==="/api/schedule" && request.method==="POST") {
    const session=await ownerSession(request,env); if(!session) return json({error:"Unauthorized."},401);
    const body=await request.json().catch(()=>({}));
    if(!body.channel||!body.account||!Array.isArray(body.times)||!body.timezone) return json({error:"channel, account, times[] and timezone are required."},400);
    const config=JSON.parse(await env.AUTH_KV.get("channel_config:"+body.channel)||"null");
    if(!config||config.account!==body.account) return json({error:"Configure this channel first."},400);
    const times=body.times.map(String); if(times.some(x=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(x))) return json({error:"Times must use HH:MM."},400);
    const schedule={account:body.account,channel:body.channel,times,timezone:String(body.timezone),enabled:body.enabled!==false,updatedAt:Date.now()};
    await env.AUTH_KV.put("schedule:"+body.channel,JSON.stringify(schedule)); return json({ok:true,schedule});
  }

  if(url.pathname.startsWith("/api/")) return json({error:"This API route is not implemented yet."},501);
  return Response.redirect(new URL("/",url),302);
}
export default {async fetch(request,env){try{return await handle(request,env)}catch(e){return json({error:"Request failed safely.",detail:String(e.message||e)},500)}},async scheduled(event,env,ctx){ctx.waitUntil(processDueQueues(env));}};
