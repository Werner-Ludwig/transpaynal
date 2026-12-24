/* ---------- registro de telas e ações ---------- */
const VW={},ACT={},FORM={},CHG={};
const NAV={
 c:[["painel","Painel"],["publicar","Publicar carga"],["cargas","Minhas cargas"],["viagens","Viagens"],["pagamentos","Pagamentos"],["avaliacoes","Avaliações"],["mercado","Marketplace"]],
 t:[["painel","Painel"],["cargas","Cargas disponíveis"],["propostas","Minhas propostas"],["viagens","Viagens"],["despesas","Despesas"],["veiculos","Veículos e documentos"],["recebimentos","Recebimentos"],["reputacao","Reputação"],["mercado","Marketplace"]],
 l:[["painel","Painel"],["produtos","Catálogo"],["pedidos","Pedidos recebidos"],["logistica","Logística"],["financeiro","Financeiro"],["reputacao","Reputação"],["mercado","Marketplace"]],
 a:[["painel","Resumo"],["comissoes","Comissões e regras"],["operacoes","Operações"],["moderacao","Denúncias e disputas"],["chamados","Chamados"],["usuarios","Usuários"],["auditoria","Auditoria"]]};
const COMUM=[["mensagens","Mensagens"],["notificacoes","Notificações"],["ajuda","Ajuda e suporte"],["conta","Minha conta"]];
const PARENT={carga:{c:"cargas",t:"cargas",l:"logistica"},contrato:{c:"cargas",t:"propostas"},viagem:{c:"viagens",t:"viagens"},produto:{c:"mercado",t:"mercado",l:"mercado"},thread:{c:"mensagens",t:"mensagens",l:"mensagens",a:"mensagens"}};

/* ---------- cadastro (etapa 1 do site) ---------- */
const PF={c:{n:"Contratante",d:"Dados para publicar cargas e contratar transporte.",x:[["seg","Segmento principal","s",["Agro","Hortifrúti","Indústria","Comércio","Outro"]]]},
 t:{n:"Transportador",d:"Dados para cadastrar sua atuação. Veículos, seguro e documentos você completa depois, dentro do painel.",x:[["rntrc","RNTRC (se houver)","t"],["uf","Estado de atuação","s",["BA","SE","PE","MG","SP","RJ","Outro"]]]},
 l:{n:"Lojista / indústria",d:"Dados da organização que vai anunciar produtos.",x:[["cat","Categoria de produtos","s",["Agro","Hortifrúti","Indústria","Outros"]]]}};
const AT={nome:'autocomplete="name"',doc:'inputmode="numeric" autocomplete="off" maxlength="18" placeholder="CPF ou CNPJ"',tel:'type="tel" inputmode="tel" autocomplete="tel-national" maxlength="15" placeholder="(75) 90000-0000"',mail:'type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="voce@exemplo.com"',pw:'autocomplete="new-password"',rntrc:'inputmode="numeric" autocomplete="off" maxlength="12"'};
function field(id,l,t,o,cl){const a=AT[id]||'autocomplete="off"';
 if(t==="s")return'<div class="w2"><fieldset class="opt" role="radiogroup" id="f-'+id+'"><legend>'+l+'</legend><div class="ops'+(o.length<3?" two":"")+'">'+o.map((x,i)=>'<label><input type="radio" name="o-'+id+'" value="'+esc(x)+'"'+(i?"":" checked")+'><span>'+esc(x)+'</span></label>').join("")+'</div></fieldset></div>';
 const ty=/type=/.test(a)?"":' type="'+(t||"text")+'"',inp='<input id="f-'+id+'"'+ty+' '+a+' aria-describedby="e-'+id+'">';
 return'<div class="'+(cl||"")+'"><div class="fl"><label for="f-'+id+'">'+l+'</label>'+(t==="password"?'<div class="pwr">'+inp+'<button type="button" class="eye" aria-pressed="false" aria-label="Mostrar senha">Mostrar</button></div>':inp)+'</div>'+(id==="doc"?'<div class="tdh" id="h-doc" aria-live="polite"></div>':"")+'<div class="er" id="e-'+id+'" aria-live="polite"></div></div>'}
