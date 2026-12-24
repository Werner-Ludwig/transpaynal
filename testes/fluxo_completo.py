import sys,datetime,json,traceback
from playwright.sync_api import sync_playwright
import os,pathlib
RAIZ=pathlib.Path(__file__).resolve().parent.parent
URL=(RAIZ/'transpaynal_site.html').as_uri()
SENHA=os.environ.get('TP_SENHA_TESTE','')
OUT=str(RAIZ/'testes'/'shots')+'/'
os.makedirs(OUT,exist_ok=True)
import os;os.makedirs(OUT,exist_ok=True)
errs=[];res=[]
def ok(n,c,extra=''):
    res.append((n,bool(c)));print(('PASS ' if c else 'FAIL ')+n+(' | '+str(extra) if extra and not c else ''))
amanha=(datetime.date.today()+datetime.timedelta(days=3)).isoformat()
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':1440,'height':900})
    page=ctx.new_page()
    page.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    page.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
    page.goto(URL);page.wait_for_selector('#hb a')
    def go(h):page.evaluate("h=>{location.hash=h}",h);page.wait_for_timeout(250)
    def logout():page.click('#out');page.wait_for_selector('#site:not([hidden])')
    def demo(k):
        go('entrar');page.click(f'[data-demo={k}]');page.wait_for_selector('#app .ph');page.wait_for_timeout(150)
    def txt():return page.inner_text('#av')
    def has(x):return x.lower() in txt().lower()
    def hasm(x):return x.lower() in page.inner_text('#mt-box').lower()
    def ev(js,a=None):return page.evaluate(js,a) if a is not None else page.evaluate(js)
    ok('site: um só botão Entrar no topo',page.locator('#hb a').count()==1 and page.inner_text('#hb a').strip().lower()=='entrar')
    ok('site: sem estatísticas do setor',not any(w in page.content() for w in ['816,8','319,3','64,85']))
    # tracker TP-DEMO
    ok('rastreio TP-DEMO usa viagem salva',page.inner_text('#qr').find('Em trânsito')>=0,page.inner_text('#qr'))
    page.fill('#qc','XXX');page.press('#qc','Enter');ok('rastreio código inválido',page.inner_text('#qr').find('Nenhuma viagem')>=0)
    # cadastro
    page.click('#hb a');page.wait_for_selector('#entrar',state='visible');page.click('#entrar a[href="#conta"]');page.wait_for_selector('#conta',state='visible');page.click('.pf[data-p=c]')
    page.fill('#f-nome','Teste Contratante');page.fill('#f-doc','52998224725');page.fill('#f-tel','75988887777');page.fill('#f-mail','novo@teste.com');page.fill('#f-pw','Senha@1234')
    page.click('#fm button[type=submit]');ok('cadastro exige aceite',page.inner_text('#e-ac').strip()!='')
    page.check('#ac');page.click('#fm button[type=submit]');page.wait_for_selector('#v3:not([hidden])');ok('cadastro: conta criada',('Conta criada' in page.inner_text('#t3')))
    page.click('#gp');page.wait_for_selector('#app .ph');ok('cadastro → painel do contratante',has('Painel do contratante'))
    logout()
    go('entrar');page.fill('#l-mail','novo@teste.com');page.fill('#l-pw','errada123');page.click('#lf button[type=submit]');page.wait_for_timeout(500)
    ok('login com senha errada recusado',page.inner_text('#e-lform').find('incorretos')>=0)
    page.fill('#l-pw','Senha@1234');page.click('#lf button[type=submit]');page.wait_for_selector('#app .ph');ok('login com senha certa',has('Painel do contratante'))
    ev("(()=>{const d=JSON.parse(localStorage.getItem('tp_db_v2'));return d.users.find(u=>u.mail==='novo@teste.com').hash})()")
    h=ev("JSON.parse(localStorage.getItem('tp_db_v2')).users.find(u=>u.mail==='novo@teste.com').hash")
    ok('senha guardada só como hash',h and 'Senha@1234' not in h and h[0] in 'pf')
    logout()
    # recuperação
    go('entrar');page.click('#l-forgot');page.fill('#r-mail','novo@teste.com');page.fill('#r-doc','52998224725');page.fill('#r-pw','Nova@12345');page.click('#rf button[type=submit]');page.wait_for_timeout(600)
    page.fill('#l-pw','Nova@12345');page.click('#lf button[type=submit]');page.wait_for_selector('#app .ph');ok('recuperação de senha + login',True);logout()
    # ---- contratante publica carga
    demo('contratante');go('app/publicar');page.wait_for_selector('#p-or')
    page.fill('#p-or','Valença, BA');page.fill('#p-de','Feira de Santana, BA')
    ok('km calculado',int(page.input_value('#p-km') or 0)>50,page.input_value('#p-km'))
    ok('valor de referência exibido','R$' in page.inner_text('#pubref'))
    page.fill('#p-ps','2');page.select_option('#p-vc','3/4');page.fill('#p-dt',amanha)
    page.click('form[data-form=publicar] button[type=submit]');page.wait_for_url('**#app/carga/*');cid=page.url.split('#app/carga/')[1].split('/')[0];ok('carga publicada',bool(cid),cid)
    logout()
    # ---- transportador propõe
    demo('transportador');ok('painel do transportador',has('Painel do transportador'))
    go('app/cargas');ok('carga aparece para o transportador',(has('Valença')))
    go('app/carga/'+cid);page.click('[data-act=propor]');page.wait_for_selector('#pp-val');page.fill('#pp-val','1000');page.click('#md button[type=submit]');page.wait_for_function("location.hash==='#app/propostas'");page.wait_for_timeout(200);ok('proposta enviada',has('1.000'))
    logout()
    # ---- contratante aceita e assina
    demo('contratante');go(f'app/carga/{cid}/propostas');ok('proposta visível ao contratante',has('1.000'))
    page.click('[data-act=propAceitar]');page.wait_for_selector('[data-act=assinar]');page.click('[data-act=assinar]');page.wait_for_timeout(300);ok('contratante assinou',has('Assinado em'))
    logout()
    demo('transportador');go('app/propostas');page.click('a:has-text("Contrato e pagamento")');page.wait_for_selector('[data-act=assinar]');page.click('[data-act=assinar]');page.wait_for_timeout(300);ok('transportador assinou',txt().lower().count('assinado em')==2)
    logout()
    # ---- pagamento
    demo('contratante');go(f'app/carga/{cid}/contrato');page.select_option('select[name=modal]','duas');page.click('form[data-form=modal] button[type=submit]');page.wait_for_selector('[data-act=pagar]')
    page.click('[data-act=pagar]');page.click('[data-act=payfail]');page.wait_for_timeout(300);ok('falha de pagamento simulada',has('Falhou'))
    page.click('[data-act=pagar]');page.click('[data-act=payok]');page.wait_for_timeout(300)
    vid=ev(f"(()=>{{const v=JSON.parse(localStorage.getItem('tp_db_v2')).viagens.find(v=>v.cargaId==='{cid}');return v&&v.id}})()");ok('viagem criada após pagamento',bool(vid),vid)
    pin=ev(f"JSON.parse(localStorage.getItem('tp_db_v2')).viagens.find(v=>v.id==='{vid}').pin")
    go('app/viagem/'+vid);ok('contratante vê o PIN',pin in txt())
    logout()
    # ---- viagem pelo transportador
    demo('transportador');go(f'app/viagem/{vid}');page.select_option('#vs-s','Carga coletada');page.click('form[data-form=vstatus] button[type=submit]');page.wait_for_timeout(250)
    ok('coleta exige comprovante',ev(f"JSON.parse(localStorage.getItem('tp_db_v2')).viagens.find(v=>v.id==='{vid}').status")=='Viagem criada')
    go(f'app/viagem/{vid}/ocorrencias');page.fill('#vc-v','9999');page.click('form[data-form=vcomp] button[type=submit]');page.wait_for_timeout(200);ok('PIN errado recusado','PIN incorreto' in page.inner_text('#e-vc'))
    page.fill('#vc-v',pin);page.click('form[data-form=vcomp] button[type=submit]');page.wait_for_timeout(250)
    for st in ['Carga coletada','Em trânsito']:
        go(f'app/viagem/{vid}');page.select_option('#vs-s',st);page.click('form[data-form=vstatus] button[type=submit]');page.wait_for_timeout(250)
    # offline simulado
    go(f'app/viagem/{vid}');page.check('[data-chg=offsim]');page.wait_for_timeout(200);page.select_option('#vs-s','Chegada ao destino');page.click('form[data-form=vstatus] button[type=submit]');page.wait_for_timeout(250)
    ok('offline: aguardando sincronização',has('aguardando sincronização'))
    page.click('[data-act=sync]');page.wait_for_timeout(200);ok('offline: segue pendente sem conexão',has('aguardando sincronização'))
    page.uncheck('[data-chg=offsim]');page.wait_for_timeout(300);ok('offline: sincronizou ao voltar','aguardando sincronização' not in txt())
    go(f'app/viagem/{vid}/ocorrencias');page.select_option('input[name=etapa][value=entrega]','entrega') if False else page.check('input[name=etapa][value=entrega]',force=True);page.fill('#vc-v',pin);page.click('form[data-form=vcomp] button[type=submit]');page.wait_for_timeout(250)
    go(f'app/viagem/{vid}');page.select_option('#vs-s','Entrega concluída');page.click('form[data-form=vstatus] button[type=submit]');page.wait_for_timeout(250)
    ok('entrega concluída',ev(f"JSON.parse(localStorage.getItem('tp_db_v2')).viagens.find(v=>v.id==='{vid}').status")=='Entrega concluída')
    # motorista/despesas
    go(f'app/viagem/{vid}/motorista');page.fill('#vm-n','Pedro Motorista');page.fill('#vm-c','52998224725');page.fill('#vm-t','75977776666');page.click('form[data-form=vmot] button[type=submit]');page.wait_for_timeout(250)
    ok('motorista salvo','Pedro' in page.input_value('#vm-n'))
    go(f'app/viagem/{vid}/despesas');page.fill('#va-v','300');page.click('form[data-form=vadi] button[type=submit]');page.wait_for_timeout(200)
    cod=ev(f"JSON.parse(localStorage.getItem('tp_db_v2')).viagens.find(v=>v.id==='{vid}').codigo")
    logout()
    # ---- motorista
    go('motorista');page.fill('#ml-c',cod);page.fill('#ml-f','000.000.000-00');page.fill('#ml-t','(75) 97777-6666');page.click('#mt-box form button[type=submit]');page.wait_for_timeout(250)
    ok('motorista: dados errados recusados','não conferem' in page.inner_text('#e-ml'))
    page.fill('#ml-f','529.982.247-25');page.click('#mt-box form button[type=submit]');page.wait_for_selector('#mo-c')
    code=page.inner_text('#mt-box .note b:last-child').strip();page.fill('#mo-c','000000');page.click('#mt-box form button[type=submit]');page.wait_for_timeout(200);ok('motorista: OTP errado recusado','incorreto' in page.inner_text('#e-mo'))
    page.fill('#mo-c',code);page.click('#mt-box form button[type=submit]');page.wait_for_selector('#md-v');ok('motorista: entrou',hasm('Olá, Pedro'))
    page.select_option('#md-c','Pedágio');page.fill('#md-v','25.5');page.click('form[data-form=mdesp] button[type=submit]');page.wait_for_timeout(250);ok('despesa lançada',hasm('Aguardando aprovação'))
    page.click('[data-act=mTab][data-t=adi]');page.click('[data-act=mConfirma]');page.wait_for_timeout(200);ok('adiantamento confirmado',hasm('Recebimento confirmado'))
    page.click('[data-act=mSair]');page.wait_for_selector('#site:not([hidden])')
    demo('transportador');go(f'app/viagem/{vid}/despesas');page.click('[data-act=dRejeita]');page.fill('#dr-j','Falta comprovante legível.');page.click('#md button[type=submit]');page.wait_for_timeout(250);ok('despesa rejeitada com justificativa',has('Rejeitada: Falta'))
    logout();go('motorista');page.fill('#ml-c',cod);page.fill('#ml-f','529.982.247-25');page.fill('#ml-t','(75) 97777-6666');page.click('#mt-box form button[type=submit]');page.wait_for_selector('#mo-c');code=page.inner_text('#mt-box .note b:last-child').strip();page.fill('#mo-c',code);page.click('#mt-box form button[type=submit]');page.wait_for_selector('#md-v')
    page.click('[data-act=mCorrige]');page.fill('#mc-v','25');page.click('#md button[type=submit]');page.wait_for_timeout(250);ok('despesa corrigida e reenviada',hasm('Aguardando aprovação'))
    page.click('[data-act=mSair]')
    demo('transportador');go(f'app/viagem/{vid}/despesas');page.click('[data-act=dAprova]');page.wait_for_timeout(250);ok('despesa aprovada',has('Aprovada'));logout()
    # ---- contratante paga parcela 2, recebe, avalia
    demo('contratante');go(f'app/carga/{cid}/contrato');page.click('[data-act=pagar]');page.click('[data-act=payok]');page.wait_for_timeout(250)
    go('app/viagem/'+vid);page.click('[data-act=receber]');page.wait_for_timeout(300)
    ok('viagem encerrada + repasse liberado',ev(f"(()=>{{const d=JSON.parse(localStorage.getItem('tp_db_v2'));return d.viagens.find(v=>v.id==='{vid}').status==='Viagem encerrada'&&!!d.contratos.find(k=>k.cargaId==='{cid}').repassado}})()"))
    go(f'app/carga/{cid}/avaliacao');page.check('.rate input[value="5"]',force=True);page.click('form[data-form=avaliar] button[type=submit]');page.wait_for_timeout(250);ok('avaliação enviada',has('Você avaliou'))
    for v in ['painel','cargas','viagens','pagamentos','avaliacoes','mercado','mensagens','notificacoes','ajuda','conta']:
        go('app/'+v);ok('contratante: tela '+v,'Algo deu errado' not in txt() and 'Página não encontrada' not in txt() and len(txt())>40)
    # disputa
    logout()
    # ---- lojista
    demo('lojista');
    for v in ['painel','produtos','pedidos','logistica','financeiro','reputacao','mercado']:
        go('app/'+v);ok('lojista: tela '+v,'Algo deu errado' not in txt() and 'Página não encontrada' not in txt() and len(txt())>40)
    go('app/produtos');page.click('[data-act=pEdit][data-id=""]');page.wait_for_selector('#pr-n');page.fill('#pr-n','Cravo premium teste');page.fill('#pr-p','80');page.fill('#pr-m','5');page.fill('#pr-e','100');page.fill('#pr-ci','Valença, BA');page.click('#md button[type=submit]');page.wait_for_timeout(250);ok('anúncio criado',has('Cravo premium teste'))
    logout()
    demo('contratante');go('app/mercado');page.fill('#mk-q','premium');page.click('form[data-form=mfiltro] button[type=submit]');page.wait_for_timeout(200);page.click('a.pc');page.wait_for_selector('#pe-q');page.fill('#pe-q','10');page.fill('#pe-d','Feira de Santana, BA');page.click('form[data-form=pedir] button[type=submit]');page.wait_for_timeout(300);ok('pedido enviado',has('Aguardando o vendedor'))
    logout()
    demo('lojista');go('app/pedidos');page.click('[data-act=pAceita]');page.wait_for_timeout(200);page.click('[data-act=pFrete]');page.fill('#pf-p','1');page.fill('#pf-t',amanha);page.click('#md button[type=submit]');page.wait_for_url('**#app/carga/*');ok('frete gerado do pedido',has('Feira de Santana'))
    logout()
    # ---- admin
    demo('admin')
    for v in ['painel','comissoes','operacoes','moderacao','chamados','usuarios','auditoria']:
        go('app/'+v);ok('admin: tela '+v,'Algo deu errado' not in txt() and 'Página não encontrada' not in txt() and len(txt())>40)
    go('app/comissoes');page.fill('#cf-c','7');page.click('form[data-form=cfg] button[type=submit]');page.wait_for_timeout(200);ok('comissão alterada',ev("JSON.parse(localStorage.getItem('tp_db_v2')).cfg.comC")==7)
    logout()
    # ---- isolamento
    demo('transportador');go('app/carga/c5');ok('transportador vê carga aberta de outra org',has('Farinha') or has('Recife'))
    logout();demo('lojista');go('app/contrato/k1');ok('isolamento: contrato de outra org negado',has('Sem acesso'))
    go('app/carga/c1');ok('isolamento: carga de outra org negada',has('Sem acesso'))
    go('app/viagem/vg1');ok('isolamento: viagem de outra org negada',has('Sem acesso'))
    ok('sem erros de JS',not errs,errs[:4])
    print('RESULTADO',sum(1 for _,c in res if c),'/',len(res));print('ERROS:',errs[:6])
    b.close()
