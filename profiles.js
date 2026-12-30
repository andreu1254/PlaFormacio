const people=[
 {nom:'Maria Puig · Comandament',units:['Urgències']},
 {nom:'Jordi Serra · Comandament',units:['Laboratori','Farmàcia']},
 {nom:'Laura Garcia · Comandament',units:['Hospitalització']}
];
function choose(){
 s=null;key='';
 show(heading('Tria un perfil de prova','La identificació amb Microsoft 365 encara no està activa. Tots els perfils comparteixen aquest navegador. Utilitza només dades fictícies.')+
 people.map((p,i)=>'<div class="box between"><span><strong>'+p.nom+'</strong><br>'+p.units.join(' · ')+'</span>'+btn('user:'+i,'Entra →')+'</div>').join('')+
 '<div class="box between"><span><strong>Departament de Persones</strong><br>Consulta global de les aportacions</span>'+btn('report','Consulta →')+'</div><div class="box between"><strong>Treballador estàndard</strong>'+btn('denied','Prova l’accés →')+'</div><div class="between">'+btn('home','← Portada')+btn('wipe','Esborra les proves','plain danger')+'</div>')
}
const profileKey=i=>'pilot-fsh-'+year+'-pilot27-'+i;
function report(){
 const data=people.map((p,i)=>{key=profileKey(i);return drafts.read()||{...p,needs:[],pending:true}});
 key='';s=null;
 show(heading('Seguiment de la participació','Consulta de les dades de prova desades en aquest navegador. Les fitxes en edició es mostren en la darrera versió registrada.')+
 '<div class="kicker">Finalitzacions · '+data.filter(p=>p.done).length+' de '+people.length+' · Necessitats · '+data.reduce((z,p)=>z+p.needs.length,0)+'</div>'+
 data.map(p=>'<article class="box"><strong>'+esc(p.nom)+'</strong><p>'+esc(p.units.join(' · '))+'</p><em>'+(p.pending?'Pendent de resposta':p.done?(p.needs.length?'Finalitzat amb necessitats':'Finalitzat sense necessitats'):'En curs')+'</em><p class="note">Registrades · '+p.needs.length+' · '+(p.work?'1 esborrany':'0 esborranys')+'</p>'+
 [['Primer accés',p.first],['Últim accés',p.last],['Finalització',p.finished]].filter(x=>x[1]).map(([t,d])=>'<small>'+t+' · '+new Date(d).toLocaleString('ca-ES',{timeZone:'Europe/Madrid'})+'</small><br>').join('')+

 p.needs.map(n=>'<details class="item"><summary>'+esc(n.situacio)+'</summary><b>'+esc(n.units.join(', '))+'</b>'+questions.slice(1).map(([k,t])=>'<p><b>'+t+'</b> · '+esc(n[k]||'—')+'</p>').join('')+'</details>').join('')+'</article>').join('')+btn('profiles','← Canvia de perfil'))
}
