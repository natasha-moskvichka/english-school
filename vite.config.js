import { defineConfig } from 'vite';

export default defineConfig({
    base: process.env.VITE_BASE || '/english-school/',
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:3000',
                changeOrigin: true,
            },
        },
    },
});
