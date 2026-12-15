import {api,element} from './api.js'
const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const mine=location.pathname.endsWith('/my-reports.html')
const state={user:null,query:'',items:[],request:0}
function action(text,handler,css=''){
 const button=element('button',text,css)
 button.onclick=async()=>{button.disabled=true;try{await handler()}catch(e){
  (dialog.open?$('error'):$('message')).textContent=e.message
 }finally{button.disabled=false}}
 return button
}
function card(item){
 const box=element('article','')
 box.append(element('span',item.item_type.toUpperCase()+' • '+item.status,'tag '+item.item_type),
 element('h2',item.item_name),element('p',item.category+' · '+item.location),element('p',item.item_date),
 action('View details',()=>inspect(item.id)))
 return box
}
async function load(note=''){
 const request=++state.request
 $('message').textContent='Loading reports…'
 $('results').replaceChildren()
 state.query=new URLSearchParams([...new FormData($('filters'))].filter(([,v])=>v.trim())).toString()
 try{
  const rows=await api('reports'+(mine?'/my-items':'')+'?'+state.query)
  if(request!==state.request)return
  state.items=rows
  $('results').replaceChildren(...state.items.map(card))
  $('message').textContent=note+(rows.length?rows.length+' report(s)':'No matching reports.')
 }catch(e){if(request===state.request)$('message').textContent=e.message}
}
async function inspect(id){
 const item=await api('reports/'+id)
 $('title').textContent=item.item_name
 $('error').textContent=''
 const box=$('details')
 box.replaceChildren(...[item.item_type+' • '+item.status,item.description,item.category,item.location,item.item_date,
 'Reported by '+item.reporter_name,item.resolved_at?'Resolved '+item.resolved_at:''].filter(Boolean).map(t=>element('p',t)))
 async function change(method,body,note){
  await api('reports/'+id,method,body)
  dialog.close()
  await load(note)
  $('message').tabIndex=-1
  $('message').focus()
 }
 if(item.can_manage){
  if(item.status==='open'){
   box.append(action('Edit',()=>{location.href='report-'+item.item_type+'.html?id='+id}),
   action('Mark resolved',()=>change('PATCH',{status:'resolved'},'Report resolved. ')))
  }
  box.append(action('Delete',()=>{
   if(confirm('Permanently delete this report?')) return change('DELETE',undefined,'Report deleted. ')
  },'danger'))
 }
 dialog.showModal()
}
$('close').onclick=()=>dialog.close()
$('filters').onsubmit=e=>{e.preventDefault();load()}
$('filters').onreset=()=>setTimeout(()=>load(),0)
async function start(){
 state.user=await api('auth/me')
 if(state.user.id){$('home').href='dashboard.html';$('home').textContent='Dashboard'}
 await load()
 const id=new URLSearchParams(location.search).get('id')
 if(id&&/^\d+$/.test(id)){history.replaceState(null,'',location.pathname);await inspect(id)}
}
start().catch(e=>$('message').textContent=e.message)
