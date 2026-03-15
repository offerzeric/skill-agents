# Todo Manager Skill

一个用于管理待办事项的 Skill，支持添加、列出、完成和删除待办。

## 使用方法

### 1. 添加待办事项

```javascript
const result = await skill.execute({
  action: 'add',
  content: '学习 Skill 开发'
});
```

### 2. 列出所有待办事项

```javascript
const result = await skill.execute({
  action: 'list'
});
```

### 3. 标记待办事项为已完成

```javascript
const result = await skill.execute({
  action: 'complete',
  id: 1
});
```

### 4. 删除待办事项

```javascript
const result = await skill.execute({
  action: 'delete',
  id: 1
});
```

## 返回格式

所有操作都返回统一格式的结果：

```javascript
{
  success: boolean,    // 操作是否成功
  message: string,     // 操作结果消息
  data: object         // 返回的数据
}
```
