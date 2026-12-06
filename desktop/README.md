# Escape from Death — PC 앱

이 폴더는 웹 게임(`index.html`)을 윈도우·맥 설치 파일로 만드는 설정입니다.

## 설치 파일 받는 법
1. 저장소 맨 위 **Releases** → **PC 앱 (최신)** 을 엽니다.
2. 윈도우: `EscapeFromDeath-win-x64.exe` / 맥: `EscapeFromDeath-mac-universal.dmg` 를 받아 실행합니다.

`index.html`·`audio`·`fonts`·`icons` 또는 이 폴더가 바뀌어 main 브랜치에 올라가면 GitHub Actions가 자동으로 새 설치 파일을 만듭니다.
(Actions 탭 → "PC 앱 빌드" → Run workflow 로 직접 실행할 수도 있습니다.)

## 자동 업데이트
설치한 앱은 켤 때마다(또는 F5로 새로고침할 때마다) 인터넷에서 최신 게임 파일을 받아 실행합니다.
게임이 업데이트되어도 다시 설치할 필요가 없습니다. 인터넷이 없으면 마지막으로 받아 둔 버전으로 실행됩니다.
(앱 자체 껍데기가 바뀔 때만 새 설치 파일을 받으면 됩니다.)

## 조작
- F11: 전체 화면 켜기/끄기
- F5 또는 Ctrl+R: 새로고침
- Ctrl+Shift+I: 개발자 도구 (문제 확인용)

## 직접 빌드하기 (선택)
Node.js 설치 후 이 폴더에서:
```
mkdir app && cp -r ../index.html ../audio ../fonts ../icons app/
npm install
npm run build
```
`dist` 폴더에 설치 파일이 생깁니다.
