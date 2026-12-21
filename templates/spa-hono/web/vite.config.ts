import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { z } from "zod";

const envSchema = z.object({
  API_URL: z.url().default("http://localhost:3001"),
});

export default defineConfig(({ mode }) => {
  const env = envSchema.parse(loadEnv(mode, process.cwd(), ""));

  return {
    plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), react()],
    server: {
      proxy: {
        "/api": env.API_URL,
      },
    },
  };
});
