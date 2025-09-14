import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // server: {                  //  \
  //   host: '192.168.100.3',   //   -- For mobile solution 1
  //   port: 5173,              //  /
  // }
})
