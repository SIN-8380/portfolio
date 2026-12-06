import { cpSync, mkdirSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
for (const name of ["index.html", "css", "js", "images", "licenses"])
  cpSync(name, `dist/${name}`, { recursive: true });
console.log("Static production site copied to dist/.");
