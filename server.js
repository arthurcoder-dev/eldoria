// Eldoria: servidor de salas (WebSocket) + salvamento da mesa do Mestre. Sem banco externo.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000,DATA=process.env.DATA_DIR||path.join(__dirname,'data');fs.mkdirSync(DATA,{recursive:true});
const sha=k=>crypto.createHash('sha256').update(String(k)).digest('hex'),okR=r=>/^[a-z0-9_.-]{1,40}$/.test(r||'');
const rf=r=>path.join(DATA,r+'.json'),load=r=>{try{return JSON.parse(fs.readFileSync(rf(r),'utf8'))}catch(e){return null}},save=(r,o)=>fs.writeFileSync(rf(r),JSON.stringify(o));
const ADMIN=new Set(['snap','hp','hist']),rooms=new Map(); // topics que só o Mestre envia
const html=path.join(__dirname,'public','index.html');
const srv=http.createServer((q,res)=>{const u=new URL(q.url,'http://x');
 if(u.pathname==='/healthz'){res.end('ok');return}
 const m=u.pathname.match(/^\/api\/state\/([a-z0-9_.-]{1,40})$/);
 if(m){const r=load(m[1]),k=q.headers['x-key'];if(!r||!k||sha(k)!==r.key){res.writeHead(403).end('forbidden');return}
  if(q.method==='GET'){res.setHeader('content-type','application/json');res.end(JSON.stringify({state:r.state||null,t:r.t||0}));return}
  if(q.method==='PUT'){let b='',n=0;q.on('data',c=>{n+=c.length;if(n>2.5e7){res.writeHead(413).end();q.destroy()}else b+=c});q.on('end',()=>{try{r.state=JSON.parse(b);r.t=Date.now();save(m[1],r);res.end('ok')}catch(e){res.writeHead(400).end('bad')}});return}}
 if(u.pathname==='/'||u.pathname==='/index.html'){res.setHeader('content-type','text/html; charset=utf-8');fs.createReadStream(html).pipe(res);return}
 res.writeHead(404).end('not found')});
const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:32768});
const peers=r=>[...rooms.get(r)].map(w=>({id:w.id,presence:w.pres}));
const bcast=(r,o,except)=>{const s=JSON.stringify(o);for(const w of rooms.get(r)||[])if(w!==except&&w.readyState===1)w.send(s)};
wss.on('connection',(ws,q)=>{const u=new URL(q.url,'http://x'),r=u.searchParams.get('room'),role=u.searchParams.get('role'),key=u.searchParams.get('key')||'';
 if(!okR(r)){ws.close();return}
 let admin=false,f=load(r);
 if(role==='gm'&&key.length>=16){if(!f){f={key:sha(key),state:null,t:0};save(r,f);admin=true}else admin=f.key===sha(key);if(!admin){ws.send(JSON.stringify({t:'deny'}));ws.close();return}}
 ws.id=crypto.randomBytes(6).toString('hex');ws.pres=null;ws.alive=true;ws.cnt=0;
 if(!rooms.has(r))rooms.set(r,new Set());rooms.get(r).add(ws);
 ws.send(JSON.stringify({t:'hello',id:ws.id,admin}));bcast(r,{t:'peers',peers:peers(r)});
 ws.on('pong',()=>ws.alive=true);
 ws.on('message',raw=>{if(++ws.cnt>120)return;let m;try{m=JSON.parse(raw)}catch(e){return}
  if(m.t==='emit'&&typeof m.topic==='string'&&m.topic.length<=24){if(ADMIN.has(m.topic)&&!admin)return;if(JSON.stringify(m.data||null).length>4096)return;bcast(r,{t:'msg',topic:m.topic,data:m.data,from:ws.id},ws)}
  else if(m.t==='pres'&&JSON.stringify(m.data||null).length<=512){ws.pres=m.data;bcast(r,{t:'peers',peers:peers(r)})}});
 ws.on('close',()=>{const s=rooms.get(r);s.delete(ws);if(!s.size)rooms.delete(r);else bcast(r,{t:'peers',peers:peers(r)})})});
setInterval(()=>{wss.clients.forEach(w=>{w.cnt=0;if(!w.alive)return w.terminate();w.alive=false;w.ping()})},30000);
srv.listen(PORT,()=>console.log('Eldoria rodando na porta '+PORT));
