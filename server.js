const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000,KEY=process.env.DEEPSEEK_API_KEY||'',ADMIN=process.env.ADMIN_KEY||'change-me';
const BASE=process.env.DEEPSEEK_BASE||'https://api.deepseek.com',MODEL=process.env.DEEPSEEK_MODEL||'deepseek-chat';
const FREE=+process.env.FREE_CHAPTERS||1;
const DIR=path.join(__dirname,'data'),F=path.join(DIR,'db.json');fs.mkdirSync(DIR,{recursive:true});
let db={users:{},codes:{}};try{db=JSON.parse(fs.readFileSync(F))}catch{try{db=JSON.parse(fs.readFileSync(F+'.bak'))}catch{}}
let tm;const save=()=>{clearTimeout(tm);tm=setTimeout(flush,300)};
function flush(){try{if(fs.existsSync(F))fs.copyFileSync(F,F+'.bak');fs.writeFileSync(F+'.tmp',JSON.stringify(db));fs.renameSync(F+'.tmp',F)}catch(e){console.error(e)}}
['SIGTERM','SIGINT'].forEach(s=>process.on(s,()=>{flush();process.exit()}));
const send=(r,c,o)=>{r.writeHead(c,{'Content-Type':'application/json;charset=utf-8'});r.end(JSON.stringify(o))};
const body=q=>new Promise(r=>{let d='';q.on('data',c=>{d+=c;if(d.length>5e6)q.destroy()});q.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch{r({})}})});
const rnd=n=>crypto.randomBytes(n).toString('hex'),pro=u=>(u.proUntil||0)>Date.now();
const merge=(a={},b={})=>{const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k]||{entries:[]},y=b[k]||{entries:[]},m={};
for(const e of [...x.entries,...y.entries])if(!m[e.id]||e.t>m[e.id].t)m[e.id]=e;
o[k]={entries:Object.values(m).sort((p,q)=>p.id<q.id?-1:1),memoir:(y.mt||0)>(x.mt||0)?y.memoir:x.memoir,mt:Math.max(x.mt||0,y.mt||0)}}return o};
async function ai(sys,user,max=1500){if(!KEY)throw 0;
for(let i=0;i<2;i++){try{const r=await fetch(BASE+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+KEY},
body:JSON.stringify({model:MODEL,max_tokens:max,temperature:.7,messages:[{role:'system',content:sys},{role:'user',content:user}]}),signal:AbortSignal.timeout(90000)});
const c=(await r.json()).choices?.[0]?.message?.content;if(c)return c.trim()}catch{}}throw 0}
const me=u=>({profile:u.profile,stories:u.stories,msgs:u.msgs,share:u.share,proUntil:u.proUntil||0,freeLeft:Math.max(0,FREE-u.freeUsed.length)});
http.createServer(async(req,res)=>{const url=new URL(req.url,'http://x'),p=url.pathname;
try{
if(!p.startsWith('/api/')){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});return res.end(fs.readFileSync(path.join(__dirname,'public/index.html')))}
if(p==='/api/init'){const id=rnd(12);db.users[id]={profile:{},stories:{},msgs:[],share:rnd(8),freeUsed:[],created:Date.now()};save();return send(res,200,{key:id})}
if(p==='/api/admin/codes'){if(url.searchParams.get('key')!==ADMIN)return send(res,403,{error:'no'});const n=+url.searchParams.get('n')||5,d=+url.searchParams.get('days')||365,out=[];
for(let i=0;i<n;i++){const c=rnd(4).toUpperCase();db.codes[c]={days:d};out.push(c)}save();return send(res,200,{codes:out,days:d})}
if(p.startsWith('/api/share/')){const tok=p.split('/')[3],u=Object.values(db.users).find(x=>x.share===tok);if(!u)return send(res,404,{error:'链接已失效'});
if(req.method==='POST'){const b=await body(req);if(u.msgs.length>500||!String(b.text||'').trim())return send(res,400,{error:'无法留言'});
u.msgs.push({id:rnd(4),kind:b.kind==='ask'?'ask':'note',name:String(b.name||'家人').slice(0,20),text:String(b.text).slice(0,500),t:Date.now()});save();return send(res,200,{ok:1})}
return send(res,200,{name:u.profile.name||'',stories:u.stories,pro:pro(u)})}
const u=db.users[req.headers['x-key']];if(!u)return send(res,401,{error:'未登录'});
if(p==='/api/me'){if(req.method==='PUT'){const b=await body(req);if(b.profile)u.profile=b.profile;if(b.stories)u.stories=merge(u.stories,b.stories);if(b.readMsgs)u.msgs.forEach(m=>{if(b.readMsgs.includes(m.id))m.done=1});save()}return send(res,200,me(u))}
if(p==='/api/share-reset'){u.share=rnd(8);save();return send(res,200,{share:u.share})}
if(p==='/api/redeem'){const b=await body(req),c=db.codes[String(b.code||'').trim().toUpperCase()];if(!c)return send(res,400,{error:'兑换码不对或已用过'});
u.proUntil=Math.max(Date.now(),u.proUntil||0)+c.days*864e5;delete db.codes[String(b.code).trim().toUpperCase()];save();return send(res,200,me(u))}
if(p==='/api/ai/ask'){const b=await body(req);try{const t=await ai('你是一位温和耐心的晚辈，正在陪老人讲人生故事。根据老人刚说的话，提出3个具体、好回答的追问（关于画面、人物、当时的感受、细节），每个不超过25字，口语化。老人没提的病痛、钱财纠纷不要追问。每行一个，不要编号。',`话题：${b.q||''}\n老人说：${String(b.text||'').slice(0,2000)}`,300);
return send(res,200,{qs:t.split('\n').map(s=>s.replace(/^[\d\.\-、\s]+/,'').trim()).filter(Boolean).slice(0,3)})}
catch{return send(res,200,{qs:['那时候周围还有哪些人？','当时的天气、声音、味道还记得吗？','现在想起来，心里是什么感觉？'],offline:1})}}
if(p==='/api/ai/write'){const b=await body(req);if(!pro(u)&&!u.freeUsed.includes(b.ch)&&u.freeUsed.length>=FREE)return send(res,402,{error:'免费整理次数已用完，开通会员可无限整理'});
const txt=(b.entries||[]).map(e=>`【${e.q}】${e.a}`).join('\n').slice(0,8000);if(!txt)return send(res,400,{error:'这一章还没有内容'});
try{const t=await ai('你是回忆录代笔人。把老人口述内容整理成第一人称、朴实温暖的回忆文字。严格忠实原文：不编造人名、时间、地点、数字和情节；保留老人的口头语与乡土味；大致按时间顺序，分段；不用华丽辞藻；信息不足的地方不要补写。只输出正文，300-900字。',`老人：${u.profile.name||''}，${u.profile.birth?u.profile.birth+'年生':''}\n章节：${b.title}\n口述：\n${txt}`,1800);
if(!u.freeUsed.includes(b.ch))u.freeUsed.push(b.ch);save();return send(res,200,{memoir:t,freeLeft:Math.max(0,FREE-u.freeUsed.length)})}
catch{return send(res,503,{error:'AI 暂时没响应，稍后再试（你写的内容都已保存）'})}}
send(res,404,{error:'not found'})}catch(e){console.error(e);send(res,500,{error:'服务出错'})}}).listen(PORT,()=>console.log('http://localhost:'+PORT));
