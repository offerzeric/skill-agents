/**
 * Todo Assistant Agent
 * 
 * 这个 Agent 演示了：
 * 1. 如何与本地 Ollama LLM 交互
 * 2. 如何理解自然语言并提取意图
 * 3. 如何调用 Skills 完成任务
 * 4. 如何整合结果返回给用户
 */

const https = require('https');
const http = require('http');

// 加载 Skill
const todoManager = require('../../skills/todo-manager');

/**
 * Agent 配置
 */
const CONFIG = {
  model: 'deepseek-r1:8b',
  baseUrl: 'http://localhost:11434',
  temperature: 0.7
};

/**
 * 调用 Ollama API 进行对话
 * @param {string} userMessage - 用户输入
 * @returns {Promise<Object>} LLM 的解析结果
 */
async function callOllama(userMessage) {
  const prompt = buildPrompt(userMessage);
  
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      model: CONFIG.model,
      prompt: prompt,
      stream: false,
      options: {
        temperature: CONFIG.temperature
      }
    });

    const options = {
      hostname: 'localhost',
      port: 11434,
      path: '/api/generate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          const result = JSON.parse(responseData);
          const parsed = parseLLMResponse(result.response);
          resolve(parsed);
        } catch (error) {
          reject(new Error(`解析 LLM 响应失败: ${error.message}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(new Error(`调用 Ollama 失败: ${error.message}`));
    });

    req.write(data);
    req.end();
  });
}

/**
 * 构建提示词
 */
function buildPrompt(userMessage) {
  return `你是一个智能待办助手。请分析用户的请求，并返回结构化的 JSON 结果。

当前待办事项状态：
${getCurrentTodosStatus()}

用户请求："${userMessage}"

请分析用户的意图，返回以下格式的 JSON（不要包含 markdown 代码块标记）：
{
  "action": "add|list|complete|delete",
  "content": "待办内容（如果是 add 操作）",
  "id": 数字ID（如果是 complete 或 delete 操作）,
  "response": "给用户的友好回复"
}

规则：
1. action 必须是以下之一：add（添加）、list（列出）、complete（完成）、delete（删除）
2. 如果是添加待办，提取内容放到 content 字段
3. 如果是完成或删除，尝试提取 ID 放到 id 字段
4. response 是你给用户的自然语言回复

只返回 JSON，不要其他内容。`;
}

/**
 * 获取当前待办状态（用于提示词上下文）
 */
function getCurrentTodosStatus() {
  const result = todoManager.execute({ action: 'list' });
  if (!result.success || result.data.todos.length === 0) {
    return '当前没有待办事项。';
  }
  
  const todos = result.data.todos.map(t => {
    const status = t.completed ? '✅' : '⬜';
    return `${status} ID:${t.id} - ${t.content}`;
  }).join('\n');
  
  return `当前待办事项：\n${todos}`;
}

/**
 * 解析 LLM 的响应
 * DeepSeek 模型可能会返回 markdown 格式的 JSON，需要清理
 */
function parseLLMResponse(response) {
  if (!response) {
    throw new Error('LLM 响应为空');
  }

  try {
    // 1. 先尝试直接解析（可能是纯 JSON）
    return JSON.parse(response.trim());
  } catch (e) {
    // 2. 清理 markdown 代码块
    let cleaned = response
      .replace(/```json\s*/gi, '')  // 移除开头的 ```json
      .replace(/```\s*$/gi, '')      // 移除结尾的 ```
      .trim();
    
    // 3. 尝试从文本中提取 JSON 对象
    const jsonMatch = cleaned.match(/\{[\s\S]*?\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e2) {
        // 继续尝试其他方法
      }
    }
    
    // 4. 如果还是失败，尝试提取 action/content/id/response 字段
    const actionMatch = cleaned.match(/"action"\s*:\s*"(\w+)"/);
    const contentMatch = cleaned.match(/"content"\s*:\s*"([^"]*)"/);
    const idMatch = cleaned.match(/"id"\s*:\s*(\d+)/);
    const responseMatch = cleaned.match(/"response"\s*:\s*"([^"]*(?:\\.[^"]*)*)"/);
    
    if (actionMatch) {
      return {
        action: actionMatch[1],
        content: contentMatch ? contentMatch[1] : undefined,
        id: idMatch ? parseInt(idMatch[1]) : undefined,
        response: responseMatch ? responseMatch[1].replace(/\\"/g, '"') : '已执行操作'
      };
    }
    
    throw new Error(`无法从 LLM 响应中解析 JSON，原始响应: ${response.substring(0, 200)}...`);
  }
}

/**
 * 执行 Skill 操作
 */
async function executeSkill(intent) {
  const { action, content, id } = intent;

  switch (action) {
    case 'add':
      return todoManager.execute({ action: 'add', content });
    case 'list':
      return todoManager.execute({ action: 'list' });
    case 'complete':
      return todoManager.execute({ action: 'complete', id });
    case 'delete':
      return todoManager.execute({ action: 'delete', id });
    default:
      return {
        success: false,
        message: `不支持的操作: ${action}`,
        data: null
      };
  }
}

/**
 * Agent 主入口
 * @param {string} userMessage - 用户的自然语言输入
 * @returns {Promise<Object>} 处理结果
 */
async function chat(userMessage) {
  try {
    console.log('🤔 Agent 正在理解你的意图...\n');
    
    // 1. 让 LLM 理解用户意图
    const intent = await callOllama(userMessage);
    console.log('📋 解析结果:', JSON.stringify(intent, null, 2));
    
    // 2. 执行对应的 Skill
    console.log('\n⚙️  执行 Skill...');
    const skillResult = await executeSkill(intent);
    
    // 3. 整合结果返回
    return {
      success: skillResult.success,
      userResponse: intent.response || skillResult.message,
      action: intent.action,
      skillResult: skillResult
    };
    
  } catch (error) {
    return {
      success: false,
      userResponse: `抱歉，处理你的请求时出错了: ${error.message}`,
      error: error.message
    };
  }
}

// 导出 Agent 接口
module.exports = {
  name: 'todo-assistant',
  chat
};