const mdoc=v=>{v=dgt(v).slice(0,14);if(v.length<=11)return v.replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d{1,2})$/,"$1-$2");return v.replace(/^(\d{2})(\d)/,"$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/,"$1.$2.$3").replace(/\.(\d{3})(\d)/,".$1/$2").replace(/(\d{4})(\d)/,"$1-$2")};
const tipoDoc=v=>{const n=dgt(v).length;return n===0?"":n<11?"parcial":n===11?"CPF":n<14?"parcial":"CNPJ"};
const dica=v=>{const t=tipoDoc(v),el=$("#h-doc");if(!el)return;const n=dgt(v).length;el.className="tdh"+(t==="CPF"||t==="CNPJ"?" tdh-y":"");el.textContent=t==="CPF"?"✓ CPF reconhecido (pessoa física)":t==="CNPJ"?"✓ CNPJ reconhecido (pessoa jurídica)":n?(n<11?"Digitando… "+n+" de 11 (CPF) ou 14 (CNPJ) dígitos":"Digitando… "+n+" de 14 dígitos (CNPJ)"):"Digite o número: o sistema reconhece CPF ou CNPJ."};
const tipoOrg=(p,doc)=>{const pj=dgt(doc).length===14;return p==="t"?(pj?"Empresa de transporte (CNPJ)":"Autônomo (CPF)"):(pj?"Pessoa jurídica (CNPJ)":"Pessoa física (CPF)")};
const mtel=v=>{v=dgt(v).slice(0,11);if(!v)return"";if(v.length<=2)return"("+v;if(v.length<=6)return v.replace(/^(\d{2})(\d+)/,"($1) $2");if(v.length<=10)return v.replace(/^(\d{2})(\d{4})(\d*)/,"($1) $2-$3");return v.replace(/^(\d{2})(\d{5})(\d{4})/,"($1) $2-$3")};
const mcpf=v=>{v=dgt(v).slice(0,11);return v.replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d{1,2})$/,"$1-$2")};
let perfilSel=null;
const cs=$("#conta"),site=$("#site"),ls=$("#entrar"),aps=$("#app"),ms=$("#motorista");
function step(n){["v1","v2","v3"].forEach((id,k)=>{$("#"+id).hidden=k!==n-1});$$("#stp li").forEach((l,k)=>l.classList.toggle("on",k<n));const hh=$("#"+["v1","v2","v3"][n-1]+" h2");if(hh){hh.setAttribute("tabindex","-1");setTimeout(()=>hh.focus({preventScroll:true}),0)}}
function pick(p){perfilSel=p;const d=PF[p],u=U();
 if(u&&u.perfis.includes(p)){toast("Você já tem o perfil de "+d.n+". Escolha outro.");step(1);return}
 $("#t2").textContent="Perfil de "+d.n;$("#d2").textContent=d.d;let h="";
 if(!u)h+=field("nome","Nome completo ou razão social","text",0,"w2")+field("doc","CPF ou CNPJ","text")+field("tel","Telefone com DDD","tel")+field("mail","E-mail","email")+field("pw","Senha (mín. 8 caracteres)","password");else h+='<div class="w2 mu">Conta de <b>'+esc(u.nome)+'</b>. Preencha só os dados deste perfil.</div>';
 d.x.forEach(x=>{h+=field(x[0],x[1],x[2],x[3])});$("#fd").innerHTML=h;dica("");$("#ac").checked=false;step(2);window.scrollTo(0,0);const f=$("#fd input,#fd select");if(f&&window.matchMedia("(hover:hover)").matches)f.focus({preventScroll:true})}
