# TODO API - Architecture Document

---

## Introduction

이 문서는 TODO API 프로젝트의 전체 기술 아키텍처를 정의합니다. AI 기반 개발 및 향후 유지보수를 위한 기술 청사진 역할을 합니다.

**프로젝트 목표:** 5분 안에 배포 가능한 간단한 학습용/프로토타입용 TODO API

### Starter Template

**N/A** - 스타터 템플릿 사용 없이 처음부터 구축합니다.

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-16 | 1.0 | 초기 아키텍처 문서 작성 | Winston (Architect) |

---

## High Level Architecture

### Technical Summary

TODO API는 **Monolithic 아키텍처**를 채택한 간단한 RESTful API입니다. Node.js + Express 기반으로 구축되며, 초기에는 단일 파일(server.js)로 시작하되 향후 확장을 고려해 **레이어 아키텍처**(Router → Controller → Service → Repository)로 구조화할 수 있습니다. 메모리 기반 저장소를 사용하여 데이터베이스 의존성을 제거하며, 학습과 프로토타이핑에 최적화된 단순하고 명확한 코드를 제공합니다.

### High Level Overview

**아키텍처 스타일:** Monolithic (단일 서버 애플리케이션)

**Repository 구조:** Monorepo (단일 저장소, 단일 패키지)

**Service 아키텍처:**
- 초기: 단일 파일 구조 (server.js)
- 확장 시: 레이어 구조로 분리 (routes/, controllers/, services/, repositories/)

**데이터 흐름:**
```
Client → Express Router → Controller → Service → Repository → In-Memory Store
                                                              ↓
                                                         (향후 DB 연동)
```

**핵심 아키텍처 결정:**
1. **단순성 우선**: 초기에는 모든 로직을 server.js에 작성하여 학습 용이성 극대화
2. **레이어 분리 준비**: 각 기능을 함수로 명확히 분리하여 향후 파일 분리 용이
3. **의존성 주입 패턴**: Repository를 인터페이스화하여 In-Memory ↔ DB 교체 가능
4. **REST 표준 준수**: 표준 HTTP 메서드 및 상태 코드 사용

### High Level Project Diagram

```mermaid
graph TB
    Client[클라이언트<br/>Postman/Browser]

    subgraph "Express Server"
        Router[Router Layer<br/>라우트 정의]
        Controller[Controller Layer<br/>요청/응답 처리]
        Service[Service Layer<br/>비즈니스 로직]
        Repo[Repository Layer<br/>데이터 접근]
    end

    Storage[(In-Memory Storage<br/>배열)]
    FutureDB[(향후: Database<br/>PostgreSQL/MongoDB)]

    Client -->|HTTP Request| Router
    Router --> Controller
    Controller --> Service
    Service --> Repo
    Repo --> Storage
    Repo -.->|확장 시| FutureDB

    Repo --> Service
    Service --> Controller
    Controller -->|HTTP Response| Client
```

### Architectural and Design Patterns

- **레이어 아키텍처 (Layered Architecture):** 관심사 분리를 통해 각 계층의 책임을 명확히 정의. Router → Controller → Service → Repository 순서로 데이터 흐름 관리 - _Rationale:_ 향후 확장 시 각 레이어를 독립적으로 수정 가능하며, 테스트 용이성 증가

- **Repository 패턴:** 데이터 접근 로직을 추상화하여 저장소 교체 가능 - _Rationale:_ 현재는 In-Memory 배열이지만, 동일한 인터페이스로 PostgreSQL, MongoDB 등으로 교체 가능

- **Dependency Injection (수동):** 각 레이어가 하위 레이어를 주입받아 사용 - _Rationale:_ 테스트 시 Mock 객체 주입 가능, 결합도 감소

- **Error Handling Middleware:** Express의 전역 에러 핸들러로 일관된 에러 응답 제공 - _Rationale:_ 중복 코드 제거, 클라이언트에게 일관된 에러 형식 제공

---

## Tech Stack

### Cloud Infrastructure

