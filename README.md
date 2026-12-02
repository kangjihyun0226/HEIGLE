# HEIGLE 브랜드 쇼케이스 웹사이트

순수 HTML / CSS / JavaScript + p5.js 로 만든 원페이지 브랜드 사이트입니다. (구매·결제 기능 없음)

## 실행 방법
1. VS Code 로 `HEIGLE` 폴더를 엽니다.
2. `index.html` 우클릭 → **Open with Live Server** (또는 파일을 브라우저로 직접 열기).
3. 인터넷 연결이 필요합니다. Pretendard · 대체 서체 · p5.js 를 CDN 에서 불러옵니다.

## 폴더 구조
```
HEIGLE/
├─ index.html              섹션 구조 (섹션마다 주석 표시)
├─ css/style.css           :root 변수(색·폰트·간격) + 섹션별 스타일
├─ css/responsive.css      태블릿(≤1024px) / 모바일(≤720px)
├─ js/main.js              네비게이션, 현재 섹션 표시, 스크롤 등장
├─ js/interactions.js      커스텀 커서, ABOUT 텍스트 하이라이트, 맛 조합 가로 스크롤
├─ js/wave.js              p5.js 물결 (BAGEL 섹션 배경)
└─ assets/
   ├─ images/              모든 이미지 (배경 제거 webp + 로고 png)
```

## 폰트
- 본문/UI: **Pretendard** (CDN 자동 로드)
- 영문 디스플레이: **케리스 케듀체 B** (jsDelivr CDN에서 로드)
  CDN 폰트를 불러오지 못하면 `Baloo 2` / `Jua` 로 대체됩니다.

## 자주 바꾸는 곳
| 바꾸고 싶은 것 | 위치 |
|---|---|
| 색상 | `css/style.css` 맨 위 `:root` (`--color-nutty`, `--color-berry`, `--color-grain` …) |
| 글자 크기 | `:root` 의 `--fs-*` 변수 |
| 섹션 여백 / 최대 너비 | `--section-y`, `--max-w`, `--gutter` |
| 물결 색·속도·높이 | `js/wave.js` 맨 위 `LAYERS` |
| 이미지 교체 | `assets/images/` 같은 파일명으로 덮어쓰기 |
| 맛 조합 추가 | `index.html` 의 `<article class="panel ...">` 복사 후 `style.css` 에 색 클래스 추가 |

## 이미지 파일 목록 (assets/images)
`hero-bagel` · `nutty` · `protein` · `berry` · `spread-nutty` · `spread-berry` · `spread-protein` · `combo-nutty` · `combo-berry` · `combo-protein` · `about-table` (이상 .webp) / `logo-lockup` · `wordmark-dark` · `wordmark-cream` (.png)

## 인터랙션 메모
- 커서: 마우스 기기에서만 동작, 터치 기기에서는 기본 커서 유지.
- 맛 조합: 마우스 휠(섹션이 화면을 채울 때) · 드래그 · 버튼 · 방향키 · 터치 스와이프. 처음/끝에서는 페이지가 정상 스크롤됩니다.
- 물결: 화면에 보일 때만 그려지며, 스크롤 속도에 따라 진폭이 살짝 변합니다.
- 시스템에서 "동작 줄이기"를 켜면 애니메이션이 꺼지고 물결은 정지 이미지로 표시됩니다.
