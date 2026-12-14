import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://bsmart-backend-dev.bsmart.workers.dev/api';

// Create an Axios instance
const api = axios.create({
	baseURL: API_BASE_URL,
	headers: {
		'Content-Type': 'application/json',
	},
});

// Add a request interceptor to attach the token
api.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem('token');
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

// Add a response interceptor to handle 401 errors (optional but good practice)
api.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response && error.response.status === 401) {
			// Only force a redirect when a session actually existed and got
			// rejected (expired/revoked token) — a guest browsing a public page
			// (Home, Reels, Promote, the marketplace) will routinely hit 401s
			// from auth-only calls like wallet/notifications, and those are
			// expected, not a reason to yank them to /login.
			const hadToken = !!localStorage.getItem('token');
			localStorage.removeItem('token');
			if (hadToken) {
				window.location.href = '/login'; // Force redirect
			}
		}
		return Promise.reject(error);
	}
);

export default api;
