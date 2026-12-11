import http from 'k6/http';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

export function criarPedidoAPartirDoCarrinho(token) {
    return http.post(
        `${baseUrl}/orders`,
        null,
        {
            headers: {
                'Content-type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        }
    );
};

export default criarPedidoAPartirDoCarrinho;