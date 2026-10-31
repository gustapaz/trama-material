declare module "*.ractive" {
  import type { ParsedTemplate } from "ractive";
  const template: ParsedTemplate;
  export default template;
}
declare module "ractive/runtime.mjs" {
  import Ractive from "ractive";
  export default Ractive;
}
