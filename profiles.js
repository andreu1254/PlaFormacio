const defaults=[
 {nom:'Maria Puig',units:['Urgències']},
 {nom:'Jordi Serra',units:['Laboratori','Farmàcia']},
 {nom:'Laura Garcia',units:['Hospitalització']}
];
let db,admin=false;
try{db=JSON.parse(localStorage.getItem('fsh-config-v2'))}catch{}
db??={year:2027,plans:{2027:defaults.map((p,id)=>({...p,id}))}};
let people=db.plans[year=db.year];
function ensureAdmin(){
 if(!people.some(p=>p.owner))people.push({id:'owner',nom:'Administrador',units:[...new Set(people.flatMap(p=>p.units))],owner:true})
}
ensureAdmin()
const profileKey=i=>'pilot-fsh-'+year+'-pilot27-'+people[i].id;
function persist(){
 try{localStorage.setItem('fsh-config-v2',JSON.stringify(db));return true}
 catch{popup('No s’ha pogut desar','Permet l’emmagatzematge al navegador.');return false}
}
function choose(){
 s=null;key='';admin=false;
 show(heading('Tria un perfil')+people.map((p,i)=>p.off||p.owner?'':'<div class="box between"><span><strong>'+esc(p.nom)+'</strong><br>'+esc(p.units.join(' · '))+'</span>'+btn('user:'+i,'Entra →')+'</div>').join('')+
 '<div class="box between"><strong>Administrador</strong>'+btn('admin','Gestiona →')+'</div><div class="box between"><strong>Treballador</strong>'+btn('denied','Entra →')+'</div>'+btn('home','← Portada'))
}
function readPerson(i){
 key=profileKey(i);let p=people[i],d=drafts.read();
 return d?{...d,nom:p.nom,units:p.units}:{...fresh(),...p,page:'list'}
}
function enter(i,isAdmin){
 admin=isAdmin;s=readPerson(i);
 if(!admin){s.last=new Date().toISOString();s.first??=s.last;return go(s.page)}
 render()
}
function dashboard(){
 s=null;admin=true;
 show(heading('Administració')+'<div class="between"><div class="row"><label for="year">Exercici</label><select id="year">'+Object.keys(db.plans).map(y=>'<option '+(+y===year?'selected':'')+'>'+y+'</option>').join('')+'</select></div>'+btn('newYear','+ Exercici')+btn('person','+ Comandament')+'</div>'+
 people.map((p,i)=>{
 let d=readPerson(i);
 let status=d.done?'Finalitzat '+(d.needs.length?'amb':'sense')+' necessitats':d.first||d.needs.length||d.work?'En curs':'Pendent';
 return '<article class="box"><strong>'+esc(p.nom)+'</strong> · '+(p.off?'Inactiu':status)+'<p>'+esc(p.units.join(' · '))+'</p><small>Registrades · '+d.needs.length+(d.work?' · 1 esborrany':'')+'</small><div class="row">'+btn('manage:'+i,'Gestiona les fitxes')+btn('person:'+i,'Edita el perfil')+btn('reset:'+i,'Reinicia','plain danger')+'</div></article>'
 }).join('')+btn('profiles','← Perfils'));
 $('#year').onchange=e=>switchYear(+e.target.value)
}
function switchYear(y){year=db.year=y;people=db.plans[y];ensureAdmin();if(persist())dashboard()}
function editPerson(i){
 let p=people[i]||{nom:'',units:[]};
 popup('Comandament','<label for="who">Nom</label><input id="who" value="'+esc(p.nom)+'"><label for="units">Unitats separades per comes</label><input id="units" value="'+esc(p.units.join(', '))+'"><label class="choice"><input type="checkbox" id="active" '+(p.off?'':'checked')+'>Actiu</label>'+error+'<div class="actions">'+btn('close','Cancel·la')+primary('apply:'+i,'Desa')+'</div>')
}
function applyAdmin(a,i){
 if(a==='createYear'){
 let y=Number($('#newyear').value);
 if(!Number.isInteger(y)||y<2000||y>2100||db.plans[y])return fail('Indica un any nou entre 2000 i 2100.');
 db.plans[y]=structuredClone(people);modal.close();switchYear(y);return
 }
 let nom=$('#who').value.trim(),units=[...new Set($('#units').value.split(',').map(x=>x.trim()).filter(Boolean))];
 if(!nom||!units.length)return fail('Indica el nom i almenys una unitat.');
 let p=people[i];
 if(p){let d=readPerson(i);if([ ...d.needs,d.work ].some(n=>n?.units.some(u=>!units.includes(u))))return fail('Hi ha fitxes vinculades a una unitat eliminada. Reassigna-les abans.')}
 let row={owner:!!p?.owner,id:p?.id??uid(),nom,units,off:!$('#active').checked};
 if(p)people[i]=row;else people.push(row);
 modal.close();if(persist())dashboard()
}
