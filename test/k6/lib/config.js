export const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

export const LOGIN_EMAIL = __ENV.LOGIN_EMAIL || 'admin@ecommerce.local';
export const LOGIN_PASSWORD = __ENV.LOGIN_PASSWORD || '123456';

export const SLO_THRESHOLDS = {
  http_req_duration: ['avg<=400'],
  http_req_failed: ['rate<=0.01'],
  application_error_rate: ['rate<=0.01'],
};

export function bearerHeaders(token) {
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  };
}
