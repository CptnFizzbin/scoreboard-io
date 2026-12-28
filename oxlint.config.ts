import fizzbin from "@cptn-fizzbin/oxlint-plugin"
import { defineConfig } from "oxlint"

export default defineConfig({
  extends: [fizzbin.configs.recommended],
  env: { browser: true },
  ignorePatterns: ["src/integrations/tanstack-router/route-tree.gen.ts"],
  overrides: [
    {
      files: ["*.config.ts"],
      env: { node: true },
    },
    {
      files: ["src/**"],
      plugins: ["unicorn"],
      rules: {
        "unicorn/filename-case": ["error", { case: "kebabCase" }],
      },
    },
  ],
})
