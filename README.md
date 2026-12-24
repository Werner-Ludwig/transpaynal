# TransPaynal

Protótipo acadêmico de uma plataforma web que conecta quem tem carga (contratantes), quem transporta (transportadores) e quem compra ou vende mercadoria (lojistas e indústrias).

Projeto da disciplina Inovação e Difusão do Conhecimento.

## Como abrir

Abra `transpaynal_site.html` no Chrome ou no Edge, em janela normal. Não precisa instalar nada.

Na tela **Entrar** há contas de demonstração para cada perfil.

## O que já funciona

- Página inicial, cadastro (reconhece CPF ou CNPJ pelo número) e login
- Contratante: publicar carga com carroceria exigida, receber propostas, contrato e pagamento simulado
- Transportador: veículos, documentos, propostas, viagem, despesas do motorista e repasse
- Lojista ou indústria: catálogo com filtro por estado, pedidos e frete a partir do pedido
- Motorista: acesso por código da viagem
- Administração: comissões, denúncias, disputas e auditoria

## Limites do protótipo

- Não há servidor. Os dados ficam só no navegador de quem abre o arquivo e não passam de um aparelho para outro.
- A separação entre organizações é feita no navegador, então não protege dados reais. **Não use dados reais.**
- Pagamento, WhatsApp e verificação de RNTRC e de seguro são simulados.
- O valor de referência do frete usa tarifas fictícias. Não é o piso mínimo da ANTT.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `transpaynal_site.html` | Site pronto, em um arquivo só (gerado) |
| `site/index.html` | O mesmo site, na pasta que a Netlify publica (gerado) |
| `src/base.html` | Página inicial e cadastro |
| `src/*.js`, `src/app.css` | Painéis e regras de cada perfil |
| `build.py` | Junta tudo e gera o `transpaynal_site.html` |
| `netlify.toml` | Configuração da Netlify |
| `assets/` | Logo em SVG |
| `testes/` | Testes automáticos em navegador |

Edite os arquivos em `src/` e gere o site de novo:

```
python3 build.py
```

## Publicação

A Netlify publica só a pasta `site/`, sem etapa de build. Depois de mudar algo em `src/`, rode `python3 build.py` e envie os arquivos gerados: a cada envio para a `main`, o site é atualizado.

## Testes

```
pip install playwright
playwright install chromium
TP_SENHA_TESTE="senha da conta de teste" python3 testes/fluxo_completo.py
```

`TP_SENHA_TESTE` é a senha da conta de teste, que não fica no repositório.
