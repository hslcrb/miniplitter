const literal = (s: string) => JSON.stringify(s).replaceAll("<", "\\u003c");
const script = (js: string) => "<script>" + js + "</script>";
const load = (name: string) =>
  '<script crossorigin="anonymous" src="' +
  location.origin +
  "/runtime/" +
  name +
  '.js"></script>';
const bridge = script(`
function report(...args){
 const line=document.createElement('pre')
 line.textContent=args.map(a=>{try{return typeof a==='object'?JSON.stringify(a,null,2):String(a)}catch{return String(a)}}).join(' ')
 line.style='white-space:pre-wrap;overflow-wrap:anywhere;margin:12px;font:14px/1.65 "Nanum Gothic Coding",monospace'
 document.body.append(line)
}
window.addEventListener('error',e=>report(e.message))
window.addEventListener('unhandledrejection',e=>report(String(e.reason)))
for(const key of ['log','warn','error','info'])console[key]=report
`);
export async function render(language: string, code: string) {
  if (language === "HTML" || language === "SVG") return code;
  if (language === "Markdown")
    return (await import("marked")).marked.parse(code);
  if (language === "CSS")
    return (
      "<style>" +
      code +
      "</style><main><h1>Miniplitter</h1><button>버튼</button></main>"
    );
  let out = '<!doctype html><meta charset="utf-8"><body>' + bridge;
  if (language === "직접 설정") {
    const marker = "// --- 입력 ---";
    const at = code.indexOf(marker);
    if (at === -1) throw Error(marker + " 줄을 추가하세요.");
    const adapter = code.slice(0, at) + "\nreturn run(source)";
    return (
      out +
      script(
        'new Function("source",' +
          literal(adapter) +
          ")(" +
          literal(code.slice(at + marker.length).replace(/^\r?\n/, "")) +
          ")",
      )
    );
  }
  if (language === "WAT") {
    return (
      out +
      load("wabt") +
      script(`
   WabtModule().then(async wabt=>{
    const mod=wabt.parseWat('main.wat',${literal(code)})
    const {instance}=await WebAssembly.instantiate(mod.toBinary({}).buffer)
    mod.destroy()
    report(instance.exports.main())
   })`)
    );
  }
  if (language === "JSON")
    return out + script("report(JSON.parse(" + literal(code) + "))");
  if (language === "SQL")
    return (
      out +
      load("sql-wasm") +
      script(`
 initSqlJs({locateFile:f=>'${location.origin}/runtime/'+f}).then(SQL=>{
 const db=new SQL.Database()
 for(const result of db.exec(${literal(code)})){
 const t=document.createElement('table')
 t.style='border-collapse:collapse;margin:16px;font:14px sans-serif'
 for(const cells of [result.columns,...result.values]){
 const row=t.insertRow()
 for(const value of cells){const cell=row.insertCell();cell.textContent=value??'NULL';cell.style='border:1px solid #ddd;padding:8px 14px'}
 }
 document.body.append(t)
 }
 db.close()})`)
    );
  if (language === "Lua")
    return (
      out +
      load("fengari-web") +
      script("fengari.load(" + literal(code) + ")()")
    );
  if (language === "Python") {
    const base = location.origin + "/runtime/";
    const worker = `importScripts('${base}pyodide.js')
 async function run(){
 const py=await loadPyodide({indexURL:'${base}',stdout:s=>postMessage([s]),stderr:s=>postMessage([s])})
 postMessage([])
 const value=await py.runPythonAsync(${literal(code)})
 if(value!=null)postMessage([String(value)])
 }
 run().catch(e=>postMessage([String(e)]))`;
    return (
      out +
      script(`report('Python 준비 중…')
 const w=new Worker(URL.createObjectURL(new Blob([${literal(worker)}],{type:'text/javascript'})))
 w.onmessage=e=>e.data.length?report(...e.data):document.querySelector('pre')?.remove()
 w.onerror=e=>report(e.message)
 `)
    );
  }
  if (language === "TSX" || language === "JSX" || language === "TypeScript") {
    const { transform } = await import("sucrase");
    const jsx = language.endsWith("X");
    const js = transform(code, {
      transforms: jsx
        ? ["typescript", "jsx", "imports"]
        : ["typescript", "imports"],
      production: true,
    }).code;
    return (
      out +
      (jsx ? '<div id="root"></div>' + load("react") : "") +
      script(`const exports={};new Function("exports",${literal(js)})(exports);
 if(exports.default && window.createRoot)createRoot(document.querySelector('#root')).render(React.createElement(exports.default))`)
    );
  }
  return out + script("new Function(" + literal(code) + ")()");
}
