/* ---------- domínio compartilhado: frete, documentos, reputação ---------- */
const cargaDe=id=>byId(DB.cargas,id);
const hoje=()=>new Date().toISOString().slice(0,10);
function fees(valor){const c=DB.cfg;valor=r2(valor);const tc=r2(valor*c.comC/100),tt=r2(valor*c.comT/100);return{valor,pC:c.comC,pT:c.comT,taxaC:tc,taxaT:tt,total:r2(valor+tc)}}
function feeBox(f,lado){let h='<div class="tot"><div><span>Valor-base do frete</span><b>'+brl(f.valor)+'</b></div>';
 if(lado!=="t")h+='<div><span>Taxa da plataforma (contratante, '+num(f.pC)+'%)</span><b>'+brl(f.taxaC)+'</b></div><div class="t"><span>Total a pagar pelo contratante</span><b>'+brl(f.total)+'</b></div>';
 if(lado!=="c")h+='<div><span>Valor-base a receber pelo transportador</span><b>'+brl(f.valor)+'</b></div><div><span>Taxa da plataforma (transportador, '+num(f.pT)+'%), cobrada à parte</span><b>'+brl(f.taxaT)+'</b></div>';
 return h+'</div><p class="sm2" style="margin:8px 0 0">Percentuais ilustrativos e configuráveis pela administração. A taxa não reduz o valor-base negociado (RN-004).</p>'}
function docs(org){const t=(org&&org.t)||{},h=hoje();const rn=t.rntrc&&t.rntrc.num,rv=t.rntrc&&t.rntrc.validade,sv=t.seguro&&t.seguro.validade;
 return{rntrc:{inf:!!rn,ok:!!(rn&&rv&&rv>=h),val:rv,num:rn},seguro:{inf:!!sv,ok:!!(sv&&sv>=h),val:sv,seg:t.seguro&&t.seguro.seguradora,cob:t.seguro&&t.seguro.cobertura,ver:t.seguro&&t.seguro.verificado},veic:(t.veiculos||[]).length}}
function docBadges(org){const d=docs(org);return(d.rntrc.inf?bgd(d.rntrc.ok?"RNTRC válido":"RNTRC vencido",d.rntrc.ok?"ok":"er"):bgd("RNTRC não informado","wa"))+" "+(d.seguro.inf?bgd(d.seguro.ok?"Seguro ativo até "+dd(d.seguro.val):"Seguro vencido",d.seguro.ok?"ok":"er"):bgd("Seguro não informado","wa"))}
function score(orgId){const o=byId(DB.orgs,orgId),av=DB.avals.filter(a=>a.para===orgId),n=av.length;
 const med=k=>{const x=av.map(a=>k?a.crit&&a.crit[k]:a.nota).filter(Boolean);return x.length?x.reduce((a,b)=>a+b,0)/x.length:null};
 const m=med(),d=docs(o),can=DB.cancel.filter(c=>c.por===orgId).length,ct=DB.contratos.filter(c=>c.tOrg===orgId||c.cOrg===orgId).length;
 const cr=ct?can/ct:0,isT=o&&o.t;const docp=isT?((d.rntrc.ok?10:0)+(d.seguro.ok?10:0)):20;
 return{n,media:m,pont:med("pontualidade"),com:med("comunicacao"),can,ct,docs:d,score:n?Math.round((m/5)*70+docp+(1-Math.min(1,cr))*10):null,small:n<3}}
