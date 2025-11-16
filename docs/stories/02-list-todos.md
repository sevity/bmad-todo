# Story 02: TODO 목록 조회 기능 구현

---

## 목적

사용자가 저장된 모든 TODO 항목을 조회할 수 있는 API 엔드포인트를 구현합니다. 메모리에 저장된 전체 TODO 배열을 반환합니다.

---

## 관련 요구사항

- **FR2:** 전체 TODO 조회 - `GET /todos`
- **NFR7:** REST 표준 준수

---

## API 엔드포인트

### GET /todos

**요청:**
```
GET /todos
```
(요청 본문 없음)

**응답 (성공 - 200 OK):**

빈 목록인 경우:
```json
[]
```

항목이 있는 경우:
```json
[
  {
    "id": 1,
    "title": "Learn Express.js",
    "completed": false
  },
  {
    "id": 2,
    "title": "Build TODO API",
    "completed": true
  }
]
```

---

## 구현 상세

### 필요한 파일 및 함수

**파일:** `server.js` (단일 파일 구조)

**전역 변수 사용:**
```javascript
let todos = [];  // 기존 배열 사용
```

**라우트 핸들러:**
```javascript
app.get('/todos', (req, res) => {
  // 구현 내용
});
```

### 구현 단계

1. **배열 조회**
   - 전역 `todos` 배열 접근

2. **응답 반환**
   - 200 OK 상태 코드
   - todos 배열 그대로 JSON으로 반환

### 구현 예시

```javascript
app.get('/todos', (req, res) => {
  res.status(200).json(todos);
});
```

**주의사항:**
- **원본 배열 보호 (선택사항):** 향후 확장 시 `[...todos]` 복사본 반환 고려
  - MVP에서는 단순성을 위해 원본 배열 직접 반환 허용
  - 클라이언트가 배열을 수정해도 서버 메모리에 영향 없음 (JSON 직렬화)

---

## 예외 케이스

### 1. 빈 목록 조회
- **시나리오:** TODO가 하나도 없을 때
- **예상 응답:** 200 OK, `[]` (빈 배열)

### 2. TODO 1개 조회
- **시나리오:** TODO가 1개만 있을 때
- **예상 응답:** 200 OK, 1개 항목을 포함한 배열

### 3. 여러 TODO 조회
- **시나리오:** 여러 TODO가 있을 때
- **예상 응답:** 200 OK, 모든 항목을 포함한 배열 (생성 순서대로)

### 4. 생성 순서 유지
- **시나리오:** TODO를 여러 개 생성한 후 조회
- **예상 동작:** 생성된 순서대로 반환 (배열 순서 유지)

---

## QA 체크리스트

### 기능 검증

- [ ] **빈 목록 조회:** TODO가 없을 때 빈 배열 `[]` 반환
- [ ] **단일 항목 조회:** TODO 1개 생성 후 조회 시 1개 항목 배열 반환
- [ ] **여러 항목 조회:** 여러 TODO 생성 후 전체 목록 정확히 반환
- [ ] **생성 순서 유지:** TODO가 생성된 순서대로 배열에 포함됨

### HTTP 규격 준수

- [ ] **상태 코드:** 항상 200 OK 반환 (빈 목록 포함)
- [ ] **Content-Type:** 응답이 `application/json` 형식
- [ ] **배열 형식:** 응답이 JSON 배열 형식 `[...]`

### 데이터 무결성

- [ ] **전체 데이터 반환:** 메모리에 저장된 모든 TODO 항목 포함
- [ ] **데이터 구조 일치:** 각 항목이 `{id, title, completed}` 구조
- [ ] **completed 상태 반영:** 각 TODO의 completed 값이 현재 상태 반영

### 통합 테스트

- [ ] **생성 후 조회:** TODO 생성 후 즉시 조회 시 새 항목 포함 확인
- [ ] **토글 후 조회:** completed 토글 후 조회 시 변경된 상태 반영 확인
- [ ] **삭제 후 조회:** TODO 삭제 후 조회 시 해당 항목 제외 확인

### 수동 테스트 (curl 명령어)

```bash
# 빈 목록 조회 (서버 재시작 직후)
curl http://localhost:3000/todos
# 예상: 200, []

# TODO 생성 후 조회
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"First Todo"}'

curl http://localhost:3000/todos
# 예상: 200, [{"id":1,"title":"First Todo","completed":false}]

# 여러 TODO 생성 후 조회
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Second Todo"}'

curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Third Todo"}'

curl http://localhost:3000/todos
# 예상: 200, 3개 항목 배열 (순서대로)
```

### 추가 검증 시나리오

```bash
# 시나리오: TODO 생성 → 조회 → 삭제 → 조회
# 1. 초기 상태 확인
curl http://localhost:3000/todos
# 예상: []

# 2. TODO 2개 생성
curl -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"Task 1"}'
curl -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"Task 2"}'

# 3. 조회 (2개 있어야 함)
curl http://localhost:3000/todos
# 예상: [{"id":1,...}, {"id":2,...}]

# 4. ID 1 삭제
curl -X DELETE http://localhost:3000/todos/1

# 5. 다시 조회 (1개만 있어야 함)
curl http://localhost:3000/todos
# 예상: [{"id":2,"title":"Task 2","completed":false}]
```

---

## 성능 고려사항

- **메모리 기반:** 모든 TODO가 메모리에 있으므로 조회 속도 매우 빠름 (O(1))
- **제한 없음:** MVP에서는 페이지네이션이나 필터링 없이 전체 목록 반환
- **향후 확장:** Phase 2에서 쿼리 파라미터 추가 고려 (예: `?completed=true`)

---

## 참고 사항

- **아키텍처 문서:** `docs/architecture.md` - Components > Repository Layer > findAll() 참조
- **PRD:** `docs/prd.md` - FR2, Story 3
- **코딩 표준:** 간단한 구현, 복잡한 로직 불필요

---

*작성: Bob 🏃 - Scrum Master*
*날짜: 2025-11-16*
