import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps file paths relative, so the build also runs as a Claude artifact
export default defineConfig({ base: './', plugins: [react()] });
