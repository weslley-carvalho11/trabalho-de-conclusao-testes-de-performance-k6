import http from 'k6/http';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000';

export function statusDaAplicacao () {
    return http.get(
        `${baseUrl}/status`,
        {
            headers: {
                'Content-Type': 'application/json'
            }
        }
    );
};

export default statusDaAplicacao; 