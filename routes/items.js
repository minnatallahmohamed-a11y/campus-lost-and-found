const router=require('express').Router()
const db=require('../database/database')
const auth=require('../middleware/authMiddleware')
const {validate,categories,types,statuses}=require('./validation')
const fields=['item_name','description','category','location','item_date','item_type']
const select='SELECT i.*, u.name AS reporter_name FROM items i JOIN users u ON i.user_id=u.id'
const admin=req=>Boolean(req.session.userId && String(req.session.userId)===process.env.CAMPUS_ADMIN_ID)
const fail=(res,status,message)=>res.status(status).json({message})
function sql(method,query,params=[]){
 return new Promise((resolve,reject)=>db[method](query,params,function(err,data){
  if(err)return reject(err)
  resolve(method==='run'?{id:this.lastID,count:this.changes}:data)
 }))
}
function view(req,row){
 const {user_id,...report}=row
 return {...report,can_manage:user_id===req.session.userId||admin(req)}
}
async function list(req,res){
 const where=[],args=[]
 if(req.path==='/my-items'){where.push('i.user_id=?');args.push(req.session.userId)}
 for(const [key,v] of Object.entries(req.query)){
  if(typeof v!=='string'||!v.trim()||v.length>100)return fail(res,400,'Invalid filter.')
  if(key==='q'||key==='location'){
   const column=key==='q'?"i.item_name || ' ' || i.description":'i.location'
   where.push('instr(lower('+column+'),lower(?))>0')
   args.push(v.trim())
  }else{
   const opts=new Map([['type',types],['category',categories],['status',statuses]])
   if(!opts.get(key)?.includes(v))return fail(res,400,'Invalid filter.')
   where.push('i.'+(key==='type'?'item_type':key)+'=?')
   args.push(v)
  }
 }
 const rows=await sql('all',select+(where.length?' WHERE '+where.join(' AND '):'')+' ORDER BY i.id DESC',args)
 res.json(rows.map(row=>view(req,row)))
}
router.get('/',list)
router.get('/my-items',auth,list)
router.post('/',auth,async(req,res)=>{
 const body=req.body||{}
 if(Object.keys(body).some(k=>!fields.includes(k)))return fail(res,400,'Unexpected field.')
 const item=validate(body)
 if(item.error)return fail(res,400,item.error)
 const created=await sql('run','INSERT INTO items (user_id,'+fields.join(',')+') VALUES (?,?,?,?,?,?,?)',[req.session.userId,...fields.map(k=>item[k])])
 res.status(201).json({itemId:created.id,message:'Item reported successfully!'})
})
async function lookup(req,res,next){
 if(!/^[1-9]\d*$/.test(req.params.id)||!Number.isSafeInteger(Number(req.params.id)))return fail(res,400,'Invalid report ID.')
 req.item=await sql('get',select+' WHERE i.id=?',[req.params.id])
 if(!req.item)return fail(res,404,'Report not found.')
 next()
}
function owner(req,res,next){
 if(!view(req,req.item).can_manage)return fail(res,403,'Only the owner or administrator can change this report.')
 next()
}
router.get('/:id',lookup,(req,res)=>res.json(view(req,req.item)))
router.patch('/:id',auth,lookup,owner,async(req,res)=>{
 const body=req.body||{}
 const keys=Object.keys(body)
 if(req.item.status!=='open')return fail(res,409,'Resolved reports are closed.')
 let result
 if(keys.includes('status')){
  if(keys.length!==1||body.status!=='resolved')return fail(res,400,'Only resolution is allowed.')
  result=await sql('run',"UPDATE items SET status='resolved', resolved_at=? WHERE id=? AND status='open'",[new Date().toISOString(),req.item.id])
 }else{
  if(!keys.length||keys.some(k=>!fields.includes(k)))return fail(res,400,'Invalid update.')
  const item=validate({...req.item,...body})
  if(item.error)return fail(res,400,item.error)
  result=await sql('run','UPDATE items SET '+keys.map(k=>k+'=?').join(',')+" WHERE id=? AND status='open'",[...keys.map(k=>item[k]),req.item.id])
 }
 if(!result.count)return fail(res,409,'Report changed. Refresh and retry.')
 res.json({itemId:req.item.id})
})
router.delete('/:id',auth,lookup,owner,async(req,res)=>{
 const result=await sql('run','DELETE FROM items WHERE id=?',[req.item.id])
 if(!result.count)return fail(res,404,'Report not found.')
 res.status(204).end()
})
module.exports=router
