"use strict";
/* ======================================================================
   TransPaynal | protótipo acadêmico. Tudo roda no navegador: os dados ficam
   no localStorage deste aparelho. Não há servidor, Node.js nem Supabase aqui.
   ====================================================================== */
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[].slice.call((r||document).querySelectorAll(s));
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=p=>(p||"")+Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const now=()=>new Date().toISOString();
const r2=v=>Math.round((Number(v)||0)*100)/100;
const brl=v=>(Number(v)||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const num=(v,d)=>(Number(v)||0).toLocaleString("pt-BR",{maximumFractionDigits:d==null?1:d});
const dgt=s=>String(s==null?"":s).replace(/\D/g,"");
const pd=s=>{if(!s)return null;if(/^\d{4}-\d{2}-\d{2}$/.test(s)){const a=s.split("-");return new Date(+a[0],+a[1]-1,+a[2])}return new Date(s)};
const dt=s=>{const d=pd(s);return d&&!isNaN(d)?d.toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}):""};
const dd=s=>{const d=pd(s);return d&&!isNaN(d)?d.toLocaleDateString("pt-BR"):""};
const mins=s=>Math.max(0,Math.round((Date.now()-new Date(s).getTime())/60000));
const ago=s=>{const m=mins(s);return m<1?"agora":m<60?"há "+m+" min":m<1440?"há "+Math.round(m/60)+" h":"há "+Math.round(m/1440)+" d"};
const plus=(d,n)=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
const PERFIL={c:"Contratante",t:"Transportador",l:"Lojista / indústria",a:"Administração"};
const ICON={bell:'<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/></svg>',out:'<svg viewBox="0 0 24 24"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg>'};

/* ---------- armazenamento ---------- */
const KEY="tp_db_v2",SK="tp_sess_v2";let DB=null,memOnly=false,S=null;
function loadDB(){try{const r=localStorage.getItem(KEY);if(r){const d=JSON.parse(r);if(d&&d.v===2)return d}}catch(e){memOnly=true}return null}
function memAviso(){if(!memOnly||document.getElementById("memw"))return;const e=document.createElement("div");e.id="memw";e.setAttribute("role","alert");e.innerHTML='<div><b>Este navegador não está guardando os dados.</b> O que você cadastrar vale só até fechar ou atualizar a página. Abra o arquivo direto no Chrome ou Edge (fora da pré-visualização do chat), em janela normal, não privada, e libere o armazenamento do site.</div><button type="button" aria-label="Fechar aviso">×</button>';e.querySelector("button").onclick=()=>e.remove();document.body.appendChild(e)}
function save(){if(memOnly)return;try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){memOnly=true;memAviso()}}
function loadS(){S=null;try{const r=sessionStorage.getItem(SK)||localStorage.getItem(SK);if(r)S=JSON.parse(r)}catch(e){}}
function saveS(keep){try{sessionStorage.removeItem(SK);localStorage.removeItem(SK);if(S){(keep?localStorage:sessionStorage).setItem(SK,JSON.stringify(S));S.keep=!!keep}}catch(e){}}
function putS(){if(S)saveS(S.keep)}
const U=()=>S&&DB.users.find(u=>u.id===S.uid);
const O=()=>S&&DB.orgs.find(o=>o.id===S.org);
const byId=(a,id)=>a.find(x=>x.id===id);
const orgName=id=>{const o=byId(DB.orgs,id);return o?o.nome:"Organização removida"};
const role=()=>{const o=O(),u=U();const m=o&&u&&o.membros.find(x=>x.uid===u.id);return m?m.papel:null};
const can=a=>{if(S&&S.perfil==="a")return true;const r=role();if(r==="admin"||r==="gestor")return true;return !["assinar","aceitar","pagar","aprovar","membros","contratar"].includes(a)};
function audit(acao,det){DB.audit.unshift({id:uid("a"),ts:now(),uid:S?S.uid:null,org:S?S.org:null,acao,det:det||""});DB.audit.length>400&&(DB.audit.length=400)}
function notify(orgId,msg,link){if(!orgId)return;DB.notifs.unshift({id:uid("n"),org:orgId,msg,link:link||"",ts:now(),lida:[]});DB.notifs.length>300&&(DB.notifs.length=300)}

