// Arena Strike room server. Serves index.html and relays game messages between players in a room.
const http=require("http"),fs=require("fs"),path=require("path"),{WebSocketServer}=require("ws");
const ICONS={"/icon-192.png": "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", "/icon-512.png": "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", "/apple-touch-icon.png": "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"};
const MANIFEST="{\"name\": \"Arena Strike\", \"short_name\": \"Arena Strike\", \"start_url\": \"/\", \"scope\": \"/\", \"display\": \"standalone\", \"orientation\": \"landscape\", \"background_color\": \"#0b1118\", \"theme_color\": \"#0b1118\", \"icons\": [{\"src\": \"/icon-192.png\", \"sizes\": \"192x192\", \"type\": \"image/png\"}, {\"src\": \"/icon-512.png\", \"sizes\": \"512x512\", \"type\": \"image/png\", \"purpose\": \"any\"}]}";
const SW="const V=\"as-v5\";\nself.addEventListener(\"install\",e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll([\"/manifest.json\",\"/icon-192.png\"])).catch(()=>{}))});\nself.addEventListener(\"activate\",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});\nself.addEventListener(\"fetch\",e=>{const r=e.request;if(r.method!==\"GET\")return;const u=new URL(r.url);if(u.pathname.indexOf('/api/')===0)return;\n if(r.mode===\"navigate\"||u.pathname===\"/\"){e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(V).then(h=>h.put(\"/\",c));return x}).catch(()=>caches.match(\"/\")));return}\n e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok||x.type===\"opaque\"){const c=x.clone();caches.open(V).then(h2=>h2.put(r,c))}return x})))});\n"; 

// ====================================================================
// Accounts, shop and storage
// ====================================================================
// Settings (set these as environment variables on your host):
//   ADMIN_USER / ADMIN_PASS : your admin login. The admin account is created from these at startup.
//   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN : free Upstash database that keeps accounts permanently (recommended on Render free).
//   DATA_DIR               : only used without Upstash: folder for db.json (needs a persistent disk).
const crypto=require("crypto");
const DATA_DIR=process.env.DATA_DIR||path.join(__dirname,"data"),DB_FILE=path.join(DATA_DIR,"db.json");
const ADMIN_USER=(process.env.ADMIN_USER||"").trim(),ADMIN_PASS=process.env.ADMIN_PASS||"";
const KILL_COINS=10,WIN_COINS=50;      // coin rewards
const KILL_GAP_MS=1500;                // minimum time between rewarded kills (anti-cheat)
const DAY_CAP=600,RATE=[.1,.065,.85,1.05],MAXD=[58,34,160,153],LIMIT=480000;
const EARN=[{id:9001,n:"Veteran 100 kills",c:0x6b1f8a,e:0x3a0f55,p:0,m:.8,pt:"hex",earn:1},{id:9002,n:"Champion 10 wins",c:0xe8e0c8,p:0,m:1,pt:"damascus",earn:1}];
// progress for one kill or win: capped match coins, daily challenges, earned skins
const XP_DAY=5000,xpOf=u=>u.xp!=null?u.xp:(u.wk||[]).reduce((a,b)=>a+b,0)*100+(u.wins||0)*500;
const levelOf=u=>Math.min(100,1+Math.floor(Math.sqrt(xpOf(u)/50)));
const weekNo=()=>Math.floor((Date.now()/864e5+3)/7);   // weeks start Monday (UTC)
const LEVEL_SKINS=[[10,"Neon mint"],[30,"Gilded Oath"],[75,"Dragonscale"]];
function levelRewards(u){for(const [l,n] of LEVEL_SKINS){const s=levelOf(u)>=l&&db.shop.find(x=>x.n===n);if(s&&!u.own.includes(s.id))u.own.push(s.id)}}
const bonus=(u,coins,xp)=>{u.coins+=coins;u.xp=xpOf(u)+xp};
function progress(u,ev,w){if(u.week!==weekNo())Object.assign(u,{week:weekNo(),wkk:0,wkw:0});const d=new Date().toISOString().slice(0,10);if(u.day!==d)Object.assign(u,{day:d,today:0,dk:0,dw:0,xpd:0});
  const gain=Math.max(0,Math.min(ev==="win"?500:100,XP_DAY-(u.xpd||0)));u.xp=xpOf(u)+gain;u.xpd=(u.xpd||0)+gain;
  const n=Math.max(0,Math.min(ev==="win"?WIN_COINS:KILL_COINS,DAY_CAP-u.today));u.today+=n;u.coins+=n;
  if(ev==="win"){u.wins=(u.wins||0)+1;if(++u.dw===1)bonus(u,100,250);if(++u.wkw===10)bonus(u,500,1500)}
  else{u.wk=u.wk||[0,0,0,0];u.wk[w]++;if(++u.dk===10)bonus(u,100,250);if(++u.wkk===100)bonus(u,500,1500)}
  const total=(u.wk||[]).reduce((a,b)=>a+b,0);
  for(const [id,ok] of [[9001,total>=100],[9002,u.wins>=10]])if(ok&&!u.own.includes(id))u.own.push(id);
  levelRewards(u);u.coins=Math.min(MAX_COINS,u.coins);save()}