- **Provider:** 무료 호스팅 플랫폼 (Railway / Render / Vercel 중 선택)
- **Key Services:**
  - 컨테이너 기반 Node.js 런타임
  - 환경변수 관리
  - HTTPS 자동 적용
- **Deployment Regions:** 자동 할당 (단일 리전)

### Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
|----------|------------|---------|---------|-----------|
| **Runtime** | Node.js | 18.x LTS | JavaScript 서버 런타임 | 안정적인 LTS 버전, 광범위한 에코시스템 |
| **Language** | JavaScript (ES6+) | ES2022 | 개발 언어 | 초급 개발자 친화적, TypeScript 불필요 |
| **Framework** | Express.js | 4.x | 웹 애플리케이션 프레임워크 | 경량, 간단, 학습 용이 |
| **Middleware** | cors | 2.x | CORS 활성화 | 프론트엔드 통합 지원 |
| **Dev Tools** | nodemon | 3.x | 개발 중 자동 재시작 | 개발 생산성 향상 |
| **Package Manager** | npm | 내장 | 패키지 관리 | Node.js 기본 제공 |
| **Storage** | In-Memory (Array) | N/A | 데이터 저장 | DB 설정 불필요, 단순성 |
| **Testing** | 수동 테스트 | N/A | API 검증 | Postman, curl 사용 (MVP) |

---

## Data Models

### Todo

**Purpose:** TODO 항목을 나타내는 핵심 데이터 모델

**Key Attributes:**
- `id`: Number - 자동 증가하는 고유 식별자 (1부터 시작)
- `title`: String - TODO 항목의 제목 (필수, 1자 이상)
- `completed`: Boolean - 완료 여부 (기본값: false)

**Relationships:**
- 현재 버전에서는 관계 없음 (단일 엔티티)

**Validation Rules:**
- `title`은 필수이며 빈 문자열 또는 공백만 있는 값 불가
- `id`는 시스템에서 자동 생성 (사용자 입력 불가)
- `completed`는 boolean 타입만 허용

---

## Components

### API Server (Express Application)

**Responsibility:**
- HTTP 요청 수신 및 응답 반환
- 미들웨어 설정 (CORS, JSON 파싱)
- 라우팅 관리
- 전역 에러 핸들링

**Key Interfaces:**
- `GET /health` - 헬스 체크
- `POST /todos` - TODO 생성
- `GET /todos` - TODO 목록 조회
- `PUT /todos/:id/toggle` - 완료 상태 토글
- `DELETE /todos/:id` - TODO 삭제

**Dependencies:** Express, CORS 미들웨어

**Technology Stack:** Node.js 18+, Express.js 4.x

### Layer Structure (향후 확장 시)

#### Router Layer
**Responsibility:** HTTP 엔드포인트 정의 및 Controller로 요청 전달

**구현 예시:**
```javascript
// routes/todoRoutes.js
const express = require('express');
const router = express.Router();
const todoController = require('../controllers/todoController');

router.post('/todos', todoController.create);
router.get('/todos', todoController.getAll);
router.put('/todos/:id/toggle', todoController.toggle);
router.delete('/todos/:id', todoController.remove);

module.exports = router;
```

#### Controller Layer
**Responsibility:**
- HTTP 요청/응답 처리
- 요청 데이터 파싱 및 검증
- Service 호출 및 결과를 HTTP 응답으로 변환
- HTTP 상태 코드 설정

**구현 예시:**
```javascript
// controllers/todoController.js
const todoService = require('../services/todoService');

exports.create = (req, res, next) => {
  try {
    const { title } = req.body;
    const todo = todoService.createTodo(title);
    res.status(201).json(todo);
  } catch (error) {
    next(error);
  }
};

exports.getAll = (req, res) => {
  const todos = todoService.getAllTodos();
  res.status(200).json(todos);
};
```

#### Service Layer
**Responsibility:**
- 비즈니스 로직 처리
- 입력 검증 (title 필수, 공백 체크)
- Repository 호출
- 비즈니스 규칙 적용