function aplicaExtras(org,p,fd,usr){const tp=tipoOrg(p,usr.doc);const v=n=>{const e=$$('input[name="o-'+n+'"]:checked',fd)[0];return e?e.value:""};
 if(p==="c"){org.tipo=tp;org.seg=v("seg")}
 if(p==="l"){org.tipo=org.tipo||tp;org.cat=v("cat")}
 if(p==="t"){org.tipo=org.tipo||tp;const rn=$("#f-rntrc");org.t=org.t||{veiculos:[],ufs:[],seguro:null,rntrc:null};org.t.tipo=tp;org.t.rntrc={num:rn?rn.value.trim():"",validade:""};org.t.ufs=[v("uf")].filter(x=>x&&x!=="Outro")}}
$$(".pf").forEach(b=>{b.onclick=()=>pick(b.dataset.p)});$("#vb").onclick=()=>step(1);
$("#fd").addEventListener("input",e=>{const t=e.target;if(t.id==="f-doc"){t.value=mdoc(t.value);dica(t.value)}else if(t.id==="f-tel")t.value=mtel(t.value);else if(t.id==="f-rntrc")t.value=dgt(t.value);if(t.getAttribute("aria-invalid")){t.removeAttribute("aria-invalid");const x=$("#e-"+t.id.slice(2));if(x)x.textContent=""}});
document.addEventListener("click",e=>{const b=e.target.closest(".eye");if(!b)return;const i=b.previousElementSibling,v=i.type==="password";i.type=v?"text":"password";b.textContent=v?"Ocultar":"Mostrar";b.setAttribute("aria-pressed",v);b.setAttribute("aria-label",v?"Ocultar senha":"Mostrar senha")});
$("#fm").onsubmit=async e=>{e.preventDefault();let ok=true,first=null;const er=(id,m)=>{const x=$("#e-"+id),f=$("#f-"+id);if(x)x.textContent=m||"";if(f){m?f.setAttribute("aria-invalid","true"):f.removeAttribute("aria-invalid")}if(m){ok=false;if(!first)first=f||$("#ac")}};
 $$(".er",$("#fm")).forEach(x=>x.textContent="");const u=U(),v=i=>($("#f-"+i)||{value:""}).value.trim();
 if(!u){er("nome",v("nome").length<3?"Informe o nome.":"");const dc=dgt(v("doc"));er("doc",docOk(dc)?"":"CPF ou CNPJ inválido.");er("tel",dgt(v("tel")).length<10?"Informe DDD e número.":"");er("mail",/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("mail"))?"":"E-mail inválido.");er("pw",v("pw").length<8?"Use ao menos 8 caracteres.":"");
  if(ok){const m=v("mail").toLowerCase();if(DB.users.some(x=>x.mail===m))er("mail","Este e-mail já está cadastrado. Use Entrar.");if(DB.users.some(x=>dgt(x.doc)===dc))er("doc","Este CPF/CNPJ já está cadastrado.")}}
 if(!$("#ac").checked)er("ac","Confirme para continuar.");
 if(!ok){if(first){first.focus();first.scrollIntoView&&first.scrollIntoView({block:"center",behavior:"smooth"})}return}
 const btn=$("#fm button[type=submit]");btn.disabled=true;
 try{let user=u,org;
  if(!user){const salt=uid("s"),dc=dgt(v("doc")),pj=dc.length===14;org={id:uid("o_"),nome:v("nome")+(pj?"":" (pessoa física)"),membros:[],convites:[],pf:{}};
   user={id:uid("u_"),nome:v("nome"),doc:mdoc(dc),tel:v("tel"),mail:v("mail").toLowerCase(),salt,hash:await pwHash(v("pw"),salt),perfis:[],orgs:[org.id],criado:now(),consent:{lgpd:now(),proto:now()}};
   org.membros.push({uid:user.id,papel:"admin"});DB.orgs.push(org);DB.users.push(user);S={uid:user.id,org:org.id,perfil:perfilSel,keep:true};}
  else org=O();
  aplicaExtras(org,perfilSel,$("#fd"),user);if(!user.perfis.includes(perfilSel))user.perfis.push(perfilSel);S.perfil=perfilSel;
  audit(u?"perfil_adicionado":"cadastro","Perfil: "+PERFIL[perfilSel]);save();saveS(true);updateSiteHeader();
  $("#t3").textContent=(u?"Perfil adicionado, ":"Conta criada, ")+user.nome.split(" ")[0]+"!";
  $("#d3").textContent="Perfis ativos: "+user.perfis.map(p=>PF[p].n).join(", ")+". Seu painel já está pronto para uso. Neste protótipo os dados ficam salvos só neste navegador.";
  $("#mp").hidden=user.perfis.filter(p=>p!=="a").length>=3;step(3)}
 catch(x){toast("Não foi possível concluir o cadastro.")}finally{btn.disabled=false}};
