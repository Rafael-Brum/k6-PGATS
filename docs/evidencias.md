# Evidências da execução de carga

## Contexto

- API: E-commerce Performance Lab API em `http://localhost:3000`
- Script: `test/k6/open-model.js`
- Execução: 13/12/2026, 22:15–22:16 (horário local)
- Modelo: dois cenários de chegada constante, 35 iterações/s cada, durante 30 segundos
- SLO avaliado: duração média de até 400 ms e taxa de falhas de até 1%
- Dashboard da execução: [open-model.html](../test/k6/open-model.html)

## Endpoints acima do SLO de latência

| Request | Média medida | Limite | Resultado |
| --- | ---: | ---: | --- |
| `GET /products?limit=20` | 763,07 ms | 400 ms | Acima do limite |
| `GET /search/products?q=Notebook&limit=20` | 1,89 s | 400 ms | Acima do limite |

O caso de busca usa dados de `test/k6/data/catalog.json`; os demais itens do arquivo também são utilizados em iterações da execução.

## Resultado geral

- Requisições: 2.070 (64,71 req/s efetivas)
- Checks: 2.070/2.070 aprovados
- HTTP 4xx/5xx e falhas HTTP do k6: 0%
- `application_error_rate`: 0%
- Média agregada de duração: 1,31 s
- Os thresholds de média dos dois endpoints e da duração agregada falharam; o comando do k6 terminou com código 99 por essa violação.

Assim, os dois endpoints ultrapassaram o SLO por lentidão, não por envio de requisições inválidas nem por erros da aplicação. Os números acima foram coletados na execução local; não são estimativas baseadas apenas na configuração da API.

## Requests e código do teste

O cenário aberto executa os requests com tags distintas para medir cada rota:

```javascript
http.get(`${BASE_URL}/products?limit=20`, {
  tags: { endpoint: 'products_list' },
});

http.get(`${BASE_URL}/search/products?q=${query}&limit=20`, {
  tags: { endpoint: 'products_search' },
});
```

Os thresholds de cada rota verificam a média de 400 ms:

```javascript
'http_req_duration{endpoint:products_list}': ['avg<=400'],
'http_req_duration{endpoint:products_search}': ['avg<=400'],
```

## Como reproduzir

Com a API em execução e o terminal no diretório `test/k6`:

```powershell
$env:K6_WEB_DASHBOARD = 'true'
$env:K6_WEB_DASHBOARD_EXPORT = 'open-model.html'
k6 run open-model.js
```

Uma saída com código 99 é esperada quando os thresholds de latência são violados. O dashboard exportado contém os detalhes daquela execução; os resultados podem variar conforme a máquina e a taxa efetiva de requisições.