/* ---------- senha (somente neste navegador) ---------- */
const te=new TextEncoder();
async function pwHash(pw,salt){try{if(window.crypto&&crypto.subtle){const k=await crypto.subtle.importKey("raw",te.encode(pw),"PBKDF2",false,["deriveBits"]);const b=await crypto.subtle.deriveBits({name:"PBKDF2",salt:te.encode(salt),iterations:60000,hash:"SHA-256"},k,256);return"p"+Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join("")}}catch(e){}
let h=2166136261;const s=salt+pw;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return"f"+(h>>>0).toString(16)}
function cpfOk(v){v=dgt(v);if(v.length!==11||/^(\d)\1+$/.test(v))return false;for(let t=9;t<11;t++){let s=0;for(let i=0;i<t;i++)s+=v[i]*(t+1-i);if(((s*10)%11)%10!=v[t])return false}return true}
function cnpjOk(v){v=dgt(v);if(v.length!==14||/^(\d)\1+$/.test(v))return false;for(let t=12;t<14;t++){let s=0,p=t-7;for(let i=0;i<t;i++){s+=v[i]*p--;if(p<2)p=9}if(((s*10)%11)%10!=v[t])return false}return true}
const docOk=v=>{const d=dgt(v);return d.length===11?cpfOk(d):d.length===14?cnpjOk(d):false};

