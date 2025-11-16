# Story 04: TODO 삭제 기능 구현

---

## 목적

사용자가 특정 TODO 항목을 삭제할 수 있는 API 엔드포인트를 구현합니다. ID로 TODO를 찾아 메모리 배열에서 제거합니다.

---

## 관련 요구사항

- **FR4:** TODO 삭제 - `DELETE /todos/:id`
- **FR5:** 존재하지 않는 TODO 접근 시 404 반환
- **NFR7:** REST 표준 준수

---

## API 엔드포인트

### DELETE /todos/:id

**요청:**
```
DELETE /todos/1
```
(요청 본문 없음, URL 파라미터로 id 전달)

**응답 (성공 - 204 No Content):**
```
(응답 본문 없음)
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
app.delete('/todos/:id', (req, res, next) => {
  // 구현 내용
});
```

### 구현 단계

1. **ID 추출 및 변환**
   - `req.params.id`에서 ID 추출
   - 문자열을 숫자로 변환 (`parseInt`)

2. **TODO 인덱스 찾기**
   - `todos` 배열에서 해당 ID의 인덱스 검색
   - `todos.findIndex(t => t.id === id)`

3. **존재 여부 확인**
   - 인덱스가 `-1`이면: 404 Not Found 반환

4. **배열에서 제거**
   - `todos.splice(index, 1)`

5. **응답 반환**
   - 204 No Content 상태 코드
   - 응답 본문 없음 (`res.status(204).send()` 또는 `res.status(204).end()`)

### 구현 예시

```javascript
app.delete('/todos/:id', (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    // TODO 인덱스 찾기
    const index = todos.findIndex(t => t.id === id);

    // 존재 여부 확인
    if (index === -1) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    // 배열에서 제거
    todos.splice(index, 1);

    // 응답 (본문 없음)
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
```

---

## 예외 케이스

### 1. 존재하는 TODO 삭제
- **시나리오:** ID 1의 TODO가 존재함
- **요청:** `DELETE /todos/1`
- **예상 응답:** 204 No Content (본문 없음)
- **예상 동작:** todos 배열에서 해당 항목 제거됨

### 2. 존재하지 않는 TODO 삭제
- **시나리오:** ID 999의 TODO가 없음
- **요청:** `DELETE /todos/999`
- **예상 응답:** 404 Not Found, `{ "error": "Todo not found" }`

### 3. 잘못된 ID 형식
- **시나리오:** ID가 `"abc"` 같은 문자열
- **요청:** `DELETE /todos/abc`
- **예상 동작:** `parseInt("abc")`는 `NaN`이 되고, `findIndex()`에서 찾지 못함 → 404 반환

### 4. 이미 삭제된 TODO 재삭제
- **시나리오:** ID 1을 삭제한 후 다시 같은 ID로 삭제 요청
- **요청:** `DELETE /todos/1` (두 번째)
- **예상 응답:** 404 Not Found

### 5. 여러 TODO 중 특정 항목만 삭제
- **시나리오:** TODO가 3개 있을 때 중간 항목 삭제
- **예상 동작:** 해당 항목만 제거, 나머지는 유지

---

## QA 체크리스트

### 기능 검증

- [ ] **정상 삭제:** 존재하는 TODO 삭제 시 204 No Content 응답
- [ ] **응답 본문 없음:** 204 응답 시 본문이 비어있음
- [ ] **배열에서 제거:** todos 배열에서 해당 항목이 실제로 제거됨
- [ ] **다른 항목 유지:** 삭제한 항목 외 다른 TODO는 그대로 유지

### 에러 처리

- [ ] **존재하지 않는 ID:** 없는 ID로 요청 시 404 에러
- [ ] **잘못된 ID 형식:** 숫자가 아닌 ID 전달 시 404 에러
- [ ] **에러 메시지 형식:** `{ "error": "Todo not found" }` 형식 준수

### HTTP 규격 준수

- [ ] **상태 코드:** 성공 시 204 No Content, 실패 시 404 Not Found
- [ ] **204 응답 본문:** 성공 시 응답 본문 없음 (빈 문자열)
- [ ] **멱등성:** 같은 ID로 여러 번 삭제 시 첫 번째만 성공, 이후는 404 (DELETE 멱등성)

### 데이터 무결성

