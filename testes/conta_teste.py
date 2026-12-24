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
    def go(h):page.evaluate("h=>{location.hash=h}",h);page.wait_for_timeout(250)
    def txt():return page.inner_text('#av')
    def has(x):return x.lower() in txt().lower()
    def login(m,pw):
        go('entrar');page.fill('#l-mail',m);page.fill('#l-pw',pw);page.click('#lf button[type=submit]');page.wait_for_timeout(700)
    def logout():page.click('#out');page.wait_for_selector('#site:not([hidden])')
    def troca(p_):page.click(f'.psw [data-act=perfil][data-p={p_}]') if page.locator(f'.psw [data-act=perfil][data-p={p_}]').count() else page.click(f'[data-act=perfil][data-p={p_}]');page.wait_for_timeout(300)
    login('admin@admin.com','errada');ok('senha errada recusada',page.inner_text('#e-lform').find('incorretos')>=0)
    login('admin@admin.com',SENHA);ok('login admin@admin.com',page.locator('#app .ph').count()>0 and has('Painel do contratante'))
    ok('3 perfis disponíveis',page.locator('[data-act=perfil]').count()>=3)
    go('app/cargas');ok('contratante: 3 cargas próprias',all(has(x) for x in ['Valença','Aracaju','Juazeiro']))
    go('app/carga/a1/propostas');ok('contratante: proposta recebida em a1',has('J. Santos'),txt()[:200])
    troca('t');go('app/painel');ok('transportador: org própria',page.inner_text('#who').find('Transportes')>=0,page.inner_text('#who'))
    go('app/veiculos');ok('transportador: 3 veículos e docs válidos',has('TST1A11') and has('TST3C33') and not has('vencido'))
    go('app/cargas');ok('transportador: vê cargas de outras orgs',all(has(x) for x in ['Ilhéus','Barreiras','Cruz das Almas']))
    ok('transportador: vê também carga própria (contratante)',has('Aracaju'))
    go('app/carga/c13');page.click('[data-act=propor]');page.wait_for_selector('#pp-val');page.fill('#pp-val','900');page.click('#md button[type=submit]');page.wait_for_timeout(500);go('app/propostas');ok('transportador: proposta em c13',has('Salvador') and has('900'))
    troca('l');go('app/produtos');ok('lojista: 5 produtos',all(has(x) for x in ['Cacau','Café','Mel','Fubá','Blocos']))
    go('app/pedidos');ok('lojista: pedido recebido',has('Café'))
    page.click('[data-act=pAceita]');page.wait_for_timeout(250);page.click('[data-act=pFrete]');page.fill('#pf-p','1');page.fill('#pf-t',amanha);page.click('#md button[type=submit]');page.wait_for_function("location.hash.startsWith('#app/carga/')");page.wait_for_timeout(600);ok('lojista: frete gerado do pedido',has('Vitória da Conquista') and has('Salvador'))
    go('app/mercado');ok('marketplace tem anúncios',has('Cravo'))
    # ciclo solo: contratante aceita proposta própria de o_t
    troca('c');go('app/carga/a1/propostas');page.click('[data-act=propAceitar]');page.wait_for_selector('[data-act=assinar]');page.click('[data-act=assinar]');page.wait_for_timeout(300);ok('contratante assina contrato (a1)',has('Assinado em'))
    # migração: remove usuário de teste do banco antigo e recarrega
    page.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('tp_db_v2'));d.users=d.users.filter(u=>u.mail!=='admin@admin.com');d.orgs=d.orgs.filter(o=>!o.id.startsWith('o_adm'));d.cargas=d.cargas.filter(c=>!/^a\\d|^c1[1-8]$/.test(c.id));localStorage.setItem('tp_db_v2',JSON.stringify(d));sessionStorage.clear();localStorage.removeItem('tp_sess_v2')}""")
    page.reload();page.wait_for_selector('#hb a');login('admin@admin.com',SENHA);ok('migração: conta recriada em banco antigo',page.locator('#app .ph').count()>0)
    go('app/cargas');ok('migração: cargas recriadas',has('Aracaju'))
    n=page.evaluate("JSON.parse(localStorage.getItem('tp_db_v2')).users.filter(u=>u.mail==='admin@admin.com').length");ok('sem duplicar usuário',n==1)
    h=page.evaluate("JSON.parse(localStorage.getItem('tp_db_v2')).users.find(u=>u.mail==='admin@admin.com').hash");ok('senha só como hash',SENHA not in h)
    ok('sem erros de JS',not errs,errs[:3]);print(sum(res),'/',len(res));b.close()