/* ---------- dados de referência (ilustrativos) ---------- */
const CID=[["Salvador","BA",-12.97,-38.50],["Feira de Santana","BA",-12.27,-38.97],["Valença","BA",-13.37,-39.07],["Ilhéus","BA",-14.79,-39.04],["Itabuna","BA",-14.79,-39.28],["Vitória da Conquista","BA",-14.86,-40.84],["Juazeiro","BA",-9.41,-40.50],["Barreiras","BA",-12.15,-44.99],["Camaçari","BA",-12.70,-38.32],["Cruz das Almas","BA",-12.67,-39.10],["Santo Antônio de Jesus","BA",-12.97,-39.26],["Teixeira de Freitas","BA",-17.54,-39.74],["Jequié","BA",-13.86,-40.08],["Alagoinhas","BA",-12.14,-38.42],["Aracaju","SE",-10.91,-37.07],["Maceió","AL",-9.67,-35.74],["Recife","PE",-8.05,-34.88],["Petrolina","PE",-9.39,-40.50],["João Pessoa","PB",-7.12,-34.86],["Natal","RN",-5.79,-35.21],["Fortaleza","CE",-3.73,-38.52],["Teresina","PI",-5.09,-42.80],["São Luís","MA",-2.53,-44.30],["Belém","PA",-1.46,-48.49],["Palmas","TO",-10.18,-48.33],["Brasília","DF",-15.79,-47.88],["Goiânia","GO",-16.69,-49.25],["Cuiabá","MT",-15.60,-56.10],["Campo Grande","MS",-20.47,-54.62],["Belo Horizonte","MG",-19.92,-43.94],["Uberlândia","MG",-18.92,-48.28],["Montes Claros","MG",-16.73,-43.86],["Vitória","ES",-20.32,-40.34],["Rio de Janeiro","RJ",-22.91,-43.17],["São Paulo","SP",-23.55,-46.63],["Campinas","SP",-22.91,-47.06],["Ribeirão Preto","SP",-21.18,-47.81],["Curitiba","PR",-25.43,-49.27],["Londrina","PR",-23.31,-51.16],["Florianópolis","SC",-27.59,-48.55],["Porto Alegre","RS",-30.03,-51.23],["Manaus","AM",-3.12,-60.02]];
const norm=s=>String(s||"").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
function cidade(txt){const t=norm(txt);if(!t)return null;return CID.find(c=>norm(c[0]+", "+c[1])===t)||CID.find(c=>norm(c[0])===t)||null}
function kmEntre(a,b){const A=cidade(a),B=cidade(b);if(!A||!B)return null;const R=6371,rad=x=>x*Math.PI/180,dl=rad(B[2]-A[2]),dn=rad(B[3]-A[3]);const h=Math.sin(dl/2)**2+Math.cos(rad(A[2]))*Math.cos(rad(B[2]))*Math.sin(dn/2)**2;return Math.max(5,Math.round(2*R*Math.asin(Math.sqrt(h))*1.25))}
const VEIC={"Van / utilitário":{cap:1.5,km:2.8},"3/4":{cap:3.5,km:3.6},"Toco":{cap:6,km:4.4},"Truck":{cap:12,km:5.6},"Bitruck":{cap:18,km:6.4},"Carreta":{cap:27,km:7.4}};
const TIPOS=["Carga completa","Complemento","Produto agrícola","Hortifrúti","Carga refrigerada","Granel líquido","Granel sólido","Industrial","Material de construção","Outra"];
const CARROC=["Baú","Sider","Grade baixa","Graneleiro","Caçamba","Refrigerada","Tanque","Plataforma","Porta-contêiner","Cegonha"];
const CFAT={"Refrigerada":1.25,"Tanque":1.2,"Cegonha":1.3,"Porta-contêiner":1.1,"Plataforma":1.1};
const SUGC={"Hortifrúti":["Baú","Refrigerada"],"Carga refrigerada":["Refrigerada"],"Granel líquido":["Tanque"],"Granel sólido":["Graneleiro","Caçamba"],"Produto agrícola":["Baú","Sider"],"Industrial":["Baú","Sider"],"Material de construção":["Sider","Grade baixa","Plataforma"]};
const carrTxt=c=>c&&c.carrs&&c.carrs.length?c.carrs.join(" ou "):"Qualquer";
const carrOk=(c,v)=>!c.carrs||!c.carrs.length||c.carrs.includes(v.carroceria);
const carrBox=(sel,inp)=>'<fieldset class="opt"><legend>Carroceria exigida (marque uma ou mais; vazio = qualquer)</legend>'+CARROC.map(x=>'<label class="chk"><input type="checkbox" name="carr" value="'+esc(x)+'"'+((sel||[]).includes(x)?" checked":"")+(inp?' data-inp="'+inp+'"':"")+'><span>'+esc(x)+'</span></label>').join("")+'</fieldset>';
const UFS=["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
function refValor(km,veic,carrs){if(!km||!VEIC[veic])return null;const f=carrs&&carrs.length?Math.min.apply(null,carrs.map(x=>CFAT[x]||1)):1;return Math.round(Math.max(km*VEIC[veic].km,280)*f/10)*10}
const dlist='<datalist id="cid">'+CID.map(c=>'<option value="'+c[0]+', '+c[1]+'">').join("")+'</datalist>';
const FRETE_ST=["Viagem criada","Aguardando motorista","Motorista confirmado","Aguardando carregamento","Carregamento iniciado","Carga coletada","Em trânsito","Parada planejada","Parada não planejada","Ocorrência registrada","Chegada ao destino","Descarregamento iniciado","Entrega concluída","Viagem encerrada","Viagem cancelada"];
const MODAL={integral:{n:"Pagamento integral antecipado",p:[["agora",100]]},duas:{n:"Em duas etapas (50% agora, 50% na entrega)",p:[["agora",50],["entrega",50]]},marcos:{n:"Por marcos (40% agora, 30% na coleta, 30% na entrega)",p:[["agora",40],["coleta",30],["entrega",30]]},apos:{n:"Após a conclusão da viagem",p:[["conclusao",100]]},parcelado:{n:"Parcelado no cartão de crédito (sujeito ao provedor)",p:[["agora",100]]}};
const DESP_CAT=["Combustível","Pedágio","Alimentação","Hospedagem","Manutenção","Estacionamento","Documentação","Carga/descarga","Outras"];

/* ---------- interface básica ---------- */
const page=(t,sub,act,body)=>{let bk="";act=(act||"").replace(/<a class="btn b[24] sm"[^>]*>Voltar[^<]*<\/a>/g,m=>{bk+=m;return""});return(bk?'<div class="bk row-btns">'+bk+'</div>':"")+'<div class="ph"><div><h1>'+esc(t)+'</h1>'+(sub?'<p>'+sub+'</p>':"")+'</div>'+(act.trim()?'<div class="row-btns">'+act+'</div>':"")+'</div>'+body};
const bgd=(t,c)=>'<span class="bgd '+(c||"")+'">'+esc(t)+'</span>';
const empty=(t,s,b)=>'<div class="empty"><b>'+esc(t)+'</b>'+(s?'<div>'+s+'</div>':"")+(b?'<div style="margin-top:14px">'+b+'</div>':"")+'</div>';
const stars=n=>'<span class="stars" aria-label="'+num(n,1)+' de 5">'+"★".repeat(Math.round(n))+'<span style="opacity:.3">'+"★".repeat(5-Math.round(n))+'</span></span>';
const chips=(name,opts,sel,cls)=>'<div class="ops '+(cls||"")+'" role="radiogroup">'+opts.map((x,i)=>{const v=Array.isArray(x)?x[0]:x,l=Array.isArray(x)?x[1]:x;return'<label><input type="radio" name="'+name+'" value="'+esc(v)+'"'+((sel==null?i===0:sel===v)?" checked":"")+'><span>'+esc(l)+'</span></label>'}).join("")+'</div>';
const opts=(arr,sel)=>arr.map(x=>{const v=Array.isArray(x)?x[0]:x,l=Array.isArray(x)?x[1]:x;return'<option value="'+esc(v)+'"'+(v===sel?" selected":"")+'>'+esc(l)+'</option>'}).join("");
function toast(m){const t=$("#ts");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),3800)}
function modal(title,html){const d=$("#md");$("#mdt").textContent=title;$("#mdb").innerHTML=html;nov($("#mdb"));if(!d.open)d.showModal();const f=$("#mdb input,#mdb select,#mdb textarea");f&&f.focus()}
function closeModal(){const d=$("#md");if(d.open)d.close()}
const nov=r=>$$("form[data-form]",r).forEach(f=>{f.noValidate=true});
const fv=(f,n)=>{const e=f.elements[n];if(!e)return"";if(e.length&&e[0]&&e[0].type==="radio"){const c=$$('input[name="'+n+'"]:checked',f)[0];return c?c.value:""}return(e.value||"").trim()};
function setHash(h){if(location.hash==="#"+h)route();else location.hash=h}

