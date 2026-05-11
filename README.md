# 🎯 倒数日网站

一个简洁优雅的倒数日网站，帮助您记录和追踪重要的日子，如节日、生日、纪念日等。具有响应式设计、本地存储、主题切换等功能。

## ✨ 功能特点

- 🎨 **美观界面** - 现代化设计，支持深色/浅色主题
- 📱 **响应式布局** - 完美适配桌面、平板和移动设备
- 💾 **本地存储** - 数据保存在浏览器本地，无需服务器
- 🔔 **实时倒计时** - 精确到秒的实时倒计时显示
- 📅 **多种日期格式** - 支持不同格式的日期输入
- 🎭 **动画效果** - 流畅的动画和过渡效果
- 📊 **统计信息** - 显示总天数、小时、分钟、秒数
- 🔄 **主题切换** - 一键切换深色/浅色主题
- 📤 **数据导入导出** - 支持数据备份和恢复

## 🚀 快速开始

### 本地运行

1. **克隆仓库**
   ```bash
   git clone <your-repo-url>
   cd countdown-website
   ```

2. **启动本地服务器**
   ```bash
   # 使用 Python
   python -m http.server 8000

   # 或使用 Node.js
   npx serve

   # 或使用 PHP
   php -S localhost:8000
   ```

3. **访问网站**
   打开浏览器访问 `http://localhost:8000`

### 在线部署

#### GitHub Pages
1. Fork 这个仓库到你的 GitHub 账户
2. 进入仓库设置 → Pages
3. 选择 `main` 分支的根目录作为源
4. 保存后等待部署完成

#### Netlify
1. 登录 [Netlify](https://app.netlify.com/)
2. 点击 "New site from Git"
3. 选择你的 GitHub 仓库
4. 保持默认配置，点击 "Deploy site"

#### Vercel
1. 登录 [Vercel](https://vercel.com/)
2. 点击 "Add New..." → "Project"
3. 导入你的 GitHub 仓库
4. 保持默认配置，点击 "Deploy"

## 🛠️ 技术栈

- **HTML5** - 现代语义化标记
- **CSS3** - Flexbox、Grid、动画
- **Vanilla JavaScript** - ES6+ 特性
- **Local Storage API** - 本地数据存储
- **Web Animations API** - 流畅动画效果
- **Responsive Design** - 移动优先设计原则

## 📖 使用说明

### 添加倒数日
1. 点击 "+" 按钮或 "添加倒数日"
2. 输入事件名称（如："春节"、"生日"）
3. 选择目标日期
4. 点击 "保存"

### 管理倒数日
- **编辑**：点击编辑图标修改事件
- **删除**：点击删除图标移除事件
- **完成**：标记事件为已完成

### 主题切换
点击右上角的主题切换按钮，在深色和浅色主题间切换。

### 数据管理
- **导出数据**：点击 "导出" 备份所有倒数日数据
- **导入数据**：点击 "导入" 恢复之前备份的数据
- **清空数据**：删除所有本地存储的数据

## ⚙️ 自定义配置

### 修改默认主题
在 `css/styles.css` 中修改 CSS 变量：

```css
:root {
  --primary-color: #007bff;
  --secondary-color: #6c757d;
  --background-color: #ffffff;
  --text-color: #333333;
  /* 添加更多自定义变量 */
}
```

### 添加自定义样式
在 `css/custom.css` 中添加你的自定义样式（如果存在）。

### 修改时间格式
在 `js/app.js` 中修改日期显示格式：

```javascript
// 修改日期格式化选项
const dateOptions = {
  year: 'numeric',
  month: 'long',
  day: 'numeric'
};
```

## 📝 更新日志

查看 [CHANGELOG.md](CHANGELOG.md) 了解详细的版本历史。

## 🤝 贡献指南

我们欢迎所有形式的贡献！请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 了解如何参与项目开发。

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🆘 支持与反馈

如果您发现任何问题或有改进建议，请：

1. 查看 [GitHub Issues](https://github.com/your-username/countdown-website/issues)
2. 创建新的 Issue 描述问题或建议
3. 或者直接提交 Pull Request

## 🌟 致谢

感谢所有为这个项目做出贡献的开发者！

---

**祝您使用愉快！🎉**

如果您喜欢这个倒数日网站，请给它一个 ⭐ Star！