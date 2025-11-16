# Story 01: TODO 생성 기능 구현

---

## 목적

사용자가 새로운 TODO 항목을 생성할 수 있는 API 엔드포인트를 구현합니다. title 입력을 검증하고, 고유한 ID를 자동 생성하며, 메모리 배열에 저장합니다.

---

## 관련 요구사항

- **FR1:** TODO 생성 - `POST /todos` (title 필수)
- **FR6:** title 누락 시 400 반환
- **FR7:** 빈 title 거부 (공백만 있는 경우 포함)
- **FR8:** 자동 증가 ID 생성
- **FR9:** 새 TODO의 completed 기본값 false

---

## API 엔드포인트

### POST /todos

**요청:**
```json
{
  "title": "Learn Express.js"
}
```

**응답 (성공 - 201 Created):**
```json
{
  "id": 1,
  "title": "Learn Express.js",
  "completed": false
}
```

**응답 (에러 - 400 Bad Request):**
```json
{
  "error": "Title is required"
}
```

---

## 구현 상세

### 필요한 파일 및 함수

**파일:** `server.js` (단일 파일 구조)

**전역 변수:**
```javascript
let todos = [];        // TODO 항목들을 저장하는 메모리 배열
let nextId = 1;        // 다음 TODO에 할당될 ID
```

**라우트 핸들러:**
```javascript
app.post('/todos', (req, res, next) => {
  // 구현 내용
});
```

### 구현 단계

1. **요청 데이터 추출**
   - `req.body`에서 `title` 추출

2. **입력 검증**
   - `title`이 없는 경우: 400 에러 반환
   - `title`이 빈 문자열인 경우: 400 에러 반환
   - `title`이 공백만 있는 경우 (`title.trim().length === 0`): 400 에러 반환

3. **TODO 객체 생성**
   - `id`: `nextId` 값 사용 후 증가
   - `title`: trim 처리된 title
   - `completed`: `false` (기본값)

4. **저장 및 응답**
   - `todos` 배열에 새 TODO 추가
   - 201 상태 코드와 함께 생성된 TODO 객체 반환

### 구현 예시

```javascript
app.post('/todos', (req, res, next) => {
  try {
    const { title } = req.body;

    // 입력 검증
    if (!title || title.trim().length === 0) {
      return res.status(400).json({ error: 'Title is required' });
    }

    // TODO 생성
    const todo = {
      id: nextId++,
      title: title.trim(),
      completed: false
    };

    // 저장
    todos.push(todo);

    // 응답
    res.status(201).json(todo);
  } catch (error) {
    next(error);
  }
});
```

---

## 예외 케이스

### 1. title 누락
- **시나리오:** 요청 본문에 title 필드가 없음
- **요청:** `{}`
- **예상 응답:** 400 Bad Request, `{ "error": "Title is required" }`

### 2. title이 빈 문자열
- **시나리오:** title 값이 `""`
- **요청:** `{ "title": "" }`
- **예상 응답:** 400 Bad Request, `{ "error": "Title is required" }`

### 3. title이 공백만 포함
- **시나리오:** title 값이 `"   "` (공백만)
- **요청:** `{ "title": "   " }`
- **예상 응답:** 400 Bad Request, `{ "error": "Title is required" }`

### 4. title이 null 또는 undefined
- **시나리오:** title 값이 `null` 또는 `undefined`
- **요청:** `{ "title": null }`
- **예상 응답:** 400 Bad Request, `{ "error": "Title is required" }`

### 5. 유효한 title
- **시나리오:** 정상적인 title 값
- **요청:** `{ "title": "Learn Express" }`
- **예상 응답:** 201 Created, `{ "id": 1, "title": "Learn Express", "completed": false }`

### 6. title 앞뒤 공백 제거
- **시나리오:** title 값에 앞뒤 공백이 있음
- **요청:** `{ "title": "  Learn Express  " }`
- **예상 응답:** 201 Created, `{ "id": 1, "title": "Learn Express", "completed": false }`

### 7. ID 자동 증가 확인
- **시나리오:** 연속으로 여러 TODO 생성
- **예상 동작:** ID가 1, 2, 3, ... 순서로 증가

---

## QA 체크리스트

### 기능 검증

- [ ] **정상 케이스:** 유효한 title로 TODO 생성 시 201 응답과 올바른 객체 반환
- [ ] **ID 자동 증가:** 여러 TODO 생성 시 ID가 순차적으로 증가 (1, 2, 3, ...)
- [ ] **completed 기본값:** 새로 생성된 TODO의 completed 값이 `false`
- [ ] **title trim 처리:** 앞뒤 공백이 제거된 title 저장

### 에러 처리

- [ ] **title 누락:** 요청 본문에 title 없을 시 400 에러
- [ ] **빈 문자열:** title이 `""` 일 때 400 에러
- [ ] **공백만 포함:** title이 `"   "` 일 때 400 에러
- [ ] **null/undefined:** title이 null 또는 undefined 일 때 400 에러

### HTTP 규격 준수

- [ ] **상태 코드:** 성공 시 201 Created, 실패 시 400 Bad Request
- [ ] **Content-Type:** 응답이 `application/json` 형식
- [ ] **에러 메시지 형식:** `{ "error": "메시지" }` 형식 준수

### 데이터 저장

- [ ] **메모리 저장:** todos 배열에 새 항목이 추가됨
- [ ] **데이터 무결성:** 저장된 TODO 객체가 예상 구조와 일치 (id, title, completed)

### 수동 테스트 (curl 명령어)

```bash
# 정상 케이스
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn Express"}'
# 예상: 201, {"id":1,"title":"Learn Express","completed":false}

# title 누락
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{}'
# 예상: 400, {"error":"Title is required"}

# 빈 문자열
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":""}'
# 예상: 400, {"error":"Title is required"}

# 공백만 포함
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"   "}'
# 예상: 400, {"error":"Title is required"}

# 앞뒤 공백 제거 확인
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"  Learn Node  "}'
# 예상: 201, {"id":2,"title":"Learn Node","completed":false}
```

---

## 참고 사항

- **아키텍처 문서:** `docs/architecture.md` - Components > Repository Layer 참조
- **PRD:** `docs/prd.md` - FR1, FR6, FR7, FR8, FR9
- **코딩 표준:** camelCase 네이밍, 2칸 들여쓰기, 세미콜론 사용

---

*작성: Bob 🏃 - Scrum Master*
*날짜: 2025-11-16*