**구현 예시:**
```javascript
// services/todoService.js
const todoRepository = require('../repositories/todoRepository');

exports.createTodo = (title) => {
  if (!title || title.trim().length === 0) {
    throw new Error('Title is required');
  }
  return todoRepository.create(title.trim());
};

exports.getAllTodos = () => {
  return todoRepository.findAll();
};

exports.toggleTodo = (id) => {
  const todo = todoRepository.findById(id);
  if (!todo) {
    throw new Error('Todo not found');
  }
  return todoRepository.update(id, { completed: !todo.completed });
};
```

#### Repository Layer
**Responsibility:**
- 데이터 저장소와의 상호작용
- CRUD 연산 수행
- 데이터 저장소 추상화 (In-Memory ↔ DB 교체 가능)

**구현 예시:**
```javascript
// repositories/todoRepository.js
let todos = [];
let nextId = 1;

exports.create = (title) => {
  const todo = {
    id: nextId++,
    title,
    completed: false
  };
  todos.push(todo);
  return todo;
};

exports.findAll = () => {
  return [...todos]; // 복사본 반환
};

exports.findById = (id) => {
  return todos.find(t => t.id === parseInt(id));
};

exports.update = (id, updates) => {
  const todo = exports.findById(id);
  if (todo) {
    Object.assign(todo, updates);
  }
  return todo;
};

exports.remove = (id) => {
  const index = todos.findIndex(t => t.id === parseInt(id));
  if (index !== -1) {
    todos.splice(index, 1);
    return true;
  }
  return false;
};
```

### Component Diagrams

```mermaid
graph TB
    subgraph "Client"
        HTTP[HTTP Client]
    end

    subgraph "Express Server"
        App[Express App<br/>server.js]

        subgraph "Phase 1: Single File"
            SingleFile[모든 로직<br/>server.js 내부]
        end

        subgraph "Phase 2: Layered Structure"
            Routes[Routes<br/>todoRoutes.js]
            Controllers[Controllers<br/>todoController.js]
            Services[Services<br/>todoService.js]
            Repositories[Repositories<br/>todoRepository.js]
        end
    end

    subgraph "Data Storage"
        Memory[(In-Memory Array)]
        DB[(향후: Database)]
    end

    HTTP -->|요청| App
    App --> SingleFile
    SingleFile --> Memory

    App -.->|확장 시| Routes
    Routes --> Controllers
    Controllers --> Services
    Services --> Repositories
    Repositories --> Memory
    Repositories -.->|교체 가능| DB

    Memory --> App
    App -->|응답| HTTP
```

---

## External APIs

**N/A** - 외부 API 통합 없음

---

## Core Workflows

### TODO 생성 워크플로우

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Router
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant Store as In-Memory Store

    C->>R: POST /todos<br/>{title: "Learn Express"}
    R->>Ctrl: create(req, res)
    Ctrl->>S: createTodo(title)

    alt title이 비어있거나 공백만 있음
        S-->>Ctrl: throw Error("Title is required")
        Ctrl-->>C: 400 Bad Request<br/>{error: "Title is required"}
    else title이 유효함
        S->>Repo: create(title)
        Repo->>Store: todos.push({id, title, completed})
        Store-->>Repo: 새 todo 객체
        Repo-->>S: todo
        S-->>Ctrl: todo
        Ctrl-->>C: 201 Created<br/>{id: 1, title: "...", completed: false}
    end
```

### TODO 완료 토글 워크플로우

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Router
    participant Ctrl as Controller
    participant S as Service
    participant Repo as Repository
    participant Store as In-Memory Store

    C->>R: PUT /todos/1/toggle
    R->>Ctrl: toggle(req, res)
    Ctrl->>S: toggleTodo(id)
    S->>Repo: findById(id)
    Repo->>Store: todos.find(t => t.id === id)

    alt TODO를 찾을 수 없음
        Store-->>Repo: undefined
        Repo-->>S: undefined
        S-->>Ctrl: throw Error("Todo not found")
        Ctrl-->>C: 404 Not Found<br/>{error: "Todo not found"}
    else TODO를 찾음
        Store-->>Repo: todo 객체
        Repo-->>S: todo
        S->>Repo: update(id, {completed: !todo.completed})
        Repo->>Store: todo.completed = !todo.completed
        Store-->>Repo: 업데이트된 todo
        Repo-->>S: todo
        S-->>Ctrl: todo
        Ctrl-->>C: 200 OK<br/>{id: 1, title: "...", completed: true}
    end
```

