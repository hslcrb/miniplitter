import {
  mkdirSync,
  copyFileSync,
  readFileSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { buildSync } from "esbuild";
const dir = "public/runtime/";
mkdirSync(dir, { recursive: true });
for (const name of [
  "pyodide.js",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "pyodide-lock.json",
  "python_stdlib.zip",
  "pyodide.mjs",
  "../sql.js/dist/sql-wasm.js",
  "../sql.js/dist/sql-wasm.wasm",
  "../fengari-web/dist/fengari-web.js",
]) {
  copyFileSync("node_modules/pyodide/" + name, dir + name.split("/").pop());
}
buildSync({
  stdin: {
    contents: `import React from "react"; import * as Client from "react-dom/client";
Object.assign(window,{React,createRoot:Client.createRoot,require(name){
if(name==="react")return React;
if(name==="react-dom/client")return Client;
throw Error("지원하지 않는 모듈: "+name)
}})`,
    resolveDir: process.cwd(),
  },
  minify: true,
  bundle: true,
  outfile: dir + "react.js",
});
let notices = "";
for (const pkg of Object.keys(
  JSON.parse(readFileSync("package-lock.json", "utf8")).packages,
)) {
  if (!pkg) continue;
  const license = [
    "LICENSE",
    "LICENSE.txt",
    "LICENSE.md",
    "LICENSE-MIT",
    "LICENSE-MIT.txt",
    "License.txt",
  ].find((f) => existsSync(pkg + "/" + f));
  if (license)
    notices += pkg + "\n" + readFileSync(pkg + "/" + license, "utf8") + "\n\n";
}
writeFileSync(dir + "notices.txt", notices);
let fonts = "";
for (const style of [
  "nanum-gothic/400",
  "nanum-gothic/700",
  "nanum-gothic-coding/400",
]) {
  const path = "node_modules/@fontsource/" + style;
  fonts += readFileSync(path + ".css", "utf8").replaceAll(
    /\.\/files\/([\w.-]+)/g,
    (_, file) => {
      copyFileSync(
        path.slice(0, path.lastIndexOf("/")) + "/files/" + file,
        dir + file,
      );
      return "./" + file;
    },
  );
}
writeFileSync(dir + "fonts.css", fonts);
copyFileSync("node_modules/wabt/index.js", dir + "wabt.js");
