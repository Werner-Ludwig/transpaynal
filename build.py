import os
B=os.path.dirname(os.path.abspath(__file__))+os.sep
h=open(B+'src/base.html',encoding='utf-8').read()
def rep(old,new,cnt=1):
    global h
    assert h.count(old)==cnt,(old[:70],h.count(old))
    h=h.replace(old,new)

# 1) ids do site
rep('<div class="top">','<div class="top" id="topbar">')
rep('<header><div class="c nv">','<header id="sitehd"><div class="c nv">')
rep('<footer><div class="c">','<footer id="sitefoot"><div class="c">')
rep('<div class="nb"><a class="btn b1" href="#conta" data-go="">Criar conta</a>','<div class="nb"><span id="hb"></span>')
rep('<li><a href="#recursos">Recursos</a></li><li><a href="#mercado">Marketplace</a></li><li><a href="#duvidas">Dúvidas</a></li></ul>','<li><a href="#recursos">Recursos</a></li><li><a href="#mercado">Marketplace</a></li><li><a href="#duvidas">Dúvidas</a></li></ul>')

# 2) cadastro: textos
rep('<div id="v1"><h2>Como você quer atuar?</h2>','<div id="v1"><h2>Como você quer atuar?</h2><p class="mu" style="margin-top:-6px">Já tem conta? <a href="#entrar" style="color:var(--crim);font-weight:600">Entrar</a></p>')
rep('Entendo que este é um protótipo acadêmico e que não devo usar dados reais. Sua senha não é guardada.','Entendo que este é um protótipo acadêmico: os dados ficam salvos só neste navegador, a senha é guardada apenas como código criptografado (hash) e não devo usar dados reais. Concordo com o tratamento dos dados informados para o funcionamento da demonstração (LGPD).')
rep('<p><button class="btn b2" id="mp">Adicionar outro perfil</button> <a class="btn b4" href="#inicio">Voltar ao site</a></p>','<p><button class="btn b2" id="mp" type="button">Adicionar outro perfil</button></p><div class="row-btns rb-nav"><a class="btn b4" href="#inicio">Voltar ao site</a><button class="btn b1" id="gp" type="button">Ir para meu painel</button></div>')

# 3) seções novas
EYE='<button type="button" class="eye" aria-pressed="false" aria-label="Mostrar senha">Mostrar</button>'
LOGO='<svg viewBox="0 0 3050 670" role="img" aria-label="TransPaynal"><use href="#logo" width="3050" height="670"/></svg>'
novas='''
<section id="entrar"><div class="au"><div>
<h1>Entrar</h1><p class="mu">Acesse o painel do seu perfil: contratante, transportador ou lojista / indústria.</p>
<form class="fm" id="lf" novalidate>
<div class="fl"><label for="l-mail">E-mail</label><input id="l-mail" type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" aria-describedby="e-lmail"></div><div class="er" id="e-lmail" aria-live="polite"></div>
<div class="fl" style="margin-top:12px"><label for="l-pw">Senha</label><div class="pwr"><input id="l-pw" type="password" autocomplete="current-password" aria-describedby="e-lpw">'''+EYE+'''</div></div><div class="er" id="e-lpw" aria-live="polite"></div>
<label class="chk" style="margin-top:12px"><input type="checkbox" id="l-keep"><span>Manter conectado neste aparelho</span></label>
<div class="er" id="e-lform" role="alert" aria-live="assertive"></div>
<div class="row-btns"><button class="btn b1" type="submit">Entrar</button><button type="button" class="lnk" id="l-forgot">Esqueci minha senha</button></div>
</form>
<form class="fm" id="rf" hidden novalidate><h2 style="font-size:1.25rem;margin-top:0">Redefinir senha</h2><p class="mu" style="font-size:.88rem">Neste protótipo, a recuperação confere o e-mail e o CPF/CNPJ cadastrados neste navegador. Em um produto real, o link seria enviado por e-mail.</p>
<div class="fl"><label for="r-mail">E-mail</label><input id="r-mail" type="email" autocomplete="username" inputmode="email" autocapitalize="none"></div>
<div class="fl" style="margin-top:12px"><label for="r-doc">CPF ou CNPJ</label><input id="r-doc" inputmode="numeric" maxlength="18" autocomplete="off"></div>
<div class="fl" style="margin-top:12px"><label for="r-pw">Nova senha (mín. 8 caracteres)</label><div class="pwr"><input id="r-pw" type="password" autocomplete="new-password">'''+EYE+'''</div></div>
<div class="er" id="e-rform" role="alert"></div><div class="row-btns"><button class="btn b4" type="button" id="r-back">Voltar</button><button class="btn b1" type="submit">Redefinir senha</button></div></form>
<div class="bx" style="margin-top:20px"><h3 style="margin:0 0 6px">Ainda não tem conta?</h3><p class="mu" style="margin:0 0 14px;font-size:.9rem">Crie em poucos passos e escolha seu perfil: contratante, transportador ou lojista / indústria.</p><a class="btn b2" href="#conta">Criar minha conta</a></div></div>
<aside class="side"><h2>Contas de demonstração</h2><p>Entre com um clique para ver cada perfil já com dados de exemplo. Senha de todas: <b>Demo@1234</b>.</p>
<div class="demo"><button type="button" data-demo="contratante">Contratante <small>cargas, propostas, pagamento</small></button><button type="button" data-demo="transportador">Transportador <small>veículos, viagem, despesas</small></button><button type="button" data-demo="lojista">Lojista / indústria <small>catálogo, pedidos, frete</small></button><button type="button" data-demo="admin">Administração <small>regras, denúncias, auditoria</small></button></div>
<p style="margin-top:18px;font-size:.82rem">Protótipo acadêmico: os dados ficam só neste navegador. Não use dados reais.</p></aside></div></section>

<section id="motorista"><div class="ah"><div class="in"><a class="lg" href="#inicio" aria-label="TransPaynal, página inicial">'''+LOGO+'''</a><span class="sp"></span><span class="who">Acesso do motorista</span></div></div><div class="au" style="grid-template-columns:minmax(0,700px);justify-content:center"><div id="mt-box"></div></div></section>

<div id="app"><div class="ah"><div class="in"><a class="lg" href="#app/painel" aria-label="TransPaynal, painel">'''+LOGO+'''</a><span class="sp"></span><div class="who" id="who"></div>
<button type="button" class="ib" id="bell" aria-label="Notificações"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/></svg><span class="n" id="bn" hidden></span></button>
<button type="button" class="ib" id="out" aria-label="Sair da conta"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg><span>Sair</span></button></div></div>
<div class="ab"><nav class="sn" id="asn" aria-label="Menu do painel"></nav><main class="av" id="av" tabindex="-1"></main></div></div>

<dialog id="md" aria-labelledby="mdt"><div class="mh"><h3 id="mdt"></h3><button type="button" class="ib" data-close aria-label="Fechar" style="color:var(--fg);border-color:var(--br)">✕</button></div><div class="mb2" id="mdb"></div></dialog>
<div class="toast" id="ts" role="status" aria-live="polite"></div>
'''
i=novas.index('<section id="motorista">')
rep('<footer id="sitefoot">',novas[:i]+'<footer id="sitefoot">')
rep('</footer>\n','</footer>\n'+novas[i:])

