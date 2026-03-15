/**
 * Agent 交互式测试脚本
 * 
 * 运行: node test-agent.js
 * 
 * 这个脚本演示如何与 Todo Assistant Agent 交互
 */

const todoAssistant = require('./.qoder/agents/todo-assistant');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('╔════════════════════════════════════════════════╗');
console.log('║     🤖 智能待办助手 - Todo Assistant           ║');
console.log('║         Powered by DeepSeek + Ollama          ║');
console.log('╚════════════════════════════════════════════════╝');
console.log('\n我可以帮你：');
console.log('  • 添加待办事项（如："帮我添加一个待办：学习 Python"）');
console.log('  • 查看待办列表（如："列出所有待办"）');
console.log('  • 完成待办（如："完成第 1 个待办"）');
console.log('  • 删除待办（如："删除待办 2"）');
console.log('\n输入 "exit" 退出\n');

function askQuestion() {
  rl.question('👤 你: ', async (input) => {
    if (input.toLowerCase() === 'exit') {
      console.log('\n👋 再见！');
      rl.close();
      return;
    }

    try {
      const result = await todoAssistant.chat(input);
      
      console.log('\n🤖 Agent:', result.userResponse);
      
      if (result.skillResult && result.skillResult.data) {
        console.log('\n📊 执行详情:');
        console.log('  操作:', result.action);
        console.log('  结果:', result.skillResult.message);
        
        // 如果是列表操作，显示待办
        if (result.action === 'list' && result.skillResult.data.todos) {
          console.log('\n  当前待办:');
          result.skillResult.data.todos.forEach(todo => {
            const status = todo.completed ? '✅' : '⬜';
            console.log(`    ${status} [${todo.id}] ${todo.content}`);
          });
        }
      }
      
      console.log('\n' + '-'.repeat(50) + '\n');
      
    } catch (error) {
      console.error('❌ 错误:', error.message);
    }
    
    askQuestion();
  });
}

// 开始交互
askQuestion();