---

## REST API Spec

```yaml
openapi: 3.0.0
info:
  title: TODO API
  version: 1.0.0
  description: 간단한 TODO 관리 RESTful API

servers:
  - url: http://localhost:3000
    description: 로컬 개발 서버
  - url: https://your-app.railway.app
    description: 프로덕션 서버 (예시)

paths:
  /health:
    get:
      summary: 헬스 체크
      description: 서버 상태 확인
      responses:
        '200':
          description: 서버 정상 작동
          content:
            application/json:
              schema:
                type: object
                properties:
                  status:
                    type: string
                    example: ok

  /todos:
    post:
      summary: TODO 생성
      description: 새로운 TODO 항목 생성
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - title
              properties:
                title:
                  type: string
                  minLength: 1
                  example: Learn Express.js
      responses:
        '201':
          description: TODO 생성 성공
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Todo'
        '400':
          description: 잘못된 요청 (title 누락 또는 빈값)
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'

    get:
      summary: TODO 목록 조회
      description: 모든 TODO 항목 조회
      responses:
        '200':
          description: TODO 목록
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/Todo'

  /todos/{id}/toggle:
    put:
      summary: TODO 완료 상태 토글
      description: TODO 항목의 completed 값을 반전
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
          example: 1
      responses:
        '200':
          description: 토글 성공
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Todo'
        '404':
          description: TODO를 찾을 수 없음
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'

  /todos/{id}:
    delete:
      summary: TODO 삭제
      description: TODO 항목 삭제
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
          example: 1
      responses:
        '204':
          description: 삭제 성공 (응답 본문 없음)
        '404':
          description: TODO를 찾을 수 없음
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'

components:
  schemas:
    Todo:
      type: object
      properties:
        id:
          type: integer
          example: 1
        title:
          type: string
          example: Learn Express.js
        completed:
          type: boolean
          example: false
      required:
        - id
        - title
        - completed

    Error:
      type: object
      properties:
        error:
          type: string
          example: Title is required
      required:
        - error
```

---

## Database Schema

### Phase 1: In-Memory Storage (초기)

```javascript
// 메모리 배열로 데이터 저장
let todos = [];
let nextId = 1;

// 데이터 구조
const todo = {
  id: 1,                    // Number (자동 증가)
  title: "Learn Express",   // String (필수)
  completed: false          // Boolean (기본값 false)
};
```

### Phase 2: Database Migration (향후 확장)

#### PostgreSQL Schema (선택지 1)

```sql
CREATE TABLE todos (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL CHECK (LENGTH(TRIM(title)) > 0),
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_completed ON todos(completed);
```

#### MongoDB Schema (선택지 2)

```javascript
// Mongoose Schema
const todoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 1
  },
  completed: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true  // createdAt, updatedAt 자동 생성
});

// 인덱스
todoSchema.index({ completed: 1 });
```

**마이그레이션 전략:**
1. Repository 인터페이스는 동일하게 유지
2. `todoRepository.js` 구현만 교체
3. 환경변수로 저장소 타입 선택 (STORAGE_TYPE=memory|postgres|mongo)

---

## Source Tree

### Phase 1: 단일 파일 구조 (MVP)

```
bmad-todo/
├── server.js              # 모든 로직 포함
├── package.json           # 의존성 정의
├── .gitignore             # node_modules 제외
├── .env.example           # 환경변수 예시
├── README.md              # 프로젝트 문서
└── docs/
    ├── brief.md           # 프로젝트 브리프
    ├── prd.md             # PRD
    └── architecture.md    # 아키텍처 문서 (본 파일)
```

