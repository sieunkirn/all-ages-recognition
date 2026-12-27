# All-Ages Recognition

Pacific Buoy-inspired 생장인식 UI 프로토타입입니다. React, TypeScript, Vite로 만들었습니다.

## 실행

```bash
npm install
npm run dev
```

개발 서버를 띄운 뒤 터미널에 표시된 로컬 주소를 여세요.

## 화면 흐름

1. 퍼즐 인트로와 시작 로딩 화면
2. 해골 이미지를 눌러 사진 업로드
3. 등록 완료 안내 화면
4. 결과 화면

사진은 브라우저에서 미리보기로 표시됩니다. 현재 AI 얼굴 인식 엔진과 데이터베이스는 연결되어 있지 않으며, 결과 화면에 모델 점수는 표시하지 않습니다.

## 빌드

```bash
npm run build
npm run preview
```

Figma에서 가져온 원본 PNG는 `design-assets/figma-recognition`에 보관합니다. 웹 화면에서는 용량을 줄인 WebP 에셋을 사용합니다.
