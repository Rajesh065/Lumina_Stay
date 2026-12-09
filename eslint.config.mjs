import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Intentional: we sync state from the URL / localStorage after hydration
      // (reading them during render would cause SSR hydration mismatches).
      "react-hooks/set-state-in-effect": "off",
      // Remote hotel photos use a SafeImage fallback component, not next/image.
      "@next/next/no-img-element": "off",
    },
  },
];

export default config;
