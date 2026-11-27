const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiUrl
    ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
    : '/api';
const BACKEND_ORIGIN = rawApiUrl ? rawApiUrl.replace(/\/api$/, '') : '';

export function resolveAssetUrl(url?: string | null): string {
    if (!url) return '';
    if (
        url.startsWith('http://') ||
        url.startsWith('https://') ||
        url.startsWith('data:') ||
        url.startsWith('blob:')
    ) {
        return url;
    }
    if (url.startsWith('/') && BACKEND_ORIGIN) {
        return `${BACKEND_ORIGIN}${url}`;
    }
    return url;
}

interface ApiOptions {
    method?: string;
    body?: any;
    headers?: Record<string, string>;
}

async function request<T = any>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const token = localStorage.getItem('authToken');
    const headers: Record<string, string> = {
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    let fetchOptions: RequestInit = {
        method: options.method || 'GET',
        headers,
    };

    if (options.body) {
        if (options.body instanceof FormData) {
            fetchOptions.body = options.body;
            // Don't set Content-Type for FormData — browser will set it with boundary
        } else {
            headers['Content-Type'] = 'application/json';
            fetchOptions.body = JSON.stringify(options.body);
            fetchOptions.headers = headers;
        }
    }

    const res = await fetch(`${API_BASE}${endpoint}`, fetchOptions);

    if (res.status === 401) {
        if (token) {
            // Token expired or invalid — clear session and redirect
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            window.location.href = '/login';
            throw new Error('Session expired');
        }
        // No token — user isn't logged in, just throw without redirect
        throw new Error('Login required');
    }

    const contentType = res.headers.get('content-type') || '';
    let data: any = null;

    if (contentType.includes('application/json')) {
        data = await res.json();
    } else {
        const text = await res.text();
        data = text ? { message: text } : {};
    }

    if (!res.ok) {
        throw new Error(data.error || data.message || `Request failed (${res.status})`);
    }

    return data;
}

export const api = {
    get: <T = any>(endpoint: string) => request<T>(endpoint),
    post: <T = any>(endpoint: string, body?: any) => request<T>(endpoint, { method: 'POST', body }),
    put: <T = any>(endpoint: string, body?: any) => request<T>(endpoint, { method: 'PUT', body }),
    delete: <T = any>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
    upload: <T = any>(endpoint: string, formData: FormData, method = 'POST') =>
        request<T>(endpoint, { method, body: formData }),
};

export default api;
