export async function api(path,method='GET',body){
 const response=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 const data=response.status===204?null:await response.json()
 if(!response.ok) throw new Error(data.message||'Unable to complete request.')
 return data
}
export function element(tag,text,css=''){
 const node=document.createElement(tag)
 node.textContent=text
 node.className=css
 return node
}
