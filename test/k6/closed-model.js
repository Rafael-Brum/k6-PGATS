import { sleep } from 'k6';
import { login } from './lib/auth.js';
import { SLO_THRESHOLDS } from './lib/config.js';
import { catalogCases, getCart, getProduct, listProducts } from './lib/catalog.js';

export const options = {
  scenarios: {
    browsing_users: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 5 },
        { duration: '20s', target: 5 },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '5s',
    },
  },
  thresholds: SLO_THRESHOLDS,
};

export function setup() {
  return { token: login() };
}

export default function (data) {
  const testCase = catalogCases[(__VU + __ITER) % catalogCases.length];

  listProducts();
  getProduct(testCase.productId);
  getCart(data.token);

  sleep(0.5 + Math.random());
}
