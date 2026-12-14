//INIT
import http from 'k6/http';
import { sleep, check } from 'k6';

/*export const options = {
  //sumaryTrendStats: ["avg", "max", "p(90)", "p(99)"],
  vus: 10,
  duration: '5s',
  //iterations: 50
};*/
export const options = {
/*stages: [
    { duration: '3s', target: 5 }, // Sobe de 0 para 5 usuários
    { duration: '5s', target: 5 }, // Mantém 5 usuários
    { duration: '2s', target: 10 }, // Sobe de 5 para 10 usuários
    { duration: '10s', target: 10 }, // Mantém 10 usuários
    { duration: '3s', target: 0 } // Reduz para 0 usuários
  ]*/
 vus:5,
 duration: '5s',
 thresholds: {
    //http_req_duration: ['avg<=200','p(95)<=250'], // 95% das requisições devem ser menores que 200ms
    http_req_duration: [{
      threshold: 'avg<=50',
      abortOnFail: true
    },
  {
      threshold: 'p(95)<=250',
      abortOnFail: true
  }], // 95% das requisições devem ser menores que 200ms
    http_req_failed: ['rate<=0.01'], // Taxa de falha deve ser menor que 1%
    http_reqs: ['count<=40'], // Pelo menos 40 requisições devem ser feitas
    vus_max: ['value<=4'], // Número máximo de usuários virtuais deve ser menor ou igual a 4
  },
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
  console.log(`Status code: ${res.status} Body: ${res.body}`);
  sleep(0.5);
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