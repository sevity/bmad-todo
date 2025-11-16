# TODO API - PRD

---

## 목표

- 5분 안에 배포 가능한 간단한 TODO API 구축
- 학습자와 프로토타입 개발자를 위한 참조 구현 제공
- 데이터베이스 없이 메모리 기반으로 작동하는 경량 솔루션

## 배경

개발자들이 학습이나 프로토타입 제작 시 간단한 TODO API가 필요하지만, 기존 솔루션은 인증, DB 설정 등 불필요한 복잡성이 많습니다. Node.js + Express로 최소한의 의존성만 사용하는 단순한 API를 제공합니다.

---

## 기능 요구사항 (FR)

**FR1:** TODO 생성 - `POST /todos` (title 필수)
**FR2:** 전체 TODO 조회 - `GET /todos`
**FR3:** 완료 상태 토글 - `PUT /todos/:id/toggle`
**FR4:** TODO 삭제 - `DELETE /todos/:id`
**FR5:** 존재하지 않는 TODO 접근 시 404 반환
**FR6:** title 누락 시 400 반환
**FR7:** 빈 title 거부 (공백만 있는 경우 포함)
**FR8:** 자동 증가 ID 생성
**FR9:** 새 TODO의 completed 기본값 false
**FR10:** CORS 활성화

---

## 비기능 요구사항 (NFR)

**NFR1:** 무료 호스팅 플랫폼 배포 가능 (Railway, Render 등)
**NFR2:** 응답 시간 100ms 이내 (로컬 환경)
**NFR3:** 초급 개발자가 이해 가능한 코드
**NFR4:** 프로젝트 크기 10MB 이하
**NFR5:** 서버 시작 5초 이내
**NFR6:** 동시 100개 요청 처리
**NFR7:** REST 표준 준수
**NFR8:** Node.js 18+ 지원
**NFR9:** README로 5분 내 설정 가능
**NFR10:** 메모리 기반 (재시작 시 데이터 초기화 허용)

---

## API 엔드포인트

### POST /todos
- 요청: `{ "title": "string" }`
- 응답: `201 Created`, `{ "id": 1, "title": "...", "completed": false }`
- 에러: `400` (title 누락/빈값)

### GET /todos
- 요청: 없음
- 응답: `200 OK`, `[{ "id": 1, "title": "...", "completed": false }, ...]`

### PUT /todos/:id/toggle
- 요청: 없음
- 응답: `200 OK`, `{ "id": 1, "title": "...", "completed": true }`
- 에러: `404` (TODO 없음)

### DELETE /todos/:id
- 요청: 없음
- 응답: `204 No Content`
- 에러: `404` (TODO 없음)

### 데이터 모델
```javascript
{
  id: number,        // 자동 증가
  title: string,     // 필수, 비어있지 않음
  completed: boolean // 기본값 false
}
```

---

## 기술 스택

- **런타임:** Node.js 18+
- **프레임워크:** Express.js
- **미들웨어:** express.json(), cors
- **저장소:** In-memory 배열
- **개발도구:** nodemon
- **테스트:** 수동 (Postman, curl)
- **배포:** Railway/Render 등 무료 플랫폼

---

## 구현 스토리

### Story 1: 프로젝트 초기 설정
- package.json 생성 (express, cors 설치)
- server.js 생성 및 Express 앱 초기화
- CORS, JSON 미들웨어 설정
- GET /health 엔드포인트 추가
- 서버 시작 (PORT 환경변수, 기본 3000)

### Story 2: TODO 생성 (POST /todos)
- title 검증 (필수, 빈값 체크)
- 자동 증가 ID 생성
- completed: false 기본값 설정
- 메모리 배열에 저장
- 201 응답 반환

### Story 3: TODO 조회 (GET /todos)
- 전체 TODO 배열 반환
- 200 응답 반환

### Story 4: 완료 토글 (PUT /todos/:id/toggle)
- ID로 TODO 찾기 (없으면 404)
- completed 값 반전
- 200 응답 반환

### Story 5: TODO 삭제 (DELETE /todos/:id)
- ID로 TODO 찾기 (없으면 404)
- 배열에서 제거
- 204 응답 반환

### Story 6: 에러 핸들링 & README
- 전역 에러 핸들러 추가
- 404 라우트 핸들러 추가
- README 작성 (설치, 실행, API 명세, curl 예시)

---

## 다음 단계

Architect가 이 PRD를 기반으로 기술 아키텍처 문서를 작성합니다.

---

*작성: John 📋 - Product Manager*
*날짜: 2025-11-16*
