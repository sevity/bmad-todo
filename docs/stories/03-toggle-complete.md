# Story 03: TODO 완료 상태 토글 기능 구현

---

## 목적

사용자가 특정 TODO 항목의 완료 상태(completed)를 토글할 수 있는 API 엔드포인트를 구현합니다. ID로 TODO를 찾아 completed 값을 반전시킵니다.

---

## 관련 요구사항

- **FR3:** 완료 상태 토글 - `PUT /todos/:id/toggle`
- **FR5:** 존재하지 않는 TODO 접근 시 404 반환
- **NFR7:** REST 표준 준수

---

## API 엔드포인트

### PUT /todos/:id/toggle

**요청:**
```
PUT /todos/1/toggle
```
(요청 본문 없음, URL 파라미터로 id 전달)

**응답 (성공 - 200 OK):**
```json
{
  "id": 1,
  "title": "Learn Express.js",
  "completed": true
}
```

**응답 (에러 - 404 Not Found):**
```json
{
  "error": "Todo not found"
}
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
app.put('/todos/:id/toggle', (req, res, next) => {
  // 구현 내용
});
```

### 구현 단계

1. **ID 추출 및 변환**
   - `req.params.id`에서 ID 추출
   - 문자열을 숫자로 변환 (`parseInt`)

2. **TODO 찾기**
   - `todos` 배열에서 해당 ID의 TODO 검색
   - `todos.find(t => t.id === id)`

3. **존재 여부 확인**
   - TODO가 없으면: 404 Not Found 반환

4. **completed 토글**
   - `todo.completed = !todo.completed`

5. **응답 반환**
   - 200 OK 상태 코드
   - 업데이트된 TODO 객체 반환

### 구현 예시

```javascript
app.put('/todos/:id/toggle', (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    // TODO 찾기
    const todo = todos.find(t => t.id === id);

    // 존재 여부 확인
    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    // completed 토글
    todo.completed = !todo.completed;

    // 응답
    res.status(200).json(todo);
  } catch (error) {
    next(error);
  }
});
```

---

## 예외 케이스

### 1. 존재하는 TODO 토글 (false → true)
- **시나리오:** ID 1의 TODO가 completed=false 상태
- **요청:** `PUT /todos/1/toggle`
- **예상 응답:** 200 OK, `{ "id": 1, "title": "...", "completed": true }`

### 2. 존재하는 TODO 토글 (true → false)
- **시나리오:** ID 1의 TODO가 completed=true 상태
- **요청:** `PUT /todos/1/toggle`
- **예상 응답:** 200 OK, `{ "id": 1, "title": "...", "completed": false }`

### 3. 존재하지 않는 TODO
- **시나리오:** ID 999의 TODO가 없음
- **요청:** `PUT /todos/999/toggle`
- **예상 응답:** 404 Not Found, `{ "error": "Todo not found" }`

### 4. 잘못된 ID 형식 (숫자가 아닌 값)
- **시나리오:** ID가 `"abc"` 같은 문자열
- **요청:** `PUT /todos/abc/toggle`
- **예상 동작:** `parseInt("abc")`는 `NaN`이 되고, `find()`에서 찾지 못함 → 404 반환

### 5. 연속 토글
- **시나리오:** 같은 TODO를 여러 번 토글
- **예상 동작:**
  - 1차: false → true
  - 2차: true → false
  - 3차: false → true
  - 상태가 번갈아 변경됨

---

## QA 체크리스트

### 기능 검증

- [ ] **false → true 토글:** completed가 false인 TODO 토글 시 true로 변경
- [ ] **true → false 토글:** completed가 true인 TODO 토글 시 false로 변경
- [ ] **연속 토글:** 같은 TODO를 여러 번 토글 시 상태가 번갈아 변경
- [ ] **업데이트된 객체 반환:** 응답에 토글 후 최신 상태가 반영됨

### 에러 처리

- [ ] **존재하지 않는 ID:** 없는 ID로 요청 시 404 에러
- [ ] **잘못된 ID 형식:** 숫자가 아닌 ID 전달 시 404 에러
- [ ] **에러 메시지 형식:** `{ "error": "Todo not found" }` 형식 준수

