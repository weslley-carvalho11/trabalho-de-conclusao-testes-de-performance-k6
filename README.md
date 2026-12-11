# Testes de performance com k6 — E-commerce Performance Lab

Projeto de conclusão da disciplina de testes de performance. A suíte usa o k6 para simular três jornadas na API REST de e-commerce e avaliar o tempo de resposta e a taxa de falhas sob carga. A API usa Node.js, Express e armazenamento em memória. Os dados iniciais são recriados a cada inicialização. [Repositório original da API](https://github.com/tiagotaq/ecommerce_performance_lab_api)

| Fluxo | Modelo | Jornada |
|---|---|---|
| Cadastro e login | Fechado | Cadastra um usuário, autentica com as novas credenciais e consulta o perfil autenticado. |
| Listagem e filtro de produtos | Aberto | Consulta o catálogo filtrando pelo termo `Notebook Pro 15`. |
| Criação e listagem de pedidos | Aberto | Consulta um produto, adiciona uma unidade ao carrinho, cria um pedido e lista os pedidos pendentes. |

## Pré-requisitos e instalação

- Node.js 18 ou superior e npm para iniciar a API. [Download do Node.js](https://nodejs.org/en/download)
- Grafana k6 com suporte ao Web Dashboard integrado para executar os testes e exportar os relatórios HTML. No Windows, use `winget install k6 --source winget` e confira a instalação com `k6 version`. [Instalação do k6](https://grafana.com/docs/k6/latest/set-up/install-k6/)
- Acesso a `jslib.k6.io` ao executar o teste de produtos, cujo helper importa `URLSearchParams` desse domínio.

Na raiz do projeto, instale as dependências e inicie a API:

```bash
npm ci
npm start
```

A API inicia em `http://localhost:3000`. Mantenha esse terminal aberto e execute os testes em outro terminal, também na raiz do projeto. Use `npm run dev` para iniciar a API com reinício automático durante o desenvolvimento.

## Executar os testes

Execute um fluxo de cada vez. Reinicie a API antes de repetir o cenário de pedidos para restaurar o estoque e limpar os carrinhos e pedidos da execução anterior.

```powershell
k6 run performance/tests/modelo-fechado/fluxo-cadastro-e-login-de-usuario.js
k6 run performance/tests/modelo-aberto/fluxo-listar-e-filtrar-produtos.js
k6 run performance/tests/modelo-aberto/fluxo-criar-pedidos-com-os-itens-do-carrinho.js
```

## Gerar e abrir os relatórios HTML

No PowerShell, execute o bloco abaixo. Cada chamada a `k6 run` executa o cenário e exporta seu relatório para `performance/dashboard/`. O período de `5s` permite incluir gráficos nos cenários de 30 e 40 segundos. A porta `-1` desativa o servidor HTTP do painel durante a exportação. [Documentação do Web Dashboard](https://grafana.com/docs/k6/latest/results-output/web-dashboard/)

```powershell
New-Item -ItemType Directory -Force performance/dashboard | Out-Null
$env:K6_WEB_DASHBOARD = 'true'
$env:K6_WEB_DASHBOARD_PORT = '-1'
$env:K6_WEB_DASHBOARD_PERIOD = '5s'

$env:K6_WEB_DASHBOARD_EXPORT = 'performance/dashboard/relatorio-fluxo-cadastro-e-filtrar-produtos.html'
k6 run performance/tests/modelo-fechado/fluxo-cadastro-e-login-de-usuario.js

$env:K6_WEB_DASHBOARD_EXPORT = 'performance/dashboard/relatorio-listar-filtrar-produtos.html'
k6 run performance/tests/modelo-aberto/fluxo-listar-e-filtrar-produtos.js

$env:K6_WEB_DASHBOARD_EXPORT = 'performance/dashboard/relatorio-fluxo-criar-pedidos-com-os-itens-do-carrinho.html'
k6 run performance/tests/modelo-aberto/fluxo-criar-pedidos-com-os-itens-do-carrinho.js

Remove-Item Env:K6_WEB_DASHBOARD,Env:K6_WEB_DASHBOARD_PORT,Env:K6_WEB_DASHBOARD_PERIOD,Env:K6_WEB_DASHBOARD_EXPORT
```

Abra o HTML de cada fluxo no navegador. Os comandos atualizam os arquivos existentes. O arquivo com `cadastro-e-filtrar-produtos` no nome corresponde ao cenário de cadastro e login, conforme o script registrado no próprio relatório.

- [Relatório de cadastro e login](performance/dashboard/relatorio-fluxo-cadastro-e-filtrar-produtos.html)
- [Relatório de listagem e filtro de produtos](performance/dashboard/relatorio-listar-filtrar-produtos.html)
- [Relatório de criação e listagem de pedidos](performance/dashboard/relatorio-fluxo-criar-pedidos-com-os-itens-do-carrinho.html)

Se um threshold for violado, o k6 encerra com código diferente de zero e ainda exporta o relatório ao final da execução.

## Variáveis de ambiente

| Variável | Padrão | Uso |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | Endereço base que os helpers do k6 usam nas requisições. |
| `ADMIN_EMAIL` | `admin@ecommerce.local` | E-mail da conta de demonstração usada pelo `setup()`. |
| `ADMIN_PASSWORD` | `123456` | Senha da conta de demonstração usada pelo `setup()`. |
| `PORT` | `3000` | Porta HTTP da API local. Se alterar, ajuste também `BASE_URL` no terminal do k6. |
| `JWT_SECRET` | `ecommerce-performance-lab-local-secret` | Segredo local que a API usa para assinar e validar os tokens JWT. |
| `K6_WEB_DASHBOARD` | `false` | Habilita o painel e a exportação do relatório com `true`. |
| `K6_WEB_DASHBOARD_EXPORT` | Vazio | Caminho do arquivo HTML que o k6 gera ao final do teste. |
| `K6_WEB_DASHBOARD_PORT` | `5665` | Porta do painel. Os comandos de exportação usam `-1`. |
| `K6_WEB_DASHBOARD_PERIOD` | `10s` | Intervalo de agregação de métricas. Os comandos de exportação usam `5s`. |

Exemplo de execução com a API local já iniciada na porta 3001:

```powershell
k6 run -e BASE_URL=http://localhost:3001 performance/tests/modelo-fechado/fluxo-cadastro-e-login-de-usuario.js
```

## Estrutura de pastas

```text
.
├── README.md
├── package.json
├── src/                                  # Código da API
├── tests/                                # Testes da API com Jest e Supertest
└── performance/
    ├── dashboard/                        # Relatórios HTML do k6
    ├── fixtures/
    │   └── nomeUsuarios.json             # Massa de nomes para cadastro
    ├── helpers/
    │   └── requests/                     # Funções HTTP por operação
    ├── utils/                            # Geradores de dados
    └── tests/
        ├── modelo-fechado/
        │   └── fluxo-cadastro-e-login-de-usuario.js
        └── modelo-aberto/
            ├── fluxo-listar-e-filtrar-produtos.js
            └── fluxo-criar-pedidos-com-os-itens-do-carrinho.js
```

## Conceitos de performance aplicados no código

| Conceito | Onde e como foi aplicado |
|---|---|
| Ramp-up e ramp-down (`stages`) | Em `options.scenarios` nos três scripts. O [cadastro](performance/tests/modelo-fechado/fluxo-cadastro-e-login-de-usuario.js) sai de 0, chega a 5 VUs em 5 s e a 10 VUs nos 10 s seguintes. Mantém 10 VUs por 10 s e volta a 0 em 5 s. [Produtos](performance/tests/modelo-aberto/fluxo-listar-e-filtrar-produtos.js) parte de 10 iterações/s, sobe para 20 em 10 s e para 30 nos 20 s seguintes, e cai para 10 em 10 s. [Pedidos](performance/tests/modelo-aberto/fluxo-criar-pedidos-com-os-itens-do-carrinho.js) parte de 10 iterações/s, cai para 5 em 5 s, sobe para 10 em 10 s, mantém 10 por 10 s e cai para 3 em 5 s. |
| Think time (`sleep`) | A função `default` do [cadastro](performance/tests/modelo-fechado/fluxo-cadastro-e-login-de-usuario.js) usa `sleep(1)` após o cadastro, o login e a consulta do perfil. Cada pausa simula um segundo entre ações do usuário, inclusive ao fim da iteração. |
| Checks | Na função `default`, `check()` verifica o status esperado de cada resposta. No cadastro, espera `201` no registro e `200` no login e no perfil. Em produtos, espera `200` na listagem. Em pedidos, espera `200` nas consultas e `201` ao adicionar o item ao carrinho e criar o pedido. |
| Thresholds | Em `options.thresholds` nos três scripts, a média global de `http_req_duration` deve ser de até 400 ms (`avg<=400`) e a taxa global de `http_req_failed` de até 1% (`rate<=0.01`). Cadastro e produtos configuram `expectedStatuses` para aceitar HTTP 200–499 nessa métrica. Pedidos usa o padrão do k6, que aceita HTTP 200–399. Os checks continuam exigindo o status específico de cada operação. |
| Geração dinâmica de dados | [`gerarNomeDeUsuario.js`](performance/utils/gerarNomeDeUsuario.js) normaliza o nome da massa e combina esse nome com `scenario.iterationInTest` e um horário com precisão de milissegundos. A iteração distingue os cadastros dentro da execução. O cenário monta o e-mail como `${nome}@email.com` e reaproveita as credenciais no login. |
| Reaproveitamento de dados entre requisições | O cadastro extrai o campo `token` de `POST /auth/login` do novo usuário e o envia como Bearer em `GET /auth/me`. Pedidos usa o token retornado pelo `setup()` nas requisições da iteração, inclusive em `POST /orders` e `GET /orders`. |
| Variáveis de ambiente | Os três `setup()` leem `__ENV.ADMIN_EMAIL` e `__ENV.ADMIN_PASSWORD`. Os [helpers de requisição](performance/helpers/requests/) leem `__ENV.BASE_URL`. O código fornece os valores padrão listados acima. |
| SharedArray e Data Driven Test | No contexto de inicialização de [`gerarNomeDeUsuario.js`](performance/utils/gerarNomeDeUsuario.js), `new SharedArray('nomes', ...)` lê [`nomeUsuarios.json`](performance/fixtures/nomeUsuarios.json) com `open()` e `JSON.parse()`. A massa é compartilhada pelos VUs. O gerador usa o índice da iteração módulo o tamanho da lista para percorrer e reutilizar a massa. |
| `setup()` | Executa uma vez por teste, antes das iterações. Os três scripts consultam `GET /status`, fazem login com a conta de demonstração e retornam `{ token }`. No fluxo de cadastro, a iteração autentica o usuário recém-criado e usa o token dele para consultar o perfil. |
| Métricas customizadas | Em [pedidos](performance/tests/modelo-aberto/fluxo-criar-pedidos-com-os-itens-do-carrinho.js), `criarMetricasDoEndpoint()` cria uma `Trend` de duração e uma `Rate` de sucesso para cada operação medida. `registrarMetricas()` registra `resposta.timings.duration` e se o status esperado foi recebido. Exemplos são `post_orders_duracao`, `post_orders_sucesso`, `get_orders_duracao` e `get_orders_sucesso`. |
| Modelo fechado | O [cadastro](performance/tests/modelo-fechado/fluxo-cadastro-e-login-de-usuario.js) usa `ramping-vus`. A carga é definida pelo número de VUs, e cada VU inicia outra iteração depois de terminar a atual. O tempo das respostas e o think time determinam o ritmo de iterações. |
| Modelo aberto | [Produtos](performance/tests/modelo-aberto/fluxo-listar-e-filtrar-produtos.js) e [pedidos](performance/tests/modelo-aberto/fluxo-criar-pedidos-com-os-itens-do-carrinho.js) usam `ramping-arrival-rate`, com `timeUnit: '1s'`, 20 VUs pré-alocados e até 100 VUs. A taxa determina quantas iterações o k6 tenta iniciar por segundo. Pedidos faz quatro requisições por iteração, por isso 10 iterações/s podem gerar aproximadamente 40 requisições/s. |
| Modularização | Os scripts em [`performance/tests/`](performance/tests/) orquestram as jornadas. [`helpers/requests/`](performance/helpers/requests/) concentra a construção e o envio das requisições por operação. [`utils/`](performance/utils/) contém a geração de dados, e [`fixtures/`](performance/fixtures/) contém a massa externa. |

No fluxo de produtos, a iteração passa o objeto `data` inteiro para o helper, que espera receber a string do token. A consulta funciona porque `GET /products` é um endpoint público. [Script de produtos](performance/tests/modelo-aberto/fluxo-listar-e-filtrar-produtos.js) · [Helper de produtos](performance/helpers/requests/getProducts.js)

## Bônus — análise de `POST /orders` e `GET /orders`

O SLO de cada endpoint é de **até 400 ms de duração média** e **até 1% de erros da aplicação**. Na execução local de 10/12/2026, com k6 v2.4.0 e a API recém-iniciada, os dois endpoints atenderam ao SLO de duração média e ultrapassaram o limite de erros.

| Endpoint | Duração média | Respostas observadas | Taxa de erros HTTP 5xx, excluindo 4xx da base |
|---|---:|---|---:|
| `POST /orders` | 61,49 ms | 26 × `201`, 2 × `400`, 216 × `503` | 216 de 242 (**89,26%**) |
| `GET /orders?status=PENDING` | 61,57 ms | 214 × `200`, 30 × `503` | 30 de 244 (**12,30%**) |

A média usa todas as amostras de duração do endpoint. Para a taxa de erros da aplicação, foram contadas as respostas HTTP 5xx e removidas da base as respostas HTTP 4xx, como `400` por carrinho vazio e `409` por estoque insuficiente. O teste de pedidos compartilha o carrinho da mesma conta entre as iterações e prossegue mesmo quando a inclusão do item falha. Nessa execução, houve 27 falhas de inclusão. Mesmo descontando até 27 respostas `503` do POST, ainda restam pelo menos 189 em até 242 chamadas consideradas (78,10%), acima do SLO.

- **`POST /orders`** usa o perfil `abrupt-errors`. Quando a API recebe mais de 10 requisições por segundo na janela móvel global, a chance configurada de HTTP `503` nessa operação sobe de 0% para 90%.
- **`GET /orders`** usa o perfil `gradual-errors`. A chance de HTTP `503` é de 0% até 30 requisições por segundo, 15% acima de 30 até 60, 30% acima de 60 até 100 e 80% acima de 100.

Os perfis consultam o tráfego de toda a API na última janela de um segundo. Cada resposta `503` é emitida pelo servidor como falha temporária. As probabilidades variam por faixa de carga, por isso o resultado medido pode variar entre execuções. [Rotas de pedidos](src/app.js) · [Perfis de desempenho](src/utils/performance.js) · [Monitor de requisições](src/services/requestRateMonitor.js)

### Reproduzir a medição por endpoint

Com a API recém-iniciada, rode o cenário de pedidos com a saída JSON do k6. A análise abaixo usa os pontos de `http_req_duration` e agrupa as respostas por método HTTP.

```powershell
$amostras = Join-Path $env:TEMP 'k6-pedidos.json'
k6 run --out "json=$amostras" performance/tests/modelo-aberto/fluxo-criar-pedidos-com-os-itens-do-carrinho.js

Get-Content $amostras | ForEach-Object { $_ | ConvertFrom-Json } |
  Where-Object {
    $_.type -eq 'Point' -and $_.metric -eq 'http_req_duration' -and
      $_.data.tags.url -match '/orders(?:\?|$)'
  } | ForEach-Object {
    [pscustomobject]@{
      Metodo = $_.data.tags.method
      Status = [int]$_.data.tags.status
      DuracaoMs = $_.data.value
    }
  } | Group-Object Metodo | ForEach-Object {
    $respostas = $_.Group
    $erros = @($respostas | Where-Object { $_.Status -ge 500 -and $_.Status -lt 600 }).Count
    $base = @($respostas | Where-Object {
      $_.Status -ge 200 -and ($_.Status -lt 400 -or ($_.Status -ge 500 -and $_.Status -lt 600))
    }).Count
    [pscustomobject]@{
      Endpoint = "$($_.Name) /orders"
      MediaMs = [math]::Round(($respostas | Measure-Object DuracaoMs -Average).Average, 2)
      RespostasPorStatus = ($respostas | Group-Object Status | ForEach-Object { "$($_.Name)=$($_.Count)" }) -join ', '
      Erros5xx = $erros
      BaseSem4xx = $base
      Taxa5xxPct = if ($base -gt 0) { [math]::Round(100 * $erros / $base, 2) }
    }
  } | Format-Table
```

O [relatório HTML de pedidos](performance/dashboard/relatorio-fluxo-criar-pedidos-com-os-itens-do-carrinho.html) guarda uma execução anterior. As métricas `*_sucesso` do k6 indicam a proporção de respostas com o status esperado, enquanto a saída JSON permite identificar separadamente os códigos HTTP usados na análise do bônus.

## Usuário de demonstração e autenticação

Credenciais: `admin@ecommerce.local` / `123456`.

```bash
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"admin@ecommerce.local","password":"123456"}'
```

A resposta inclui `token` e `user`. Envie o token nas rotas protegidas usando `Authorization: Bearer <token>`. Também é possível criar uma conta com `POST /auth/register`.

## Endpoints

| Método | Rota | Acesso |
|---|---|---|
| GET | `/status` | Público |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | JWT |
| GET, POST | `/categories` | POST exige JWT |
| GET | `/categories/:id` | Público |
| GET, POST | `/products` | POST exige JWT |
| GET, PATCH, DELETE | `/products/:id` | PATCH/DELETE exigem JWT |
| GET | `/products/:id/stock` | Público |
| GET | `/search/products` | Público |
| GET, DELETE | `/cart` | JWT |
| POST | `/cart/items` | JWT |
| PATCH, DELETE | `/cart/items/:productId` | JWT |
| GET, POST | `/orders` | JWT |
| GET | `/orders/:id` | JWT |
| PATCH | `/orders/:id/status` | JWT |
| GET, PATCH | `/users/me` | JWT |

As listas de produtos aceitam `category`, `minPrice`, `maxPrice`, `search`, `page` e `limit`. A busca aceita `q`, `category`, `minPrice`, `maxPrice`, `page` e `limit`. `GET /orders` aceita filtro `status`.

## Exemplos

```bash
curl 'http://localhost:3000/products?category=Computers&minPrice=500&maxPrice=5000&page=1&limit=10'
curl 'http://localhost:3000/search/products?q=notebook&category=Computers&minPrice=1000&maxPrice=5000'
curl http://localhost:3000/status
curl http://localhost:3000/cart -H 'Authorization: Bearer SEU_TOKEN'
curl -X POST http://localhost:3000/cart/items -H 'Authorization: Bearer SEU_TOKEN' -H 'Content-Type: application/json' -d '{"productId":10,"quantity":2}'
curl -X POST http://localhost:3000/orders -H 'Authorization: Bearer SEU_TOKEN'
```

Exemplo de resposta paginada: `{"items":[{"id":1,"name":"Notebook Pro 15 1","categoryId":1,"price":49.9,"stock":20,"createdAt":"..."}],"page":1,"limit":10,"total":100,"totalPages":10}`. Um pedido contém `id`, `userId`, `items`, `total`, `status` e `createdAt`.

## Swagger / OpenAPI

Abra [http://localhost:3000/api-docs](http://localhost:3000/api-docs). A especificação JSON fica em `/api-docs/openapi.json`. No Swagger UI, use **Authorize** e informe o JWT para explorar rotas protegidas.

## Testes automatizados

```bash
npm test
```

Os testes usam Jest e Supertest e executam localmente sem serviços externos.
