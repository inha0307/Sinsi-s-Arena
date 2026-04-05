# Backend

## 🚀 실행
- API + WebSocket 통합: `yarn workspace backend dev` (Port 3000)
- 환경 설정: `.env.example`을 복사해 `.env` 생성 후 실행

## 🏗 구조
- `src/server.js`: 엔트리포인트
- `src/api/routes/`: REST API 라우트
- `src/api/controllers/`: 요청 핸들러
- `src/game/engine.js`: 게임 엔진 (서버 권위 로직)
- `src/game/gameState.js`: 게임 상태 관리
- `src/game/damageCalc.js`: 데미지 계산
- `src/game/botLogic.js`: AI/봇 로직
- `src/socket/gameRoom.js`: 게임 룸 관리
- `src/socket/matchmaker.js`: 매치메이킹
- `src/config/index.js`: 환경설정 (포트, JWT, 게임 상수)
- `src/socket/index.js`: Socket.io 핸들러 진입점
- `src/api/middleware/auth.js`: JWT 인증 미들웨어
- `prisma/schema.prisma`: DB 스키마 (Prisma ORM)
- `shared/constants/events.js`: Socket 이벤트 상수 (상대 경로 참조)

## 🗄 DB
- ORM: Prisma
- DB: MySQL (docker-compose, Port 3306)
- 캐시: Redis (Port 6379)
- 마이그레이션: `yarn workspace backend prisma migrate dev`
