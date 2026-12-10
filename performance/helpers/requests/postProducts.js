import http from 'k6/http';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

export function criarProduto(product = {}, token) {
    return http.post(
        `${baseUrl}/products`,
        JSON.stringify(product),
        {
            headers: {
                'content-type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        }
    );
};

export default criarProduto; 