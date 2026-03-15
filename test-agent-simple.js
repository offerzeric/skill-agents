const todoAssistant = require('./.qoder/agents/todo-assistant');

async function test() {
  console.log('🧪 测试 Agent\n');
  
  // 测试 1: 添加待办
  console.log('👤 用户: 帮我添加一个待办：学习 Agent 开发');
  const result1 = await todoAssistant.chat('帮我添加一个待办：学习 Agent 开发');
  console.log('🤖 Agent:', result1.userResponse);
  console.log('📊 详情:', JSON.stringify(result1.skillResult, null, 2));
  console.log('\n---\n');
  
  // 测试 2: 列出待办
  console.log('👤 用户: 列出所有待办');
  const result2 = await todoAssistant.chat('列出所有待办');
  console.log('🤖 Agent:', result2.userResponse);
  if (result2.skillResult.data && result2.skillResult.data.todos) {
    console.log('📋 待办列表:');
    result2.skillResult.data.todos.forEach(todo => {
      const status = todo.completed ? '✅' : '⬜';
      console.log(`   ${status} [${todo.id}] ${todo.content}`);
    });
  }
}

test().catch(console.error);
