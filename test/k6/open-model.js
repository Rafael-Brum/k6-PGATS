import { SLO_THRESHOLDS } from './lib/config.js';
import { catalogCases, listProducts, searchProducts } from './lib/catalog.js';

export const options = {
  scenarios: {
    products_list_throughput: {
      executor: 'constant-arrival-rate',
      exec: 'listProductsScenario',
      rate: 35,
      timeUnit: '1s',
      duration: '30s',
      preAllocatedVUs: 40,
      maxVUs: 100,
    },
    products_search_throughput: {
      executor: 'constant-arrival-rate',
      exec: 'searchProductsScenario',
      rate: 35,
      timeUnit: '1s',
      duration: '30s',
      preAllocatedVUs: 40,
      maxVUs: 100,
    },
  },
  thresholds: {
    ...SLO_THRESHOLDS,
    'http_req_duration{endpoint:products_list}': ['avg<=400'],
    'http_req_duration{endpoint:products_search}': ['avg<=400'],
    'business_endpoint_duration{endpoint:products_list}': ['avg<=400'],
    'business_endpoint_duration{endpoint:products_search}': ['avg<=400'],
  },
};

export function listProductsScenario() {
  listProducts();
}

export function searchProductsScenario() {
  const testCase = catalogCases[(__VU + __ITER) % catalogCases.length];
  searchProducts(testCase);
}
