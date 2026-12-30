const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal'),inside=$('#inside');
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const uid=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
const arrow='<svg class="arrow" aria-hidden="true" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 10H22M14 2L22 10 14 18"/></svg>';
const btn=(a,t,c='plain')=>'<button type="button" class="'+c+'" data-a="'+a+'">'+t+'</button>';
const primary=(a,t)=>btn(a,t+' '+arrow,'primary');
const fresh=()=>({id:uid(),nom:'',units:[],needs:[],page:'identity',extra:[]});
let s=null,saved=false,busy=false;
const warn='Evita dades personals o de pacients.';
const note='<p class="note">'+warn+'</p>';
let timer;
function notify(msg){
 if(!saved)return;
 let toast=$('#toast');if(!toast){toast=document.createElement('div');toast.id='toast';toast.setAttribute('role','status');document.body.append(toast)}
 toast.hidden=false;toast.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,2200)
}
function save(){saved=drafts.write(s);statusText()}
function statusText(){$('#status').textContent=!s?'':saved?'Canvis desats':admin?'Administració':'No s’ha pogut desar. Mantén oberta la pestanya.'}
function show(html,dark=false){
 document.body.classList.toggle('dark',dark);app.innerHTML='<section class="'+(dark?'hero':'panel')+'">'+html+'</section>';
 let h=$('h1');h.tabIndex=-1;h.focus({preventScroll:true});window.scrollTo(0,0);statusText()
}
function home(){
 s=null;admin=false;saved=false;key='';
 $('#toast')?.remove();
 document.body.classList.remove('intro');
 document.querySelector('.brand').disabled=false;
 document.body.classList.add('login');
 show('<div class="access"><div class="kicker">Departament de Persones</div><h1>Pla de Formació<br><em>'+year+'</em></h1><label for="profile">Perfil de prova</label><select id="profile">'+people.map((p,i)=>p.off||p.owner?'':'<option value="'+i+'">'+esc(p.nom)+' · '+esc(p.units.join(' / '))+'</option>').join('')+'<option value="admin">Administrador</option><option value="denied">Treballador</option></select>'+primary('signin','Simula l’accés amb Microsoft 365')+'</div><img class="art" src="equip.png" alt="">',true)
}
function intro(profile){
 document.body.classList.remove('login');
 document.body.classList.add('intro');
 document.querySelector('.brand').disabled=true;

 s=null;key='';saved=false;
 admin=false;
 show('<div><div class="kicker">Pla de Formació '+year+'</div><h1>Què necessita<br><em>el teu equip?</em></h1><p>Quins reptes teniu i què us cal aprendre per afrontar-los?</p>'+btn('skipVideo','Salta el vídeo '+arrow,'primary')+'</div><div class="screen"><video playsinline controls preload="auto" src="presentacio.mp4" aria-label="Presentació del pla"></video><button hidden class="sound" data-a="sound">▶ Reprodueix amb so</button></div>',true);
 const v=$('video'),sound=$('.sound');
 let finished=false;
 function finish(){
  if(finished||!v.isConnected)return;
  finished=true;v.pause();v.onended=null;
  document.body.classList.remove('intro');
 document.querySelector('.brand').disabled=false;
  if(profile==='admin')dashboard();else enter(Number(profile),false)
 }
 v.onended=finish;
 $('[data-a="skipVideo"]').onclick=finish;
 v.onerror=()=>{sound.hidden=false;sound.textContent='Vídeo no disponible';sound.disabled=true};
 v.muted=false;
 v.onplaying=()=>{sound.hidden=true};
 v.play().catch(()=>{if(v.isConnected && v.paused)sound.hidden=false});


}
function popup(t,body){inside.innerHTML='<h2 id="dt">'+t+'</h2>'+body;if(!modal.open)modal.showModal()}
modal.onclose=()=>{if(!modal.open)inside.innerHTML=''};
function confirmBox(t,p,a,label){popup(t,'<p>'+p+'</p><div class="actions">'+btn('close','Cancel·la')+primary(a,label)+'</div>')}
function go(page){s.page=page;save();render()}
const error='<p class="error" role="alert" id="err"></p>';
function fail(msg){$('#err').textContent=msg;$('#err').scrollIntoView({block:'nearest'})}
function heading(t,sub=''){return '<div class="kicker">Pla de Formació '+year+' · Comandaments</div><h1>'+t+'</h1><p>'+sub+'</p>'}
function actions(back,next,label,middle=''){return error+'<div class="actions">'+btn(back,'← Enrere')+middle+primary(next,label)+'</div>'}
function checks(list,chosen){return '<div class="grid">'+list.map((u,i)=>'<label class="choice"><input type="checkbox" value="'+esc(u)+'" '+(chosen.includes(u)?'checked':'')+'>'+esc(u)+'</label>').join('')+'</div>'}
function list(){
 if(s.work)return show(heading('Tens un esborrany',esc(s.nom))+'<article class="box"><b>'+esc(s.work.situacio||'Fitxa en preparació')+'</b><p>'+esc(s.work.units.join(' · '))+'</p></article><p>Acaba la fitxa o descarta els canvis abans de finalitzar la participació.</p><div class="actions">'+btn('profiles','Canvia de perfil')+btn('cancel','Descarta','plain danger')+primary('resume','Continua la fitxa')+'</div>');

 if(s.done)return show(heading('Participació finalitzada','Gràcies per la teva aportació.')+
 '<b>'+esc(s.nom)+'</b>'+(s.needs.length?s.needs.map(n=>'<div class="item">'+esc(n.situacio)+'</div>').join(''):'<p>Sense necessitats detectades.</p>')+
 '<div class="actions">'+btn('profiles','Canvia de perfil')+primary('reopen','Reobre i edita')+'</div>');

 show(heading('Les teves necessitats',s.needs.length?'Revisa les fitxes abans de finalitzar.':'Registra una fitxa per cada repte.')+
 '<div class="between item"><span><b>'+esc(s.nom)+'</b><br>'+esc(s.units.join(' · '))+'</span>'+btn('profiles','Canvia de perfil')+'</div>'+
 s.needs.map((n,i)=>'<article class="box"><small>Necessitat '+(i+1)+' · '+esc(n.units.join(', '))+'</small><p><strong>'+esc(n.situacio)+'</strong></p><div class="row">'+btn('edit:'+i,'Revisa i edita')+btn('delete:'+i,'Elimina','plain danger')+'</div></article>').join('')+
 note+'<div class="actions">'+(s.needs.length?btn('add','+ Afegeix una necessitat')+primary('final','Revisa i finalitza'):primary('add','Afegeix una necessitat')+btn('none','No he detectat necessitats'))+'</div>')
}
function nav(){return '<div class="between">'+btn('pause','Desa l’esborrany i surt')+btn('index','Totes les preguntes')+'</div>'}
function question(){
 let i=s.i,n=s.work;
 let title='<div class="kicker">Necessitat '+(s.needs.findIndex(x=>x.id===n.id)+1||s.needs.length+1)+' · '+(i<0?'Serveis':(i+1)+' de '+questions.length)+'</div>';
 if(i<0)return show(title+'<h1>A quins serveis afecta?</h1>'+checks(s.units,n.units)+actions('back','next',s.jump?'Torna al resum':'Continua')+nav());
 let [k,label,q,h,type]=questions[i],v=n[k]||'';
 let field=type==='radio'?'<div class="grid" role="radiogroup" aria-labelledby="q">'+levels.map(l=>'<label class="choice"><input name="prio" type="radio" value="'+l+'" '+(l===v?'checked':'')+'>'+l+'</label>').join('')+'</div>'+btn('clear','Treu la selecció'):type==='number'?'<input id="answer" aria-labelledby="q" aria-describedby="hint" type="text" inputmode="numeric" value="'+esc(v)+'">':'<textarea id="answer" aria-labelledby="q" aria-describedby="hint">'+esc(v)+'</textarea>';
 show(title+'<progress aria-label="Progrés" value="'+(i+1)+'" max="'+questions.length+'"></progress><h1 id="q">'+q+'</h1><p id="hint">'+(i?'Opcional':'Obligatòria')+'</p><details><summary>Orientació</summary>'+h+'</details>'+field+note+actions('back','next',s.jump||i===questions.length-1?'Revisa el resum':'Continua',i?btn('skip','Omet'):'')+nav())
}
function review(){
 let n=s.work;
 function line(t,v,i){return '<div class="between item"><span><strong>'+t+'</strong><br>'+esc(v||'Sense resposta')+'</span>'+btn('jump:'+i,'Edita<span hidden> '+t+'</span>')+'</div>'}
 show(heading('Revisa la necessitat','Pots deixar en blanc les preguntes opcionals. Quan la desis, encara podràs fer-hi canvis.')+(s.units.length>1?line('Serveis',n.units.join(', '),-1):'')+questions.map(([k,t],i)=>line(t,n[k],i)).join('')+actions('last','register','Registra la necessitat')+btn('pause','Desa l’esborrany i surt'))
 app.querySelectorAll('.item button').forEach(b=>b.setAttribute('aria-label','Edita '+b.querySelector('span').textContent))
}
function finalPage(){
 show(heading('Confirma l’aportació','Revisa les fitxes abans de finalitzar.')+'<b>'+esc(s.nom)+'</b><p>'+esc(s.units.join(', '))+'</p>'+
 (s.needs.length?s.needs.map((n,i)=>'<div class="item"><small>'+esc(n.units.join(', '))+'</small><br>'+esc(n.situacio)+'</div>').join(''):'<p><b>Declaro que no he detectat necessitats formatives als serveis seleccionats.</b></p>')+
 actions('list','send','Finalitza'))
}
function render(){({list,question,review,final:finalPage})[s.page]();if(admin)app.querySelector('section').insertAdjacentHTML('afterbegin','<div class="between">'+btn('admin','← Administració')+'<strong>'+esc(s.nom)+'</strong></div>')}
function valid(){
 let n=s.work;if(!n.units.length){s.i=-1;go('question');fail('Selecciona almenys un servei.');return false}
 if(!n.situacio?.trim()){s.i=0;go('question');fail('Descriu breument la situació o el repte.');return false}
 if(n.persones?.trim()&&(!/^\d+$/.test(n.persones.trim())||!Number.isSafeInteger(+n.persones)||+n.persones<1)){s.i=4;go('question');fail('Indica un nombre enter positiu o deixa el camp buit.');return false}
 return true
}
function move(i,jump=false){s.i=i;s.jump=jump;go('question')}
function drop(){delete s.work;s.jump=false;go('list')}
document.addEventListener('input',e=>{
 if(!s||modal.open)return;let el=e.target;
 if(['nom','other'].includes(el.id))s[el.id]=el.value;
 else if(el.type==='checkbox')(s.page==='identity'?s:s.work).units=Array.from(app.querySelectorAll(':checked'),x=>x.value);
 else if(el.id==='answer'||el.name==='prio')s.work[questions[s.i][0]]=el.value;
 else return;
 save();if($('#err'))$('#err').textContent=''
})