const SESSION_DAYS=30,MAX_COINS=1e9;
const CHARM_PRICES={0:0,1:100,2:150,3:200,4:300,5:500};   // keep in step with CHARMS in index.html
const DEFAULT_SHOP=[{id:0,n:"Stock",c:0x2a313a,p:0,m:.6},{id:1,n:"Crimson",c:0xb3202a,p:150,m:.7},{id:2,n:"Arctic",c:0xcfe8f5,p:200,m:.4},{id:3,n:"Gold",c:0xd4a72c,p:400,m:1},{id:4,n:"Neon mint",c:0x18e6a0,e:0x0a8f64,p:300,m:.5},{id:5,n:"Violet flame",c:0x7a3cff,e:0x3b12a8,p:500,m:.5}];
const PATTERNS=["camo","carbon","damascus","hex","tiger","circuit","molten","frost","aurora","dragon","void","gilded"];   // skin looks the game knows how to draw
const SEED_SKINS=[   // new patterned skins, added once to the shop of an existing game (see load())
{n:"Digital Camo",c:0x5a6b3a,p:350,m:.45,pt:"camo"},{n:"Carbon Fiber",c:0x4a4f58,p:450,m:.6,pt:"carbon"},{n:"Damascus",c:0x9aa3ad,p:700,m:.9,pt:"damascus"},
{n:"Hex Armor",c:0x2e6fb0,e:0x39b6ff,p:650,m:.7,pt:"hex"},{n:"Tiger Stripe",c:0xd9791c,p:400,m:.35,pt:"tiger"},{n:"Circuit Board",c:0x18c070,e:0x14d98a,p:800,m:.6,pt:"circuit"},
{n:"Molten",c:0xff5a10,e:0xff6a10,p:1000,m:.3,pt:"molten"},{n:"Frostbite",c:0x8fd4f5,e:0x3aa8e8,p:900,m:.5,pt:"frost"}];
const SKINS_V3=[{n:"Gilded Oath",c:0xc9a23a,p:650,m:.95,pt:"gilded"},{n:"Aurora",c:0x123a5a,e:0x45ffc0,p:850,m:.6,pt:"aurora"},
{n:"Dragonscale",c:0x8a1420,e:0xffa020,p:1500,m:.8,pt:"dragon"},{n:"Void Rift",c:0x1a0b33,e:0xb06bff,p:1800,m:.7,pt:"void"}];
let db={users:{},sessions:{},shop:DEFAULT_SHOP,nextSkin:6};

