import { check } from 'k6';
import { Rate, Trend } from 'k6/metrics';
import adicionarItemAoCarrinho from '../../helpers/requests/postCartItems.js';
import consultarProduto from '../../helpers/requests/getProductsId.js';
import { statusDaAplicacao } from '../../helpers/requests/getStatus.js';
import realizarLogin from '../../helpers/requests/postLogin.js';
import criarPedidoAPartirDoCarrinho from '../../helpers/requests/postOrders.js';
import listarPedidos from '../../helpers/requests/getOrders.js';

function criarMetricasDoEndpoint(nome) {
    return {
        duracao: new Trend(`${nome}_duracao`, true),
        sucesso: new Rate(`${nome}_sucesso`),
    };
}

const metricas = {
    getStatus: criarMetricasDoEndpoint('get_status'),
    postAuthLogin: criarMetricasDoEndpoint('post_auth_login'),
    getProductsId: criarMetricasDoEndpoint('get_products_id'),
    postCartItems: criarMetricasDoEndpoint('post_cart_items'),
    postOrders: criarMetricasDoEndpoint('post_orders'),
    getOrders: criarMetricasDoEndpoint('get_orders'),
};

function registrarMetricas(endpoint, resposta, sucesso) {
    endpoint.duracao.add(resposta.timings.duration);
    endpoint.sucesso.add(sucesso);
}

export const options = {
scenarios: {
    modelo_aberto: {
      executor: 'ramping-arrival-rate',
      startRate: 10,
      timeUnit: '1s',
      preAllocatedVUs: 20,
      maxVUs: 100,
      stages: [
        { target: 5, duration: '5s' },
        { target: 10, duration: '10s' },
        { target: 3, duration: '5s' },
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
    registrarMetricas(metricas.getStatus, resStatusApi, resStatusApi.status === 200);

    if (resStatusApi.status !== 200) {
        console.log(`Erro: A API não está em execuçao (status ${resStatusApi.status}) \n`);
    }

    const email = __ENV.ADMIN_EMAIL || 'admin@ecommerce.local';
    const senha = __ENV.ADMIN_PASSWORD || '123456';

    const resLogin = realizarLogin(email, senha);
    registrarMetricas(metricas.postAuthLogin, resLogin, resLogin.status === 200);
    const token = resLogin.json('token');

    if (resLogin.status !== 200 || !token) {
        console.log(`Erro ao autenticar no setup (status ${resLogin.status}).`);
    }
    return { token };
};

export default function (data) {
    const produtoId = 798;
    const quantidade = 1;

    const resGetProductsId = consultarProduto(produtoId, data.token);
    const produtoConsultado = check(resGetProductsId, {'/products/{id} - Consultar produto': (res) => res.status === 200});
    registrarMetricas(metricas.getProductsId, resGetProductsId, produtoConsultado);

    if (resGetProductsId.json('stock') <= 0){
        console.log('Acabou o estoque');
    }

    const resPostCartItem = adicionarItemAoCarrinho(produtoId, quantidade, data.token);
    const itemAdicionado = check(resPostCartItem, {'/cart/items - Adicionar item ao carrinho': (res) => res.status === 201});
    registrarMetricas(metricas.postCartItems, resPostCartItem, itemAdicionado);

    const resPostOrders = criarPedidoAPartirDoCarrinho(data.token);
    const pedidoCriado = check(resPostOrders, {'POST /orders - Criar pedido a partir do carrinho': (res) => res.status === 201});
    registrarMetricas(metricas.postOrders, resPostOrders, pedidoCriado);

    const status = "PENDING";
    const resGetOrders = listarPedidos(status, data.token);
    const pedidosListados = check(resGetOrders, {'GET /orders - Listar pedidos': (res) => res.status === 200});
    registrarMetricas(metricas.getOrders, resGetOrders, pedidosListados);
};
