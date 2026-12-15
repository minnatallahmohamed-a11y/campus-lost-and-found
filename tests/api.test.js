const test=require('node:test')
const assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('node:fs')
const {join}=require('node:path')
const {DatabaseSync}=require('node:sqlite')
const temp=fs.mkdtempSync(join(require('node:os').tmpdir(),'campus-test-'))
const file=join(temp,'test.db')
let server,url,db
async function start(){
 server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'0',CAMPUS_DB:file,CAMPUS_ADMIN_ID:'3'},stdio:['ignore','pipe','inherit']})
 url=await new Promise((resolve,reject)=>{
  server.once('exit',()=>reject(Error('Server exited')))
  server.stdout.on('data',buf=>{const match=String(buf).match(/http:\/\/127\.0\.0\.1:\d+/);if(match)resolve(match[0])})
 })
 db=new DatabaseSync(file,{readOnly:true})
}
async function stop(){
 db?.close()
 if(server&&server.exitCode===null&&server.signalCode===null){const done=once(server,'exit');server.kill();await done}
}
test('Three journeys with a real server and disposable database',{timeout:45000},async t=>{
 t.after(async()=>{await stop();fs.rmSync(temp,{recursive:true,force:true})})
 await start()
 const pw=require('node:crypto').randomUUID()
 let count=0
 async function request(code,path,method='GET',cookie='',body,headers={}){
  const r=await fetch(url+'/api/'+path,{method,headers:{'Content-Type':'application/json',cookie,...headers},body:JSON.stringify(body)})
  assert.equal(r.status,code,method+' '+path)
  console.log(++count,method,path,code)
  return {cookie:r.headers.get('set-cookie')?.split(';')[0],data:code===204?null:await r.json()}
 }
 const user=n=>({name:'Test '+n,email:n+'@example.test',password:pw})
 const owner=(await request(201,'auth/register','POST','',user(1))).cookie
 const other=(await request(201,'auth/register','POST','',user(2))).cookie
 const admin=(await request(201,'auth/register','POST','',user(3))).cookie
 await request(409,'auth/register','POST','',user(1))
 await request(401,'auth/login','POST','',{...user(1),password:pw+'x'})
 assert.ok(db.prepare('SELECT password FROM users WHERE id=1').get().password.startsWith('$2'))
 const item={item_name:'Blue wallet',description:'Silver zip',location:'Library',item_date:'2026-01-10',item_type:'lost',category:'Other'}
 const row=()=>db.prepare('SELECT * FROM items WHERE id=1').get()
 await request(401,'reports','POST','',item)
 for(const invalid of [{item_name:'  '},{description:'x'.repeat(1001)},{category:'unknown'},{item_date:'2099-01-01'},{item_date:'2026-02-30'},{location:null},{user_id:3},{item_type:'missing'}])
  await request(400,'reports','POST',owner,{...item,...invalid})
 await request(403,'reports','POST',owner,item,{origin:'https://example.test'})
 assert.equal(row(),undefined)
 const added=await request(201,'reports','POST',owner,item)
 assert.equal(added.data.itemId,1)
 assert.equal(row().user_id,1)
 assert.equal(row().status,'open')
 assert.equal(row().description,item.description)
 await request(201,'reports','POST',other,{...item,item_type:'found'})
 assert.equal((await request(200,'reports/my-items','GET',owner)).data.length,1)
 assert.equal((await request(200,'reports?q=wallet&type=lost&location=lib&category=Other&status=open')).data.length,1)
 assert.equal((await request(200,'reports?q=absent')).data.length,0)
 await request(400,'reports?status=bad')
 await request(401,'reports/my-items')
 const before=row()
 for(const [cookie,status] of [['',401],[other,403]]){
  await request(status,'reports/1','PATCH',cookie,{status:'resolved'})
  await request(status,'reports/1','DELETE',cookie)
 }
 await request(400,'reports/1','PATCH',owner,{status:'invalid'})
 assert.deepEqual(row(),before)
 await request(200,'reports/1','PATCH',owner,{location:'Gate 2'})
 assert.equal(row().location,'Gate 2')
 await stop()
 await start()
 assert.equal((await request(200,'reports/1')).data.location,'Gate 2')
 console.log('Restart persisted owner edit. Rejected changes left row intact.')
 const login=(await request(200,'auth/login','POST','',user(1))).cookie
 await request(200,'reports/1','PATCH',login,{status:'resolved'})
 assert.equal(row().status,'resolved')
 assert.ok(Date.parse(row().resolved_at))
 await request(409,'reports/1','PATCH',login,{status:'resolved'})
 assert.equal((await request(200,'items?status=open')).data.length,1)
 const moderator=(await request(200,'auth/login','POST','',user(3))).cookie
 await request(200,'reports/2','PATCH',moderator,{status:'resolved'})
 await request(204,'reports/1','DELETE',login)
 assert.equal(row(),undefined)
 await request(404,'reports/1')
 await request(200,'auth/logout','POST',login,{})
 await request(401,'reports/my-items','GET',login)
 console.log('Resolution timestamp, deletion and logout verified.')
})
