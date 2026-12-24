from playwright.sync_api import sync_playwright
import os,pathlib
RAIZ=pathlib.Path(__file__).resolve().parent.parent
URL=(RAIZ/'transpaynal_site.html').as_uri()
SENHA=os.environ.get('TP_SENHA_TESTE','')
OUT=str(RAIZ/'testes'/'shots')+'/'
os.makedirs(OUT,exist_ok=True)
VIEWS={'contratante':['painel','publicar','cargas','carga/c1','carga/c2/propostas','carga/c1/contrato','viagens','viagem/vg1','viagem/vg1/ocorrencias','pagamentos','avaliacoes','mercado','produto/m1','mensagens','notificacoes','ajuda','conta'],
'transportador':['painel','cargas','carga/c4','propostas','viagens','viagem/vg1','viagem/vg1/motorista','viagem/vg1/despesas','despesas','veiculos','recebimentos','reputacao','contrato/k1'],
'lojista':['painel','produtos','pedidos','logistica','financeiro','reputacao','mercado'],
'admin':['painel','comissoes','operacoes','moderacao','chamados','usuarios','auditoria']}
bad=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for (W,H,mobile) in [(1440,900,False),(1024,768,False),(768,1024,True),(390,844,True),(360,740,True)]:
        ctx=b.new_context(viewport={'width':W,'height':H},has_touch=mobile,is_mobile=mobile if W<700 else False)
        page=ctx.new_page();errs=[]
        page.on('pageerror',lambda e:errs.append(str(e)))
        page.goto(URL);page.wait_for_selector('#hb a',state='attached')
        def ov(tag):
            r=page.evaluate("()=>({sw:document.documentElement.scrollWidth,iw:innerWidth})")
            if r['sw']>r['iw']+1:
                off=page.evaluate("""()=>{const w=innerWidth;return [...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>w+1&&getComputedStyle(e).position!=='fixed'}).slice(0,4).map(e=>e.tagName+'.'+(e.className||'')+'#'+e.id)}""")
                bad.append((W,tag,r,off))
        for k in ['entrar','conta','inicio']:
            page.evaluate("h=>location.hash=h",k);page.wait_for_timeout(200);ov(k)
        for prof,vs in VIEWS.items():
            page.evaluate("location.hash='entrar'");page.wait_for_timeout(150);page.click(f'[data-demo={"contratante" if prof=="contratante" else prof}]');page.wait_for_selector('#app .ph')
            for v in vs:
                page.evaluate("h=>location.hash=h",'app/'+v);page.wait_for_timeout(120);ov(prof+'/'+v)
                if W in (390,1440) and v in ('painel','viagem/vg1','cargas','mercado','publicar','carga/c2/propostas'):
                    page.screenshot(path=f'{OUT}{prof}_{v.replace("/","_")}_{W}.png')
            page.click('#out');page.wait_for_selector('#site:not([hidden])')
        # motorista
        page.evaluate("location.hash='motorista'");page.wait_for_timeout(200);ov('motorista')
        if W in (390,1440):page.screenshot(path=f'{OUT}motorista_{W}.png')
        if W in (390,1440):
            page.evaluate("location.hash='entrar'");page.wait_for_timeout(200);page.screenshot(path=f'{OUT}entrar_{W}.png')
        print(W,'erros js:',errs[:3])
        ctx.close()
    b.close()
print('OVERFLOWS',len(bad))
for x in bad:print(x)
