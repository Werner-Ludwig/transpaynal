from playwright.sync_api import sync_playwright
import os,pathlib
RAIZ=pathlib.Path(__file__).resolve().parent.parent
URL=(RAIZ/'transpaynal_site.html').as_uri()
SENHA=os.environ.get('TP_SENHA_TESTE','')
res=[];errs=[]
def ok(n,c,x=''):
    res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n+(' | '+str(x) if not c and x else ''))
with sync_playwright() as p:
    b=p.chromium.launch();page=b.new_page(viewport={'width':390,'height':844})
    page.on('pageerror',lambda e:errs.append(str(e)))
    page.goto(URL);page.wait_for_selector('#hb a')
    db=lambda:page.evaluate("JSON.parse(localStorage.getItem('tp_db_v2'))")
    def cad(perfil,nome,doc,mail,tel='75988887777'):
        page.evaluate("location.hash='conta'");page.wait_for_timeout(250)
        page.click(f'.pf[data-p={perfil}]');page.wait_for_selector('#f-nome')
        page.fill('#f-nome',nome);page.type('#f-doc',doc);page.fill('#f-tel',tel);page.fill('#f-mail',mail);page.fill('#f-pw','senha1234')
    page.evaluate("location.hash='conta'");page.wait_for_timeout(250);page.click('.pf[data-p=c]');page.wait_for_selector('#f-nome')
    ok('sem pergunta "Tipo de cadastro"','Tipo de cadastro' not in page.inner_text('#v2'))
    ok('sem radios de tipo',page.locator('input[name="o-tipo"]').count()==0)
    ok('dica inicial',('reconhece' in page.inner_text('#h-doc')))
    page.type('#f-doc','1234567');ok('dica parcial',page.inner_text('#h-doc').startswith('Digitando'),page.inner_text('#h-doc'))
    page.fill('#f-doc','');page.type('#f-doc','52998224725');ok('CPF reconhecido',('CPF reconhecido' in page.inner_text('#h-doc')),page.inner_text('#h-doc'))
    page.type('#f-doc','12');ok('12 dígitos = digitando CNPJ',page.inner_text('#h-doc').startswith('Digitando'),page.inner_text('#h-doc'))
    page.fill('#f-doc','');page.type('#f-doc','11222333000181');ok('CNPJ reconhecido',('CNPJ reconhecido' in page.inner_text('#h-doc')),page.inner_text('#h-doc'))
    # ordem dos botões no passo 2
    bx=lambda sel:page.locator(sel).bounding_box()
    v=bx('#vb');f=bx('#fm button[type=submit]');ok('passo 2: Voltar à esquerda, Finalizar à direita',v['x']<f['x'],(v,f))
    # cadastro PJ contratante completo
    page.fill('#f-nome','Cacau Bahia Ltda');page.fill('#f-tel','75988887777');page.fill('#f-mail','pj@teste.com');page.fill('#f-pw','senha1234');page.check('#ac',force=True) if False else page.evaluate("document.querySelector('#ac').checked=true")
    page.click('#fm button[type=submit]');page.wait_for_selector('#t3:visible',timeout=8000) if False else page.wait_for_timeout(1500)
    u=next((u for u in db()['users'] if u['mail']=='pj@teste.com'),None)
    ok('PJ: usuário criado com CNPJ',u and len(''.join(c for c in u['doc'] if c.isdigit()))==14,u and u['doc'])
    org=next(o for o in db()['orgs'] if o['id']==u['orgs'][0]) if u else {}
    ok('PJ: tipo da organização = CNPJ',org.get('tipo')=='Pessoa jurídica (CNPJ)',org.get('tipo'))
    ok('passo 3: Voltar ao site à esquerda, painel à direita',bx('#v3 a.btn')['x']<bx('#gp')['x'] and abs(bx('#v3 a.btn')['y']-bx('#gp')['y'])<20,(bx('#v3 a.btn'),bx('#gp')))
    # perfil transportador com CPF
    page.evaluate("document.querySelector('#out')&&0")
    page.evaluate("localStorage.removeItem('tp_sess_v2');sessionStorage.clear()");page.reload();page.wait_for_selector('#hb a')
    cad('t','Joao Autonomo','52998224725','tac@teste.com');page.evaluate("document.querySelector('#ac').checked=true");page.click('#fm button[type=submit]');page.wait_for_timeout(1500)
    u=next((u for u in db()['users'] if u['mail']=='tac@teste.com'),None);org=next(o for o in db()['orgs'] if o['id']==u['orgs'][0])
    ok('transportador CPF: tipo Autônomo',org.get('tipo')=='Autônomo (CPF)' and org['t']['tipo']=='Autônomo (CPF)',(org.get('tipo'),org.get('t',{}).get('tipo')))
    # adicionar perfil: sem campo doc e sem tipo
    page.click('#mp');page.wait_for_timeout(300)
    page.click('.pf[data-p=l]');page.wait_for_timeout(300)
    ok('adicionar perfil: sem pergunta de tipo',page.locator('input[name="o-tipo"]').count()==0 and page.locator('#f-doc').count()==0)
    # login: recuperação
    page.evaluate("localStorage.removeItem('tp_sess_v2');sessionStorage.clear()");page.reload();page.wait_for_selector('#hb a')
    # painel: voltar à esquerda
    page.evaluate("location.hash='entrar'");page.fill('#l-mail','admin@admin.com');page.fill('#l-pw',SENHA);page.click('#lf button[type=submit]');page.wait_for_timeout(800)
    page.evaluate("location.hash='app/carga/a1'");page.wait_for_timeout(400)
    vb=page.locator('#av .bk a');ok('detalhe da carga: Voltar na área esquerda',vb.count()==1 and vb.bounding_box()['x']<40,vb.count() and vb.bounding_box())
    page.evaluate("location.hash='app/publicar'");page.wait_for_timeout(300)
    can=page.locator('form[data-form=publicar] .row-btns a');sub=page.locator('form[data-form=publicar] button[type=submit]')
    ok('publicar: Cancelar à esquerda, Publicar à direita',can.bounding_box()['x']<sub.bounding_box()['x'])
    page.screenshot(path=str(RAIZ/'testes')+'/shots/nav_pub_390.png')
    page.evaluate("location.hash='app/carga/a1'");page.wait_for_timeout(300);page.screenshot(path=str(RAIZ/'testes')+'/shots/nav_det_390.png',clip={'x':0,'y':0,'width':390,'height':420})

    ok('sem erros de JS',not errs,errs[:3]);print(sum(res),'/',len(res));b.close()