/* ---------- semente de demonstração ---------- */
async function seed(){
  const T=now(),pw="Demo@1234";const mk=async(id,nome,mail,perfis,org)=>{const salt=uid("s");return{id,nome,doc:"DEMO",tel:"(75) 90000-0000",mail,salt,hash:await pwHash(pw,salt),perfis,orgs:[org],demo:true,criado:T,consent:{lgpd:T}}};
  const d={v:2,cfg:{comC:6,comT:4,vig:plus(0,0),ilustrativo:true,pen:{assinado:10,coletado:100},prazoPag:3},users:[],orgs:[],cargas:[],props:[],contratos:[],viagens:[],tx:[],prod:[],pedidos:[],threads:[],avals:[],notifs:[],audit:[],den:[],disp:[],chamados:[],cancel:[]};
  d.users=[await mk("u_c","Marina Albuquerque","contratante@transpaynal.demo",["c"],"o_c"),await mk("u_t","João Santos","transportador@transpaynal.demo",["t"],"o_t"),await mk("u_l","Rita Cravo","lojista@transpaynal.demo",["l"],"o_l"),await mk("u_a","Equipe TransPaynal","admin@transpaynal.demo",["a"],"o_a")];
  const org=(id,nome,uidd,extra)=>Object.assign({id,nome,demo:true,membros:uidd?[{uid:uidd,papel:"admin"}]:[],convites:[],pf:{}},extra||{});
  d.orgs=[org("o_c","Fazenda Cravo do Baixo Sul (exemplo)","u_c",{tipo:"Pessoa jurídica (CNPJ)",seg:"Agro"}),
    org("o_t","J. Santos Transportes (exemplo)","u_t",{t:{tipo:"Empresa de transporte (CNPJ)",rntrc:{num:"000000000 (exemplo)",validade:plus(0,240)},seguro:{seguradora:"Seguradora Exemplo S.A.",cobertura:"Seguro de carga (RCTR-C e RC-V)",validade:plus(0,150),verificado:false},ufs:["BA","SE","PE"],veiculos:[{id:"v1",placa:"EXE1A23",tipo:"Truck",carroceria:"Baú",cap:12,cargas:["Carga completa","Produto agrícola","Hortifrúti"],doc:plus(0,200)},{id:"v2",placa:"EXE4B56",tipo:"3/4",carroceria:"Baú",cap:3.5,cargas:["Complemento","Produto agrícola"],doc:plus(0,120)}]}}),
    org("o_l","Cravo & Cia Comércio (exemplo)","u_l",{tipo:"Pessoa jurídica (CNPJ)",cat:"Agro"}),
    org("o_a","TransPaynal (administração)","u_a"),
    org("o_x1","Cooperativa Hortifrúti de Feira (exemplo)",null,{}),org("o_x2","Indústria Grãos do Recôncavo (exemplo)",null,{})];
  const cg=(id,o,or,de,tipo,peso,v,dias,desc)=>{const km=kmEntre(or,de);return{id,org:o,uid:null,origem:or,destino:de,km,tipo,peso,veiculo:v,data:plus(0,dias),desc,exig:"",ref:refValor(km,v),status:"aberta",criada:T,demo:true,desc2:""}};
  d.cargas=[cg("c1","o_c","Valença, BA","Feira de Santana, BA","Produto agrícola",2.5,"3/4",-1,"Cravo-da-índia seco, em sacas."),
    cg("c2","o_c","Feira de Santana, BA","Salvador, BA","Hortifrúti",4,"Truck",3,"Caixas de hortaliças. Carga sensível a calor, entrega pela manhã."),
    cg("c3","o_x1","Ilhéus, BA","Vitória da Conquista, BA","Industrial",8,"Truck",5,"Paletes de produto embalado."),
    cg("c4","o_x2","Salvador, BA","Aracaju, SE","Complemento",1.2,"3/4",2,"Complemento de carga, 20 volumes."),
    cg("c5","o_x1","Feira de Santana, BA","Recife, PE","Produto agrícola",14,"Carreta",7,"Farinha de mandioca em sacas de 50 kg.")];
  d.cargas[0].status="em_viagem";
  d.props=[{id:"p1",cargaId:"c1",tOrg:"o_t",veiculoId:"v2",valor:1180,status:"aceita",hist:[{por:"t",valor:1250,msg:"Posso coletar amanhã cedo.",ts:T},{por:"c",valor:1180,msg:"Fechado em 1.180?",ts:T},{por:"t",valor:1180,msg:"Fechado.",ts:T}]},
    {id:"p2",cargaId:"c2",tOrg:"o_t",veiculoId:"v1",valor:1450,status:"contraproposta",hist:[{por:"t",valor:1450,msg:"Truck baú disponível. Posso entregar até 9h.",ts:T},{por:"c",valor:1300,msg:"Consegue por 1.300?",ts:T}]}];
  const cC=r2(1180*6/100),cT=r2(1180*4/100);
  d.contratos=[{id:"k1",cargaId:"c1",propId:"p1",cOrg:"o_c",tOrg:"o_t",valor:1180,pC:6,pT:4,taxaC:cC,taxaT:cT,total:r2(1180+cC),versao:"1.0",aceite:{c:{uid:"u_c",ts:T},t:{uid:"u_t",ts:T}},modal:"duas",metodo:"PIX",parc:[{n:1,q:"agora",pct:50,valor:r2((1180+cC)*.5),st:"paga",ts:T,metodo:"PIX"},{n:2,q:"entrega",pct:50,valor:r2((1180+cC)*.5),st:"bloqueada"}],criado:T,veiculoId:"v2"}];
  d.viagens=[{id:"vg1",cargaId:"c1",contratoId:"k1",cOrg:"o_c",tOrg:"o_t",veiculoId:"v2",status:"Em trânsito",codigo:"TP-DEMO",pin:"4821",
    eventos:[{id:"e1",ts:T,status:"Viagem criada",obs:"",ori:"manual",sync:"servidor"},{id:"e2",ts:T,status:"Carga coletada",obs:"Coleta confirmada por PIN.",ori:"manual",sync:"servidor"},{id:"e3",ts:T,status:"Em trânsito",obs:"",ori:"manual",sync:"servidor"}],
    pos:{lat:-13.0,lon:-39.0,ts:T,demo:true},incidentes:[],comprov:{coleta:{tipo:"PIN",ts:T}},paradas:[],link:{ativo:true,exp:plus(0,30),campos:{pos:true,eta:true,eventos:true}},
    mot:{nome:"Carlos Motorista (exemplo)",cpf:"00000000000",tel:"75900000000",ativo:true,exp:plus(0,30),acessos:[],tent:0,otp:null},desp:[{id:"d1",cat:"Combustível",valor:312.5,data:plus(0,-1),desc:"Diesel no posto da BR-324",comp:"nf-diesel.jpg",st:"aprovada",hist:[]},{id:"d2",cat:"Pedágio",valor:18.4,data:plus(0,-1),desc:"",comp:"",st:"pendente",hist:[]}],
    adiant:{valor:350,data:plus(0,-1),meio:"PIX",obs:"Adiantamento da viagem",confirmado:true},orc:{geral:600,lim:{}},eta:plus(0,0),demo:true}];
  d.tx=[{id:"t1",tipo:"pagamento",vg:"vg1",ct:"k1",de:"o_c",para:"plat",valor:r2((1180+cC)*.5),desc:"Pagamento 1/2 (PIX)",ts:T,comp:"COMP-DEMO1"}];
  const pr=(id,o,nome,cat,desc,preco,un,min,cidade,of,sp)=>({id,org:o,nome,cat,desc,preco,un,min,estoque:500,cidade,oferta:of||0,sp:!!sp,ativo:true,criado:T,demo:true});
  d.prod=[pr("m1","o_l","Cravo-da-índia seco, selecionado","Especiarias","Botões florais secos, safra recente. Embalagem de 1 kg.",68,"kg",20,"Valença, BA",10,true),pr("m2","o_l","Canela em pau","Especiarias","Canela em pau de primeira, pacote de 500 g.",42,"kg",10,"Valença, BA",0),pr("m3","o_l","Pimenta-do-reino em grão","Especiarias","Pimenta preta em grão, saco de 25 kg.",54,"kg",25,"Ilhéus, BA",5),
    pr("m4","o_x1","Mix de hortaliças (caixa 20 kg)","Hortifrúti","Folhosas e legumes da semana. Entrega refrigerada sob consulta.",96,"caixa",10,"Feira de Santana, BA",0),pr("m5","o_x2","Farinha de mandioca (saca 50 kg)","Grãos e farinhas","Farinha de mandioca torrada, saca de 50 kg.",190,"saca",20,"Cruz das Almas, BA",0),pr("m6","o_x1","Banana-da-terra (caixa)","Hortifrúti","Caixa de 18 kg, ponto de colheita.",74,"caixa",15,"Santo Antônio de Jesus, BA",8)];
  d.avals=[{id:"r1",de:"o_x1",para:"o_t",nota:5,com:"Pontual e cuidadoso com a carga.",crit:{pontualidade:5,comunicacao:5},ts:T,ref:"demo"},{id:"r2",de:"o_c",para:"o_t",nota:4,com:"Entrega no prazo, comunicação boa.",crit:{pontualidade:4,comunicacao:4},ts:T,ref:"demo"},{id:"r3",de:"o_x2",para:"o_t",nota:5,com:"Recomendo.",crit:{pontualidade:5,comunicacao:5},ts:T,ref:"demo"},{id:"r4",de:"o_c",para:"o_l",nota:5,com:"Produto conforme anunciado.",crit:{},ts:T,ref:"demo"}];
  d.notifs=[{id:"n1",org:"o_t",msg:"O contratante enviou uma contraproposta de R$ 1.300,00 para Feira de Santana → Salvador.",link:"app/propostas",ts:T,lida:[]},{id:"n2",org:"o_t",msg:"Há uma despesa do motorista aguardando sua aprovação.",link:"app/viagem/vg1/despesas",ts:T,lida:[]}];
  await addTeste(d);return d}