- [ ] **완전 제거:** 삭제 후 GET /todos로 조회 시 해당 항목 없음
- [ ] **배열 크기 감소:** todos.length가 1 감소
- [ ] **인덱스 재정렬:** splice 후 배열이 자동으로 재정렬됨

### 수동 테스트 (curl 명령어)

```bash
# 1. TODO 3개 생성
curl -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"Task 1"}'
curl -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"Task 2"}'
curl -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"Task 3"}'

# 2. 전체 조회 (3개 확인)
curl http://localhost:3000/todos
# 예상: [{"id":1,...}, {"id":2,...}, {"id":3,...}]

# 3. ID 2 삭제
curl -X DELETE http://localhost:3000/todos/2
# 예상: 204 No Content (본문 없음)

# 4. 전체 조회 (2개만 남음)
curl http://localhost:3000/todos
# 예상: [{"id":1,"title":"Task 1",...}, {"id":3,"title":"Task 3",...}]

# 5. 이미 삭제된 ID 2 재삭제
curl -X DELETE http://localhost:3000/todos/2
# 예상: 404, {"error":"Todo not found"}

# 6. 존재하지 않는 ID 999 삭제
curl -X DELETE http://localhost:3000/todos/999
# 예상: 404, {"error":"Todo not found"}

# 7. 잘못된 ID 형식
curl -X DELETE http://localhost:3000/todos/abc
# 예상: 404, {"error":"Todo not found"}

# 8. 나머지 모두 삭제
curl -X DELETE http://localhost:3000/todos/1
curl -X DELETE http://localhost:3000/todos/3

# 9. 전체 조회 (빈 배열)
curl http://localhost:3000/todos
# 예상: []
```

### 통합 테스트 시나리오

```bash
# 시나리오: CRUD 전체 플로우
# 1. 생성
curl -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"Integration Test"}'
# 예상: 201, {"id":1,"title":"Integration Test","completed":false}

# 2. 조회
curl http://localhost:3000/todos
# 예상: [{"id":1,...}]

# 3. 토글
curl -X PUT http://localhost:3000/todos/1/toggle
# 예상: 200, {"id":1,...,"completed":true}

# 4. 조회 (토글 반영 확인)
curl http://localhost:3000/todos
# 예상: [{"id":1,...,"completed":true}]

# 5. 삭제
curl -X DELETE http://localhost:3000/todos/1
# 예상: 204 No Content

# 6. 조회 (빈 배열)
curl http://localhost:3000/todos
# 예상: []

# 7. 삭제한 항목 재조회/토글/삭제 시도 (모두 404)
curl http://localhost:3000/todos/1
# 라우트 없으므로 404 (다른 에러 가능)

curl -X PUT http://localhost:3000/todos/1/toggle
# 예상: 404, {"error":"Todo not found"}

curl -X DELETE http://localhost:3000/todos/1
# 예상: 404, {"error":"Todo not found"}
```

---

## 구현 주의사항

### splice vs filter
- `splice(index, 1)`: 원본 배열을 직접 수정 (권장)
- `todos = todos.filter(t => t.id !== id)`: 새 배열 생성 (메모리 사용 증가)
- MVP에서는 splice 사용 권장 (간단하고 효율적)

### findIndex vs find
- `findIndex()`: 인덱스 반환 (-1 or 0 이상)
- `find()`: 객체 반환 (undefined or 객체)
- 삭제에는 인덱스가 필요하므로 `findIndex()` 사용

### 204 응답
- `res.status(204).send()`: 빈 응답 본문
- `res.status(204).end()`: 빈 응답 본문 (동일)
- `res.sendStatus(204)`: 빈 응답 본문 (축약형)
- 모두 사용 가능, 일관성 있게 선택

### 멱등성
- DELETE는 멱등 메서드
- 같은 리소스를 여러 번 삭제해도 결과 동일 (첫 번째 성공, 이후 404)

---

## 참고 사항

- **아키텍처 문서:** `docs/architecture.md` - Components > Repository Layer > remove() 참조
- **PRD:** `docs/prd.md` - FR4, FR5, Story 5
- **코딩 표준:** 에러 처리 시 next(error) 호출 필수
- **JavaScript 표준:** Array.prototype.splice(), Array.prototype.findIndex()

---

*작성: Bob 🏃 - Scrum Master*
*날짜: 2025-11-16*
