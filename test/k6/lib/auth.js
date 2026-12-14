import http from 'k6/http';
import { BASE_URL, LOGIN_EMAIL, LOGIN_PASSWORD } from './config.js';
import { recordResponse } from './metrics.js';

export function login() {
  const response = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({ email: LOGIN_EMAIL, password: LOGIN_PASSWORD }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { endpoint: 'auth_login' },
    },
  );
  recordResponse(response, 'auth_login', 200);

  if (response.status !== 200) {
    throw new Error(`Login falhou com HTTP ${response.status}. Verifique a API e as credenciais.`);
  }

  const payload = response.json();
  if (!payload.token) {
    throw new Error('A resposta do login não contém um token de autenticação.');
  }

  return payload.token;
}
