import {
  lazy,
  Suspense,
  useState,
  useEffect,
  useRef,
  type CSSProperties,
} from "react";
import { createRoot } from "react-dom/client";
import {
  CodeXml,
  Network,
  Sun,
  Moon,
  Play,
  RotateCw,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  Monitor,
  Smartphone,
  Tablet,
  ChevronDown,
  Download,
  FileCode2,
} from "lucide-react";
import { examples, type Language } from "./examples";
import { render } from "./runtime";
import Tree from "./Tree";
import "./style.css";
const Editor = lazy(() => import("./Editor"));
const fontSheet = "/runtime/fonts.css";
const key = "miniplitter-v1";
function restore() {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}
const saved = restore();
const devices = [
  ["데스크톱", Monitor, "100%"],
  ["태블릿", Tablet, "768px"],
  ["모바일", Smartphone, "375px"],
] as const;
function App() {
  const [lang, setLang] = useState<Language>(
    Object.hasOwn(examples, saved.lang) ? saved.lang : "HTML",
  );
  const [files, setFiles] = useState<typeof examples>({
    ...examples,
    ...saved.files,
  });
  const code = files[lang];
  function change(value: string) {
    setFiles((f) => ({ ...f, [lang]: value }));
  }
  const [dark, theme] = useState(!!saved.dark);
  const [tree, toggle] = useState(false);
  const [full, expand] = useState(false);
  const [device, choose] = useState(0);
  const [copied, copy] = useState(false);
  const [ratio, resize] = useState(50);
  const [drag, dragging] = useState(false);
  const [revision, run] = useState(0);
  const [preview, show] = useState({ html: "", id: 0 });
  const [busy, loading] = useState(false);
  const [warning, warn] = useState(false);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        run((v) => v + 1);
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  useEffect(() => {
    const save = () => {
      try {
        localStorage.setItem(key, JSON.stringify({ lang, files, dark }));
        warn(false);
      } catch {
        warn(true);
      }
    };
    const t = setTimeout(save, 300);
    window.addEventListener("pagehide", save);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pagehide", save);
    };
  }, [lang, files, dark]);
  const last = useRef(-1);
  useEffect(() => {
    let cancelled = false;
    const delay = last.current !== revision ? 0 : lang === "Python" ? 850 : 230;
    const t = setTimeout(async () => {
      last.current = revision;
      loading(true);
      let html;
      try {
        html = await render(lang, code);
      } catch (e) {
        html =
          "<pre>" +
          String(e).replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
          "</pre>";
      }
      if (cancelled) return;
      const sheet = '<link rel="stylesheet" href="' + fontSheet + '">';
      html = /<head[\s>]/i.test(html)
        ? html.replace(/<head[^>]*>/i, (m) => m + sheet)
        : html.replace(/^(\s*<!doctype[^>]*>)?/i, "$&" + sheet);
      show((p) => ({ html, id: p.id + 1 }));
      loading(false);
    }, delay);
    return () => {
      clearTimeout(t);
      cancelled = true;
    };
  }, [code, lang, revision]);
  function download() {
    const ext =
      (
        {
          TypeScript: "ts",
          JavaScript: "js",
          Python: "py",
          Markdown: "md",
        } as Record<string, string>
      )[lang] || lang.toLowerCase();
    const a = document.createElement("a");
    a.download = "main." + ext;
    a.href = URL.createObjectURL(new Blob([code], { type: "text/plain" }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function adjust(n: number) {
    resize(Math.min(78, Math.max(22, n)));
  }
  return (
    <div className={"app" + (dark ? " dark" : "") + (full ? " full" : "")}>
      <header>
        <img src="/icon.svg" alt="" />
        <h1>Miniplitter</h1>
        <div className="spacer" />
        {warning && <small>저장 실패</small>}
        <a
          title="GitHub"
          aria-label="GitHub"
          href="https://github.com/hslcrb/miniplitter"
          target="_blank"
          rel="noreferrer"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.3 1.8 1.3 1.1 1.9 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.3-3.3-.2-.3-.6-1.5.1-3.2 0 0 1-.4 3.3 1.2a11 11 0 0 1 6 0c2.3-1.6 3.3-1.2 3.3-1.2.7 1.7.3 2.9.1 3.2.8.9 1.3 2 1.3 3.3 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5" />
          </svg>
        </a>
        <button
          title={dark ? "밝은 테마" : "어두운 테마"}
          onClick={() => theme(!dark)}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <i />
        <button
          className="primary"
          title="실행 (Ctrl + Enter)"
          onClick={() => run(revision + 1)}
        >
          <Play fill="currentColor" />
          실행
        </button>
      </header>
      <main
        ref={main}
        className={drag ? "drag" : ""}
        style={{ "--ratio": ratio + "%" } as CSSProperties}
      >
        <section className="left">
          <nav>
            <label className="language">
              <FileCode2 />
              {lang}
              <ChevronDown />
              <select
                aria-label="언어"
                value={lang}
                onChange={(e) => {
                  setLang(e.target.value as Language);
                  toggle(false);
                }}
              >
                {Object.keys(examples).map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            {lang === "HTML" && (
              <div className="group">
                {[CodeXml, Network].map((Icon, j) => (
                  <button
                    key={j}
                    aria-pressed={tree === !!j}
                    onClick={() => toggle(!!j)}
                  >
                    <Icon />
                    {j ? "트리" : "코드"}
                  </button>
                ))}
              </div>
            )}
            <div className="spacer" />
            <button
              title="코드 복사"
              onClick={async () => {
                await navigator.clipboard.writeText(code);
                copy(true);
                setTimeout(() => copy(false), 1200);
              }}
            >
              {copied ? <Check /> : <Copy />}
            </button>
            <button title="파일 다운로드" onClick={download}>
              <Download />
            </button>
          </nav>
          {tree ? (
            <Tree code={code} change={change} />
          ) : (
            <Suspense fallback={<pre>{code}</pre>}>
              <Editor {...{ lang, code, change, dark }} />
            </Suspense>
          )}
        </section>
        <div
          role="separator"
          aria-label="편집기 크기"
          aria-valuenow={ratio}
          tabIndex={0}
          className="divider"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragging(true);
          }}
          onLostPointerCapture={() => dragging(false)}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const r = main.current!.getBoundingClientRect();
            adjust(
              100 *
                (window.innerWidth <= 720
                  ? (e.clientY - r.top) / r.height
                  : (e.clientX - r.left) / r.width),
            );
          }}
          onKeyDown={(e) => {
            if (e.key.startsWith("Arrow"))
              adjust(
                ratio + (["ArrowRight", "ArrowDown"].includes(e.key) ? 3 : -3),
              );
          }}
        />
        <section className="right">
          <nav>
            <strong>
              <b className={busy ? "busy" : ""} />
              미리보기
            </strong>
            <div className="spacer" />
            <div className="group">
              {devices.map(([name, Icon], i) => (
                <button
                  key={name}
                  title={name}
                  aria-pressed={device === i}
                  onClick={() => choose(i)}
                >
                  <Icon />
                </button>
              ))}
            </div>
            <i />
            <button title="새로고침" onClick={() => run(revision + 1)}>
              <RotateCw />
            </button>
            <button
              title={full ? "축소" : "확대"}
              onClick={() => expand(!full)}
            >
              {full ? <Minimize2 /> : <Maximize2 />}
            </button>
          </nav>
          <div className="stage">
            <iframe
              sandbox="allow-scripts"
              key={preview.id}
              title="미리보기"
              style={{ width: devices[device][2] }}
              srcDoc={preview.html}
            />
          </div>
        </section>
      </main>
      <aside aria-label="광고">
        <strong>광고</strong>
      </aside>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
