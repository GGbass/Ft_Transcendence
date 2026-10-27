import axios from 'axios';
import { BACKEND_ORIGIN } from '../lib/serviceOrigins';

const api = axios.create({
    baseURL: BACKEND_ORIGIN,
    withCredentials: true,
    headers: {
        Accept: 'application/json',
    },
});

export default api;