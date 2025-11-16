/**
 * In-Memory TODO Store
 * 메모리 기반 TODO 데이터 저장소
 */

let todos = [];
let nextId = 1;

/**
 * 새로운 TODO 생성
 * @param {string} title - TODO 제목
 * @returns {object} 생성된 TODO 객체
 */
const create = (title) => {
  const todo = {
    id: nextId++,
    title,
    completed: false
  };
  todos.push(todo);
  return todo;
};

/**
 * 모든 TODO 조회
 * @returns {array} TODO 배열
 */
const findAll = () => {
  return [...todos];
};

/**
 * ID로 TODO 찾기
 * @param {number} id - TODO ID
 * @returns {object|undefined} TODO 객체 또는 undefined
 */
const findById = (id) => {
  return todos.find(t => t.id === id);
};

/**
 * TODO 업데이트
 * @param {number} id - TODO ID
 * @param {object} updates - 업데이트할 속성
 * @returns {object|undefined} 업데이트된 TODO 또는 undefined
 */
const update = (id, updates) => {
  const todo = findById(id);
  if (todo) {
    Object.assign(todo, updates);
  }
  return todo;
};

/**
 * TODO 삭제
 * @param {number} id - TODO ID
 * @returns {boolean} 삭제 성공 여부
 */
const remove = (id) => {
  const index = todos.findIndex(t => t.id === id);
  if (index !== -1) {
    todos.splice(index, 1);
    return true;
  }
  return false;
};

module.exports = {
  create,
  findAll,
  findById,
  update,
  remove
};