### Phase 2: 레이어 구조 (확장 시)

```
bmad-todo/
├── src/
│   ├── server.js                # Express 앱 초기화 및 시작
│   ├── app.js                   # 미들웨어 설정
│   ├── routes/
│   │   ├── index.js             # 라우트 통합
│   │   └── todoRoutes.js        # TODO 라우트
│   ├── controllers/
│   │   └── todoController.js    # TODO 컨트롤러
│   ├── services/
│   │   └── todoService.js       # TODO 비즈니스 로직
│   ├── repositories/
│   │   ├── todoRepository.js    # Repository 인터페이스
│   │   ├── inMemoryTodoRepo.js  # In-Memory 구현
│   │   └── postgresTodRepo.js   # PostgreSQL 구현 (선택)
│   ├── middleware/
│   │   ├── errorHandler.js      # 전역 에러 핸들러
│   │   └── validation.js        # 입력 검증 미들웨어
│   └── utils/
│       └── logger.js             # 로깅 유틸리티
├── tests/                        # 테스트 (Phase 3)
│   ├── unit/
│   └── integration/
├── package.json
├── .env.example
├── .gitignore
├── README.md
└── docs/
    ├── brief.md
    ├── prd.md
    └── architecture.md
```

---

## Infrastructure and Deployment

### Infrastructure as Code

- **Tool:** N/A (수동 배포)
- **Location:** 프로젝트 루트
- **Approach:** Railway/Render 웹 UI를 통한 수동 배포 (설정 파일 불필요)

### Deployment Strategy

- **Strategy:** Git Push 기반 자동 배포
- **CI/CD Platform:** Railway/Render 내장 CI/CD
- **Pipeline Configuration:**
  - Railway: `railway.json` 또는 자동 감지
  - Render: `render.yaml` (선택적)

**배포 프로세스:**
1. Git에 코드 푸시
2. 플랫폼이 자동으로 변경사항 감지
3. `npm install` 실행
4. `npm start`로 서버 시작
5. HTTPS 엔드포인트 자동 생성

### Environments

- **local:** 로컬 개발 환경 - `http://localhost:3000`
- **production:** 프로덕션 환경 - Railway/Render 제공 URL

### Environment Promotion Flow

```
local (개발) → production (배포)
```

단일 환경 전략:
- 로컬에서 개발 및 테스트
- main 브랜치 푸시 시 자동 배포

### Rollback Strategy

- **Primary Method:** Git 기반 롤백
  1. 이전 커밋으로 `git revert` 또는 `git reset`
  2. 강제 푸시 (`git push -f origin main`)
  3. 플랫폼이 자동으로 재배포

- **Trigger Conditions:**
  - 서버 시작 실패
  - 중요한 버그 발견
  - API 응답 오류율 급증

- **Recovery Time Objective:** 5분 이내

---

## Error Handling Strategy

### General Approach

- **Error Model:**
  - 비즈니스 에러: Custom Error 클래스 (ValidationError, NotFoundError)
  - 시스템 에러: 기본 Error 객체

- **Exception Hierarchy:**
```javascript
Error (기본)
├── ValidationError (400)
├── NotFoundError (404)
└── InternalServerError (500)
```

- **Error Propagation:**
  - Service/Repository에서 에러 발생 → Controller catch
  - Controller에서 `next(error)` 호출
  - Express 전역 에러 미들웨어에서 처리

### Logging Standards

- **Library:** console (기본), 향후 Winston/Pino 고려
- **Format:** JSON 형식
```javascript
{
  timestamp: "2025-11-16T10:30:00Z",
  level: "error",
  message: "Todo not found",
  todoId: 123,
  correlationId: "uuid-v4"
}
```

- **Levels:**
  - `error`: 예외 및 치명적 오류
  - `warn`: 경고 (예: 비정상적 입력)
  - `info`: 일반 정보 (서버 시작, 요청 로그)
  - `debug`: 디버깅 정보 (개발 시에만)

