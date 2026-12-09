# World Clock Widget 🌏

맥·윈도우 바탕화면에 띄워 두는 **세계 시간 위젯**입니다. 원하는 나라·도시를 검색해서 추가하면 현지 시간, 날짜, 낮/밤, 내 시간과의 시차가 함께 표시됩니다.

## 주요 기능
- 나라·도시 검색: 한국어/영어/중국어/일본어로 검색 (예: `일본`, `뉴욕`, `上海`, `パリ`). 전 세계 300여 개 시간대 지원
- 카드마다 현지 시간 · 날짜(어제/내일 표시) · 낮☀/밤☾ · UTC 오프셋 · 내 시간과의 차이
- 썸머타임(DST) 자동 반영
- 드래그로 순서 변경, 도시 이름 더블클릭으로 이름 바꾸기 (예: "도쿄" → "일본 거래처")
- 항상 위에 표시, 투명도, 다크/라이트 테마, 작게 보기, 12/24시간제, 초 표시
- 컴퓨터 켤 때 자동 실행, 트레이(윈도우) / 메뉴바(맥) 아이콘
- UI 언어: 한국어 · English · 中文 · 日本語 (시스템 언어 자동 감지)

---

## 1. 내 컴퓨터에서 바로 실행해 보기
[Node.js](https://nodejs.org) (LTS)를 설치한 뒤, 이 폴더에서:

```bash
npm install
npm start
```

## 2. 설치 파일 만들어서 다른 사람에게 배포하기 (GitHub 이용, 무료)

맥용 `.dmg`는 맥에서만 빌드할 수 있기 때문에, GitHub이 맥·윈도우 서버에서 대신 빌드해 주도록 설정해 두었습니다 (`.github/workflows/release.yml`).

1. GitHub에서 새 저장소(repository)를 만듭니다. 예: `world-clock-widget` (Public 권장 — 다른 사람이 다운로드할 수 있음)
2. 이 폴더를 그 저장소에 올립니다.
   ```bash
   git init
   git add .
   git commit -m "first release"
   git branch -M main
   git remote add origin https://github.com/<내아이디>/world-clock-widget.git
   git push -u origin main
   ```
3. 버전 태그를 올리면 자동 빌드가 시작됩니다.
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
4. 약 5~10분 뒤 저장소의 **Releases** 페이지에 설치 파일이 올라옵니다. 이 링크를 공유하면 됩니다.
   `https://github.com/<내아이디>/world-clock-widget/releases/latest`

| 파일 | 대상 |
|---|---|
| `WorldClockWidget-1.0.0-mac-universal.dmg` | 맥 (Apple 칩 · Intel 모두) |
| `WorldClockWidget-1.0.0-win-x64.exe` | 윈도우 설치형 |
| `WorldClockWidget-1.0.0-portable.exe` | 윈도우 무설치 (더블클릭 실행) |

**새 버전 배포**: 코드 수정 → `package.json`의 `version`을 올림(예: 1.0.1) → 커밋·푸시 → `git tag v1.0.1 && git push origin v1.0.1`

## 3. 받는 사람이 처음 열 때 (코드서명 안 된 앱 경고)
유료 개발자 인증서 없이 빌드했기 때문에 처음 한 번 경고가 뜹니다. 앱에는 문제가 없습니다.

- **윈도우**: "Windows의 PC 보호" 창 → **추가 정보** → **실행**
- **맥**: 앱 실행 시 차단되면 → **시스템 설정 → 개인정보 보호 및 보안** → 아래쪽 **"그래도 열기"**
  - "손상되었기 때문에 열 수 없습니다"가 뜨면 터미널에서 한 번 실행:
    `xattr -cr "/Applications/World Clock Widget.app"`

경고를 없애려면 Apple Developer Program(연 $99) 인증서와 윈도우 코드서명 인증서가 필요합니다. 필요해지면 `release.yml`에 인증서만 추가하면 됩니다.

---

## 파일 구조
```
main.js            앱 창·트레이·설정 저장 (Electron 메인)
preload.js         화면 ↔ 메인 연결
src/index.html     위젯 화면
src/style.css      디자인
src/app.js         시계·검색·설정 로직
src/tzdata.js      시간대 ↔ 나라 데이터
build/             앱 아이콘
.github/workflows/release.yml   맥·윈도우 자동 빌드 & 배포
```