// ---- storage: Upstash Redis when UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are set (survives Render restarts), otherwise a local file
const REDIS_URL=(process.env.UPSTASH_REDIS_REST_URL||"").trim().replace(/\/$/,""),REDIS_TOKEN=(process.env.UPSTASH_REDIS_REST_TOKEN||"").trim();
const USE_REDIS=!!(REDIS_URL&&REDIS_TOKEN);
async function redis(cmds){   // run a list of Redis commands as one pipeline over Upstash's REST API
  const r=await fetch(REDIS_URL+"/pipeline",{method:"POST",headers:{Authorization:"Bearer "+REDIS_TOKEN,"Content-Type":"application/json"},body:JSON.stringify(cmds),signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw new Error("Redis HTTP "+r.status);
  const j=await r.json();
  j.forEach(x=>{if(x&&x.error)throw new Error("Redis: "+x.error)});
  return j.map(x=>x.result);
}
const saved={meta:"",users:{},sessions:{}};   // exactly what is stored right now, so only changes get written
async function load(){
  if(USE_REDIS){
    const [meta,users,sess]=await redis([["GET","as:meta"],["HGETALL","as:users"],["HGETALL","as:sessions"]]);
    if(meta){const m=JSON.parse(meta);db.shop=m.shop;db.nextSkin=m.nextSkin;db.seed=m.seed|0;saved.meta=meta}
    const pairs=x=>Array.isArray(x)?Array.from({length:x.length>>1},(_,i)=>[x[2*i],x[2*i+1]]):Object.entries(x||{});
    for(const [k,v] of pairs(users)){db.users[k]=JSON.parse(v);saved.users[k]=v}
    for(const [k,v] of pairs(sess)){db.sessions[k]=JSON.parse(v);saved.sessions[k]=v}
  }else{
    try{fs.mkdirSync(DATA_DIR,{recursive:true})}catch(e){console.error("Cannot create DATA_DIR",e.message)}
    if(fs.existsSync(DB_FILE)){
      try{Object.assign(db,JSON.parse(fs.readFileSync(DB_FILE,"utf8")))}
      catch(e){const b=DB_FILE+".corrupt-"+Date.now();try{fs.copyFileSync(DB_FILE,b)}catch(_){}console.error("db.json could not be read. A backup was saved to "+b)}
    }
  }
  for(const x of EARN)if(!db.shop.some(s=>s.id===x.id))db.shop.push(x);
  const n=Date.now();for(const k of Object.keys(db.sessions))if(db.sessions[k].exp<n)delete db.sessions[k];
  const fresh=(db.seed|0)<3;
  if((db.seed|0)<2){   // one-time: add the new patterned skins (a skin you already have with the same name is left alone, and deleting one later keeps it deleted)
    const have=new Set(db.shop.map(x=>x.n));for(const x of SEED_SKINS)if(!have.has(x.n))db.shop.push(Object.assign({id:db.nextSkin++},x));
    db.seed=2;save();console.log("Added the new patterned skins to the shop.")}
  if(fresh){const have=new Set(db.shop.map(x=>x.n));for(const x of SKINS_V3)if(!have.has(x.n))db.shop.push(Object.assign({id:db.nextSkin++},x));db.seed=3;save()}
}
let saveT=null,dirty=false,flushing=false;
async function flush(){
  saveT=null;if(!dirty||flushing)return;flushing=true;dirty=false;let failed=false;
  try{
    if(USE_REDIS){
      const cmds=[],done=[],meta=JSON.stringify({shop:db.shop,nextSkin:db.nextSkin,seed:db.seed|0});
      if(meta!==saved.meta){cmds.push(["SET","as:meta",meta]);done.push(()=>{saved.meta=meta})}
      for(const [hash,key] of [["as:users","users"],["as:sessions","sessions"]]){
        for(const k of Object.keys(db[key])){const v=JSON.stringify(db[key][k]);if(saved[key][k]!==v){cmds.push(["HSET",hash,k,v]);done.push(()=>{saved[key][k]=v})}}
        for(const k of Object.keys(saved[key]))if(!(k in db[key])){cmds.push(["HDEL",hash,k]);done.push(()=>{delete saved[key][k]})}
      }
      for(let i=0;i<cmds.length;i+=200){await redis(cmds.slice(i,i+200));done.slice(i,i+200).forEach(f=>f())}
    }else{
      const tmp=DB_FILE+".tmp";fs.writeFileSync(tmp,JSON.stringify(db));fs.renameSync(tmp,DB_FILE);
    }
  }catch(e){failed=true;dirty=true;console.error("SAVE FAILED (will retry)",e.message)}
  flushing=false;
  if(dirty&&!saveT)saveT=setTimeout(flush,failed?5000:250);
}
const save=()=>{dirty=true;if(!saveT)saveT=setTimeout(flush,250)};
["SIGINT","SIGTERM"].forEach(sg=>process.on(sg,async()=>{clearTimeout(saveT);saveT=null;while(flushing)await new Promise(r=>setTimeout(r,50));dirty=true;await flush();process.exit(0)}));

const sha=s=>crypto.createHash("sha256").update(String(s)).digest("hex");
const scrypt=(pw,salt)=>new Promise((res,rej)=>crypto.scrypt(pw,salt,64,(e,k)=>e?rej(e):res(k.toString("hex"))));
const NAME_RE=/^[A-Za-z0-9_]{3,12}$/,keyOf=n=>String(n).toLowerCase();
const pub=u=>(levelRewards(u),{week:u.week===weekNo(),wkk:u.wkk||0,wkw:u.wkw||0,xp:xpOf(u),lvl:levelOf(u),wins:u.wins||0,okills:u.okills||0,deaths:u.deaths||0,name:u.name,coins:u.coins,own:u.own,eq:u.eq,charms:u.charms||[0],charm:u.charm||0,admin:!!u.admin,wk:u.wk||[0,0,0,0],dk:u.dk||0,dw:u.dw||0,day:u.day});
const int=(v,lo,hi)=>{v=Math.floor(Number(v));return Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):null};
async function hashNew(pw){const salt=crypto.randomBytes(16).toString("hex");return{salt,hash:await scrypt(pw,salt)}}
async function pwOk(u,pw){const a=Buffer.from(await scrypt(String(pw),u.salt),"hex"),b=Buffer.from(u.hash,"hex");return a.length===b.length&&crypto.timingSafeEqual(a,b)}
function newSession(k){const t=crypto.randomBytes(32).toString("hex");db.sessions[sha(t)]={u:k,exp:Date.now()+SESSION_DAYS*864e5};save();return t}
function userFromToken(t){const s=db.sessions[sha(t||"")];if(!s||s.exp<Date.now())return null;const u=db.users[s.u];return u&&!u.banned?u:null}
const dropSessions=k=>{for(const h of Object.keys(db.sessions))if(db.sessions[h].u===k)delete db.sessions[h]};

const seen={};   // last time each account checked in, for online status
const live={},solo={},tries={};   // live[key]=connected player, solo[key]=solo-match state, tries[ip]=recent login attempts
const pushBal=k=>{const p=live[k],u=db.users[k];if(p&&u)send(p.ws,{t:"bal",u:pub(u)})};
function limited(ip,max){const n=Date.now(),a=(tries[ip]=(tries[ip]||[]).filter(t=>n-t<6e5));if(a.length>=max)return true;a.push(n);return false}

// The admin account is created from ADMIN_USER / ADMIN_PASS and nobody else can register that name.
async function setupAdmin(){
  for(const u of Object.values(db.users))u.admin=false;
  if(!ADMIN_USER||!ADMIN_PASS||!NAME_RE.test(ADMIN_USER)||ADMIN_PASS.length<6){
    console.log("WARNING: admin is DISABLED. Set ADMIN_USER (3-12 letters/numbers/_) and ADMIN_PASS (6+ characters) to enable it.");save();return}
  const k=keyOf(ADMIN_USER);let u=db.users[k];
  if(!u)u=db.users[k]={name:ADMIN_USER,coins:0,own:[0],eq:0,created:Date.now()};
  Object.assign(u,await hashNew(ADMIN_PASS),{admin:true,banned:false});
  save();console.log("Admin account ready: "+u.name);
}
const ready=(async()=>{
  for(let i=1;;i++){
    try{await load();break}
    catch(e){console.error("Could not load saved data (attempt "+i+"): "+e.message);
      if(i>=5){console.error("Giving up, so that existing accounts are never overwritten. Check your UPSTASH settings.");process.exit(1)}
      await new Promise(r=>setTimeout(r,3000))}
  }
  await setupAdmin();
  console.log(USE_REDIS?"Storage: Upstash Redis ("+Object.keys(db.users).length+" accounts loaded)":"Storage: local file "+DB_FILE+" (NOT permanent on hosts that reset their disk)");
})();

const readBody=q=>new Promise((res,rej)=>{let d="";q.on("data",c=>{d+=c;if(d.length>20000){rej(new Error("too big"));q.destroy()}});q.on("end",()=>{try{res(JSON.parse(d||"{}"))}catch(e){res({})}});q.on("error",rej)});
const J=(r,c,o)=>{r.writeHead(c,{"Content-Type":"application/json","Cache-Control":"no-store"});r.end(JSON.stringify(o))};

async function api(q,r,u){
  try{
    const route=q.method+" "+u,xf=String(q.headers["x-forwarded-for"]||"").split(",").pop().trim(),ip=xf||q.socket.remoteAddress||"?";
    if(route==="GET /api/shop")return J(r,200,{shop:db.shop});
    const b=q.method==="POST"?await readBody(q):{};

    if(route==="GET /api/leaderboard")return J(r,200,{online:Object.keys(live).length,top:Object.entries(db.users).filter(([k,x])=>!x.banned&&!x.admin).sort((a,c)=>xpOf(c[1])-xpOf(a[1])).slice(0,10).map(([k,x])=>({name:x.name,lvl:levelOf(x),xp:xpOf(x),wins:x.wins||0,online:!!live[k]}))});

    // ---- no login needed
    if(route==="POST /api/register"||route==="POST /api/login"){
      if(limited(ip,12))return J(r,429,{err:"Too many attempts. Try again in a few minutes."});
      const name=String(b.name||"").trim(),pw=String(b.pw||"");
      if(route==="POST /api/register"){
        if(!NAME_RE.test(name))return J(r,400,{err:"Username must be 3-12 letters, numbers or underscores."});
        if(/admin|moderator|staff/i.test(name))return J(r,400,{err:"That username is not allowed."});
        if(pw.length<6||pw.length>64)return J(r,400,{err:"Password must be 6-64 characters."});
        const k=keyOf(name);if(db.users[k])return J(r,409,{err:"That username is taken."});
        const nu=db.users[k]={name,coins:0,own:[0],eq:0,created:Date.now(),last:Date.now()};
        Object.assign(nu,await hashNew(pw));
        return J(r,200,{token:newSession(k),user:pub(nu)});
      }
      const k=keyOf(name),us=db.users[k];
      if(!us||!(await pwOk(us,pw)))return J(r,401,{err:"Wrong username or password."});
      if(us.banned)return J(r,403,{err:"This account is banned."});
      us.last=Date.now();return J(r,200,{token:newSession(k),user:pub(us)});
    }

    // ---- login needed
    const tok=String(q.headers.authorization||"").replace(/^Bearer /,""),me=userFromToken(tok),mk=me&&keyOf(me.name);
    if(!me)return J(r,401,{err:"Please log in again."});
    switch(route){
      case"POST /api/friends":{
        seen[mk]=Date.now();me.fr=me.fr||[];me.req=me.req||[];
        const k=keyOf(b.name||""),t=Object.hasOwn(db.users,k)?db.users[k]:null,drop=(a,x)=>(a||[]).filter(y=>y!==x),
          link=()=>{me.req=drop(me.req,k);t.req=drop(t.req,mk);if(!me.fr.includes(k))me.fr.push(k);t.fr=t.fr||[];if(!t.fr.includes(mk))t.fr.push(mk)};
        if(b.action!=="list"){
          if(!t||k===mk||t.banned)return J(r,404,{err:"No player with that username."});
          if(b.action==="add"){
            if(me.fr.includes(k))return J(r,400,{err:"You are already friends."});
            if(me.fr.length>=100||(t.fr||[]).length>=100)return J(r,400,{err:"A friends list is full."});
            if(me.req.includes(k))link();else{t.req=t.req||[];if(!t.req.includes(mk)){if(t.req.length>=50)return J(r,400,{err:"That player has too many requests."});t.req.push(mk)}}}
          else if(b.action==="accept"){if(!me.req.includes(k))return J(r,400,{err:"That request is gone."});if(me.fr.length>=100||(t.fr||[]).length>=100)return J(r,400,{err:"A friends list is full."});link()}
          else if(b.action==="decline")me.req=drop(me.req,k);
          else if(b.action==="remove"){me.fr=drop(me.fr,k);t.fr=drop(t.fr,mk)}
          else return J(r,400,{err:"Unknown action."});
          save()}
        const info=x=>db.users[x]&&{name:db.users[x].name,online:!!live[x]||Date.now()-(seen[x]||0)<90000};
        return J(r,200,{friends:me.fr.map(info).filter(Boolean),requests:me.req.map(info).filter(Boolean)})}
      case"GET /api/me":return J(r,200,{user:pub(me)});
      case"POST /api/logout":delete db.sessions[sha(tok)];save();return J(r,200,{});
      case"POST /api/buy":{
        const sk=db.shop.find(s=>s.id===b.id);
        if(!sk)return J(r,404,{err:"That skin does not exist."});
        if(sk.earn&&!me.admin)return J(r,400,{err:"This skin can only be earned by playing."});
        if(me.own.includes(sk.id))return J(r,400,{err:"You already own that skin."});
        if(!me.admin){if(me.coins<sk.p)return J(r,400,{err:"Not enough coins."});me.coins-=sk.p}
        me.own.push(sk.id);me.eq=sk.id;save();return J(r,200,{user:pub(me)});
      }
      case"POST /api/charm":{   // buy (if needed) and equip a gun charm
        if(!Object.prototype.hasOwnProperty.call(CHARM_PRICES,b.id)||typeof b.id!=="number")return J(r,404,{err:"That charm does not exist."});
        const own=me.charms||[0];
        if(!own.includes(b.id)){const p=CHARM_PRICES[b.id];if(!me.admin){if(me.coins<p)return J(r,400,{err:"Not enough coins."});me.coins-=p}own.push(b.id)}
        me.charms=own;me.charm=b.id;save();return J(r,200,{user:pub(me)});
      }
      case"POST /api/equip":{
        if(!me.own.includes(b.id))return J(r,400,{err:"You do not own that skin."});
        me.eq=b.id;save();return J(r,200,{user:pub(me)});
      }
      case"POST /api/solo":{   // rewards for solo matches vs bots (validated: 15 kills needed to win, kills rate-limited)
        const s=solo[mk]||(solo[mk]={n:0,t:0,on:false}),now=Date.now();
        if(b.ev==="start"){s.n=0;s.t=0;s.on=true;s.at=now;s.surv=!!b.surv}
        else if(b.ev==="kill"&&s.on&&(s.surv||s.n<WIN)&&now-s.t>=KILL_GAP_MS){s.n++;s.t=now;progress(me,"kill",int(b.w,0,3)||0)}
        else if(b.ev==="win"&&s.on&&!s.surv&&s.n>=WIN&&now-s.at>=40000){s.on=false;progress(me,"win")}
        return J(r,200,{user:pub(me)});
      }
    }

    // ---- admin only
    if(u.startsWith("/api/admin/")){
      if(!me.admin)return J(r,403,{err:"Admins only."});
      const log=(...a)=>console.log("[admin]",me.name,...a);
      if(route==="GET /api/admin/users"){
        const users=Object.values(db.users).map(x=>({name:x.name,coins:x.coins,own:x.own.length,admin:!!x.admin,banned:!!x.banned})).sort((a,c)=>a.name.localeCompare(c.name));
        return J(r,200,{users});
      }
      if(route==="GET /api/admin/user"){
        const t=db.users[keyOf(new URL(q.url,"http://x").searchParams.get("name")||"")];
        if(!t)return J(r,404,{err:"No such player."});
        return J(r,200,{user:Object.assign(pub(t),{banned:!!t.banned,created:t.created,last:t.last||0})});
      }
      if(route==="POST /api/admin/user"){
        const k=keyOf(b.name),t=db.users[k];
        if(!t)return J(r,404,{err:"No such player."});
        const v=b.value;
        switch(b.action){
          case"setCoins":{const n=int(v,0,MAX_COINS);if(n===null)return J(r,400,{err:"Enter a number."});t.coins=n;break}
          case"addCoins":{const n=int(v,-MAX_COINS,MAX_COINS);if(n===null)return J(r,400,{err:"Enter a number."});t.coins=Math.max(0,Math.min(MAX_COINS,t.coins+n));break}
          case"giveSkin":{if(!db.shop.some(s=>s.id===v))return J(r,404,{err:"That skin does not exist."});if(!t.own.includes(v))t.own.push(v);break}
          case"takeSkin":{if(v===0)return J(r,400,{err:"The Stock skin cannot be taken."});t.own=t.own.filter(i=>i!==v);if(t.eq===v)t.eq=0;break}
          case"setEq":{if(!t.own.includes(v))return J(r,400,{err:"They do not own that skin."});t.eq=v;break}
          case"resetPw":{const pw=String(v||"");if(pw.length<6||pw.length>64)return J(r,400,{err:"Password must be 6-64 characters."});Object.assign(t,await hashNew(pw));dropSessions(k);break}
          case"ban":{if(t.admin)return J(r,400,{err:"You cannot ban the admin."});t.banned=true;dropSessions(k);if(live[k])try{live[k].ws.close()}catch(e){}break}
          case"unban":t.banned=false;break;
          case"delete":{if(t.admin)return J(r,400,{err:"You cannot delete the admin."});dropSessions(k);if(live[k])try{live[k].ws.close()}catch(e){}delete db.users[k];for(const x of Object.values(db.users)){if(x.fr)x.fr=x.fr.filter(y=>y!==k);if(x.req)x.req=x.req.filter(y=>y!==k)}save();log("deleted",t.name);return J(r,200,{});}
          default:return J(r,400,{err:"Unknown action."});
        }
        save();log(b.action,t.name,v===undefined?"":v);pushBal(k);
        return J(r,200,{user:Object.assign(pub(t),{banned:!!t.banned,created:t.created,last:t.last||0})});
      }
      if(route==="POST /api/admin/shop"){
        const sk=b.skin||{};
        const clean=()=>{const n=String(sk.n||"").trim().slice(0,16),c=int(sk.c,0,0xffffff),p=int(sk.p,0,1e6),m=Number(sk.m);
          if(!n||c===null||p===null||!(m>=0&&m<=1))return null;
          const o={n,c,p,m:Math.round(m*100)/100};
          if(sk.e!=null&&sk.e!==""){const e=int(sk.e,0,0xffffff);if(e===null)return null;o.e=e}
          if(sk.pt!=null&&sk.pt!==""){if(!PATTERNS.includes(String(sk.pt)))return null;o.pt=String(sk.pt)}
          return o};
        if(b.action==="add"){const o=clean();if(!o)return J(r,400,{err:"Check the skin fields."});o.id=db.nextSkin++;db.shop.push(o);log("added skin",o.n)}
        else if(b.action==="edit"){const s=db.shop.find(x=>x.id===b.id),o=clean();if(!s)return J(r,404,{err:"No such skin."});if(!o)return J(r,400,{err:"Check the skin fields."});delete s.e;delete s.pt;Object.assign(s,o);log("edited skin",s.n)}
        else if(b.action==="remove"){
          if(b.id===0||!db.shop.some(x=>x.id===b.id))return J(r,400,{err:"That skin cannot be removed."});
          db.shop=db.shop.filter(x=>x.id!==b.id);
          for(const x of Object.values(db.users)){x.own=x.own.filter(i=>i!==b.id);if(x.eq===b.id)x.eq=0}
          Object.keys(live).forEach(pushBal);log("removed skin",b.id)}
        else return J(r,400,{err:"Unknown action."});
        save();return J(r,200,{shop:db.shop});
      }
    }
    return J(r,404,{err:"Not found."});
  }catch(e){console.error("api error",e&&e.message);try{J(r,500,{err:"Server error."})}catch(_){}}
}
// ====================================================================

const MODEL_TYPES={".glb":"model/gltf-binary",".gltf":"model/gltf+json",".bin":"application/octet-stream",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp"};
const srv=http.createServer((q,r)=>{const u=q.url.split("?")[0];
  if(u.startsWith("/api/"))return api(q,r,u);
  if(u==="/manifest.json"){r.writeHead(200,{"Content-Type":"application/manifest+json"});return r.end(MANIFEST)}
  if(u==="/sw.js"){r.writeHead(200,{"Content-Type":"application/javascript","Cache-Control":"no-cache","Service-Worker-Allowed":"/"});return r.end(SW)}
  if(ICONS[u]){r.writeHead(200,{"Content-Type":"image/png","Cache-Control":"public,max-age=86400"});return r.end(Buffer.from(ICONS[u],"base64"))}
  if(u.startsWith("/models/")){   // 3D weapon files: put .glb files in a folder called models next to server.js
    let name="";try{name=path.basename(decodeURIComponent(u))}catch(e){}
    const ext=path.extname(name).toLowerCase(),type=MODEL_TYPES[ext];
    if(!name||!type){r.writeHead(404);return r.end("Not found")}
    return fs.readFile(path.join(__dirname,"models",name),(e,d)=>{
      if(e){r.writeHead(404);return r.end("Not found")}
      r.writeHead(200,{"Content-Type":type,"Cache-Control":"public,max-age=3600"});r.end(d)})}
  fs.readFile(path.join(__dirname,"index.html"),(e,d)=>{
    if(e){r.writeHead(500);return r.end("index.html is missing")}
    r.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache"});r.end(d)})});
const wss=new WebSocketServer({server:srv});
const rooms={};let nid=1;
const send=(w,o)=>{if(w.readyState===1)w.send(JSON.stringify(o))};
const bc=(rm,o,except)=>rm.p.forEach(p=>{if(p.id!==except)send(p.ws,o)});
const list=rm=>rm.p.map(p=>({id:p.id,name:p.name,sk:p.sk,k:p.k,d:p.d,team:p.team,pick:p.pick}));
const FFA_WIN=30,TDM_WIN=50;
// Search and Destroy. Per map: attacker spawn, defender spawn, site A, site B
const SND_SITES=[[[-19,19],[18,-17],[18,18],[-12,-20]],[[-31,-3],[31,-3],[0,-31],[10,8]],[[-54,28],[54,-24],[30,56],[0,-58]],[[-38,0],[38,0],[0,-38],[0,38]],[[-44,-4],[44,-4],[-4,-44],[-6,44]]];
const near=(p,x,z)=>Math.hypot(p.x-x,p.z-z)<3.5;
const stopUse=p=>{clearTimeout(p.use);p.use=null};
function startRound(rm){const s=rm.snd;if(!rm.started||!s)return;s.n++;s.atk=s.n<=3?0:1;s.live=true;s.bomb=null;
  for(const p of rm.p){stopUse(p);fresh(p);p.alive=true;p.safe=Date.now()+1500}
  clearTimeout(rm.timer);rm.timer=setTimeout(()=>endRound(rm,1-s.atk),105000);
  bc(rm,{t:"round",n:s.n,atk:s.atk,wins:s.wins,pos:SND_SITES[rm.map],players:list(rm)})}
function endRound(rm,w){const s=rm.snd;if(!rm.started||!s||!s.live)return;s.live=false;clearTimeout(rm.timer);rm.p.forEach(stopUse);s.wins[w]++;
  bc(rm,{t:"rend",w,wins:s.wins});
  if(s.wins[w]>=4)endMatch(rm,w);else rm.timer=setTimeout(()=>startRound(rm),5000)}
function checkAlive(rm){const s=rm.snd;if(!s||!s.live)return;const up=t=>rm.p.some(p=>p.team===t&&p.alive);
  if(!up(1-s.atk))endRound(rm,s.atk);else if(!up(s.atk)&&!s.bomb)endRound(rm,1-s.atk)}
function use(rm,p,on){stopUse(p);const s=rm.snd;if(!on||!s||!s.live||!p.alive)return;
  const atk=p.team===s.atk,i=[2,3].find(i=>near(p,...SND_SITES[rm.map][i]));
  if(atk?(s.bomb||i===undefined):!(s.bomb&&near(p,s.bomb.x,s.bomb.z)))return;
  const x=p.x,z=p.z;p.useAt=[x,z];
  p.use=setTimeout(()=>{p.use=null;if(!s.live||!p.alive||Math.hypot(p.x-x,p.z-z)>1)return;
    if(!atk)return endRound(rm,p.team);if(s.bomb)return;
    s.bomb={x:p.x,z:p.z};clearTimeout(rm.timer);rm.timer=setTimeout(()=>endRound(rm,s.atk),35000);bc(rm,{t:"bomb",x:p.x,z:p.z})},atk?4000:6000)}
const sc=rm=>rm.snd?rm.snd.wins:rm.tdm?[score(rm,0),score(rm,1)]:null;
const roster=rm=>({t:"lobby",code:rm.code,host:rm.host,started:rm.started,tdm:rm.tdm,players:list(rm)});
const WIN=15;
function award(p,ev){ // credit an account-holder's coins after an online kill or win
  if(!p.acct)return;const u=db.users[p.acct];if(!u)return;
  if(ev==="kill"){const t=Date.now();if(t-p.lastAward<KILL_GAP_MS)return;p.lastAward=t}
  progress(u,ev,p.w);send(p.ws,{t:"bal",u:pub(u)});
}
const fresh=p=>Object.assign(p,{taken:0,from:new Set()});
function endMatch(rm,w){   // w = winning player, or winning team number in team mode; null = draw
  clearTimeout(rm.timer);rm.started=false;
  for(const p of rm.p){const won=w!=null&&(rm.tdm?p.team===w:p===w);if(won)award(p,"win");
    send(p.ws,{t:"end",w:won?p.id:0,sc:sc(rm),title:w==null?"Draw":rm.tdm?(won?"Your team wins":"Your team lost"):null,players:list(rm)})}
  bc(rm,roster(rm))}
const score=(rm,t)=>rm.p.filter(p=>p.team===t).reduce((a,p)=>a+p.k,rm.ts[t]);
const startMsg=rm=>({t:"start",players:list(rm),map:rm.map,tdm:rm.tdm,sc:sc(rm),surv:rm.surv,zom:rm.zom,seed:rm.end%1000000007,left:(rm.end-Date.now())/1000});
wss.on("connection",ws=>{
  let me=null,rm=null;
  ws.on("message",raw=>{
    let m;try{m=JSON.parse(raw)}catch(e){return}
    let open=false;
    if(m.t==="quick"){if(rm)return;const f=Object.values(rooms).find(x=>x.open&&!x.started&&x.p.length<8);open=!f;m.t=f?"join":"create";if(f)m.code=f.code}
    if(m.t==="create"||m.t==="join"){
      if(rm)return;
      const au=m.tok?userFromToken(m.tok):null;
      if(m.tok&&!au)return send(ws,{t:"err",m:"Your login expired. Please log in again."});
      let r;
      if(m.t==="create"){
        let c;do{c=Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.random()*24|0]).join("")}while(rooms[c]);
        r=rooms[c]={open,code:c,p:[],host:0,started:false};
      }else{
        r=rooms[String(m.code||"").toUpperCase().trim()];
        if(!r)return send(ws,{t:"err",m:"Room not found. Check the code."});
        if(r.p.length>=8)return send(ws,{t:"err",m:"Room is full."});
      }
      rm=r;
      let nm=String(m.name||"Player").slice(0,12);if(!au&&db.users[keyOf(nm)])nm=nm.slice(0,11)+"*";
      me={ws,id:nid++,name:au?au.name:nm,sk:au?au.eq:(m.sk|0),k:0,d:0,acct:au?keyOf(au.name):null,lastAward:0,w:0,budget:1.5,at:Date.now(),safe:0,hits:new Set()};fresh(me);
      if(me.acct)live[me.acct]=me;
      me.pick=rm.p.filter(p=>p.pick===0).length<=rm.p.filter(p=>p.pick===1).length?0:1;
      rm.p.push(me);if(!rm.host)rm.host=me.id;
      if(rm.started){const n=t=>rm.p.filter(p=>p!==me&&p.team===t).length;me.team=rm.surv||n(0)<=n(1)?0:1;const old=me.acct&&rm.past[me.acct];if(old){Object.assign(me,old);delete rm.past[me.acct];if(rm.tdm)rm.ts[me.team]-=me.k}}
      send(ws,{t:"joined",id:me.id,code:rm.code});bc(rm,roster(rm));if(rm.started)send(ws,startMsg(rm));return;
    }
    if(!rm)return;
    if(m.t==="team"){if(!rm.started){me.pick=m.team===1?1:0;bc(rm,roster(rm))}return}
    if(m.t==="start"&&me.id===rm.host&&!rm.started&&rm.p.length>1){
      rm.started=true;rm.surv=!!m.surv;rm.zom=rm.surv&&!!m.zom;rm.snd=!rm.surv&&m.snd?{n:0,wins:[0,0]}:null;rm.tdm=!rm.surv&&!!(m.tdm||m.snd);rm.map=Math.max(0,Math.min(4,m.map|0));rm.ts=[0,0];rm.past={};rm.end=Date.now()+LIMIT;
      rm.p.forEach((p,i)=>{p.k=0;p.d=0;p.team=rm.surv?0:rm.p.every(q=>q.pick===rm.p[0].pick)?i%2:p.pick;p.safe=0;fresh(p)});clearTimeout(rm.timer);bc(rm,startMsg(rm));if(rm.snd)startRound(rm);
    }else if(m.t==="use"){if(rm.started)use(rm,me,!!m.on)}
    else if(m.t==="s"){me.x=+m.x;me.z=+m.z;bc(rm,{t:"s",id:me.id,x:m.x,z:m.z,yaw:m.yaw,y:m.y,d:m.d},me.id)}
    else if(m.t==="f"){if(rm.started&&rm.snd&&!me.alive)return;const w=[0,1,2,3].includes(m.w)?m.w:0,now=Date.now();
      me.budget=Math.min(1.5,me.budget+(now-me.at)/1000);me.at=now;if(me.budget<RATE[w]*.8)return;   // firing faster than the gun allows
      me.budget-=RATE[w]*.8;me.w=w;me.shot=now;me.safe=0;me.hits.clear();bc(rm,{t:"f",o:m.o,e:m.e,w},me.id)}
    else if(rm.started&&rm.surv&&me.id===rm.host&&m.t==="w"){bc(rm,{t:"w",b:m.b,v:m.v},me.id)}
    else if(rm.started&&rm.surv&&me.id===rm.host&&m.t==="bs"){bc(rm,{t:"bs",i:m.i|0,to:m.to,dmg:Math.max(0,Math.min(+m.dmg||0,40)),o:m.o,e:m.e},me.id)}
    else if(rm.started&&rm.surv&&m.t==="bh"){const h=rm.p.find(p=>p.id===rm.host);if(h&&h!==me&&Date.now()-me.shot<500)send(h.ws,{t:"bh",from:me.id,i:m.i|0,dmg:Math.max(0,Math.min(+m.dmg||0,MAXD[me.w]))})}
    else if(rm.started&&rm.surv&&me.id===rm.host&&m.t==="bk"){const p=rm.p.find(q=>q.id===m.by);if(p){p.k++;award(p,"kill");bc(rm,{t:"k",by:p.id,v:0,players:list(rm)})}}
    else if(rm.started&&rm.surv&&me.id===rm.host&&m.t==="over"){rm.started=false;bc(rm,{t:"end",w:0,title:"Overrun at wave "+(m.n|0),players:list(rm)});bc(rm,roster(rm))}
    else if(m.t==="hit"&&rm.started&&!rm.surv){
      const tg=rm.p.find(p=>p.id===m.to);
      const now=Date.now();if(!tg||tg===me||(rm.snd&&(!rm.snd.live||!me.alive||!tg.alive))||now-me.shot>500||me.hits.has(tg.id)||now<tg.safe||(rm.tdm&&tg.team===me.team))return;
      const dmg=Math.max(0,Math.min(+m.dmg||0,MAXD[me.w]));me.hits.add(tg.id);tg.taken+=dmg;tg.from.add(me.id);send(tg.ws,{t:"hit",from:me.id,dmg});
    }else if(m.t==="kill"&&rm.started){
      if(Date.now()<me.safe||(rm.snd&&(!rm.snd.live||!me.alive)))return;if(rm.snd){me.alive=false;stopUse(me)}
      const kl=me.taken>=99&&me.from.has(m.by)?rm.p.find(p=>p.id===m.by):null;me.d++;if(me.acct&&db.users[me.acct]){db.users[me.acct].deaths=(db.users[me.acct].deaths||0)+1;save()}if(kl&&kl.acct&&db.users[kl.acct])db.users[kl.acct].okills=(db.users[kl.acct].okills||0)+1;me.safe=Date.now()+4500;fresh(me);if(kl){kl.k++;award(kl,"kill")}
      bc(rm,{t:"k",by:m.by,v:me.id,players:list(rm),sc:sc(rm)});
      if(rm.snd)checkAlive(rm);else if(kl&&(rm.tdm?score(rm,kl.team)>=TDM_WIN:kl.k>=FFA_WIN))endMatch(rm,rm.tdm?kl.team:kl);
    }
  });
  ws.on("close",()=>{
    if(!rm||!me)return;
    if(me.acct&&live[me.acct]===me)delete live[me.acct];
    rm.p=rm.p.filter(p=>p!==me);
    if(rm.started){if(me.acct)rm.past[me.acct]={k:me.k,d:me.d,team:me.team};if(rm.tdm)rm.ts[me.team]+=me.k}
    if(!rm.p.length){clearTimeout(rm.timer);delete rooms[rm.code];return}
    if(rm.host===me.id)rm.host=rm.p[0].id;
    stopUse(me);bc(rm,{t:"left",id:me.id});bc(rm,roster(rm));if(rm.started)checkAlive(rm);
  });
});
ready.then(()=>srv.listen(process.env.PORT||3000,()=>console.log("Arena Strike running on port "+(process.env.PORT||3000))));
