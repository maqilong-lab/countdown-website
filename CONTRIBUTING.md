# 🤝 贡献指南

感谢您对倒数日项目的兴趣！我们欢迎各种形式的贡献，包括错误报告、功能请求、文档改进、代码贡献等。这份指南将帮助您了解如何参与项目开发。

## 📋 目录

- [开发环境设置](#开发环境设置)
- [项目结构](#项目结构)
- [代码规范](#代码规范)
- [提交流程](#提交流程)
- [测试指南](#测试指南)
- [文档规范](#文档规范)
- [行为准则](#行为准则)

## 🛠️ 开发环境设置

### 基本要求

- **操作系统**: Windows 10/11, macOS 10.15+, Linux
- **Node.js**: v14.0.0 或更高版本
- **Git**: 最新稳定版本
- **浏览器**: Chrome, Firefox, Safari, Edge (最新版本)

### 初始设置

1. **克隆仓库**
   ```bash
   git clone https://github.com/your-username/countdown-website.git
   cd countdown-website
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **启动开发服务器**
   ```bash
   npm run dev
   # 或使用 Python
   python -m http.server 8000
   ```

4. **访问本地环境**
   打开浏览器访问 `http://localhost:8000`

### 开发工具推荐

- **代码编辑器**: VS Code (推荐)、Sublime Text、Atom
- **浏览器开发者工具**: Chrome DevTools
- **Git 客户端**: Git CLI、SourceTree、GitHub Desktop
- **调试工具**: Live Server、BrowserSync

## 📁 项目结构

```
countdown-website/
├── index.html              # 主页面 HTML
├── css/
│   ├── styles.css          # 主要样式文件
│   └── responsive.css      # 响应式样式
├── js/
│   ├── app.js              # 主要应用逻辑
│   ├── storage.js          # 本地存储管理
│   ├── date-utils.js       # 日期处理工具
│   └── ui.js               # UI 交互逻辑
├── docs/                   # 项目文档
├── tests/                  # 测试文件
│   ├── unit/               # 单元测试
│   ├── integration/        # 集成测试
│   └── e2e/                # 端到端测试
├── assets/                 # 静态资源
│   ├── images/             # 图片文件
│   └── icons/              # 图标文件
├── .github/                # GitHub 配置
│   ├── workflows/          # CI/CD 工作流
│   └── ISSUE_TEMPLATE/     # Issue 模板
└── config/                 # 配置文件
    ├── deploy/             # 部署配置
    └── build/              # 构建配置
```

## 💻 代码规范

### HTML 规范

- 使用 HTML5 语义化标签
- 属性使用双引号
- 缩进使用 2 个空格
- 文件编码为 UTF-8
- 包含必要的 meta 标签

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>页面标题</title>
</head>
<body>
  <header>
    <h1>页面标题</h1>
  </header>
</body>
</html>
```

### CSS 规范

- 使用 CSS3 标准属性
- 类名使用 kebab-case
- 缩进使用 2 个空格
- 选择器简洁明确
- 包含注释说明

```css
/* 组件样式说明 */
.countdown-card {
  background-color: var(--card-bg);
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 1rem;
}

/* 响应式样式 */
@media (max-width: 768px) {
  .countdown-card {
    padding: 0.75rem;
  }
}
```

### JavaScript 规范

- 使用 ES6+ 语法
- 变量使用 camelCase
- 常量使用 UPPER_CASE
- 函数使用具名函数或箭头函数
- 添加 JSDoc 注释

```javascript
/**
 * 计算两个日期之间的天数差
 * @param {Date} targetDate - 目标日期
 * @param {Date} currentDate - 当前日期
 * @returns {number} 天数差
 */
const calculateDaysDifference = (targetDate, currentDate) => {
  const timeDiff = targetDate.getTime() - currentDate.getTime();
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
};
```

### Git 提交规范

使用 Conventional Commits 格式：

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Type 类型**:
- `feat`: 新功能
- `fix`: 错误修复
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

**示例**:
```
feat(countdown): 添加主题切换功能
fix(storage): 修复本地存储兼容性问题
docs(readme): 更新安装说明
```

## 🔄 提交流程

### 1. Fork 和克隆

1. Fork 主仓库到您的账户
2. 克隆您的 Fork 到本地
3. 添加上游仓库为 remote

```bash
git clone https://github.com/YOUR_USERNAME/countdown-website.git
git remote add upstream https://github.com/ORIGINAL_OWNER/countdown-website.git
```

### 2. 创建分支

基于最新的主分支创建功能分支：

```bash
git checkout main
git pull upstream main
git checkout -b feature/your-feature-name
```

### 3. 开发工作

- 实现您的功能或修复
- 编写相应的测试
- 更新相关文档
- 确保代码符合规范

### 4. 测试验证

运行测试确保没有破坏现有功能：

```bash
npm test
npm run lint
```

### 5. 提交更改

遵循提交规范进行提交：

```bash
git add .
git commit -m "feat: 添加新功能描述"
```

### 6. 推送和 PR

1. 推送您的分支到 Fork
2. 创建 Pull Request
3. 填写 PR 模板
4. 等待代码审查

```bash
git push origin feature/your-feature-name
```

### 7. 代码审查

- 响应审查意见
- 进行必要的修改
- 保持与审查者的良好沟通

## 🧪 测试指南

### 运行测试

```bash
# 运行所有测试
npm test

# 运行特定测试
npm run test:unit
npm run test:integration
npm run test:e2e

# 查看测试覆盖率
npm run test:coverage
```

### 编写测试

- 单元测试：测试独立函数和模块
- 集成测试：测试模块间交互
- E2E 测试：测试完整用户流程

```javascript
// 单元测试示例
describe('日期计算函数', () => {
  test('应该正确计算天数差', () => {
    const targetDate = new Date('2024-12-31');
    const currentDate = new Date('2024-01-01');
    const result = calculateDaysDifference(targetDate, currentDate);
    expect(result).toBe(365);
  });
});
```

## 📝 文档规范

### 代码注释

- 使用中文或英文（保持一致性）
- 解释复杂的逻辑
- 说明函数的参数和返回值

### 更新日志

- 记录所有显著变更
- 遵循 Keep a Changelog 格式
- 关联相关 Issue 或 PR

### README 维护

- 保持安装说明最新
- 更新功能列表
- 维护贡献者名单

## 📜 行为准则

### 我们的承诺

作为贡献者和维护者，我们承诺为每个人提供无骚扰的项目体验，无论年龄、体型、残疾、种族、性别特征、性别认同和表达、经验水平、教育程度、社会经济地位、国籍、个人外貌、种族或宗教。

### 我们的标准

**积极行为**:
- 使用包容性语言
- 尊重不同的观点和经验
- 优雅地接受建设性批评
- 关注社区最佳利益
- 友善对待其他社区成员

**不可接受行为**:
- 使用性化语言或图像
- 人身攻击、侮辱/贬损性评论
- 公开或私下的骚扰
- 发布他人的私人信息
- 其他不道德或不专业的行为

### 执行责任

项目维护者负责澄清和执行我们的行为标准，并对任何他们认为不适当、威胁、冒犯或有害的行为采取适当和公正的纠正措施。

### 报告问题

如果您遇到任何不当行为，请通过以下方式联系项目团队：
- 在 GitHub 上创建 Issue
- 发送邮件给项目维护者

所有投诉都将被审查和调查，并将产生适当回应。项目团队有义务为报告事件的各方保密。

## 📞 联系我们

- **项目仓库**: [GitHub Repository](https://github.com/your-username/countdown-website)
- **Issue 追踪**: [GitHub Issues](https://github.com/your-username/countdown-website/issues)
- **讨论区**: [GitHub Discussions](https://github.com/your-username/countdown-website/discussions)

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者！每个贡献，无论大小，都让这个项目变得更好。

---

*这份贡献指南最后更新于 2026-05-11。如有更新需求，请提交 Pull Request。*