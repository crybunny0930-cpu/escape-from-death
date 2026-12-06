# Escape from Death — 안드로이드 앱

웹 게임(`index.html`)을 안드로이드 앱(.apk)으로 감싸는 설정입니다. (Capacitor 사용)

## 설치 파일 받는 법
1. 저장소 **Releases → 안드로이드 앱 (최신)** 을 휴대폰에서 엽니다.
2. `EscapeFromDeath-android.apk` 를 받아 실행합니다.
3. "출처를 알 수 없는 앱" 설치를 허용하라는 창이 뜨면 허용합니다.

`index.html` · `audio` · `fonts` · `icons` 또는 이 폴더가 바뀌어 main 브랜치에 올라가면 GitHub Actions가 자동으로 새 apk를 만듭니다.
새 apk는 기존 앱 위에 덮어 설치되며, 저장 데이터는 그대로 남습니다.

## 서명에 대해
- `debug.keystore` 는 **테스트 배포 전용** 서명 키입니다. 덮어 설치가 되도록 매번 같은 키로 서명합니다.
- 구글 플레이에 출시할 때는 이 키를 쓰지 말고, 새 업로드 키를 만들어 GitHub Secrets에 넣은 뒤 출시용(release) 빌드를 따로 만듭니다.
