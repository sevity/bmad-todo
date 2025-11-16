/**
 * TODO Controller
 * HTTP 요청/응답 처리 및 비즈니스 로직 호출
 */

const todoStore = require('../store/todoStore');

/**
 * TODO 생성 (POST /todos)
 * FR1, FR6, FR7, FR8, FR9
 */
exports.create = (req, res, next) => {
  try {
    const { title } = req.body;

    // 입력 검증
    if (!title || title.trim().length === 0) {
      return res.status(400).json({ error: 'Title is required' });
    }

    // TODO 생성
    const todo = todoStore.create(title.trim());

    // 응답
    res.status(201).json(todo);
  } catch (error) {
    next(error);
  }
};

/**
 * TODO 목록 조회 (GET /todos)
 * FR2
 */
exports.getAll = (req, res) => {
  const todos = todoStore.findAll();
  res.status(200).json(todos);
};

/**
 * TODO 완료 상태 토글 (PUT /todos/:id/toggle)
 * FR3, FR5
 */
exports.toggle = (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    // TODO 찾기
    const todo = todoStore.findById(id);

    // 존재 여부 확인
    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    // completed 토글
    const updated = todoStore.update(id, { completed: !todo.completed });

    // 응답
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

/**
 * TODO 삭제 (DELETE /todos/:id)
 * FR4, FR5
 */
exports.remove = (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    // TODO 삭제
    const deleted = todoStore.remove(id);

    // 존재 여부 확인
    if (!deleted) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    // 응답 (본문 없음)
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
