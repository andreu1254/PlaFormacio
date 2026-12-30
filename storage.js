let key='';
const drafts={
 read(){try{return JSON.parse(localStorage.getItem(key))}catch{return null}},
 write(data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}},
 clear(){try{localStorage.removeItem(key);return true}catch{return false}}
};
function payload(s){
 const {id,nom,units,needs}=s;
 return {versio:1,pla:year,id,nom,unitats:units,estat:needs.length?'amb_necessitats':'sense_necessitats',
 necessitats:needs.map(n=>({id:n.id,aportacio:id,unitats:n.units,...Object.fromEntries(questions.map(([k])=>[k,n[k]?.trim()?(k==='persones'?Number(n[k]):n[k].trim()):null]))}))}
}
// Substituïu aquest adaptador pel receptor corporatiu. Només accepteu un rebut verificat.
const receiver={async send(data){return {simulat:true,id:data.id}}};
