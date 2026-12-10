import http from 'k6/http';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

export function cadastrarUsuario(nome, email, password) {
    return http.post(
        `${baseUrl}/auth/register`,
        JSON.stringify({
            name: nome,
            email: email,
            password: password
        }),
        {
            headers: {
                'content-type': 'application/json'
            }
        }
    );
};

export default cadastrarUsuario;