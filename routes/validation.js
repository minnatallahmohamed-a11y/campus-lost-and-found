const categories=['Electronics','Personal Items','Books','Clothing','Other']
const types=['lost','found']
const statuses=['open','resolved']
function validate(body){
 const result={}
 for(const key of ['item_name','location','description']){
  const v=body[key]
  const max=key==='description'?1000:100
  if(typeof v!=='string'||v.trim().length<2||v.trim().length>max)return {error:key.replace('_',' ')+' must contain 2–'+max+' characters.'}
  result[key]=v.trim()
 }
 const {item_date,category,item_type}=body
 if(!categories.includes(category)||!types.includes(item_type))return {error:'Choose a valid category and report type.'}
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Cairo'})
 if(typeof item_date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(item_date)||item_date<'0001-01-01'||item_date>today||!Number.isFinite(Date.parse(item_date))||new Date(item_date).toISOString().slice(0,10)!==item_date)return {error:'Choose a real date up to today.'}
 return {...result,item_date,category,item_type}
}
module.exports={validate,categories,types,statuses}
