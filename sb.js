window.SB=(()=>{const C=window.CFG||{},get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let s=get('k53auth'),busy=false;
async function auth(type,body){const r=await fetch(C.url+'/auth/v1/token?grant_type='+type,{method:'POST',headers:{apikey:C.key,'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json();
if(!r.ok)throw Error(j.error_description||j.msg||'Sign-in failed');s={t:j.access_token,r:j.refresh_token,email:j.user.email,exp:Date.now()+(j.expires_in-60)*1000};set('k53auth',s)}
async function api(path,opt={}){if(!s)throw Error('Signed out');if(Date.now()>s.exp)await auth('refresh_token',{refresh_token:s.r});
const r=await fetch(C.url+'/rest/v1/'+path,{...opt,headers:{apikey:C.key,Authorization:'Bearer '+s.t,'Content-Type':'application/json',...opt.headers}});if(!r.ok)throw Error('Server error '+r.status);return r}
async function flush(){if(busy||!s)return;busy=true;try{let q;while((q=get('k53q')||[]).length){const t=q[0].t;let n=0;while(n<200&&q[n]&&q[n].t===t)n++;
await api(t+'?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(q.slice(0,n).map(x=>x.row))});set('k53q',(get('k53q')||[]).slice(n))}}catch(e){console.warn(e.message)}busy=false}
addEventListener('online',flush);
return{on:!!(C.url&&C.key),user:()=>s&&s.email,waiting:()=>(get('k53q')||[]).length,login:async(email,password)=>{await auth('password',{email,password});flush()},logout:()=>{s=null;localStorage.removeItem('k53auth');localStorage.removeItem('k53q')},
add:(t,row)=>{if(!s)return;set('k53q',[...(get('k53q')||[]),{t,row}]);flush()},flush,
all:async t=>{let out=[],p;do{p=await(await api(`${t}?select=*&order=at.asc,id.asc&limit=1000&offset=${out.length}`)).json();out=out.concat(p)}while(p.length===1000);return out}}})();
