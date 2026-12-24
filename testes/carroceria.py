from playwright.sync_api import sync_playwright
import datetime
import os,pathlib
RAIZ=pathlib.Path(__file__).resolve().parent.parent
URL=(RAIZ/'transpaynal_site.html').as_uri()
SENHA=os.environ.get('TP_SENHA_TESTE','')
amanha=(datetime.date.today()+datetime.timedelta(days=3)).isoformat()
res=[];errs=[]
def ok(n,c,x=''):
    res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n+(' | '+str(x) if not c and x else ''))
with sync_playwright() as p:
    b=p.chromium.launch();page=b.new_page(viewport={'width':1440,'height':900})
    page.on('pageerror',lambda e:errs.append(str(e)))
    page.goto(URL);page.wait_for_selector('#hb a')
    def go(h):page.evaluate("h=>{location.hash=h}",h);page.wait_for_timeout(300)
    def txt():return page.inner_text('#av')
    def has(x):return x.lower() in txt().lower()
    def login(m,pw):
        go('entrar');page.fill('#l-mail',m);page.fill('#l-pw',pw);page.click('#lf button[type=submit]');page.wait_for_timeout(700)
    def troca(p_):page.click(f'[data-act=perfil][data-p={p_}]');page.wait_for_timeout(300)
    db=lambda:page.evaluate("JSON.parse(localStorage.getItem('tp_db_v2'))")
    login('admin@admin.com',SENHA)
    d=db()
    ok('migração: c19 e c20 criadas',any(c['id']=='c19' for c in d['cargas']) and any(c['id']=='c20' for c in d['cargas']))
    ok('migração: carroceria em c2 (Refrigerada)','Refrigerada' in next(c for c in d['cargas'] if c['id']=='c2').get('carrs',[]))
    o=next(o for o in d['orgs'] if o['id']=='o_adm_t');ok('veículos va4/va5 na org de teste',{'va4','va5'}<={v['id'] for v in o['t']['veiculos']})
    # contratante: publicar carga refrigerada
    troca('c');go('app/publicar')
    page.wait_for_selector('#p-tp')
    page.select_option('#p-tp','Carga refrigerada');page.wait_for_timeout(200)
    ok('sugestão: tipo refrigerada marca Refrigerada',page.is_checked('input[name=carr][value="Refrigerada"]') and not page.is_checked('input[name=carr][value="Tanque"]'))
    f=page.locator('form[data-form=publicar]')
    ref_txt=page.inner_text('#pubref');print('ref:',ref_txt[:120])
    ok('campos carroceria: 10 opções',page.locator('input[name=carr]').count()==10)
    page.select_option('#p-tp','Granel líquido');page.wait_for_timeout(200)
    ok('sugestão: granel líquido marca Tanque',page.is_checked('input[name=carr][value="Tanque"]') and not page.is_checked('input[name=carr][value="Refrigerada"]'))
    # fluxo de publicar: preenche campos conhecidos
    F='form[data-form=publicar] '
    # valor de referência com fator de carroceria
    page.fill(F+'[name=origem]','Feira de Santana, BA');page.fill(F+'[name=destino]','Salvador, BA');page.dispatch_event(F+'[name=destino]','change');page.wait_for_timeout(300)
    page.select_option(F+'[name=veiculo]','Toco');page.select_option('#p-tp','Carga refrigerada');page.wait_for_timeout(300)
    r1=page.inner_text('#pubref');print(r1[:200])
    ok('referência cita carroceria Refrigerada','Refrigerada' in r1,r1[:150])
    import re
    def val(t):
        m=re.search(r'R\$\s*([\d\.]+)',t);return int(m.group(1).replace('.','')) if m else None
    v_ref=val(r1)
    page.click(F+'label.chk:has(input[value="Refrigerada"])');page.click(F+'label.chk:has(input[value="Baú"])');page.wait_for_timeout(300)
    v_bau=val(page.inner_text('#pubref'))
    ok('refrigerada custa mais que baú (ilustrativo)',v_ref and v_bau and v_ref>v_bau,(v_ref,v_bau))
    page.click(F+'label.chk:has(input[value="Baú"])');page.click(F+'label.chk:has(input[value="Refrigerada"])')
    page.fill(F+'[name=peso]','4');page.fill(F+'[name=data]',amanha);page.fill(F+'[name=vp]','1500')
    page.click(F+'button[type=submit]');page.wait_for_function("location.hash.startsWith('#app/carga/')")
    ok('carga publicada mostra carroceria Refrigerada',has('Carroceria') and has('Refrigerada'))
    cid=page.evaluate("location.hash.split('/')[2]")
    cg=next(c for c in db()['cargas'] if c['id']==cid);ok('carga salva com carrs',cg.get('carrs')==['Refrigerada'],cg.get('carrs'))
    # transportador: carga c19 (tanque) -> só veículo va5 compatível
    troca('t');go('app/carga/c19')
    page.click('[data-act=propor]');page.wait_for_selector('#pp-val')
    opts=page.evaluate("[...document.querySelectorAll('#md select option')].map(o=>o.textContent)")
    print(opts)
    ok('c19 (tanque): só veículo Tanque oferecido',len(opts)>=1 and all('TST5E55' in o or 'Tanque' in o for o in opts),opts)
    page.keyboard.press('Escape');page.wait_for_timeout(200)
    page.evaluate("document.querySelector('#md').close&&document.querySelector('#md').close()")
    # c20 refrigerada -> va4 apenas
    go('app/carga/c20');page.click('[data-act=propor]');page.wait_for_selector('#pp-val')
    opts=page.evaluate("[...document.querySelectorAll('#md select option')].map(o=>o.textContent)")
    ok('c20 (refrigerada): só veículo Refrigerada',len(opts)>=1 and all('TST4D44' in o or 'Refrigerada' in o for o in opts),opts)
    page.evaluate("document.querySelector('#md').close&&document.querySelector('#md').close()")
    # carga do Baú (c13) não pode oferecer tanque nem refrigerada? (Baú ok, Refrigerada não listada em c13)
    go('app/carga/c13');page.click('[data-act=propor]');page.wait_for_selector('#pp-val')
    opts=page.evaluate("[...document.querySelectorAll('#md select option')].map(o=>o.textContent)")
    ok('c13 (baú): sem tanque/refrigerada',opts and not any('TST5E55' in o or 'TST4D44' in o for o in opts),opts)
    page.evaluate("document.querySelector('#md').close&&document.querySelector('#md').close()")
    # c18 graneleiro: sem veículo compatível? va3 Carreta Graneleiro 27t
    go('app/carga/c18');page.click('[data-act=propor]');page.wait_for_timeout(500)
    opts=page.evaluate("[...document.querySelectorAll('#md select option')].map(o=>o.textContent)")
    print('c18',opts, page.inner_text('#md')[:200] if page.locator('#md[open]').count() else 'sem modal')
    page.evaluate("document.querySelector('#md').close&&document.querySelector('#md').close()")
    # filtro por carroceria
    go('app/cargas');page.select_option('#f-cr','Tanque');page.click('form[data-form=tfiltro] button[type=submit]');page.wait_for_timeout(300)
    ok('filtro Tanque mostra c19 e esconde c13',has('Camaçari') and not has('Barreiras'),txt()[:200])
    page.select_option('#f-cr','Graneleiro');page.click('form[data-form=tfiltro] button[type=submit]');page.wait_for_timeout(300)
    ok('filtro Graneleiro mostra cargas graneleiro',has('Graneleiro') and not has('Camaçari'))
    page.click('[data-act=tlimpa]');page.wait_for_timeout(300)
    ok('limpar filtro volta lista',has('Camaçari') and has('Barreiras'))
    # compat tag: c19 com veículos admin
    go('app/cargas');ok('lista exibe carroceria nas cargas',has('carroceria:'))
    # lojista: pedido -> frete com carroceria
    troca('l');go('app/pedidos')
    ok('sem erros de JS',not errs,errs[:3]);print(sum(res),'/',len(res));b.close()
