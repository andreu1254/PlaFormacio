const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal'),inside=$('#inside');
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const uid=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
const arrow='<svg class="arrow" aria-hidden="true" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 10H22M14 2L22 10 14 18"/></svg>';
const btn=(a,t,c='plain')=>'<button type="button" class="'+c+'" data-a="'+a+'">'+t+'</button>';
const primary=(a,t)=>btn(a,t+' '+arrow,'primary');
const fresh=()=>({id:uid(),nom:'',units:[],needs:[],page:'identity',extra:[]});
let s=null,saved=false,busy=false;
const warn='Fes servir només dades fictícies. Evita noms i dades personals.';
const note='<p class="note">'+warn+'</p>';
function save(){saved=drafts.write(s);statusText()}
function statusText(){$('#status').textContent=!s?'Entorn de prova · Sense enviament real':saved?'Dades de prova desades al navegador':'No s’ha pogut desar. Mantén oberta la pestanya.'}
function show(html,dark=false){
 document.body.classList.toggle('dark',dark);app.innerHTML='<section class="'+(dark?'hero':'panel')+'">'+html+'</section>';
 let h=$('h1');h.tabIndex=-1;h.focus({preventScroll:true});window.scrollTo(0,0);statusText()
}
function home(){
 s=null;key='';
 show('<div><div class="kicker">Pla de Formació '+year+'</div><h1>Què necessita<br><em>el teu equip?</em></h1><p>Identifica els reptes del teu servei i què necessita aprendre l’equip per afrontar-los.</p><div class="row">'+primary('profiles','Tria un perfil')+btn('video','<span class="play"></span> Veure el vídeo · 1:19')+'</div><div class="note">Simulació local · Utilitza només dades fictícies.</div></div><img class="art" alt="" src="equip.png">',true)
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

 if(s.done)return show(heading('Participació finalitzada','Simulació desada al navegador. No s’ha enviat res a l’hospital.')+
 '<b>'+esc(s.nom)+'</b>'+(s.needs.length?s.needs.map(n=>'<div class="item">'+esc(n.situacio)+'</div>').join(''):'<p>Sense necessitats detectades.</p>')+
 '<div class="actions">'+btn('profiles','Canvia de perfil')+primary('reopen','Reobre i edita')+'</div>');

 show(heading('Les teves necessitats',s.needs.length?'Revisa les aportacions abans de finalitzar. Pots afegir-ne tantes com calgui.':'Pensa en les dificultats que es repeteixen i en el potencial de l’equip. Registra cada situació per separat.')+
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
 show(title+'<progress aria-label="Progrés" value="'+(i+1)+'" max="'+questions.length+'"></progress><h1 id="q">'+q+'</h1><p id="hint">'+h+' <b>'+(i?'Opcional.':'Resposta necessària.')+'</b></p>'+field+note+actions('back','next',s.jump||i===questions.length-1?'Revisa el resum':'Continua',i?btn('skip','Omet'):'')+nav())
}
function review(){
 let n=s.work;
 function line(t,v,i){return '<div class="between item"><span><strong>'+t+'</strong><br>'+esc(v||'Sense resposta')+'</span>'+btn('jump:'+i,'Edita<span hidden> '+t+'</span>')+'</div>'}
 show(heading('Revisa la necessitat','Pots deixar en blanc les preguntes opcionals. Quan la desis, encara podràs fer-hi canvis.')+(s.units.length>1?line('Serveis',n.units.join(', '),-1):'')+questions.map(([k,t],i)=>line(t,n[k],i)).join('')+actions('last','register','Registra la necessitat')+btn('pause','Desa l’esborrany i surt'))
 app.querySelectorAll('.item button').forEach(b=>b.setAttribute('aria-label','Edita '+b.querySelector('span').textContent))
}
function finalPage(){
 show(heading('Confirma l’aportació','Aquesta prova simula l’enviament. No s’enviarà cap dada a l’hospital.')+'<b>'+esc(s.nom)+'</b><p>'+esc(s.units.join(', '))+'</p>'+
 (s.needs.length?s.needs.map((n,i)=>'<div class="item"><small>'+esc(n.units.join(', '))+'</small><br>'+esc(n.situacio)+'</div>').join(''):'<p><b>Declaro que no he detectat necessitats formatives als serveis seleccionats.</b></p>')+
 '<p class="note">Podràs reobrir la participació des del mateix perfil de prova.</p>'+btn('json','Descarrega les dades de prova (JSON)')+actions('list','send','Finalitza la prova'))
}
function render(){({list,question,review,final:finalPage})[s.page]()}
function valid(){
 let n=s.work;if(!n.units.length){s.i=-1;go('question');fail('Selecciona almenys un servei.');return false}
 if(!n.situacio?.trim()){s.i=0;go('question');fail('Descriu breument la situació o el repte.');return false}
 if(n.persones?.trim()&&(!/^\d+$/.test(n.persones.trim())||!Number.isSafeInteger(+n.persones)||+n.persones<1)){s.i=4;go('question');fail('Indica un nombre enter positiu o deixa el camp buit.');return false}
 return true
}
function move(i,jump=false){s.i=i;s.jump=jump;go('question')}
function drop(){delete s.work;s.jump=false;go('list')}
document.addEventListener('input',e=>{
 if(!s)return;let el=e.target;
 if(['nom','other'].includes(el.id))s[el.id]=el.value;
 else if(el.type==='checkbox')(s.page==='identity'?s:s.work).units=Array.from(app.querySelectorAll(':checked'),x=>x.value);
 else if(el.id==='answer'||el.name==='prio')s.work[questions[s.i][0]]=el.value;
 else return;
 save();if($('#err'))$('#err').textContent=''
})

document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-a]');if(!b||busy)return;
 let [a,arg]=b.dataset.a.split(':'),j=Number(arg);
 if(modal.open){modal.close();inside.innerHTML=''} 
 switch(a){
 case 'close':return;
 case 'home':return home();
 case 'video':popup('Pla de Formació 2027','<video playsinline controls autoplay src="presentacio.mp4" aria-label="Presentació del pla per als comandaments"></video>');return;
 case 'help':return popup('Com funciona?','<p>Tria un comandament de prova. Registra cada situació per separat i omet les preguntes opcionals que vulguis. Pots reprendre la feina tornant a triar el mateix perfil.</p><p>El perfil de Persones permet consultar el conjunt de fitxes desades. Els perfils són simulats i qualsevol persona amb aquest navegador els pot seleccionar.</p><p>'+warn+'</p>'+btn('close','Entesos'));
 case 'profiles':return choose();
 case 'denied':return popup('Accés denegat','<p>Aquest espai està reservat als comandaments i al personal autoritzat de Persones.</p>'+btn('close','Torna'));
 case 'wipe':return confirmBox('Esborrem totes les proves?','S’eliminaran les dades locals dels tres comandaments ficticis.','wipeAll','Esborra');
 case 'wipeAll':for(let i=0;i<people.length;i++){key=profileKey(i);if(!drafts.clear())return popup('No s’ha pogut esborrar','Comprova els permisos del navegador.')}return choose();
 case 'report':return report();
 case 'user':key=profileKey(j);s=drafts.read()||{...fresh(),...people[j],page:'list'};s.last=new Date().toISOString();s.first??=s.last;return go(s.page);
 case 'list':return go('list');
 case 'reopen':s.finished=null;s.done=false;return go('list');
 case 'add':s.i=0;s.jump=false;s.work={id:uid(),units:s.units.length===1?[...s.units]:[]};return move(s.units.length===1?0:-1);
 case 'edit':s.i=0;s.work=structuredClone(s.needs[j]);s.jump=false;return go('review');
 case 'delete':return confirmBox('Vols eliminar la necessitat '+(j+1)+'?','La resta de fitxes es conservaran.','remove:'+j,'Elimina');
 case 'remove':s.needs.splice(j,1);return go('list');
 case 'pause':s.resume=s.page;return go('list');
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
 case 'register':if(!valid())return;let pos=s.needs.findIndex(n=>n.id===s.work.id);if(pos<0)s.needs.push(s.work);else s.needs[pos]=s.work;return drop();
 case 'none':case 'final':return go('final');
 case 'json':{
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(payload(s),null,2)],{type:'application/json'}));link.download='prova-'+year+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);return}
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
