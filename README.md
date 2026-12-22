# DevNote

개발 지식과 학습 내용을 정리하고 탐색하는 정적 React 웹 앱입니다.

- **라이브 사이트**: https://keumss.github.io/devnote/

## 주요 기능

- **섹션그룹 기반 학습 로드맵**: 기초 → 중급 → 고급 → 실전 순서로 구성된 학습 노트 탐색 및 이전·다음 노트 이동
- **한국어 지원 검색**: 토픽·노트·섹션 직접 일치 우선 정렬과 한글 자모·초성 퍼지 검색(`Cmd/Ctrl + K`)
- **코드 하이라이팅 및 다크 모드**: 빌드 타임 Shiki 문법 강조, 코드 복사, 시스템 테마 연동 다크 모드
- **이어서 학습하기**: 마지막으로 읽던 노트와 토픽 위치 자동 저장

## 기술 스택

- React 19, TypeScript
- Vite 8
- Fumadocs MDX (Shiki)
- Tailwind CSS 4
- Fuse.js
- Vitest, Testing Library

## 로컬 실행 및 검증

```sh
npm install
npm run dev
```

전체 검증(타입 검사 · 단위 테스트 · 프로덕션 빌드 및 번들 예산 확인):

```sh
npm run lint && npm test && npm run build
```

## 콘텐츠 관리

- 학습 노트는 `content/<section>/<note>.mdx`, 섹션 순서와 섹션그룹은 `content/meta.json`에서 관리합니다.
- 콘텐츠 추가·수정은 AI 에이전트를 통해 수행하며, 구조와 작성·검증 규칙은 [AGENTS.md](AGENTS.md)를 따릅니다.