$("#mp").onclick=()=>step(1);$("#gp").onclick=()=>setHash("app/painel");

/* ---------- login e recuperação ---------- */
const falhas={};
async function entrar(mail,pw,keep){const m=String(mail||"").trim().toLowerCase(),f=falhas[m]||{n:0,ate:0};
 if(Date.now()<f.ate)return"Muitas tentativas. Aguarde "+Math.ceil((f.ate-Date.now())/1000)+" s.";
 const u=DB.users.find(x=>x.mail===m);const h=u?await pwHash(pw,u.salt):null;
 if(!u||h!==u.hash){f.n++;if(f.n>=5){f.ate=Date.now()+30000;f.n=0}falhas[m]=f;return"E-mail ou senha incorretos. As contas ficam salvas só no navegador em que foram criadas: se você se cadastrou em outro aparelho, crie a conta de novo aqui."}
 if(u.suspenso)return"Esta conta está suspensa. Fale com o suporte.";falhas[m]=null;S={uid:u.id,org:u.orgs[0],perfil:u.perfis[0],keep:!!keep};audit("login","");save();saveS(keep);updateSiteHeader();return""}
$("#lf").onsubmit=async e=>{e.preventDefault();const em=$("#l-mail").value,pw=$("#l-pw").value;$("#e-lmail").textContent=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.trim())?"":"Informe um e-mail válido.";$("#e-lpw").textContent=pw?"":"Informe a senha.";$("#e-lform").textContent="";if($("#e-lmail").textContent||$("#e-lpw").textContent)return;
 const b=$("#lf button[type=submit]");b.disabled=true;const m=await entrar(em,pw,$("#l-keep").checked);b.disabled=false;if(m){$("#e-lform").textContent=m;return}$("#l-pw").value="";setHash("app/painel")};
$$("[data-demo]").forEach(b=>b.onclick=async()=>{const m=await entrar(b.dataset.demo+"@transpaynal.demo","Demo@1234",true);if(m)return toast(m);setHash("app/painel")});
$("#l-forgot").onclick=()=>{$("#lf").hidden=true;$("#rf").hidden=false;$("#r-mail").focus()};$("#r-back").onclick=()=>{$("#lf").hidden=false;$("#rf").hidden=true};
$("#r-doc").addEventListener("input",e=>{e.target.value=mdoc(e.target.value)});
$("#rf").onsubmit=async e=>{e.preventDefault();const m=$("#r-mail").value.trim().toLowerCase(),d=dgt($("#r-doc").value),p=$("#r-pw").value,out=$("#e-rform");out.textContent="";
 if(p.length<8){out.textContent="A nova senha precisa de ao menos 8 caracteres.";return}
 const u=DB.users.find(x=>x.mail===m&&dgt(x.doc)===d&&d.length>=11&&!x.demo);
 if(!u){out.textContent="Não encontramos uma conta com esse e-mail e CPF/CNPJ. As contas de demonstração não têm recuperação.";return}
 u.salt=uid("s");u.hash=await pwHash(p,u.salt);audit("senha_redefinida","");save();toast("Senha redefinida. Entre com a nova senha.");$("#rf").reset();$("#r-back").click();$("#l-mail").value=m};