# 4) script antigo: tirar cadastro, rotas e rastreio de exemplo
i=h.index('/* ===== criação de conta ===== */'); j=h.index('window.addEventListener("hashchange",route);route();')
h=h[:i]+h[j+len('window.addEventListener("hashchange",route);route();'):]
a=h.index('/* acompanhar viagem */'); b=h.index('/* carrossel da jornada */')
h=h[:a]+h[b:]

# 5) CSS
css=open(B+'src/app.css',encoding='utf-8').read()
extra='''
[hidden]{display:none!important}
.nb #hb{display:contents}
.mb2{padding:18px 20px 22px}
#mn-ent{display:none}
.nv ul a{white-space:nowrap}
.nv ul{gap:clamp(12px,1.5vw,24px)}
@media (max-width:1240px) and (min-width:961px){.nb .hide{display:none}#mn-ent{display:block}.nv ul a{font-size:.84rem}}
@media (max-width:1040px) and (min-width:961px){.nv ul{gap:10px}.nv ul a{font-size:.78rem}.nv{gap:8px}.nv .lg svg{height:34px}.nb .btn{padding:8px 10px}}
@media (max-width:960px){#mn-ent{display:block}.nb .hide{display:none}}
'''
rep('</style>',css+extra+'</style>')

# 6) JS novo
mods=['core','dom','auth','c','t','l','a','common','m']
js=''.join(open(B+'src/%s.js'%m,encoding='utf-8').read()+'\n' for m in mods)
js=js.replace('"use strict";','',1)
site_js='''
/* ---------- site: acompanhar viagem (usa as viagens salvas neste navegador) ---------- */
function trk(c){c=(c||"").trim().toUpperCase();const box=$("#qr"),v=c&&DB.viagens.find(x=>x.codigo===c),ok=v&&v.link&&v.link.ativo&&(!v.link.exp||v.link.exp>=hoje());
 if(!ok){box.innerHTML='<div class="rh"><span class="cc">'+esc(c||"SEM CÓDIGO")+'</span></div><p class="nf">Nenhuma viagem encontrada com esse código, ou o acompanhamento não está liberado pelo transportador. Para testar, use <b>TP-DEMO</b>.</p>';return}
 const k=v.link.campos||{},ca=cargaDe(v.cargaId),i=Math.max(0,FRETE_ST.indexOf(v.status)),pct=v.status==="Viagem encerrada"?100:v.status==="Viagem cancelada"?0:Math.round(Math.min(i,12)/12*100),pt=posTxt(v),ev=k.eventos?v.eventos.slice(-3):[],fim=v.status==="Viagem encerrada";
 box.innerHTML='<div class="rh"><span class="bd">'+esc(v.status)+'</span><span class="cc">'+esc(v.codigo)+'</span></div><div class="rr2"><span>'+esc(ca.origem)+'</span><span class="ln"><i style="width:'+pct+'%"></i></span><span>'+esc(ca.destino)+'</span></div><ol class="st3">'+ev.map((e,j)=>'<li class="'+(j<ev.length-1||fim?"dn":"")+'"><span></span>'+esc(e.status)+' · '+dt(e.ts)+'</li>').join("")+(k.pos?'<li><span></span>'+esc(pt.t)+'</li>':"")+(k.eta?'<li><span></span>Previsão de chegada: '+dd(v.eta)+'</li>':"")+'</ol>'+(v.demo?'<p class="fy">Viagem de demonstração; dados fictícios.</p>':'<p class="fy">Só aparecem os dados que o transportador liberou. Valores e documentos nunca são exibidos.</p>')}
initDB().then(()=>{$("#qf").onsubmit=e=>{e.preventDefault();trk($("#qc").value)};trk($("#qc").value||"TP-DEMO");updateSiteHeader();route()}).catch(e=>{console.error(e)});
'''
rep('</script>','</script>\n<script>\n'+js+site_js+'</script>')
open(B+'transpaynal_site.html','w',encoding='utf-8').write(h)
os.makedirs(B+'site',exist_ok=True)
open(B+'site/index.html','w',encoding='utf-8').write(h)  # pasta publicada na internet
print(len(h))
