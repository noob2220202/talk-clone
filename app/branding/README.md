# 앱 이름·아이콘 바꾸기

이 폴더의 파일만 바꾸면 다음 APK 빌드에 반영됩니다.

- `app-name.txt` — 폰 홈 화면에 보이는 앱 이름. 첫 줄만 씁니다(한글 가능).
- `icon.png` — 앱 아이콘. 정사각형 그림(512×512 이상 권장). 없으면 기본 아이콘을 씁니다.
  - 그림 전체가 아이콘 안에 들어가게 줄여서 넣고, 둘레는 그림 왼쪽 위 점의 색으로 채웁니다. 폰이 아이콘을 둥글게 자르므로 네 모서리는 조금 가려질 수 있습니다.
  - jpg 를 쓰려면 이름만 `icon.png` 로 바꾸면 됩니다(형식은 알아서 읽습니다).

## GitHub 웹에서 바꾸기 (프로그램 설치 필요 없음)
1. 저장소에서 `app/branding` 폴더로 들어갑니다.
2. 이름: `app-name.txt` → 연필(Edit) → 이름 고치고 → Commit changes.
3. 아이콘: Add file → Upload files → `icon.png` 올리기 → Commit changes.
4. 몇 분 뒤 Actions 탭의 "Android APK" 실행 결과에서 `talk-clone-debug-apk` 를 받습니다.

## 이 컴퓨터에서 확인하기
`app` 폴더에서 `npm run brand` 를 실행하면 안드로이드 프로젝트에 바로 적용됩니다.
