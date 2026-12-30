import { useState, useRef } from "react";
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  GripVertical,
  Undo2,
} from "lucide-react";
const voidTags =
  "area base br col embed hr img input link meta param source track wbr".split(
    " ",
  );
export default function Tree({
  code,
  change,
}: {
  code: string;
  change: (v: string) => void;
}) {
  const [doc] = useState(() =>
    new DOMParser().parseFromString(code, "text/html"),
  );
  const [active, select] = useState(doc.body as Element);
  const [tag, setTag] = useState("div");
  const [version, refresh] = useState(0);
  const history = useRef<string[]>([]);
  const drag = useRef<Element | null>(null);
  function save(undo = false) {
    if (!undo) history.current = [...history.current.slice(-49), code];
    change(
      (doc.doctype ? "<!DOCTYPE html>\n" : "") + doc.documentElement.outerHTML,
    );
    refresh(version + 1);
  }
  function container(el: Element) {
    return (
      !voidTags.includes(el.localName) &&
      !["script", "style", "textarea", "title"].includes(el.localName)
    );
  }
  function row(el: Element, i: number) {
    const kids = Array.from(el.children);
    return (
      <li key={i}>
        <div
          className={"row " + (active === el ? "active" : "")}
          draggable={el !== doc.body}
          onDragStart={() => (drag.current = el)}
          onDragEnd={() => (drag.current = null)}
          onDragOver={(e) => {
            if (container(el)) e.preventDefault();
          }}
          onDrop={(e) => {
            e.preventDefault();
            const node = drag.current;
            if (node && !node.contains(el) && container(el)) {
              el.append(node);
              select(node);
              save();
            }
          }}
        >
          <button onClick={() => select(el)}>
            <GripVertical size={14} />
            {"<" + el.localName + ">"}
            <span>
              {el.id
                ? "#" + el.id
                : el.getAttribute("class") ||
                  (!kids.length && el.textContent?.slice(0, 30))}
            </span>
          </button>
          {el !== doc.body && (
            <>
              <button
                title="위로"
                disabled={!el.previousElementSibling}
                onClick={() => {
                  el.previousElementSibling?.before(el);
                  save();
                }}
              >
                <ArrowUp />
              </button>
              <button
                title="아래로"
                disabled={!el.nextElementSibling}
                onClick={() => {
                  el.nextElementSibling?.after(el);
                  save();
                }}
              >
                <ArrowDown />
              </button>
              <button
                title="요소 삭제"
                onClick={() => {
                  if (el.contains(active)) select(el.parentElement!);
                  el.remove();
                  save();
                }}
              >
                <Trash2 />
              </button>
            </>
          )}
        </div>
        {kids.length > 0 && <ul>{kids.map(row)}</ul>}
      </li>
    );
  }
  return (
    <div className="tree">
      <div className="tools">
        <select
          aria-label="태그"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
        >
          {"div p h1 h2 span button img a section article ul li input label header footer main br"
            .split(" ")
            .map((t) => (
              <option key={t}>{t}</option>
            ))}
        </select>
        <button
          disabled={!container(active)}
          onClick={() => {
            const el = doc.createElement(tag);
            if (!voidTags.includes(tag)) el.textContent = "새 요소";
            active.append(el);
            select(el);
            save();
          }}
        >
          <Plus />
          자식 추가
        </button>
        <button
          title="트리 편집 취소"
          disabled={!history.current.length}
          onClick={() => {
            const prev = history.current.pop()!;
            doc.documentElement.innerHTML = new DOMParser().parseFromString(
              prev,
              "text/html",
            ).documentElement.innerHTML;
            select(doc.body);
            change(prev);
            refresh(version + 1);
          }}
        >
          <Undo2 />
        </button>
      </div>
      <ul>{row(doc.body, 0)}</ul>
      <form
        key={
          version + "-" + Array.from(doc.querySelectorAll("*")).indexOf(active)
        }
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          if (data.has("text")) active.textContent = String(data.get("text"));
          for (const attr of [
            "id",
            "class",
            "style",
            "href",
            "src",
            "alt",
            "placeholder",
          ])
            if (data.has(attr)) {
              const value = String(data.get(attr));
              if (value) active.setAttribute(attr, value);
              else active.removeAttribute(attr);
            }
          save();
        }}
      >
        <strong>{"<" + active.localName + ">"} 편집</strong>
        {!active.children.length && !voidTags.includes(active.localName) && (
          <label>
            텍스트
            <input name="text" defaultValue={active.textContent || ""} />
          </label>
        )}
        {[
          "id",
          "class",
          "style",
          ...((
            {
              img: ["src", "alt"],
              a: ["href"],
              input: ["placeholder"],
            } as Record<string, string[]>
          )[active.localName] || []),
        ].map((k) => (
          <label key={k}>
            {k}
            <input name={k} defaultValue={active.getAttribute(k) || ""} />
          </label>
        ))}
        <button className="primary">적용</button>
      </form>
    </div>
  );
}
