const API_BASE_URL = '/api';

const api = {
    // Helpers to get token
    getToken: () => localStorage.getItem('sipilah_token'),
    setToken: (token) => localStorage.setItem('sipilah_token', token),
    clearToken: () => localStorage.removeItem('sipilah_token'),

    // Generic request handler
    request: async (endpoint, options = {}) => {
        const url = `${API_BASE_URL}${endpoint}`;

        // Setup headers
        const headers = options.headers || {};
        const token = api.getToken();
        if (token && !headers['Authorization']) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers,
            });

            // Safely parse JSON — handle empty or non-JSON responses
            let result;
            const text = await response.text();
            try {
                result = text ? JSON.parse(text) : { success: false, message: 'Empty response from server' };
            } catch (parseError) {
                console.error('JSON parse error:', parseError, 'Raw response:', text);
                result = { success: false, message: 'Server returned invalid response' };
            }

            if (!response.ok) {
                if (response.status === 401) {
                    api.clearToken();
                    localStorage.removeItem('sipilah_user');
                    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/onboarding') && !window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
                        window.location.href = '/login';
                    }
                }
                return { success: false, message: result.message || `Request failed (${response.status})` };
            }

            return result;
        } catch (error) {
            console.error(`API Error on ${endpoint}:`, error.message);
            // Return a safe error object instead of throwing
            return { success: false, message: error.message || 'Network connection failed' };
        }
    },

    get: (endpoint, options = {}) => api.request(endpoint, { ...options, method: 'GET' }),

    post: (endpoint, body, options = {}) => {
        const headers = options.headers || {};
        const isFormData = body instanceof FormData;

        if (!isFormData && !headers['Content-Type']) {
            headers['Content-Type'] = 'application/json';
        }

        return api.request(endpoint, {
            ...options,
            method: 'POST',
            body: isFormData ? body : JSON.stringify(body),
            headers,
        });
    },

    put: (endpoint, body, options = {}) => {
        const headers = options.headers || {};
        const isFormData = body instanceof FormData;

        if (!isFormData && !headers['Content-Type']) {
            headers['Content-Type'] = 'application/json';
        }

        return api.request(endpoint, {
            ...options,
            method: 'PUT',
            body: isFormData ? body : JSON.stringify(body),
            headers,
        });
    },

    delete: (endpoint, options = {}) => api.request(endpoint, { ...options, method: 'DELETE' }),
};

export default api;
