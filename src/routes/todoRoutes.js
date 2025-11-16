/**
 * TODO Routes
 * API 엔드포인트 정의
 */

const express = require('express');
const router = express.Router();
const todoController = require('../controllers/todoController');

// POST /todos - TODO 생성
router.post('/todos', todoController.create);

// GET /todos - TODO 목록 조회
router.get('/todos', todoController.getAll);

// PUT /todos/:id/toggle - 완료 상태 토글
router.put('/todos/:id/toggle', todoController.toggle);

// DELETE /todos/:id - TODO 삭제
router.delete('/todos/:id', todoController.remove);

module.exports = router;
