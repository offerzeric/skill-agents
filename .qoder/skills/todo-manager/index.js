/**
 * Todo Manager Skill
 * 
 * 这个 Skill 演示了：
 * 1. 如何定义 Skill 的入口函数
 * 2. 如何处理不同的 action
 * 3. 如何维护简单的内存数据
 * 4. 如何返回标准化的结果
 */

// 简单的内存存储（实际项目中可以使用文件或数据库）
const todoStore = {
  todos: [],
  nextId: 1
};

/**
 * Skill 主入口函数
 * @param {Object} params - 传入的参数
 * @param {string} params.action - 操作类型
 * @param {string} [params.content] - 待办内容
 * @param {number} [params.id] - 待办 ID
 * @returns {Object} 操作结果
 */
async function execute(params) {
  const { action, content, id } = params;

  try {
    switch (action) {
      case 'add':
        return addTodo(content);
      case 'list':
        return listTodos();
      case 'complete':
        return completeTodo(id);
      case 'delete':
        return deleteTodo(id);
      default:
        return {
          success: false,
          message: `未知的操作类型: ${action}`,
          data: null
        };
    }
  } catch (error) {
    return {
      success: false,
      message: `操作失败: ${error.message}`,
      data: null
    };
  }
}

/**
 * 添加待办事项
 */
function addTodo(content) {
  if (!content || content.trim() === '') {
    return {
      success: false,
      message: '待办事项内容不能为空',
      data: null
    };
  }

  const todo = {
    id: todoStore.nextId++,
    content: content.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };

  todoStore.todos.push(todo);

  return {
    success: true,
    message: `待办事项已添加: "${todo.content}"`,
    data: { todo }
  };
}

/**
 * 列出所有待办事项
 */
function listTodos() {
  const pendingTodos = todoStore.todos.filter(t => !t.completed);
  const completedTodos = todoStore.todos.filter(t => t.completed);

  return {
    success: true,
    message: `共有 ${todoStore.todos.length} 个待办事项（${pendingTodos.length} 个未完成，${completedTodos.length} 个已完成）`,
    data: {
      todos: todoStore.todos,
      pending: pendingTodos,
      completed: completedTodos,
      total: todoStore.todos.length,
      pendingCount: pendingTodos.length,
      completedCount: completedTodos.length
    }
  };
}

/**
 * 标记待办事项为已完成
 */
function completeTodo(id) {
  if (!id) {
    return {
      success: false,
      message: '请提供待办事项 ID',
      data: null
    };
  }

  const todo = todoStore.todos.find(t => t.id === id);
  
  if (!todo) {
    return {
      success: false,
      message: `未找到 ID 为 ${id} 的待办事项`,
      data: null
    };
  }

  todo.completed = true;
  todo.completedAt = new Date().toISOString();

  return {
    success: true,
    message: `待办事项 "${todo.content}" 已完成 ✅`,
    data: { todo }
  };
}

/**
 * 删除待办事项
 */
function deleteTodo(id) {
  if (!id) {
    return {
      success: false,
      message: '请提供待办事项 ID',
      data: null
    };
  }

  const index = todoStore.todos.findIndex(t => t.id === id);
  
  if (index === -1) {
    return {
      success: false,
      message: `未找到 ID 为 ${id} 的待办事项`,
      data: null
    };
  }

  const deletedTodo = todoStore.todos.splice(index, 1)[0];

  return {
    success: true,
    message: `待办事项 "${deletedTodo.content}" 已删除 🗑️`,
    data: { deletedTodo }
  };
}

// 导出 Skill 接口
module.exports = {
  name: 'todo-manager',
  execute
};
