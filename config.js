const year=2027;
const services=['Hospitalització','Urgències','Consultes externes','Administració','Serveis generals','Atenció intermèdia'];
// Camp, títol curt, pregunta, orientació, tipus
const questions=[
['situacio','Situació o repte','Quina situació del servei voldries millorar o per a quin repte us voleu preparar?','Pensa en el dia a dia de l’equip o en un canvi que preveus. Amb una frase n’hi ha prou.'],
['necessitat','Aprenentatge','Què necessita aprendre o reforçar l’equip?','Quina part de la situació es podria abordar amb formació?'],
['objectiu','Objectiu','Què haurien de poder fer els professionals després de la formació?','Descriu una acció que es pugui observar a la feina.'],
['destinataris','Destinataris','Quins professionals se’n beneficiarien?','Indica funcions o perfils professionals, sense noms propis.'],
['persones','Abast','Quantes persones se’n beneficiarien, aproximadament?','Compta cada persona una sola vegada, encara que treballi en més d’una unitat.','number'],
['impacte','Impacte','Com sabríeu que el servei ha millorat?','Pensa en quin canvi notaríeu en el funcionament del servei.'],
['prioritat','Prioritat','Quina prioritat té aquesta necessitat?','Valora què passaria si s’ajornés un any.','radio'],
['proposta','Proposta formativa','Ja tens alguna formació concreta en ment?','Si ja la coneixes, pots indicar-ne el nom o enganxar-hi un enllaç. No cal buscar-ne cap.']
];
const levels=['Baixa','Mitjana','Alta','Crítica'];