function sair(){if(S)audit("logout","");S=null;saveS();save();updateSiteHeader();setHash("inicio")}

/* ---------- cabeçalho do site ---------- */
function updateSiteHeader(){const u=U(),h=$("#hb");if(!h)return;
 h.innerHTML=u?'<a class="btn b1" href="#app/painel">Meu painel</a>':'<a class="btn b1" href="#entrar">Entrar</a>';
 const li=$("#mn-ent");if(li)li.innerHTML=u?'<a href="#app/painel">Meu painel</a>':'<a href="#entrar">Entrar</a>'}

/* ---------- navegação ---------- */
function vis(el,on){if(el)el.style.display=on?"block":"none"}
let atual="site";
function route(){if(!DB)return;const raw=location.hash.replace(/^#/,""),parts=raw.split("/"),r=parts[0];
 const was=atual;let alvo="site";
 if(r==="conta")alvo="conta";else if(r==="entrar")alvo="entrar";else if(r==="app")alvo="app";else if(r==="motorista")alvo="motorista";
 if(alvo==="app"&&!U()){setHash("entrar");return}
 if(alvo==="entrar"&&U()){setHash("app/painel");return}
 const chrome=alvo!=="app"&&alvo!=="motorista";
 site.hidden=alvo!=="site";vis(cs,alvo==="conta");vis(ls,alvo==="entrar");vis(aps,alvo==="app");vis(ms,alvo==="motorista");
 ["#topbar","#sitehd","#sitefoot"].forEach(s=>{const e=$(s);if(e)e.hidden=!chrome});
 atual=alvo;
 if(alvo==="site"){if(was!=="site"){const t=raw&&$("#"+CSS.escape(raw));if(t)setTimeout(()=>t.scrollIntoView(),30);else window.scrollTo(0,0)}}
 else if(alvo==="conta"){if(goPick!==undefined)aplicaGo();else if(was!=="conta")step(1);window.scrollTo(0,0)}
 else if(alvo==="entrar"){window.scrollTo(0,0);$("#lf").hidden=false;$("#rf").hidden=true}
 else if(alvo==="app"){renderApp(parts.slice(1))}
 else if(alvo==="motorista"){renderMotorista()}}
window.addEventListener("hashchange",route);
let goPick;
function aplicaGo(){const p=goPick;goPick=undefined;if(p&&PF[p])pick(p);else step(1)}
$$("[data-go]").forEach(a=>a.addEventListener("click",()=>{goPick=a.getAttribute("data-go")||"";if(atual==="conta")setTimeout(aplicaGo,0)}));

/* ---------- casca do painel ---------- */
function unread(){const u=U();return DB.notifs.filter(n=>n.org===S.org&&!n.lida.includes(u.id)).length}
function renderShell(view){const u=U(),o=O(),p=S.perfil;
 $("#who").innerHTML='<b>'+esc(u.nome.split(" ")[0])+'</b>'+esc(PERFIL[p])+' · '+esc(o.nome);
 const n=unread(),bn=$("#bn");bn.hidden=!n;bn.textContent=n>9?"9+":n;
 const psw=u.perfis.map(x=>'<button type="button" data-act="perfil" data-p="'+x+'" aria-pressed="'+(x===p)+'">'+esc(PERFIL[x])+'</button>').join("")+(u.perfis.some(x=>x==="a")?"":'<button type="button" class="add" data-act="addperfil">+ Perfil</button>');
 const link=(k,l)=>'<a href="#app/'+k+'" '+(k===view?'aria-current="page"':"")+'>'+esc(l)+badgeN(p,k)+'</a>';
 $("#asn").innerHTML='<div class="psw" role="group" aria-label="Trocar de perfil">'+psw+'</div><div class="mobps">'+u.perfis.map(x=>'<button type="button" data-act="perfil" data-p="'+x+'" aria-pressed="'+(x===p)+'">'+esc(PERFIL[x].split(" ")[0])+'</button>').join("")+'</div><h6>'+esc(PERFIL[p])+'</h6>'+(NAV[p]||[]).map(x=>link(x[0],x[1])).join("")+'<h6>Geral</h6>'+COMUM.map(x=>link(x[0],x[1])).join("")}
function badgeN(p,k){let c=0;const org=S.org;
 if(k==="notificacoes")c=unread();
 if(p==="t"&&k==="propostas")c=DB.props.filter(x=>x.tOrg===org&&x.status==="contraproposta").length;
 if(p==="c"&&k==="cargas")c=DB.props.filter(x=>x.status==="enviada"&&(byId(DB.cargas,x.cargaId)||{}).org===org).length;
 if(p==="l"&&k==="pedidos")c=DB.pedidos.filter(x=>x.lojOrg===org&&x.status==="solicitado").length;
 if(p==="a"&&k==="moderacao")c=DB.den.filter(x=>x.status==="aberta").length+DB.disp.filter(x=>x.status==="aberta").length;
 if(p==="a"&&k==="chamados")c=DB.chamados.filter(x=>x.status==="aberto").length;
 return c?'<span class="c">'+c+'</span>':""}
function renderApp(parts){const view=parts[0]||"painel",p=S.perfil;if(!O()||!U().orgs.includes(S.org)){S.org=U().orgs[0];putS()}
 const key=(p+"."+view),fn=VW[key]||VW["*."+view];
 const par=(PARENT[view]&&PARENT[view][p])||view;renderShell(par);
 let html;try{html=fn?fn(parts.slice(1)):page("Página não encontrada","",'<a class="btn b2 sm" href="#app/painel">Ir ao painel</a>',"")}catch(x){console.error(x);html=page("Algo deu errado","Não foi possível abrir esta tela.",'<a class="btn b2 sm" href="#app/painel">Ir ao painel</a>',"")}
 const av=$("#av");av.innerHTML=html;nov(av);if(renderApp.last!==view+parts[1]){window.scrollTo(0,0)}renderApp.last=view+parts[1];av.focus({preventScroll:true});save()}
function refresh(){route()}

/* ---------- eventos delegados ---------- */
function delegate(root){root.addEventListener("click",e=>{const el=e.target.closest("[data-act]");if(!el||el.disabled)return;const f=ACT[el.dataset.act];if(f){e.preventDefault();f(el,e)}});
 root.addEventListener("submit",e=>{const f=e.target.closest("form[data-form]");if(!f)return;e.preventDefault();const fn=FORM[f.dataset.form];if(fn)fn(f,e)});
 root.addEventListener("change",e=>{const el=e.target.closest("[data-chg]");if(el&&CHG[el.dataset.chg])CHG[el.dataset.chg](el,e)});
 root.addEventListener("input",e=>{const el=e.target.closest("[data-inp]");if(el&&CHG[el.dataset.inp])CHG[el.dataset.inp](el,e)})}
delegate($("#av"));delegate($("#md"));delegate($("#mt-box"));delegate($("#asn"));
$("#md").addEventListener("click",e=>{if(e.target===$("#md")||e.target.closest("[data-close]"))closeModal()});
$("#out").onclick=sair;$("#bell").onclick=()=>setHash("app/notificacoes");
ACT.perfil=el=>{S.perfil=el.dataset.p;if(S.perfil==="a"){S.org=U().orgs[0]}else{const alvo=U().orgs.map(id=>byId(DB.orgs,id)).find(o=>o&&o.perfilPadrao===S.perfil);if(alvo)S.org=alvo.id}putS();if(location.hash==="#app/painel")route();else setHash("app/painel")};
ACT.addperfil=()=>setHash("conta");
ACT.fechar=()=>closeModal();
