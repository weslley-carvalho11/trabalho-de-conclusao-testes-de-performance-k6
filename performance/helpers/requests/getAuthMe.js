import http from 'k6/http';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

export function checarUsuarioAutenticado(token) {
    return http.get(
        `${baseUrl}/auth/me`,
        {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        }
    );
}

export default checarUsuarioAutenticado;