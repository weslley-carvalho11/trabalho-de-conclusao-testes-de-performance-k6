import http from 'k6/http';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

export function consultarProduto(produtoId, token) {
    return http.get(
        `${baseUrl}/products/${produtoId}`,
        {
            headers: {
                'content-type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        }
    );
};

export default consultarProduto;