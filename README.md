# Imersa — simuladores 3D

Plataforma de simuladores educacionais em 3D, com perfis de professor e estudante, alinhada à BNCC, do Ensino Fundamental ao Ensino Médio.

## Estrutura

- `index.html`, `js/`, `dados/`: a plataforma (cadastro com perfil, vitrine, planos, player com Tutor de IA, turmas, atividades, curadoria e direitos LGPD).
- `dados/bncc.js`: temas por disciplina e ano.
- `dados/simuladores.js`: catálogo dos simuladores e dos temas que cada um cobre.
- `capas/`: imagens de capa dos simuladores.
- `sims/<id>/`: cada simulador, autocontido.

## Simuladores

| Pasta | Simulador |
|---|---|
| `sims/corpo-humano` | Corpo Humano 3D |
| `sims/planeta-terra` | Planeta Terra 3D (Geografia e Ciências) |
| `sims/laboratorio-quimica` | Laboratório de Química 3D |
| `sims/microvida` | MicroVida 3D |
| `sims/circuitos` | Circuitos elétricos 3D |
| `sims/fisica` | Simulador de Física (build) |
| `sims/missao-ciencias` | Missão Ciências 3D |
| `sims/matematica` | Matemática 3D |
| `sims/linha-do-tempo` | Linha do Tempo 3D (História) |
| `sims/arte` | Ateliê 3D (Arte) |
| `sims/financeira` | Cidade Financeira 3D (Educação Financeira) |
| `sims/robotica` | Robótica e Programação 3D (Tecnologia) |
| `sims/corpo-movimento` | Corpo em Movimento 3D (Educação Física) |
| `sims/english` | English World 3D (Língua Inglesa) |
| `sims/leitura` | Leitura em Cena 3D (Língua Portuguesa) |
| `sims/agora` | Ágora 3D (Filosofia) |

Os simuladores novos usam a base comum em `sims/_base` (cena 3D, interface, quiz, desafios, roteiros e aba BNCC).

## Como rodar localmente

É um site estático. Sirva a pasta com qualquer servidor HTTP, por exemplo:

```
python3 -m http.server 8000
```

e abra `http://localhost:8000/`.

## Dados e licenças de terceiros

Cada simulador lista suas fontes e créditos na aba **Saiba mais**. Pendências a verificar antes da comercialização:

- `sims/fisica`: modelo 3D de carro com design de marca registrada; substituir por um carro genérico.
- `sims/corpo-humano`: confirmar a licença e a atribuição de cada imagem do Wikimedia Commons.
- `sims/planeta-terra`: confirmar a licença da imagem de nuvens (Natural Earth III) e comparar as imagens do globo com os originais da NASA.
- `sims/laboratorio-quimica`: conferir os dados dos elementos com o arquivo oficial do PubChem.
- `sims/robotica`: os textos das habilidades da BNCC Computação (códigos EFxxCO) vieram de duas transcrições independentes que coincidem; conferir com o PDF oficial do MEC (Anexo ao Parecer CNE/CEB nº 2/2022).
- `sims/english` e `sims/leitura`: a pronúncia usa a voz do próprio navegador (Web Speech API); a qualidade e o sotaque variam conforme o aparelho.

## Área administrativa

Acesso pelo menu da conta (perfil Professor) ou pelo link no rodapé (`#admin`). Na primeira entrada, cria-se uma senha de administrador (guardada só no aparelho, com hash SHA-256).

- **Painel**: simuladores publicados, cobertura da BNCC por disciplina, ocorrências recentes.
- **Simuladores**: publicar/ocultar do catálogo, abrir, testar.
- **Verificar simuladores**: abre cada simulador no próprio aparelho e confere carregamento, 3D (WebGL) e erros.
- **Ocorrências**: falhas detectadas automaticamente pelo player (sem WebGL, demora, erro de script, 3D interrompido por memória) e avisos enviados pelos usuários.
- **Planos e preços**, **Usuários** (conta do aparelho) e **Configurações** (aviso no topo, senha, exportar/importar `dados/config.json`).

Limite desta versão: sem servidor, cada cadastro, ocorrência e configuração fica no aparelho. Configurações valem para todos quando publicadas em `dados/config.json`. Gestão real de usuários e pagamentos exige backend (ex.: Supabase + meio de pagamento).

## Pagamentos (Mercado Pago)

Funções de servidor em `api/` (Vercel):

| Rota | O que faz |
|---|---|
| `POST /api/checkout` | Cria a cobrança: **cartão com renovação mensal automática** (assinatura `preapproval`) ou **1 mês por Pix, boleto ou cartão** (Checkout Pro). Preço vem de `dados/config.json`. |
| `POST /api/status` | Consulta no Mercado Pago o que está pago e ativo para aquele acesso. |
| `POST /api/cancelar` | Cancela a renovação mensal (somente a do próprio acesso). |
| `GET /api/admin` | Assinaturas e pagamentos para a área administrativa (cabeçalho `x-admin-key`). |
| `GET /api/saude` | Confere se a chave do Mercado Pago está funcionando. |

Variáveis de ambiente no Vercel (nunca no código): `MP_ACCESS_TOKEN` (Access Token de produção) e `ADMIN_KEY`.

O Mercado Pago é a fonte da verdade: não há banco de dados. Cada navegador guarda um identificador aleatório e a lista das suas compras; o acesso pode ser levado a outro aparelho pelo "link de acesso" em Planos.