function scoreBadge(orgId){const s=score(orgId);return s.n?'<span class="bgd ok">★ '+num(s.media,1)+' · '+s.n+' aval.</span>':'<span class="bgd">Sem avaliações</span>'}
const tripDe=cid=>DB.viagens.find(v=>v.cargaId===cid&&v.status!=="Viagem cancelada")||DB.viagens.find(v=>v.cargaId===cid);
const ctDe=cid=>DB.contratos.find(c=>c.cargaId===cid&&!c.cancelado);
const CST={aberta:["Aberta","ok"],contratada:["Contratada","wa"],em_viagem:["Em viagem","wa"],entregue:["Entrega concluída","ok"],encerrada:["Encerrada",""],cancelada:["Cancelada","er"]};
const cstBadge=c=>bgd(CST[c.status][0],CST[c.status][1]);
function rota(c){return esc(c.origem)+' <i style="font-style:normal;color:var(--gold)">→</i> '+esc(c.destino)}
function tx(o){DB.tx.unshift(Object.assign({id:uid("t"),ts:now()},o))}
function liberaParc(ct,qs){if(!ct||!ct.parc)return;let n=0;ct.parc.forEach(p=>{if(qs.includes(p.q)&&p.st==="bloqueada"){p.st="pendente";n++}});if(n)notify(ct.cOrg,"Há uma parcela de pagamento disponível para quitar.","app/carga/"+ct.cargaId+"/contrato")}
function disputaAberta(vid){return DB.disp.some(d=>d.vg===vid&&d.status==="aberta")}
function tryRepasse(ct,v){if(!ct||ct.repassado||v.status!=="Viagem encerrada")return;if(!ct.parc||!ct.parc.every(p=>p.st==="paga")||disputaAberta(v.id))return;
 ct.repassado=now();tx({tipo:"repasse",vg:v.id,ct:ct.id,de:"plat",para:ct.tOrg,valor:ct.valor,desc:"Repasse do frete (valor-base)",comp:"REP-"+ct.id.slice(-5).toUpperCase()});
 tx({tipo:"taxa",vg:v.id,ct:ct.id,de:ct.tOrg,para:"plat",valor:ct.taxaT,desc:"Taxa da plataforma do transportador (cobrada à parte)",comp:"TAX-"+ct.id.slice(-5).toUpperCase()});
 tx({tipo:"comissao",vg:v.id,ct:ct.id,de:ct.cOrg,para:"plat",valor:ct.taxaC,desc:"Taxa da plataforma do contratante (já incluída no total pago)",comp:"COM-"+ct.id.slice(-5).toUpperCase()});
 notify(ct.tOrg,"Repasse liberado: "+brl(ct.valor)+".","app/recebimentos")}
function criarViagem(ct){if(DB.viagens.some(v=>v.contratoId===ct.id))return;const c=cargaDe(ct.cargaId);
 const cod="TP-"+Math.random().toString(36).slice(2,6).toUpperCase()+Math.floor(Math.random()*90+10);
 const v={id:uid("vg"),cargaId:ct.cargaId,contratoId:ct.id,cOrg:ct.cOrg,tOrg:ct.tOrg,veiculoId:ct.veiculoId,status:"Viagem criada",codigo:cod,pin:String(Math.floor(1000+Math.random()*9000)),eventos:[{id:uid("e"),ts:now(),status:"Viagem criada",obs:"",ori:"manual",sync:"servidor"}],pos:null,incidentes:[],comprov:{},paradas:[],link:{ativo:false,exp:plus(0,30),campos:{pos:true,eta:true,eventos:true}},mot:null,desp:[],adiant:null,orc:{geral:0,lim:{}},eta:c.data};
 DB.viagens.push(v);c.status="em_viagem";notify(ct.tOrg,"Viagem criada para "+c.origem+" → "+c.destino+". Informe o motorista e atualize o status.","app/viagem/"+v.id);notify(ct.cOrg,"Viagem criada. Você já pode acompanhar.","app/viagem/"+v.id);audit("viagem_criada",v.id)}
function tryViagem(ct){if(!ct.aceite||!ct.aceite.c||!ct.aceite.t||!ct.parc)return;if(ct.parc.every(p=>p.q!=="agora"||p.st==="paga"))criarViagem(ct)}
function efeitos(v,st){const ct=byId(DB.contratos,v.contratoId),c=cargaDe(v.cargaId);
 if(st==="Carga coletada")liberaParc(ct,["coleta"]);
 if(st==="Entrega concluída"){liberaParc(ct,["entrega","conclusao"]);c.status="entregue"}
 if(st==="Viagem encerrada"){c.status="encerrada";tryRepasse(ct,v)}
 if(st==="Viagem cancelada")c.status="cancelada";
 notify(S&&S.org===v.tOrg?v.cOrg:v.tOrg,c.origem+" → "+c.destino+": "+st+".","app/viagem/"+v.id)}
