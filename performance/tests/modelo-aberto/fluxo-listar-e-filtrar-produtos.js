import http from 'k6/http';
import { check } from 'k6';
import { statusDaAplicacao } from '../../helpers/requests/getStatus.js';
import listarEFiltrarProdutos from '../../helpers/requests/getProducts.js';
import realizarLogin from '../../helpers/requests/postLogin.js';

http.setResponseCallback(http.expectedStatuses({ min: 200, max: 499 }));

export const options = {
  scenarios: {
    modelo_aberto: {
      executor: 'ramping-arrival-rate',
      startRate: 10,
      timeUnit: '1s',
      preAllocatedVUs: 20,
      maxVUs: 100,
      stages: [
        { target: 20, duration: '10s' },
        { target: 30, duration: '20s' },
        { target: 10, duration: '10s' },
      ]
    }
  },
  thresholds: {
    http_req_duration: ['avg<=400'],
    http_req_failed: ['rate<=0.01'],
  }
};

export function setup() {
  const resStatusApi = statusDaAplicacao();

  if (resStatusApi.status !== 200) {
    console.log(`Erro: A API não está em execuçao (status ${resStatusApi.status}) \n`);
  }

  const email = __ENV.ADMIN_EMAIL || 'admin@ecommerce.local';
  const senha = __ENV.ADMIN_PASSWORD || '123456';

  let resLogin = realizarLogin(email, senha);
  const token = resLogin.json('token');

  if (resLogin.status !== 200 || !token) {
    console.log(`Erro ao autenticar no setup (status ${resLogin.status}).`);
  }
  return { token };
}


export default function (data) {
  const produto = {
    search: 'Notebook Pro 15'
  }

  let resGetProducts = listarEFiltrarProdutos(produto, data);
  check(resGetProducts, { '/products - Produtos listados': (res) => res.status === 200 });
  // console.log('\n' + resGetProducts.body);
}
