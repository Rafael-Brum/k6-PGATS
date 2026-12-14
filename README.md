# Testes de performance com k6

Suíte de performance para a [E-commerce Performance Lab API](https://github.com/tiagotaq/ecommerce_performance_lab_api). Os testes ficam em `test/k6`; a API não está copiada neste repositório, pois o desafio permite usar a API fornecida.

## Pré-requisitos

- Node.js 18 ou superior e npm;
- k6 instalado e disponível no `PATH`;
- Windows PowerShell, ou terminal compatível com os comandos adaptados abaixo.

## Iniciar a API

Em um terminal, clone e inicie a API:

```powershell
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git
Set-Location ecommerce_performance_lab_api
npm.cmd install
npm.cmd start
```

Ela ficará disponível em `http://localhost:3000`. Os dados iniciais e o usuário de demonstração são recriados ao iniciar a aplicação. Credenciais padrão: `admin@ecommerce.local` / `123456`.

## Executar os testes

Em outro terminal, na raiz deste projeto:

```powershell
$env:BASE_URL = 'http://localhost:3000'
Set-Location test\k6

k6 run closed-model.js
k6 run open-model.js
k6 run register-users.js
```

O modelo aberto é um teste de carga mais intenso (35 iterações/s em cada endpoint por 30 segundos) e pode ultrapassar os thresholds de latência de propósito. Execute-o em uma instância de teste, não em produção. A API guarda os cadastros em memória; reinicie-a para limpar os usuários criados pelo teste.

As credenciais e a URL podem ser substituídas sem editar os scripts:

```powershell
$env:BASE_URL = 'http://localhost:3000'
$env:LOGIN_EMAIL = 'admin@ecommerce.local'
$env:LOGIN_PASSWORD = '123456'
```

## Dashboard HTML

Para salvar o dashboard do k6, execute cada teste com a exportação habilitada. Exemplo:

```powershell
$env:K6_WEB_DASHBOARD = 'true'
$env:K6_WEB_DASHBOARD_EXPORT = 'closed-model.html'
k6 run closed-model.js
```

Repita para `open-model.js` e `register-users.js`, mudando o nome do arquivo. O k6 grava o HTML no diretório atual (`test/k6`). Em PowerShell, remova as variáveis depois da execução se não quiser habilitá-las em outros comandos:

```powershell
Remove-Item Env:K6_WEB_DASHBOARD
Remove-Item Env:K6_WEB_DASHBOARD_EXPORT
```

O dashboard da execução validada está em [test/k6/open-model.html](test/k6/open-model.html), e os endpoints identificados e valores medidos estão registrados em [docs/evidencias.md](docs/evidencias.md).

## Onde cada conceito foi aplicado

| Conceito | Implementação |
| --- | --- |
| Ramp-up e ramp-down (stages) | `closed-model.js` e `register-users.js` usam `ramping-vus`, com subida, período estável e redução gradual. |
| Think time (`sleep`) | `closed-model.js` e `register-users.js` aguardam de 0,5 a 1,5 segundo por iteração para simular pausa entre ações do usuário. |
| Checks | `lib/metrics.js` verifica os status HTTP; `register-users.js` também confere o e-mail retornado. |
| Thresholds | Todos os cenários avaliam média de duração até 400 ms e taxa de falhas até 1%. O modelo aberto também aplica esses limites separadamente a cada endpoint de catálogo. |
| Dados únicos para cadastro | `register-users.js` combina timestamp, VU, iteração e valor aleatório para gerar um e-mail distinto por cadastro. |
| Reaproveitamento de resposta | `closed-model.js` chama `setup()`, autentica em `/auth/login` e reutiliza o JWT no header `Authorization` de `/cart`. |
| Variáveis de ambiente | `BASE_URL`, `LOGIN_EMAIL` e `LOGIN_PASSWORD` são lidas de `__ENV` em `lib/config.js`. |
| Massa externa com `SharedArray` | `lib/catalog.js` carrega `data/catalog.json` uma vez por processo k6; os cenários selecionam os casos de busca e os IDs de produto desse arquivo. |
| `setup()` | `closed-model.js` executa o login antes dos VUs e distribui o token no objeto de dados. |
| Métricas customizadas | `lib/metrics.js` declara `business_endpoint_duration` (Trend), `application_error_rate` (Rate) e `created_users` (Counter). |
| Modelo fechado | `closed-model.js` usa `ramping-vus`: a taxa de iterações depende do tempo de resposta e do think time dos VUs. |
| Modelo aberto | `open-model.js` usa dois executores `constant-arrival-rate`, cada um com 35 iterações por segundo. Não há `sleep` para não reduzir a taxa planejada. |
| Modularização | `lib/auth.js`, `lib/catalog.js`, `lib/config.js` e `lib/metrics.js` centralizam autenticação, requests, configuração e métricas; cada modelo tem seu próprio arquivo de entrada. |

## Investigação de endpoints lentos

Na execução validada em 13/12/2026, os dois endpoints abaixo ultrapassaram o SLO de duração média de 400 ms:

| Endpoint e request realizada | Média observada | Acima do SLO |
| --- | ---: | ---: |
| `GET /products?limit=20` — listagem de produtos | **763,07 ms** | 363,07 ms |
| `GET /search/products?q=Notebook&limit=20` — busca por “Notebook” | **1,89 s** | 1,49 s |

O modelo aberto configurou 35 iterações/s para cada rota e obteve 64,71 requests/s no total. A API de laboratório adiciona latência a `GET /products` conforme a taxa global cresce; em `GET /search/products`, o perfil adiciona cerca de 2 segundos acima de 60 requests/s. Isso explica por que as médias medidas ficaram acima do limite. São resultados observados na execução local, não apenas os atrasos configurados no código da API.

As 2.070 checks passaram e não houve falhas HTTP nem erros 5xx (`application_error_rate`: 0%). Portanto, esses dois endpoints foram identificados por **lentidão**, e não por requests inválidas ou erros da aplicação. Os thresholds de duração falharam como esperado. Consulte o [documento de evidências](docs/evidencias.md) e o [dashboard HTML](test/k6/open-model.html) para os detalhes da execução.
