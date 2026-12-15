import {api} from './api.js'
const form=document.querySelector('form')
const status=document.getElementById('message')
const fields=[...form.querySelectorAll('input,textarea,select')]
const button=form.querySelector('button')
const id=new URLSearchParams(location.search).get('id')
const item_type=form.id==='lostItemForm'?'lost':'found'
for(const field of fields){
 field.name=field.id
 if(field.type==='date')field.max=new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Cairo'})
 else if(field.tagName!=='SELECT'){field.minLength=2;field.maxLength=field.id==='description'?1000:100}
}
if(id){
 button.disabled=true
 document.querySelector('h1').textContent='Edit '+item_type+' report'
 button.textContent='Save changes'
 api('reports/'+encodeURIComponent(id)).then(item=>{
  if(!item.can_manage||item.status!=='open'||item.item_type!==item_type)throw Error('This report cannot be edited.')
  fields.forEach(f=>f.value=item[f.id])
  button.disabled=false
 }).catch(e=>status.textContent=e.message)
}
form.onsubmit=async e=>{
 e.preventDefault()
 button.disabled=true
 try{
  const body={...Object.fromEntries(new FormData(form)),item_type}
  const data=await api(id?'reports/'+encodeURIComponent(id):'reports',id?'PATCH':'POST',body)
  location.href='browse-items.html?id='+data.itemId
 }catch(err){status.textContent=err.message;button.disabled=false}
}
