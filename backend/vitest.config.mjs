import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        fileParallelism: false,
        setupFiles: ['./tests/setup.js'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'html', 'json-summary'],
            all: true,
            include: ['src/**/*.js'],
            exclude: ['src/index.js'],
            thresholds: {
                lines: 85,
                statements: 85,
                branches: 80,
                functions: 85
            }
        }
    }
});
