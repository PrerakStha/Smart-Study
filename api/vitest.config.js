import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      MONGO_URI: 'mongodb://localhost:27017/test',
      JWT_SECRET: 'test-secret',
      GEMINI_API_KEY: '', // keeps your real key out of the tests
    },
  },
});