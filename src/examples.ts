const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>여행 기록</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #f4f7f8;
      font-family: 'Nanum Gothic', sans-serif;
    }

    article {
      width: min(380px, 86vw);
      background: white;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 12px 32px #183a461a;
    }

    img { width: 100%; display: block; }
    section { padding: 24px; }
    small { color: teal; letter-spacing: 2px; }
    h1 { font-size: 24px; margin: 12px 0; }
    p { color: #637078; margin: 0; }
  </style>
</head>
<body>
  <article>
    <img src="/lake.svg" alt="산과 호수">
    <section>
      <small>TRAVEL LOG · 01</small>
      <h1>호숫가의 아침</h1>
      <p>잔잔한 물결 위로 하루가 시작됩니다.</p>
    </section>
  </article>
</body>
</html>`;
const react = `import React, { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)
  return (
    <button onClick={() => setCount(count + 1)}>
      클릭 {count}회
    </button>
  )
}`;
export const examples = {
  HTML: html,
  CSS: "body { display: grid; place-items: center; height: 90vh; color: teal; }\nbutton { padding: 12px 24px; }",
  JavaScript: 'console.log("안녕하세요!")',
  TypeScript: 'const message: string = "안녕하세요!"\nconsole.log(message)',
  TSX: react,
  JSX: react,
  Python:
    "from math import sqrt\n\nfor i in range(1, 6):\n    print(i, sqrt(i))",
  SQL: "SELECT 'Miniplitter' AS name, 42 AS value;",
  Lua: 'print("Hello, Lua!")',
  Markdown: "# 미니플리터\n\n**Markdown** 미리보기",
  JSON: '{"hello":"world"}',
  WAT: `(module
  (func (export "main") (result i32)
    i32.const 40
    i32.const 2
    i32.add))`,
  "직접 설정": `// 아래 입력을 처리할 JavaScript 실행기를 작성하세요.
// import()로 브라우저용 언어 모듈을 불러올 수 있습니다.
async function run(source) {
  for (const line of source.split("\\n")) {
    if (line.startsWith("출력 ")) console.log(line.slice(3))
  }
}
// --- 입력 ---
출력 안녕하세요!`,
  SVG: '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="60" fill="teal"/></svg>',
};
export type Language = keyof typeof examples;