- **Required Context:**
  - Correlation ID: 요청마다 UUID 생성 (향후)
  - Service Context: "TODO-API"
  - User Context: IP 주소 (인증 없으므로 사용자 정보 없음)

### Error Handling Patterns

#### Business Logic Errors

```javascript
// Custom Exception 정의
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
  }
}

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.statusCode = 404;
  }
}

// 전역 에러 핸들러
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  console.error({
    timestamp: new Date().toISOString(),
    level: 'error',
    message,
    statusCode,
    path: req.path
  });

  res.status(statusCode).json({ error: message });
});
```

- **User-Facing Errors:** `{ "error": "사용자 친화적 메시지" }`
- **Error Codes:** HTTP 상태 코드 사용 (별도 에러 코드 시스템 불필요)

#### Data Consistency

- **Transaction Strategy:** N/A (In-Memory는 트랜잭션 불필요, DB 전환 시 고려)
- **Compensation Logic:** N/A (단일 연산만 수행)
- **Idempotency:**
  - POST (생성): 멱등하지 않음 (의도된 동작)
  - PUT/DELETE: 멱등 (동일 요청 반복 시 결과 동일)

---

## Coding Standards

### Core Standards

- **Languages & Runtimes:** JavaScript ES2022, Node.js 18.x LTS
- **Style & Linting:**
  - 세미콜론 사용
  - 2칸 들여쓰기
  - camelCase 네이밍
  - ESLint/Prettier 설정 불포함 (단순함 유지)

- **Test Organization:** N/A (MVP에서 자동 테스트 없음)

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| 변수/함수 | camelCase | `createTodo`, `todoList` |
| 상수 | UPPER_SNAKE_CASE | `DEFAULT_PORT`, `MAX_TODOS` |
| 클래스 | PascalCase | `TodoService`, `ValidationError` |
| 파일명 | camelCase.js | `todoController.js`, `server.js` |
| 라우트 경로 | kebab-case | `/todos`, `/health` |

### Critical Rules

- **로깅:** 프로덕션 코드에서 `console.log` 대신 구조화된 로깅 사용 (향후 Winston 도입 시)
- **에러 처리:** 모든 async 함수는 try-catch 또는 `.catch()` 필수
- **입력 검증:** Controller 또는 Service에서 모든 외부 입력 검증 필수
- **상태 코드:** REST API 응답 시 항상 적절한 HTTP 상태 코드 사용
- **하드코딩 금지:** PORT 등 설정값은 환경변수 사용
- **배열 복사:** Repository에서 반환 시 원본 배열 보호를 위해 `[...todos]` 복사본 반환

---

## Test Strategy and Standards

### Testing Philosophy

- **Approach:** MVP에서는 수동 테스트, Phase 2에서 자동화 도입
- **Coverage Goals:** Phase 2 목표 - 80% 이상
- **Test Pyramid:**
  - 70% Unit Tests (Service, Repository)
  - 20% Integration Tests (Controller + Service + Repository)
  - 10% E2E Tests (전체 API 엔드포인트)

### Manual Testing (MVP)

**도구:** Postman, curl, Thunder Client (VS Code 확장)

**테스트 시나리오:**
1. TODO 생성 (정상)
2. TODO 생성 (title 누락)
3. TODO 생성 (빈 title)
4. TODO 조회 (빈 목록)
5. TODO 조회 (항목 있음)
6. TODO 토글 (정상)
7. TODO 토글 (존재하지 않는 ID)
8. TODO 삭제 (정상)
9. TODO 삭제 (존재하지 않는 ID)

**README에 포함될 curl 예시:**
```bash
# TODO 생성
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn Express"}'

# TODO 조회
curl http://localhost:3000/todos

# 완료 토글
curl -X PUT http://localhost:3000/todos/1/toggle

# TODO 삭제
curl -X DELETE http://localhost:3000/todos/1
```

### Automated Testing (Phase 2)

#### Unit Tests

