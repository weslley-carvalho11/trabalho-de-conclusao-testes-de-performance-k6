import http from 'k6/http';
import realizarLogin from '../../helpers/requests/postLogin.js';
import checarUsuarioAutenticado from '../../helpers/requests/getAuthMe.js';
import { sleep, check } from 'k6';
import { statusDaAplicacao } from '../../helpers/requests/getStatus.js'
import cadastrarUsuario from '../../helpers/requests/postAuthRegister.js';
import { gerarNomeDeUsuario } from '../../utils/gerarNomeDeUsuario.js';

http.setResponseCallback(http.expectedStatuses({ min: 200, max: 499 }));

export const options = {
  scenarios: {
    modelo_fechado: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '5s', target: 5 },
        { duration: '10s', target: 10 },
        { duration: '10s', target: 10 },
        { duration: '5s', target: 0 }
      ],
    }
  },
  thresholds: {
    http_req_duration: ['avg<=400'],
    http_req_failed: ['rate<=0.01'],
  },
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

export default function() {
  const nome = gerarNomeDeUsuario();
  const email = `${nome}@email.com`;
  const senha = "123456";

  let resPostAuthRegister = cadastrarUsuario(nome, email, senha);
  check(resPostAuthRegister, { '/auth/register - Usuário criado': (res) => res.status === 201 });
  sleep(1);

  let resPostAuthLogin = realizarLogin(email, senha);
  check(resPostAuthLogin, { '/auth/login - JWT e usuário': (res) => res.status === 200 });
  sleep(1);


  const tokenNovoUsuario = resPostAuthLogin.json('token');
  let resGetAuthMe = checarUsuarioAutenticado(tokenNovoUsuario);
  check(resGetAuthMe, { '/auth/me - Usuário autenticado': (res) => res.status === 200 });
  sleep(1);
}

