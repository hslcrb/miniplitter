# Miniplitter · 미니플리터

[code.rhee.life](https://code.rhee.life/)에서 코드를 입력하면 옆에 결과가 나타납니다. 화면이 좁으면 편집기 아래에 결과가 표시됩니다. 로그인 없이 사용할 수 있습니다.

## 사용법

- 왼쪽 위에서 언어를 고르세요. 언어마다 마지막 코드를 브라우저에 따로 보관합니다. 공유 기기에서는 민감한 정보를 입력하지 마세요.
- 제안을 보려면 Ctrl+Space, 즉시 다시 실행하려면 Ctrl+Enter 또는 ⌘+Enter를 누릅니다. HTML에서 `ul>li*3`을 입력하고 Emmet 제안을 수락해 보세요.
- HTML의 **트리**에서 부모를 고른 다음 태그를 선택하고 **자식 추가**를 누르세요. 요소를 다른 부모 위에 놓거나 화살표로 순서를 바꿀 수 있습니다. 속성은 **적용**을 눌러 반영합니다.
- 구분선을 끌거나 선택한 뒤 방향키로 폭을 바꿉니다. 미리보기 확대는 Esc로 닫습니다. 기기 버튼은 최대 폭을 바꾸며 실제 기기의 브라우저를 에뮬레이션하지 않습니다.
- 파일 다운로드는 현재 편집 중인 소스 한 개를 저장합니다. 예제의 `/lake.svg`는 이 사이트의 정적 자산입니다.

## 실행 범위

| 입력 | 결과와 제약 |
| --- | --- |
| HTML, SVG | 스크립트 실행이 허용된 별도 프레임. HTML에 CSS와 JS를 함께 쓸 수 있습니다. |
| CSS | 기본 제목과 버튼에 적용됩니다. |
| JavaScript, TypeScript | 브라우저 DOM과 콘솔 출력. TypeScript는 Sucrase로 타입을 지우고 실행합니다. |
| JSX, TSX | React와 react-dom/client를 내장합니다. 기본 내보내기 컴포넌트를 마운트합니다. 임의 npm 패키지를 자동 설치하지 않습니다. |
| Python | Pyodide와 Web Worker. 표준 라이브러리, 임시 파일 시스템과 `from js import URL` 같은 워커용 Web API를 이용할 수 있습니다. 실행마다 초기화됩니다. |
| SQL, Lua | 메모리 SQLite와 Fengari를 사용합니다. |
| Markdown, JSON | 렌더링된 문서와 들여쓰기한 데이터를 표시합니다. |
| WAT | WebAssembly 텍스트를 컴파일하고 내보낸 main 함수를 인자 없이 호출합니다. |
| 직접 설정 | `// --- 입력 ---` 위의 JavaScript 함수 `run(source)`가 아래 원문을 받습니다. CORS를 허용하는 브라우저용 모듈을 동적 import로 연결할 수 있습니다. |

각 모드는 독립적입니다. 지원 목록 밖의 언어에는 호환되는 인터프리터 또는 컴파일러가 필요합니다. 운영체제 가상 머신과 영구 Python venv는 제공하지 않습니다.

사이트는 사용자 코드를 서버에 보내 실행하지 않습니다. 실행한 코드 자체는 네트워크에 요청을 보낼 수 있고 무한 루프는 탭을 멈출 수 있습니다. 신뢰할 수 있는 코드만 실행하세요. 자동 저장은 현재 브라우저의 localStorage를 사용합니다.

## 개발

Node.js 24에서 다음 명령을 사용합니다.

```sh
npm ci
npm run dev
```

```sh
npm run build
npx playwright install chromium
npm test
```

시스템 Chromium을 쓰려면 CHROMIUM에 실행 경로를 지정합니다. TEST_URL에 배포 주소를 설정하면 같은 테스트를 배포본에서 실행합니다.

Cloudflare Workers Builds가 main을 감시합니다. 정적 결과물 dist만 배포합니다. GitHub Actions 워크플로는 없습니다. [개발기](DEVELOPMENT.md)에서 구현과 배포 검증 과정을 확인할 수 있습니다.

## 라이선스

Copyright © 2026 Rheehose (hslcrb). 자체 코드와 호수 삽화는 [MIT](LICENSE)로 배포합니다.

나눔고딕과 나눔고딕코딩은 [SIL OFL 1.1](public/licenses/)을 따릅니다. [Pyodide 0.28.3 원본](https://github.com/pyodide/pyodide/tree/0.28.3)은 MPL 2.0입니다. 제삼자 패키지는 각각의 라이선스를 따릅니다. [빌드 시 수집한 고지문](https://code.rhee.life/runtime/notices.txt)을 제공합니다.