/* ---------- conta de teste do desenvolvedor (3 perfis, 3 organizações) ---------- */
async function addTeste(d){
  if(d.users.some(u=>u.mail==="admin@admin.com"))return false;
  const T=now(),salt=uid("s"),O1="o_adm_c",O2="o_adm_t",O3="o_adm_l";
  d.users.push({id:"u_adm",nome:"Admin Teste",doc:"DEMO",tel:"(75) 90000-0001",mail:"admin@admin.com",salt:"tp-conta-teste-v1",hash:"pbe1d7d778b0489b103f53520e0e11781aa222ff18b8e2eeef6f184fcb57d99e2",perfis:["c","t","l"],orgs:[O1,O2,O3],demo:true,teste:true,criado:T,consent:{lgpd:T}});
  const org=(id,nome,pf,extra)=>Object.assign({id,nome,demo:true,perfilPadrao:pf,membros:[{uid:"u_adm",papel:"admin"}],convites:[],pf:{}},extra||{});
  d.orgs.push(org(O1,"Admin Teste · Contratante","c",{tipo:"Pessoa jurídica (CNPJ)",seg:"Agro"}),
   org(O2,"Admin Teste · Transportes","t",{t:{tipo:"Empresa de transporte (CNPJ)",rntrc:{num:"123456789",validade:plus(0,300)},seguro:{seguradora:"Seguradora Teste S.A.",cobertura:"Seguro de carga (RCTR-C e RC-V)",validade:plus(0,200),verificado:false},ufs:["BA","SE","PE","AL"],
     veiculos:[{id:"va1",placa:"TST1A11",tipo:"Truck",carroceria:"Baú",cap:12,cargas:["Carga completa","Complemento","Produto agrícola","Hortifrúti","Industrial","Material de construção"],doc:plus(0,250)},
               {id:"va2",placa:"TST2B22",tipo:"3/4",carroceria:"Baú",cap:3.5,cargas:["Complemento","Produto agrícola","Hortifrúti"],doc:plus(0,250)},
               {id:"va3",placa:"TST3C33",tipo:"Carreta",carroceria:"Graneleiro",cap:27,cargas:["Carga completa","Produto agrícola","Material de construção"],doc:plus(0,250)}]}}),
   org(O3,"Admin Teste · Comércio","l",{tipo:"Pessoa jurídica (CNPJ)",cat:"Agro"}));
  const cg=(id,o,or,de,tipo,peso,v,dias,desc,exig)=>{const km=kmEntre(or,de);return{id,org:o,uid:o===O1?"u_adm":null,origem:or,destino:de,km,tipo,peso,veiculo:v,data:plus(0,dias),desc,exig:exig||"",ref:refValor(km,v),status:"aberta",criada:T,demo:true}};
  const novas=[
   cg("c11","o_x1","Feira de Santana, BA","Salvador, BA","Hortifrúti",3.2,"Toco",3,"Caixas de frutas e verduras. Coleta às 6h, entrega até 11h.","Carroceria baú limpa"),
   cg("c12","o_x2","Cruz das Almas, BA","Recife, PE","Produto agrícola",9,"Truck",4,"Farinha de mandioca e polvilho em sacas de 50 kg."),
   cg("c13","o_c","Valença, BA","Salvador, BA","Produto agrícola",1.8,"3/4",2,"Cravo-da-índia e canela, 60 sacas. Carga de valor, evitar paradas longas.","Seguro de carga ativo"),
   cg("c14","o_x1","Ilhéus, BA","São Paulo, SP","Produto agrícola",22,"Carreta",8,"Amêndoa de cacau seca, em sacas de 60 kg.","Seguro de carga ativo e RNTRC válido"),
   cg("c15","o_x2","Salvador, BA","Maceió, AL","Industrial",5,"Toco",3,"Paletes de produtos embalados, sem empilhamento."),
   cg("c16","o_c","Santo Antônio de Jesus, BA","Feira de Santana, BA","Complemento",0.8,"Van / utilitário",1,"Complemento de carga: 12 caixas."),
   cg("c17","o_x1","Jequié, BA","Vitória da Conquista, BA","Material de construção",10,"Truck",5,"Blocos cerâmicos paletizados."),
   cg("c18","o_x2","Barreiras, BA","Brasília, DF","Produto agrícola",25,"Carreta",10,"Grãos a granel, carroceria graneleira.","Carroceria graneleira"),
   cg("a1",O1,"Valença, BA","Feira de Santana, BA","Produto agrícola",2,"3/4",2,"Cravo-da-índia seco em sacas. Coleta no sítio, estrada de terra nos últimos 3 km."),
   cg("a2",O1,"Salvador, BA","Aracaju, SE","Industrial",6,"Toco",4,"Caixas de utensílios, 14 paletes."),
   cg("a3",O1,"Feira de Santana, BA","Juazeiro, BA","Hortifrúti",8,"Truck",6,"Hortaliças em caixas de 20 kg. Preferência por carroceria refrigerada.","Carroceria refrigerada ou baú com isolamento")];
  d.cargas.push(...novas);
  const a1=novas.find(x=>x.id==="a1"),a3=novas.find(x=>x.id==="a3");
  d.props.push({id:"pa1",cargaId:"a1",tOrg:"o_t",veiculoId:"v2",valor:r2(a1.ref*.97),status:"enviada",hist:[{por:"t",valor:r2(a1.ref*.97),msg:"Disponível para coleta no dia combinado.",ts:T}]},
   {id:"pa3",cargaId:"a3",tOrg:"o_t",veiculoId:"v1",valor:r2(a3.ref*1.05),status:"enviada",hist:[{por:"t",valor:r2(a3.ref*1.05),msg:"Truck baú. Chego antes das 9h.",ts:T}]});
  const pr=(id,nome,cat,desc,preco,un,min,cidade,of,sp)=>({id,org:O3,nome,cat,desc,preco,un,min,estoque:400,cidade,oferta:of||0,sp:!!sp,ativo:true,criado:T,demo:true});
  d.prod.push(pr("ma1","Cacau em amêndoa seca","Agro","Amêndoa de cacau seca, fermentada, em sacas de 60 kg.",26,"kg",100,"Ilhéus, BA",5,true),
   pr("ma2","Café beneficiado tipo 6 (saca 60 kg)","Grãos e farinhas","Café beneficiado, safra recente.",1280,"saca",5,"Vitória da Conquista, BA",0),
   pr("ma3","Mel de abelha silvestre","Agro","Mel puro, balde de 25 kg.",34,"kg",30,"Barreiras, BA",0),
   pr("ma4","Fubá de milho (saca 25 kg)","Grãos e farinhas","Fubá de milho tradicional.",78,"saca",20,"Feira de Santana, BA",8),
   pr("ma5","Blocos cerâmicos 9 furos","Indústria","Bloco cerâmico de vedação, vendido por unidade.",1.15,"unidade",2000,"Alagoinhas, BA",0));
  d.pedidos.push({id:"pda1",prodId:"ma2",lojOrg:O3,comp:"o_c",uid:"u_c",qtd:10,total:12800,destino:"Salvador, BA",obs:"Entrega na primeira semana.",status:"solicitado",ts:T});
  d.notifs.push({id:"na1",org:O1,msg:"Você recebeu uma proposta de "+brl(r2(a1.ref*.97))+" para Valença → Feira de Santana.",link:"app/carga/a1/propostas",ts:T,lida:[]},
   {id:"na2",org:O1,msg:"Você recebeu uma proposta de "+brl(r2(a3.ref*1.05))+" para Feira de Santana → Juazeiro.",link:"app/carga/a3/propostas",ts:T,lida:[]},
   {id:"na3",org:O3,msg:"Novo pedido de 10 saca de Café beneficiado tipo 6.",link:"app/pedidos",ts:T,lida:[]});
  return true}

