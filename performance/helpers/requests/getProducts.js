import http from 'k6/http';
import { URLSearchParams } from 'https://jslib.k6.io/url/1.0.0/index.js';


const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

export function listarEFiltrarProdutos (filters = {}, token) {
    const params = new URLSearchParams(filters);
    const urlCompleta = `${baseUrl}/products?${params.toString()}`;

    return http.get(
        urlCompleta,
        {
            headers: {
               'content-type': 'application/json',
               Authorization: `Bearer ${token}`
            }
        },
    );
};

export default listarEFiltrarProdutos; 