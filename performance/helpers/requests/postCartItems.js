import http from 'k6/http';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

export function adicionarItemAoCarrinho(produtoId, quantidade, token) {
    return http.post(
        `${baseUrl}/cart/items`,
        JSON.stringify({
            productId: produtoId,
            quantity: quantidade
        }
        ),
        {
            headers: {
                'Content-type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        }
    );
};

export default adicionarItemAoCarrinho;