document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-a]');if(!b||busy)return;
 let [a,arg]=b.dataset.a.split(':'),j=Number(arg);
 if(a==='apply'||a==='createYear')return applyAdmin(a,j);if(modal.open){modal.close();inside.innerHTML=''} 
 switch(a){
 case 'close':return;
 case 'home':return home();
case 'sound':{
 const video=$('video');
 video.muted=false;
 if(video.volume===0)video.volume=1;
 try{await video.play()}catch{b.textContent='Torna-ho a provar'}
 return;
}
case 'help':return popup('Com funciona?','<p>Tria un perfil i afegeix una fitxa per cada repte. Pots desar un esborrany i continuar més tard.</p><p>Quan acabis, finalitza la participació, encara que no hagis detectat necessitats.</p><p>'+warn+'</p>'+btn('close','Entesos'));
 case 'profiles':return home();
 case 'signin':{
 const profile=$('#profile').value;
 if(profile!=='denied')return intro(profile);
 }
 case 'denied':return popup('Accés denegat','<p>Aquest espai està reservat als comandaments i al personal autoritzat de Persones.</p>'+btn('close','Torna'));
case 'admin':return dashboard();
 case 'manage':return enter(j,true);
 case 'person':return editPerson(j);
 case 'newYear':return popup('Nou exercici','<p>Es copiaran els perfils i les unitats. Les fitxes quedaran en blanc.</p><label for="newyear">Any</label><input type="number" id="newyear" value="'+(year+1)+'">'+error+primary('createYear','Crea'));
 case 'reset':return confirmBox('Reinicia la participació?',esc(people[j].nom)+' · '+year+'. S’esborraran totes les seves fitxes i dates.','clearPerson:'+j,'Reinicia');
 case 'clearPerson':key=profileKey(j);if(drafts.clear())dashboard();else popup('Error','No s’ha pogut reiniciar.');return;



 case 'list':return go('list');
 case 'reopen':s.finished=null;s.done=false;return go('list');
 case 'add':s.i=0;s.jump=false;s.work={id:uid(),units:s.units.length===1?[...s.units]:[]};return move(s.units.length===1?0:-1);
 case 'edit':s.i=0;s.work=structuredClone(s.needs[j]);s.jump=false;return go('review');
 case 'delete':return confirmBox('Vols eliminar la necessitat '+(j+1)+'?','La resta de fitxes es conservaran.','remove:'+j,'Elimina');
 case 'remove':s.needs.splice(j,1);go('list');return notify('Fitxa eliminada');
 case 'pause':s.resume=s.page;go('list');return notify('Esborrany desat');
 case 'resume':return go(s.resume||'question');
 case 'cancel':return confirmBox('Vols sortir de la fitxa?','Es descartaran els canvis que encara no hagis incorporat a la llista.','discard','Descarta els canvis');
 case 'discard':return drop();
 case 'index':return popup('Totes les preguntes',(s.units.length>1?btn('goto:-1','Serveis'):'')+questions.map(([,t,q],i)=>'<div>'+btn('goto:'+i,(i+1)+'. '+q)+'</div>').join('')+btn('summary','Ves al resum'));
 case 'goto':return move(j,s.jump);
 case 'jump':return move(j,true);
 case 'last':return move(questions.length-1);
 case 'back':if(s.jump)return go('review');if(s.i>(s.units.length>1?-1:0))return move(s.i-1);return confirmBox('Vols tornar a la llista?','Es descartaran els canvis d’aquesta fitxa.','discard','Descarta els canvis');
 case 'clear':s.work.prioritat='';return go('question');
 case 'skip':if(s.work[questions[s.i][0]]?.trim())return confirmBox('Vols deixar la resposta en blanc?','Si vols conservar el que has escrit, cancel·la i continua.','blank','Omet');
 case 'blank':s.work[questions[s.i][0]]='';
 case 'next':
 if(s.i===-1&&!s.work.units.length)return fail('Selecciona almenys un servei.');
 if(s.i===0&&!s.work.situacio?.trim())return fail('Descriu breument la situació o el repte.');
 if(s.i===4&&s.work.persones?.trim()&&!valid())return;
 if(!s.jump&&s.i<questions.length-1)return move(s.i+1);
 case 'summary':if(valid())go('review');return;
 case 'register':if(!valid())return;let pos=s.needs.findIndex(n=>n.id===s.work.id);if(pos<0)s.needs.push(s.work);else s.needs[pos]=s.work;drop();return notify(pos<0?'Necessitat registrada':'Canvis desats');
 case 'none':case 'final':return go('final');


 case 'send':
 busy=true;b.disabled=true;
 try{
 const result=await receiver.send(payload(s));
 if(result.id!==s.id||(!result.simulat&&!result.confirmat))throw Error();
 s.finished=new Date().toISOString();s.done=true;go('list');
 }catch{fail('No s’ha pogut confirmar l’enviament. Conservem les respostes perquè ho puguis tornar a provar.')}finally{busy=false;b.disabled=false}
 }
})
home()