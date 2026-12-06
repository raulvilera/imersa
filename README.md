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