- **Framework:** Jest 또는 Mocha + Chai
- **File Convention:** `*.test.js` 또는 `*.spec.js`
- **Location:** `tests/unit/` 또는 파일과 같은 디렉토리
- **Mocking Library:** Jest 내장 또는 Sinon
- **Coverage Requirement:** 80% 이상

**AI Agent Requirements:**
- Service, Repository의 모든 public 메서드 테스트
- 정상 케이스 + 에러 케이스 모두 커버
- AAA 패턴 (Arrange, Act, Assert) 준수

#### Integration Tests

- **Scope:** Controller + Service + Repository 통합
- **Location:** `tests/integration/`
- **Test Infrastructure:**
  - In-Memory Repository 사용 (별도 설정 불필요)
  - Supertest로 HTTP 요청 시뮬레이션

---

## Security

### Input Validation

- **Validation Library:** 수동 검증 (MVP), 향후 express-validator 고려
- **Validation Location:** Service Layer
- **Required Rules:**
  - 모든 외부 입력(req.body, req.params) 검증 필수
  - title 필드: 문자열 타입, 1자 이상, trim 적용
  - id 파라미터: 숫자 타입 확인

### Authentication & Authorization

**N/A** - 인증/권한 없음 (의도된 설계)

**향후 추가 시 고려사항:**
- JWT 기반 인증
- 사용자별 TODO 분리
- Rate Limiting (express-rate-limit)

### Secrets Management

- **Development:** `.env` 파일 (git에 커밋하지 않음)
- **Production:** Railway/Render 환경변수 UI에서 설정
- **Code Requirements:**
  - 환경변수는 `process.env`로만 접근
  - `.env.example` 제공하여 필요한 변수 목록 문서화
  - 절대 코드에 하드코딩 금지

### API Security

- **Rate Limiting:** N/A (MVP), 향후 express-rate-limit 사용
- **CORS Policy:** 모든 오리진 허용 (`cors()` 기본 설정)
  - 프로덕션에서는 특정 도메인만 허용 고려

```javascript
// 향후 프로덕션 CORS 설정
const corsOptions = {
  origin: ['https://yourdomain.com'],
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
```

- **Security Headers:** Helmet.js 사용 고려 (향후)
- **HTTPS Enforcement:** Railway/Render에서 자동 적용

### Data Protection

- **Encryption at Rest:** N/A (In-Memory, DB 전환 시 고려)
- **Encryption in Transit:** HTTPS (배포 플랫폼 자동 제공)
- **PII Handling:** N/A (개인정보 수집 없음)
- **Logging Restrictions:**
  - 에러 로그에 민감 정보 제외
  - 사용자 입력은 최소한만 로깅

### Dependency Security

- **Scanning Tool:** `npm audit` (기본 제공)
- **Update Policy:** 월 1회 의존성 업데이트 확인
- **Approval Process:** package.json에 추가 전 용도 및 라이선스 확인

---

## Next Steps

이 아키텍처 문서를 기반으로 개발을 시작할 수 있습니다.

**개발 순서:**

1. **Story 1.1 구현:** 프로젝트 초기 설정 및 Express 서버 구성
   - `npm init -y`
   - Express, CORS 설치
   - server.js에 기본 구조 작성
   - `/health` 엔드포인트 추가

2. **Story 1.2-1.5 구현:** TODO CRUD 엔드포인트 순차 구현
   - 단일 파일 구조로 시작
   - 각 기능을 함수로 분리하여 작성
   - 향후 레이어 분리 용이하게 구조화

3. **Story 1.6 구현:** 에러 핸들링 및 문서화
   - 전역 에러 핸들러 추가
   - README 작성

4. **배포:** Railway 또는 Render에 배포

**개발자 에이전트 실행:**
```
/BMad:agents:dev를 실행하고 docs/prd.md의 Story 1.1부터 순차적으로 구현을 시작하세요.
```

---

*작성: Winston 🏗️ - Architect*
*날짜: 2025-11-16*
*버전: 1.0*
