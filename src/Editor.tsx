import { useEffect, useRef } from "react";
import * as m from "monaco-editor/esm/vs/editor/editor.api";
import "monaco-editor/esm/vs/editor/editor.all.js";
import "monaco-editor/esm/vs/language/html/monaco.contribution";
import "monaco-editor/esm/vs/language/css/monaco.contribution";
import "monaco-editor/esm/vs/language/typescript/monaco.contribution";
import "monaco-editor/esm/vs/language/json/monaco.contribution";
import Base from "monaco-editor/esm/vs/editor/editor.worker?worker";
import HTML from "monaco-editor/esm/vs/language/html/html.worker?worker";
import CSS from "monaco-editor/esm/vs/language/css/css.worker?worker";
import TS from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";
import JSONWorker from "monaco-editor/esm/vs/language/json/json.worker?worker";
import type { Language } from "./examples";
import "monaco-editor/esm/vs/basic-languages/html/html.contribution";
import "monaco-editor/esm/vs/basic-languages/css/css.contribution";
import "monaco-editor/esm/vs/basic-languages/typescript/typescript.contribution";
import "monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution";
import "monaco-editor/esm/vs/basic-languages/sql/sql.contribution";
import "monaco-editor/esm/vs/basic-languages/python/python.contribution";
import "monaco-editor/esm/vs/basic-languages/markdown/markdown.contribution";
import "monaco-editor/esm/vs/basic-languages/lua/lua.contribution";
Object.assign(self, {
  MonacoEnvironment: {
    getWorker(_: string, label: string) {
      const W =
        (
          {
            html: HTML,
            css: CSS,
            typescript: TS,
            javascript: TS,
            json: JSONWorker,
          } as Record<string, typeof Base>
        )[label] || Base;
      return new W();
    },
  },
});
import { emmetHTML, emmetCSS, emmetJSX } from "emmet-monaco-es";
emmetHTML(m);
emmetCSS(m);
emmetJSX(m, ["typescript", "javascript"]);
const modules: Record<string, string> = {
  math: "ceil floor gcd factorial sqrt log log2 pow degrees radians sin cos tan isclose isfinite pi e tau",
  random: "choice choices sample shuffle seed randint randrange random uniform",
  json: "dump dumps load loads JSONDecoder JSONEncoder",
  os: "listdir getcwd chdir mkdir makedirs path remove rename environ",
  sys: "argv path version platform stdin stdout stderr",
  datetime: "date datetime time timedelta timezone",
};
m.languages.registerCompletionItemProvider("python", {
  triggerCharacters: ["."],
  provideCompletionItems(model, pos) {
    const prefix = model
      .getLineContent(pos.lineNumber)
      .slice(0, pos.column - 1);
    const match = prefix.match(/(\w+)\.(\w*)$/);
    if (!match || !Object.hasOwn(modules, match[1])) return;
    return {
      suggestions: modules[match[1]].split(" ").map((label) => ({
        label,
        insertText: label,
        kind: m.languages.CompletionItemKind.Field,
        range: new m.Range(
          pos.lineNumber,
          pos.column - match[2].length,
          pos.lineNumber,
          pos.column,
        ),
      })),
    };
  },
});
const ts = m.languages.typescript;
for (const defaults of [ts.typescriptDefaults, ts.javascriptDefaults]) {
  defaults.setCompilerOptions({
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    jsx: ts.JsxEmit.React,
    allowJs: true,
    esModuleInterop: true,
    moduleResolution: ts.ModuleResolutionKind.NodeJs,
    allowNonTsExtensions: true,
  });
}
let loaded = false;
async function reactTypes() {
  if (loaded) return;
  loaded = true;
  const types = await import("../node_modules/@types/react/index.d.ts?raw");
  for (const d of [ts.typescriptDefaults, ts.javascriptDefaults])
    d.addExtraLib(
      types.default,
      "file:///node_modules/@types/react/index.d.ts",
    );
}
const snippets: Record<string, Record<string, string>> = {
  python: {
    def: "def ${1:name}(${2}):\n    $0",
    for: "for ${1:i} in range(${2:10}):\n    $0",
    ...Object.fromEntries(
      "print range list sum len max min map filter sorted enumerate zip float str int dict set tuple type bool isinstance open round abs any all dir help reversed input"
        .split(" ")
        .map((t) => [t, t + "($0)"]),
    ),
  },
  sql: {
    SELECT: "SELECT ${1:*} FROM ${2:table}",
    WHERE: "WHERE $0",
    INSERT: "INSERT INTO ${1:table} VALUES ($0)",
  },
  lua: { print: "print($0)", function: "function ${1:name}()\n  $0\nend" },
  typescript: {
    useState: "const [${1:value}, ${2:setValue}] = useState($0)",
    log: "console.log($0)",
  },
};
for (const [id, items] of Object.entries(snippets)) {
  m.languages.registerCompletionItemProvider(id, {
    provideCompletionItems(model, p) {
      const start = model.getWordUntilPosition(p).startColumn;
      return {
        suggestions: Object.entries(items).map(([label, insertText]) => ({
          label,
          insertText,
          insertTextRules:
            m.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          kind: m.languages.CompletionItemKind.Snippet,
          range: new m.Range(p.lineNumber, start, p.lineNumber, p.column),
        })),
      };
    },
  });
}
m.editor.defineTheme("paper", {
  base: "vs",
  inherit: true,
  rules: [
    { token: "tag", foreground: "126c91" },
    { token: "delimiter.html", foreground: "758292" },
    { token: "attribute.name", foreground: "99459b" },
    { token: "attribute.value", foreground: "ad452b" },
    { token: "attribute.name.css", foreground: "7052b4" },
    { token: "attribute.value.css", foreground: "146957" },
    { token: "tag.css", foreground: "b45222" },
  ],
  colors: {
    "editorLineNumber.foreground": "#98a1ae",
    "editor.lineHighlightBackground": "#f6f9fb",
    "editorLineNumber.activeForeground": "#384659",
  },
});
const models = new Map<Language, m.editor.ITextModel>();
export default function Editor({
  lang,
  code,
  change,
  dark,
}: {
  lang: Language;
  code: string;
  change: (v: string) => void;
  dark: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const editor = useRef<m.editor.IStandaloneCodeEditor | null>(null);
  useEffect(() => {
    const e = m.editor.create(ref.current!, {
      model: null,
      automaticLayout: true,
      fontFamily: '"Nanum Gothic Coding", monospace',
      fontSize: 15,
      lineHeight: 25,
      minimap: { enabled: false },
      lineNumbersMinChars: 3,
      scrollBeyondLastLine: false,
      padding: { top: 16 },
      wordWrap: "on",
      tabSize: 2,
      quickSuggestionsDelay: 35,
      quickSuggestions: { strings: true, other: true, comments: false },
      suggest: { preview: true, showWords: true },
      wordBasedSuggestions: "currentDocument",
      fixedOverflowWidgets: true,
      overviewRulerLanes: 0,
      hideCursorInOverviewRuler: true,
      scrollbar: { verticalScrollbarSize: 9 },
      guides: { indentation: false },
    });
    editor.current = e;
    document.fonts
      .load('15px "Nanum Gothic Coding"', "html 한글")
      .then(() => m.editor.remeasureFonts());
    return () => e.dispose();
  }, []);
  useEffect(() => {
    m.editor.setTheme(dark ? "vs-dark" : "paper");
  }, [dark]);
  useEffect(() => {
    const id =
      (
        {
          TSX: "typescript",
          JSX: "javascript",
          SVG: "html",
          WAT: "plaintext",
          "직접 설정": "plaintext",
        } as Record<string, string>
      )[lang] || lang.toLowerCase();
    if (lang === "TSX" || lang === "JSX") void reactTypes();
    const ext =
      ({ TypeScript: "ts", JavaScript: "js" } as Record<string, string>)[
        lang
      ] || lang.toLowerCase();
    const model =
      models.get(lang) ||
      m.editor.createModel(code, id, m.Uri.parse("file:///main." + ext));
    models.set(lang, model);
    if (model.getValue() !== code)
      model.pushEditOperations(
        [],
        [{ range: model.getFullModelRange(), text: code }],
        () => null,
      );
    editor.current!.setModel(model);
    const listener = model.onDidChangeContent(() => change(model.getValue()));
    return () => listener.dispose();
  }, [lang]);
  return <div ref={ref} className="editor" />;
}
