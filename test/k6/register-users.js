import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL, SLO_THRESHOLDS } from './lib/config.js';
import { createdUsers, recordResponse } from './lib/metrics.js';

export const options = {
  scenarios: {
    registration_users: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 3 },
        { duration: '20s', target: 3 },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '5s',
    },
  },
  thresholds: SLO_THRESHOLDS,
};

export default function () {
  const email = `perf-${Date.now()}-${__VU}-${__ITER}-${Math.floor(Math.random() * 1000000000)}@example.test`;
  const response = http.post(
    `${BASE_URL}/auth/register`,
    JSON.stringify({
      name: `Performance VU ${__VU}`,
      email,
      password: 'PerfTest123!',
    }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { endpoint: 'auth_register' },
    },
  );

  recordResponse(response, 'auth_register', 201);
  check(response, {
    'cadastro retorna o e-mail enviado': (res) => res.json('user.email') === email,
  });
  if (response.status === 201) {
    createdUsers.add(1);
  }

  sleep(0.5 + Math.random());
}
