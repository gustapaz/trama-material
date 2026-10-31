import { defineConfig } from "vite";
import Ractive from "ractive";
export default defineConfig({
  base: "/trama-material/",
  plugins: [
    {
      name: "compile-ractive",
      enforce: "pre",
      transform(source, id) {
        if (!id.endsWith(".ractive")) return;
        return {
          code: "export default " + JSON.stringify(Ractive.parse(source)),
          map: null,
        };
      },
    },
  ],
});
