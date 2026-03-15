/**
 * Skill 测试脚本
 * 
 * 运行: node test-skill.js
 */

const todoManager = require('./.qoder/skills/todo-manager');

async function test() {
  console.log('🚀 开始测试 Todo Manager Skill\n');
  console.log('=' .repeat(50));

  // 1. 添加待办事项
  console.log('\n📌 1. 添加待办事项');
  const add1 = await todoManager.execute({
    action: 'add',
    content: '学习 Skill 开发基础'
  });
  console.log('结果:', add1.message);

  const add2 = await todoManager.execute({
    action: 'add',
    content: '练习创建第一个 Skill'
  });
  console.log('结果:', add2.message);

  const add3 = await todoManager.execute({
    action: 'add',
    content: '学习 Agent 开发'
  });
  console.log('结果:', add3.message);

  // 2. 列出所有待办
  console.log('\n📋 2. 列出所有待办事项');
  const list = await todoManager.execute({ action: 'list' });
  console.log('结果:', list.message);
  console.log('待办列表:');
  list.data.todos.forEach(todo => {
    const status = todo.completed ? '✅' : '⬜';
    console.log(`  ${status} [${todo.id}] ${todo.content}`);
  });

  // 3. 完成一个待办
  console.log('\n✅ 3. 完成待办事项 (ID: 2)');
  const complete = await todoManager.execute({
    action: 'complete',
    id: 2
  });
  console.log('结果:', complete.message);

  // 4. 再次列出，查看状态变化
  console.log('\n📋 4. 再次列出待办事项');
  const list2 = await todoManager.execute({ action: 'list' });
  console.log('结果:', list2.message);
  console.log('待办列表:');
  list2.data.todos.forEach(todo => {
    const status = todo.completed ? '✅' : '⬜';
    console.log(`  ${status} [${todo.id}] ${todo.content}`);
  });

  // 5. 删除一个待办
  console.log('\n🗑️  5. 删除待办事项 (ID: 1)');
  const del = await todoManager.execute({
    action: 'delete',
    id: 1
  });
  console.log('结果:', del.message);

  // 6. 最终列表
  console.log('\n📋 6. 最终待办列表');
  const finalList = await todoManager.execute({ action: 'list' });
  console.log('结果:', finalList.message);
  console.log('待办列表:');
  finalList.data.todos.forEach(todo => {
    const status = todo.completed ? '✅' : '⬜';
    console.log(`  ${status} [${todo.id}] ${todo.content}`);
  });

  console.log('\n' + '='.repeat(50));
  console.log('✨ 测试完成！');
}

test().catch(console.error);
