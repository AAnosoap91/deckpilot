import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],base:'./',build:{outDir:'bundle',emptyOutDir:true},server:{port:5173},test:{environment:'jsdom',include:['tests/**/*.test.{ts,tsx}']}});
