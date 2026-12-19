import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Windows(Hyper-V/WSL)가 5143~5242 포트를 예약해 기본 포트 5173을 쓸 수 없어 3000번 사용
  server: { port: 3000 },
  preview: { port: 3001 },
});