/* ---------- migração: carrocerias nas cargas de exemplo e novos veículos/cargas de teste ---------- */
function migra(d){let ch=false;const T=now();
 const M={c1:["Baú","Sider"],c2:["Refrigerada","Baú"],c3:["Baú","Sider"],c4:["Baú"],c5:["Baú","Sider"],c11:["Baú","Refrigerada"],c12:["Baú","Sider"],c13:["Baú"],c14:["Baú","Sider"],c15:["Baú","Sider"],c16:["Baú","Sider"],c17:["Sider","Grade baixa","Plataforma"],c18:["Graneleiro"],a1:["Baú","Sider"],a2:["Baú"],a3:["Refrigerada","Baú"]};
 d.cargas.forEach(c=>{if(c.carrs===undefined&&M[c.id]){c.carrs=M[c.id];ch=true}});
 if(d.users.some(u=>u.mail==="admin@admin.com")){
  const cg=(id,o,or,de,tipo,peso,v,dias,desc,exig,carrs)=>{const km=kmEntre(or,de);return{id,org:o,uid:null,origem:or,destino:de,km,tipo,peso,veiculo:v,data:plus(0,dias),desc,exig,carrs,ref:refValor(km,v,carrs),status:"aberta",criada:T,demo:true}};
  [cg("c19","o_x2","Camaçari, BA","Feira de Santana, BA","Granel líquido",12,"Truck",4,"Óleo vegetal a granel, cerca de 12 mil litros.","Tanque limpo e lacrado, com certificado de limpeza",["Tanque"]),
   cg("c20","o_x1","Feira de Santana, BA","Salvador, BA","Carga refrigerada",5,"Toco",2,"Laticínios em caixas, mantidos entre 2 e 8 °C.","Temperatura controlada durante todo o trajeto",["Refrigerada"])].forEach(c=>{if(!d.cargas.some(x=>x.id===c.id)){d.cargas.push(c);ch=true}});
  const o=d.orgs.find(x=>x.id==="o_adm_t");if(o&&o.t){const vs=o.t.veiculos=o.t.veiculos||[];
   [{id:"va4",placa:"TST4D44",tipo:"Truck",carroceria:"Refrigerada",cap:12,cargas:["Carga refrigerada","Hortifrúti","Complemento","Carga completa"],doc:plus(0,250)},{id:"va5",placa:"TST5E55",tipo:"Truck",carroceria:"Tanque",cap:12,cargas:["Granel líquido","Carga completa"],doc:plus(0,250)}].forEach(v=>{if(!vs.some(x=>x.id===v.id)){vs.push(v);ch=true}})}}
 return ch}
async function initDB(){DB=loadDB();if(!DB){DB=await seed();save()}else if(await addTeste(DB))save();if(migra(DB))save();memAviso();loadS();if(S&&!U()){S=null;saveS()}}

/* Envio de formulários sem depender do envio nativo do navegador: em pré-visualizações isoladas
   (iframe sem "allow-forms") o navegador bloqueia o envio e o botão parece não fazer nada. */
document.addEventListener("click",e=>{const b=e.target&&e.target.closest?e.target.closest("button"):null;if(!b||!b.form||b.disabled)return;
 if((b.getAttribute("type")||"submit").toLowerCase()!=="submit")return;
 e.preventDefault();b.form.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}))},true);
