# Frontend

## 🚀 실행
- 개발 서버: `yarn workspace frontend dev` (Port 5173)
- 빌드: `yarn workspace frontend build`

## 🏗 구조
- `src/components/`: 재사용 UI 컴포넌트
- `src/features/`: 기능별 모듈 (게임, 로비 등)
- `src/store/`: 상태 관리
- `src/utils/`: 유틸리티 함수
- `src/assets/`: 이미지, 폰트 등 정적 파일

## 🔌 서버 연결
- API: `http://localhost:3000`
- WebSocket: `ws://localhost:4000`
- 공용 이벤트 상수: `@card-game/shared/constants/events`