function setStatus(v,st,obs,ori,sync){const e={id:uid("e"),ts:now(),status:st,obs:obs||"",ori:ori||"manual",sync:sync||"servidor",by:S?S.uid:null};v.eventos.push(e);v.status=st;
 if(e.sync==="pendente")return e;efeitos(v,st);audit("viagem_status",v.id+": "+st);return e}
function sincroniza(v){const p=v.eventos.filter(e=>e.sync==="pendente");p.forEach(e=>{e.sync="servidor";efeitos(v,e.status);audit("viagem_sync",v.id+": "+e.status)});return p.length}
const propsDe=cid=>DB.props.filter(p=>p.cargaId===cid);
const saldoVg=v=>{const ap=(v.desp||[]).filter(d=>d.st==="aprovada").reduce((s,d)=>s+d.valor,0),pe=(v.desp||[]).filter(d=>d.st==="pendente").reduce((s,d)=>s+d.valor,0),re=(v.desp||[]).filter(d=>d.st==="rejeitada").reduce((s,d)=>s+d.valor,0),ad=v.adiant&&v.adiant.confirmado?v.adiant.valor:0;return{ap,pe,re,ad,saldo:r2(ad-ap)}};
function posAtual(v){if(!v.pos)return null;const p=Object.assign({},v.pos);if(p.demo)p.ts=new Date(Date.now()-4*60000).toISOString();return p}
function posTxt(v){const p=posAtual(v);if(!p)return{t:"Sem localização compartilhada",c:"wa"};const m=mins(p.ts);return m<=10?{t:"Localização atual ("+ago(p.ts)+")",c:"ok"}:{t:"Localização desatualizada ("+ago(p.ts)+")",c:"er"}}
function avaliadaPor(ref,org){return DB.avals.some(a=>a.ref===ref&&a.de===org)}
function stepper(v){const ev=v.eventos;return'<ol class="stp">'+ev.slice().reverse().map((e,i)=>'<li class="'+(i===0?"c":"d")+'"><i></i>'+esc(e.status)+'<small>'+dt(e.ts)+(e.obs?" · "+esc(e.obs):"")+(e.ori==="gps"?" · GPS":"")+(e.sync==="pendente"?' · <b style="color:var(--crim)">salvo no aparelho, aguardando sincronização</b>':"")+'</small></li>').join("")+'</ol>'}
function progress(v){const i=Math.max(0,Math.min(12,FRETE_ST.indexOf(v.status)));const pct=v.status==="Viagem encerrada"?100:v.status==="Viagem cancelada"?0:Math.round(i/12*100);return'<div class="pgr" aria-label="Progresso '+pct+'%"><i style="width:'+pct+'%"></i></div>'}
function cargaResumo(c){return'<div class="cols3" style="gap:10px"><div><div class="cap">Tipo</div>'+esc(c.tipo)+'</div><div><div class="cap">Peso</div>'+num(c.peso)+' t</div><div><div class="cap">Veículo</div>'+esc(c.veiculo)+'</div><div><div class="cap">Carroceria</div>'+esc(carrTxt(c))+'</div><div><div class="cap">Coleta</div>'+dd(c.data)+'</div><div><div class="cap">Distância (aprox.)</div>'+(c.km?num(c.km,0)+' km':"—")+'</div><div><div class="cap">Valor de referência</div>'+(c.ref?brl(c.ref):"—")+'</div></div>'}
const REFAVISO='<p class="sm2" style="margin:10px 0 0">Valor de referência ilustrativo do protótipo (distância em linha reta × 1,25, tarifa por km e ajuste por carroceria escolhidos para a demonstração). Não é o piso mínimo da ANTT nem preço obrigatório: as partes negociam livremente (RN-001).</p>';
function guardaCarga(c){return c&&(c.org===S.org||S.perfil==="a"||(S.perfil==="t"&&c.status==="aberta")||DB.props.some(p=>p.cargaId===c.id&&p.tOrg===S.org)||DB.contratos.some(k=>k.cargaId===c.id&&k.tOrg===S.org))}
const semAcesso=()=>page("Sem acesso","Este registro pertence a outra organização. Cada organização só vê os próprios dados privados.",'<a class="btn b2 sm" href="#app/painel">Voltar ao painel</a>',"");
