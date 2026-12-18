const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const app=spawn(process.argv[2],['--remote-debugging-pipe'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let id=0,buf='',requests=new Map();
function send(method,params={},sessionId){return new Promise((ok,no)=>{
const n=++id;requests.set(n,{ok,no});app.stdio[3].write(JSON.stringify({id:n,method,params,sessionId})+'\0')
})}
app.stdio[4].setEncoding('utf8').on('data',v=>{buf+=v;let k;while((k=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,k));buf=buf.slice(k+1);const q=requests.get(m.id);if(q){requests.delete(m.id);if(m.error)q.no(Error(m.error.message));else q.ok(m.result)}}});
app.on('exit',n=>console.log('Exit',n));
const wait=n=>new Promise(r=>setTimeout(r,n));
const code=fs.readFileSync(path.join(__dirname,'sky.js'),'utf8');
const names=['astra','sol','terra','luna','aurora'];
async function loadArt(run){
 for(const key of names){
  const src='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'dragon',key+'.png')).toString('base64');
  await run("document.getElementById('model-sky')?.dispatchEvent(new CustomEvent('modelsky-art',{detail:"+JSON.stringify({key,src})+"}))")
 }
}
const sessions=new Map();
async function cycle(){
const {targetInfos}=await send('Target.getTargets');
for(const {targetId,type,url} of targetInfos){
if(type!=='page'||!url.startsWith('app://')||!/^\/(index\.html)?$/.test(new URL(url).pathname))continue;
try{
if(!sessions.has(targetId))sessions.set(targetId,(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId);
async function run(expression){
const result=await send('Runtime.evaluate',{expression,returnByValue:true},sessions.get(targetId));
if(result.exceptionDetails)throw Error(result.exceptionDetails.text);
return result.result.value}
const state=await run("document.querySelector('#root')?(document.getElementById('model-sky')?.dataset.theme??(document.getElementById('model-sky')?'idle':'load')):'wait'");
if(state==='load'){console.log(await run(code));await loadArt(run)}
}catch(e){sessions.delete(targetId);console.log('Theme unavailable',e.message)}
}}
(async()=>{await wait(4500);while(app.exitCode===null&&!app.killed){await cycle();await wait(5000)}})().catch(e=>console.error(e.message));

