//INIT
import http from 'k6/http';
import { sleep, check } from 'k6';

/*export const options = {
  //sumaryTrendStats: ["avg", "max", "p(90)", "p(99)"],
  vus: 10,
  duration: '5s',
  //iterations: 50
};*/
// Modelo aberto
export const options = {
  scenarios: {
    constant_request_rate: {
      executor: 'constant-arrival-rate',
      rate: 10,
      duration: '20s',
      timeUnit: '1s',
      preAllocatedVUs: 3,
      maxVUs: 10,
    },
    ramping_arrival:{
      executor: 'ramping-arrival-rate',
      startRate: 2,
      timeUnit: '1s',
      preAllocatedVUs: 15,
      maxVUs: 20,
      stages:[
        {duration: '5s', target: 10},
        {duration: '10s', target: 10},
        {duration: '5s', target: 1}
      ]
    }
  }
};
  //SETUP
  //preparacao do teste - se necessario

//VU CODE
export default function() {
  let res = http.get('https://quickpizza.grafana.com');
  //let res = http.get('https://localhost:3000/users');
  check(res, {
     "O statuscode deve ser 200": (res) => res.status === 200,
     "O tempo de duração deve ser < 150ms": (res) => res.timings.duration < 150,
  });
  //console.log(`Status code: ${res.status} Body: ${res.body}`);
  //sleep(0.5); Em modelo aberto é ruim usar sleep, pois ele vai reduzir a taxa de requisições, que é o objetivo do teste. O sleep é usado em modelo fechado para simular o tempo de espera do usuário entre as requisições.
}

//TEARDOWN
//execução ao final do teste -se necessario

//comandos 
//k6 run --vus 8 --duration 10s test.js
//k6 run --out json=resultado.json test.js
//k6 run --out csv=resultado.csv test.js

/**
export default function () {
    const token = __ENV.TOKEN;
    let res = http.get('http://localhost:3000/users', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    check(res, { "O status code deve ser 200": (res) => res.status === 200 })
    console.log(`Status code: ${res.status} Body: ${res.body}`)
    sleep(0.5);
}
 */

