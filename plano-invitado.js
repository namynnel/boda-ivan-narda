(function(){
const root=document.getElementById('guest-root'),V=PlanoView,A=SeatingAPI;
V.guestShell(root);
const form=root.querySelector('form'),message=root.querySelector('.guest-status'),button=form.querySelector('button'),area=root.querySelector('.guest-map-area'),scene=root.querySelector('.scene');
let sequence=0,cancel=()=>{},last=null;
function stop(){cancel();root.guestView?.stop?.()}
form.onsubmit=async e=>{
 e.preventDefault();const q=form.elements.codigo.value.trim();if(!q)return;
 const ticket=++sequence;button.disabled=true;stop();last=null;message.textContent='Buscando tu lugar en la celebración…';area.hidden=true;
 try{
  const result=await A.get({action:'seatingLookup',q});if(ticket!==sequence)return;
  const person=result.matches[Number(form.dataset.member)||0]||result.matches[0],value=result.value;
  if(!person){message.textContent='No encontramos una confirmación con ese código. Revísalo en tu invitación o consulta a los anfitriones.';return}
  if(!person.num){message.textContent=person.nombre+(person.virtual?', estamos preparando la ubicación de Team Patata en el salón.':', tu mesa aún está pendiente de asignación.');return}
  if(value.layout?.schema!==2){message.textContent='Los anfitriones están preparando el mapa. Inténtalo de nuevo más tarde.';return}
  const table=value.layout.tables.find(t=>t.num===person.num);
  if(!table){message.textContent=person.nombre+', tu mesa está asignada, pero su ubicación aún está en preparación.';return}
  const mesas=value.tables.map(t=>[t.num,t.nombre,'',14]);V.render(scene,value.layout,mesas);area.hidden=false;
  root.guestView?.setData(value.layout,mesas,person.num,person.nombre);
  root.querySelector('.guest-result').textContent=(person.virtual?'Mesa virtual':Plano.tableCaption(value.layout,person.num))+' · '+(mesas.find(m=>m[0]===person.num)?.[1]||'');
  message.textContent='Bienvenido, '+person.nombre+'. Sigue las huellitas.';last={value,person};
  const end=error=>root.querySelector('.route-message').textContent=error||'Has llegado a tu mesa. ¡Que comience la celebración!';
  const run=()=>{cancel();root.querySelector('.route-message').textContent='';cancel=V.walk(scene,value.layout,person.num,person.nombre,end)};
  root.querySelector('.replay').onclick=run;
  root.querySelector('.skip-walk').onclick=()=>{cancel();cancel=V.walk(scene,value.layout,person.num,person.nombre,end,{immediate:true})};
  root.querySelector('.guest-map-scroll').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'});run();
 }catch(err){message.textContent=err.message}finally{if(ticket===sequence)button.disabled=false}
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&last&&navigator.onLine!==false)form.requestSubmit()});
})();