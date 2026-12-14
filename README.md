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

O teste aberto mede separadamente `GET /products` (`products_list`) e `GET /search/products` (`products_search`). O código da API de laboratório aplica perfis de latência nesses endpoints: `/products` aumenta sua espera quando a taxa global passa de 30 e 60 req/s; `/search/products` passa a esperar 2 segundos acima de 60 req/s. Como o modelo aberto gera até 70 iterações/s combinadas, os thresholds de 400 ms podem falhar e identificar os endpoints. O resultado deve ser confirmado no dashboard da execução: os perfis e limites descritos no código não substituem a medição.

Guarde o HTML exportado e registre no documento de evidências da entrega a data, o comando e a taxa/latência observadas para cada endpoint. Não classifique respostas 4xx causadas por requisições inválidas como erros da aplicação; os cenários desta suíte enviam dados válidos. A métrica `application_error_rate` conta respostas 5xx e `http_req_failed` acompanha a taxa de falhas HTTP do k6.
