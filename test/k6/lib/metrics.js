import { Counter, Rate, Trend } from 'k6/metrics';
import { check } from 'k6';

export const endpointDuration = new Trend('business_endpoint_duration', true);
export const applicationErrors = new Rate('application_error_rate');
export const createdUsers = new Counter('created_users');

export function recordResponse(response, endpoint, expectedStatus) {
  endpointDuration.add(response.timings.duration, { endpoint });
  applicationErrors.add(response.status >= 500, { endpoint });

  check(response, {
    [`${endpoint}: HTTP ${expectedStatus}`]: (res) => res.status === expectedStatus,
  });
}
