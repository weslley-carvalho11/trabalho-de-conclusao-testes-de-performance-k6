import http from 'k6/http';


const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

export function listarPedidos (status, token) {
    const urlCompleta = `${baseUrl}/orders?status=${status}`;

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

export default listarPedidos; 
