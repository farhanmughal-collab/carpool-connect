import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const DATA=path.join(__dirname,"data","db.json");
const seed={
 users:[
  {id:"u1",name:"Ayesha Khan",email:"ayesha@demo.com",password:"demo123",role:"Rider",city:"Islamabad",rating:4.9,trips:18,avatar:"AK"},
  {id:"u2",name:"Hamza Ali",email:"hamza@demo.com",password:"demo123",role:"Driver",city:"Rawalpindi",rating:4.9,trips:42,avatar:"HA"},
  {id:"u3",name:"Sara Ahmed",email:"sara@demo.com",password:"demo123",role:"Driver",city:"Lahore",rating:5.0,trips:31,avatar:"SA"}
 ],
 rides:[
  {id:"r1",driverId:"u2",from:"Islamabad",to:"Lahore",date:"2026-11-20",time:"08:30",seats:3,price:1800,car:"Toyota Corolla",plate:"ICT-4821",note:"Motorway route · AC · 1 luggage",status:"active"},
  {id:"r2",driverId:"u3",from:"Lahore",to:"Islamabad",date:"2026-11-21",time:"09:00",seats:2,price:2000,car:"Honda Civic",plate:"LEA-2208",note:"Comfortable ride, one stop",status:"active"},
  {id:"r3",driverId:"u2",from:"Rawalpindi",to:"Murree",date:"2026-11-22",time:"07:15",seats:3,price:900,car:"Toyota Corolla",plate:"ICT-4821",note:"Scenic morning trip",status:"active"},
  {id:"r4",driverId:"u3",from:"Islamabad",to:"Peshawar",date:"2026-11-23",time:"10:00",seats:2,price:1100,car:"Honda Civic",plate:"LEA-2208",note:"Direct motorway trip",status:"active"}
 ],
 bookings:[],messages:[],posts:[
  {id:"p1",userId:"u2",text:"Heading to Lahore on Friday morning. Two seats available — let's split the fuel and make the trip better!",likes:12,createdAt:new Date().toISOString()},
  {id:"p2",userId:"u3",text:"Quick reminder: please confirm your seat before departure so drivers can plan the route.",likes:8,createdAt:new Date().toISOString()}
 ]
};
if(!fs.existsSync(DATA)) fs.writeFileSync(DATA,JSON.stringify(seed,null,2));
const db=()=>JSON.parse(fs.readFileSync(DATA,"utf8"));
const save=d=>fs.writeFileSync(DATA,JSON.stringify(d,null,2));
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".svg":"image/svg+xml",".json":"application/json"};
const send=(res,status,obj)=>{res.writeHead(status,{"Content-Type":"application/json","Access-Control-Allow-Origin":"*"});res.end(JSON.stringify(obj));};
const readBody=req=>new Promise((resolve,reject)=>{let s="";req.on("data",c=>s+=c);req.on("end",()=>{try{resolve(s?JSON.parse(s):{})}catch(e){reject(e)}})});
const server=http.createServer(async(req,res)=>{
 if(req.method==="OPTIONS"){res.writeHead(204,{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"GET,POST,PATCH,DELETE,OPTIONS"});return res.end();}
 const url=new URL(req.url,"http://localhost"); const p=url.pathname;
 try{
  if(p.startsWith("/api/")){
   const d=db();
   if(p==="/api/health") return send(res,200,{ok:true,app:"Carpool Connect",database:"JSON file"});
   if(p==="/api/login"&&req.method==="POST"){const b=await readBody(req);const u=d.users.find(x=>x.email.toLowerCase()===String(b.email||"").toLowerCase()&&x.password===b.password);return u?send(res,200,{user:{...u,password:undefined}}):send(res,401,{error:"Email or password is incorrect"});}
   if(p==="/api/register"&&req.method==="POST"){const b=await readBody(req);if(!b.name||!b.email||!b.password)return send(res,400,{error:"Please complete all required fields"});if(d.users.some(x=>x.email===b.email))return send(res,409,{error:"Email is already registered"});const u={id:randomUUID(),name:b.name,email:b.email,password:b.password,role:b.role||"Rider",city:b.city||"Islamabad",rating:5,trips:0,avatar:b.name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase()};d.users.push(u);save(d);return send(res,201,{user:{...u,password:undefined}});}
   if(p==="/api/rides"&&req.method==="GET"){let a=d.rides.filter(r=>r.status==="active"&&r.seats>0);for(const k of ["from","to","date"])if(url.searchParams.get(k))a=a.filter(r=>r[k].toLowerCase().includes(url.searchParams.get(k).toLowerCase()));return send(res,200,a.map(r=>({...r,driver:d.users.find(u=>u.id===r.driverId)})));}
   if(p==="/api/rides"&&req.method==="POST"){const b=await readBody(req);if(!b.driverId||!b.from||!b.to||!b.date||!b.price||!b.seats)return send(res,400,{error:"Please complete ride details"});const r={...b,id:randomUUID(),status:"active"};d.rides.unshift(r);save(d);return send(res,201,r);}
   if(p==="/api/bookings"&&req.method==="GET"){const user=url.searchParams.get("userId");return send(res,200,d.bookings.filter(b=>b.riderId===user||b.driverId===user).map(b=>({...b,ride:d.rides.find(r=>r.id===b.rideId),rider:d.users.find(u=>u.id===b.riderId)})));}
   if(p==="/api/bookings"&&req.method==="POST"){const b=await readBody(req),r=d.rides.find(x=>x.id===b.rideId);if(!r||r.seats<1)return send(res,400,{error:"No seats available"});if(r.driverId===b.riderId)return send(res,400,{error:"You cannot book your own ride"});if(d.bookings.some(x=>x.rideId===b.rideId&&x.riderId===b.riderId&&x.status!=="rejected"))return send(res,409,{error:"You already requested this ride"});const x={id:randomUUID(),rideId:r.id,riderId:b.riderId,driverId:r.driverId,seats:Number(b.seats||1),status:"pending",createdAt:new Date().toISOString()};d.bookings.unshift(x);save(d);return send(res,201,x);}
   if(p.startsWith("/api/bookings/")&&req.method==="PATCH"){const id=p.split("/").pop(),b=await readBody(req),x=d.bookings.find(y=>y.id===id);if(!x)return send(res,404,{error:"Booking not found"});if(!["accepted","rejected","completed"].includes(b.status))return send(res,400,{error:"Invalid status"});const r=d.rides.find(y=>y.id===x.rideId);if(b.status==="accepted"&&x.status!=="accepted"){if(r.seats<x.seats)return send(res,400,{error:"Not enough seats left"});r.seats-=x.seats;}x.status=b.status;save(d);return send(res,200,x);}
   if(p==="/api/posts"&&req.method==="GET")return send(res,200,d.posts.map(x=>({...x,user:d.users.find(u=>u.id===x.userId)})));
   if(p==="/api/posts"&&req.method==="POST"){const b=await readBody(req);if(!b.text)return send(res,400,{error:"Write something first"});const x={id:randomUUID(),userId:b.userId,text:b.text,likes:0,createdAt:new Date().toISOString()};d.posts.unshift(x);save(d);return send(res,201,x);}
   if(p.startsWith("/api/posts/")&&req.method==="POST"){const x=d.posts.find(y=>y.id===p.split("/").pop());if(x)x.likes++;save(d);return send(res,200,x||{});}
   return send(res,404,{error:"API route not found"});
  }
  let file=path.join(__dirname,"public",p==="/"?"index.html":decodeURIComponent(p));if(!file.startsWith(path.join(__dirname,"public")))return send(res,403,{error:"Forbidden"});if(!fs.existsSync(file)||fs.statSync(file).isDirectory())file=path.join(__dirname,"public","index.html");res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream"});fs.createReadStream(file).pipe(res);
 }catch(e){send(res,500,{error:e.message||"Server error"});}
});
const PORT=Number(process.env.PORT||5173);server.listen(PORT,"0.0.0.0",()=>console.log(`\n🚗 Carpool Connect is ready: http://localhost:${PORT}\nAPI: http://localhost:${PORT}/api/health\n`));
