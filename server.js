// Arena Strike room server. Serves index.html and relays game messages between players in a room.
const http=require("http"),fs=require("fs"),path=require("path"),{WebSocketServer}=require("ws");
const srv=http.createServer((q,r)=>{fs.readFile(path.join(__dirname,"index.html"),(e,d)=>{
  if(e){r.writeHead(500);return r.end("index.html is missing")}
  r.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});r.end(d)})});
const wss=new WebSocketServer({server:srv});
const rooms={};let nid=1;
const send=(w,o)=>{if(w.readyState===1)w.send(JSON.stringify(o))};
const bc=(rm,o,except)=>rm.p.forEach(p=>{if(p.id!==except)send(p.ws,o)});
const list=rm=>rm.p.map(p=>({id:p.id,name:p.name,sk:p.sk,k:p.k,d:p.d}));
const roster=rm=>({t:"lobby",code:rm.code,host:rm.host,started:rm.started,players:list(rm)});
const WIN=15;
wss.on("connection",ws=>{
  let me=null,rm=null;
  ws.on("message",raw=>{
    let m;try{m=JSON.parse(raw)}catch(e){return}
    if(m.t==="create"||m.t==="join"){
      if(rm)return;
      let r;
      if(m.t==="create"){
        let c;do{c=Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.random()*24|0]).join("")}while(rooms[c]);
        r=rooms[c]={code:c,p:[],host:0,started:false};
      }else{
        r=rooms[String(m.code||"").toUpperCase().trim()];
        if(!r)return send(ws,{t:"err",m:"Room not found. Check the code."});
        if(r.started)return send(ws,{t:"err",m:"That match already started."});
        if(r.p.length>=8)return send(ws,{t:"err",m:"Room is full."});
      }
      rm=r;
      me={ws,id:nid++,name:String(m.name||"Player").slice(0,12),sk:m.sk|0,k:0,d:0};
      rm.p.push(me);if(!rm.host)rm.host=me.id;
      send(ws,{t:"joined",id:me.id,code:rm.code});bc(rm,roster(rm));return;
    }
    if(!rm)return;
    if(m.t==="start"&&me.id===rm.host&&!rm.started&&rm.p.length>1){
      rm.started=true;rm.p.forEach(p=>{p.k=0;p.d=0});bc(rm,{t:"start",players:list(rm),map:Math.max(0,Math.min(2,m.map|0))});
    }else if(m.t==="s"){bc(rm,{t:"s",id:me.id,x:m.x,z:m.z,yaw:m.yaw,d:m.d},me.id)}
    else if(m.t==="f"){bc(rm,{t:"f",o:m.o,e:m.e},me.id)}
    else if(m.t==="hit"&&rm.started){
      const tg=rm.p.find(p=>p.id===m.to);
      if(tg)send(tg.ws,{t:"hit",from:me.id,dmg:Math.max(0,Math.min(+m.dmg||0,160))});
    }else if(m.t==="kill"&&rm.started){
      const kl=rm.p.find(p=>p.id===m.by);me.d++;if(kl&&kl!==me)kl.k++;
      bc(rm,{t:"k",by:m.by,v:me.id,players:list(rm)});
      if(kl&&kl.k>=WIN){
        bc(rm,{t:"end",w:kl.id,players:list(rm)});
        rm.started=false;rm.p.forEach(p=>{p.k=0;p.d=0});bc(rm,roster(rm));
      }
    }
  });
  ws.on("close",()=>{
    if(!rm||!me)return;
    rm.p=rm.p.filter(p=>p!==me);
    if(!rm.p.length){delete rooms[rm.code];return}
    if(rm.host===me.id)rm.host=rm.p[0].id;
    if(rm.started&&rm.p.length<2){rm.started=false;rm.p.forEach(p=>{p.k=0;p.d=0})}
    bc(rm,{t:"left",id:me.id});bc(rm,roster(rm));
  });
});
srv.listen(process.env.PORT||3000,()=>console.log("Arena Strike running on port "+(process.env.PORT||3000)));
