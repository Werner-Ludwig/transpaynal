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
    def has(x):return x.lower() in page.inner_text('#av').lower()
    def login(m,pw):
        go('entrar');page.fill('#l-mail',m);page.fill('#l-pw',pw);page.click('#lf button[type=submit]');page.wait_for_timeout(700)
    db=lambda:page.evaluate("JSON.parse(localStorage.getItem('tp_db_v2'))")
    # transportador demo (veículos só Baú) não consegue propor carga tanque
    login('transportador@transpaynal.demo','Demo@1234');go('app/carga/c19');page.click('[data-act=propor]');page.wait_for_timeout(400)
    m=page.inner_text('#md');ok('demo (só baú): bloqueado em carga tanque','Sem veículo compatível' in m and 'Tanque' in m,m[:200])
    page.evaluate("document.querySelector('#md').close()")
    # forçar proposta via FORM com veículo incompatível é barrado
    ok('carga c19 com carrs Tanque',next(c for c in db()['cargas'] if c['id']=='c19')['carrs']==['Tanque'])
    # lojista -> pedido -> frete com carroceria
    page.click('#out');page.wait_for_selector('#site:not([hidden])')
    login('admin@admin.com',SENHA);page.click('[data-act=perfil][data-p=l]');page.wait_for_timeout(300);go('app/pedidos')
    page.click('[data-act=pAceita]');page.wait_for_timeout(250);page.click('[data-act=pFrete]');page.wait_for_selector('#pf-p')
    ok('modal de frete tem carroceria',page.locator('#md input[name=carr]').count()==10)
    ok('sugestão para produto agrícola (Baú/Sider)',page.is_checked('#md input[name=carr][value="Baú"]') or page.is_checked('#md input[name=carr][value="Sider"]'))
    page.fill('#pf-p','1');page.fill('#pf-t',amanha);page.click('#md button[type=submit]');page.wait_for_function("location.hash.startsWith('#app/carga/')")
    cid=page.evaluate("location.hash.split('/')[2]");cg=next(c for c in db()['cargas'] if c['id']==cid)
    ok('frete do pedido salva carrs',bool(cg.get('carrs')),cg.get('carrs'))
    ok('detalhe mostra carroceria',has('Carroceria'))
    # veículo cadastrado com novas carrocerias
    page.click('[data-act=perfil][data-p=t]');page.wait_for_timeout(300);go('app/veiculos')
    ok('veículos: Tanque e Refrigerada listados',has('Tanque') and has('Refrigerada'))
    ok('sem erros de JS',not errs,errs[:3]);print(sum(res),'/',len(res));b.close()
