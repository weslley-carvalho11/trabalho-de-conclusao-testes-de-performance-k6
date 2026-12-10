import http from 'k6/http';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

function realizarLogin(email, password) {
    return http.post(
        `${baseUrl}/auth/login`,
        JSON.stringify({
            email: email,
            password: password
        }),
        {
            headers: {
                'Content-Type': 'application/json'
            }
        }
    );
};

export default realizarLogin