### HTTP 규격 준수

- [ ] **상태 코드:** 성공 시 200 OK, 실패 시 404 Not Found
- [ ] **Content-Type:** 응답이 `application/json` 형식
- [ ] **멱등성:** PUT 메서드이지만 토글이므로 멱등하지 않음 (의도된 동작)

### 데이터 무결성

- [ ] **원본 수정:** todos 배열의 원본 객체가 직접 수정됨
- [ ] **다른 속성 유지:** id와 title은 변경되지 않고 completed만 변경
- [ ] **조회 반영:** 토글 후 GET /todos로 조회 시 변경된 상태 반영

### 수동 테스트 (curl 명령어)

```bash
# 1. TODO 생성
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Toggle"}'
# 예상: 201, {"id":1,"title":"Test Toggle","completed":false}

# 2. 첫 번째 토글 (false → true)
curl -X PUT http://localhost:3000/todos/1/toggle
# 예상: 200, {"id":1,"title":"Test Toggle","completed":true}

# 3. 두 번째 토글 (true → false)
curl -X PUT http://localhost:3000/todos/1/toggle
# 예상: 200, {"id":1,"title":"Test Toggle","completed":false}

# 4. 세 번째 토글 (false → true)
curl -X PUT http://localhost:3000/todos/1/toggle
# 예상: 200, {"id":1,"title":"Test Toggle","completed":true}

# 5. 존재하지 않는 ID
curl -X PUT http://localhost:3000/todos/999/toggle
# 예상: 404, {"error":"Todo not found"}

# 6. 잘못된 ID 형식
curl -X PUT http://localhost:3000/todos/abc/toggle
# 예상: 404, {"error":"Todo not found"}

# 7. 조회로 상태 확인
curl http://localhost:3000/todos
# 예상: ID 1의 TODO가 completed: true 상태
```

### 통합 테스트 시나리오

```bash
# 시나리오: 여러 TODO 생성 후 각각 토글
# 1. TODO 3개 생성
curl -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"Task 1"}'
curl -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"Task 2"}'
curl -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"Task 3"}'

# 2. 전체 조회 (모두 completed: false)
curl http://localhost:3000/todos

# 3. ID 1, 3만 완료로 토글
curl -X PUT http://localhost:3000/todos/1/toggle
curl -X PUT http://localhost:3000/todos/3/toggle

# 4. 전체 조회 (ID 1, 3은 true, ID 2는 false)
curl http://localhost:3000/todos
# 예상:
# [
#   {"id":1,"title":"Task 1","completed":true},
#   {"id":2,"title":"Task 2","completed":false},
#   {"id":3,"title":"Task 3","completed":true}
# ]

# 5. ID 1 다시 토글 (true → false)
curl -X PUT http://localhost:3000/todos/1/toggle

# 6. 전체 조회 (ID 1은 false, ID 3은 true)
curl http://localhost:3000/todos
```

---

## 구현 주의사항

### ID 파싱
- `req.params.id`는 문자열이므로 `parseInt()` 필요
- `parseInt("abc")`는 `NaN`을 반환하므로 find()에서 찾지 못함 → 자동으로 404 처리

### 참조 vs 복사
- `find()`는 원본 배열의 객체 참조를 반환
- `todo.completed = !todo.completed`는 원본 객체를 직접 수정
- 이는 의도된 동작 (메모리 배열이므로 직접 수정 가능)

### 멱등성
- PUT 메서드는 일반적으로 멱등하지만, 토글 동작은 멱등하지 않음
- 같은 요청을 여러 번 보내면 결과가 달라짐 (의도된 동작)

---

## 참고 사항

- **아키텍처 문서:** `docs/architecture.md` - Components > Service Layer > toggleTodo() 참조
- **아키텍처 문서:** `docs/architecture.md` - Core Workflows > TODO 완료 토글 워크플로우
- **PRD:** `docs/prd.md` - FR3, FR5, Story 4
- **코딩 표준:** 에러 처리 시 next(error) 호출 필수

---

*작성: Bob 🏃 - Scrum Master*
*날짜: 2025-11-16*
