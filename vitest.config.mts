import { defineConfig } from "vitest/config";

const root = import.meta.dirname;

/**
 * Unit and store tests (`tests/**`). Run with `npm test`.
 *
 * - `TZ=UTC` on purpose: the app must behave as institute time whatever the
 *   process zone is (`lib/tz.ts`), and a UTC host is where that bug bit.
 * - Store tests use the mock store on a throwaway file (`MOCK_DB_PATH`, set per
 *   test file), never the developer's `.local-db.json`.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": root,
      "server-only": `${root}/tests/stubs/server-only.ts`,
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    env: { TZ: "UTC" },
    // Store tests share one JSON file per worker; keep files isolated.
    pool: "vmForks",
    // Store tests do real file I/O and run in parallel; the defaults (5 s /
    // 10 s) are too tight on a busy Windows machine.
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
