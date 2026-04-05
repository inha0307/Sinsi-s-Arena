# 신시의 판 : 요괴와 환수 (MVP)

## 🛠 1. 절대 규칙
- 프로덕션 DB 직접 쿼리 및 `.env` 시크릿 파일 커밋 금지
- 모든 게임 로직은 '서버 권위(Server-Authoritative)' 원칙 준수

## 🏗 2. 아키텍처 트리
- `frontend/`: React Vite 기반 웹 클라이언트 (Port 5173)
- `backend/`: API(Port 3000) & Game Server/WebSocket(Port 4000)
- `shared/`: 공용 상수 및 카드 메타데이터 (`@card-game/shared`)
- `docker-compose.yml`: MySQL(3306), Redis(6379) 인프라 (예정)

## 🚀 3. 빌드 및 실행
- 인프라: `docker-compose up -d`
- 전체 설치: `yarn install` (루트에서 실행, Yarn Workspaces)
- 상세 실행 가이드: [frontend/CLAUDE.md](./frontend/CLAUDE.md), [backend/CLAUDE.md](./backend/CLAUDE.md)

## ⚖️ 4. 도메인 컨텍스트
- **Core Loop**: 무제한 코스트 기반 '하이리스크-하이리턴' 카드 배틀
- **Karma**: 매 턴 랜덤 지정되는 공격 불가 대상 시스템
