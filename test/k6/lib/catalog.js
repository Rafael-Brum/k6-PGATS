import { SharedArray } from 'k6/data';
import http from 'k6/http';
import { BASE_URL, bearerHeaders } from './config.js';
import { recordResponse } from './metrics.js';

export const catalogCases = new SharedArray('catalog test data', function () {
  return JSON.parse(open('../data/catalog.json'));
});

export function listProducts() {
  const response = http.get(`${BASE_URL}/products?limit=20`, {
    tags: { endpoint: 'products_list' },
  });
  recordResponse(response, 'products_list', 200);
  return response;
}

export function searchProducts(testCase) {
  const query = encodeURIComponent(testCase.query);
  const response = http.get(`${BASE_URL}/search/products?q=${query}&limit=20`, {
    tags: { endpoint: 'products_search' },
  });
  recordResponse(response, 'products_search', 200);
  return response;
}

export function getProduct(productId) {
  const response = http.get(`${BASE_URL}/products/${productId}`, {
    tags: { endpoint: 'product_detail' },
  });
  recordResponse(response, 'product_detail', 200);
  return response;
}

export function getCart(token) {
  const response = http.get(`${BASE_URL}/cart`, {
    ...bearerHeaders(token),
    tags: { endpoint: 'cart_read' },
  });
  recordResponse(response, 'cart_read', 200);
  return response;
}
