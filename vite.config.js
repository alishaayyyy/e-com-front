import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // Env variables load ho rahay hain
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: {
      proxy: {
        // Jab bhi code mein axios.get('/api/...') call hoga:
        '/api': {
          target: env.VITE_API_URL || 'http://localhost:5000/api',
          changeOrigin: true,
          secure: false,
          // Yeh part zaroori hai agar VITE_API_URL mein pehle se /api hai
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})