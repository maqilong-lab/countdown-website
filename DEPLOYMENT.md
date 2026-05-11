# 🚀 部署指南

这份指南详细介绍了如何将倒数日网站部署到各种平台。

## 📋 目录

- [快速开始](#快速开始)
- [部署平台](#部署平台)
  - [GitHub Pages](#github-pages)
  - [Netlify](#netlify)
  - [Vercel](#vercel)
  - [其他平台](#其他平台)
- [本地开发](#本地开发)
- [构建配置](#构建配置)
- [环境变量](#环境变量)
- [故障排除](#故障排除)

## ⚡ 快速开始

### 使用部署脚本

```bash
# 给脚本添加执行权限
chmod +x deploy.sh

# 部署到 GitHub Pages
./deploy.sh --platform=github --repo=https://github.com/your-username/countdown-website.git

# 部署到 Netlify
./deploy.sh --platform=netlify

# 部署到 Vercel
./deploy.sh --platform=vercel
```

### 手动部署步骤

1. **准备项目**
   ```bash
   # 克隆仓库
   git clone https://github.com/your-username/countdown-website.git
   cd countdown-website

   # 确保所有文件都存在
   ls -la
   ```

2. **选择部署平台** - 按照下面的具体平台指南进行部署

3. **验证部署** - 访问部署的 URL 测试功能

## 🌐 部署平台

### GitHub Pages

#### 自动部署

使用我们的部署脚本：

```bash
./deploy.sh --platform=github --repo=YOUR_GITHUB_REPO_URL
```

#### 手动部署

**方法 1：使用 gh-pages 分支**

1. 在项目根目录运行：
```bash
# 创建 gh-pages 分支
git checkout --orphan gh-pages
git rm -rf .

# 复制所有文件
git checkout main -- .

# 提交并推送
git add .
git commit -m "Deploy to GitHub Pages"
git push origin gh-pages
```

2. 在 GitHub 仓库设置中：
   - 进入 Settings → Pages
   - 选择 `gh-pages` 分支
   - 选择根目录 `/`
   - 点击 Save

**方法 2：使用 docs 文件夹**

1. 在项目根目录创建 docs 文件夹：
```bash
mkdir docs
cp -r ./* docs/
rm -rf docs/node_modules docs/.git
git add docs
git commit -m "Add docs folder for GitHub Pages"
git push origin main
```

2. 在 GitHub 仓库设置中：
   - 进入 Settings → Pages
   - 选择 `main` 分支
   - 选择 `/docs` 目录
   - 点击 Save

**访问地址**
- 用户页面：`https://username.github.io`
- 项目页面：`https://username.github.io/countdown-website`

### Netlify

#### 使用 Netlify CLI

```bash
# 安装 Netlify CLI
npm install -g netlify-cli

# 登录
netlify login

# 初始化项目
netlify init

# 部署到生产环境
netlify deploy --prod
```

#### 使用 Netlify 网站

1. 登录 [Netlify](https://app.netlify.com/)
2. 点击 "New site from Git"
3. 连接你的 Git 仓库（GitHub、GitLab、Bitbucket）
4. 选择倒数日网站仓库
5. 构建设置：
   - **Build command**: `echo "Deploying static site"`
   - **Publish directory**: `.`
6. 点击 "Deploy site"

#### 环境变量

在 Netlify 控制台设置以下环境变量（如果需要）：
- `NODE_ENV`: `production`
- `NODE_VERSION`: `18`

### Vercel

#### 使用 Vercel CLI

```bash
# 安装 Vercel CLI
npm install -g vercel

# 登录
vercel login

# 部署
vercel --prod
```

#### 使用 Vercel 网站

1. 登录 [Vercel](https://vercel.com/)
2. 点击 "Import Project"
3. 导入你的 GitHub 仓库
4. 项目设置：
   - **Framework Preset**: `Other`
   - **Build Command**: `echo "Static site"`
   - **Output Directory**: `.`
   - **Development Command**: `live-server --port=$PORT`
5. 点击 "Deploy"

### 其他平台

#### Firebase Hosting

1. 安装 Firebase CLI：
```bash
npm install -g firebase-tools
firebase login
```

2. 初始化项目：
```bash
firebase init hosting
# 选择项目
# 配置为单页应用：Yes
# 构建目录：.
```

3. 部署：
```bash
firebase deploy
```

#### AWS S3 + CloudFront

1. 创建 S3 存储桶
2. 上传所有文件：
```bash
aws s3 cp . s3://your-bucket-name --recursive \
  --exclude "node_modules/*" \
  --exclude ".git/*"
```

3. 配置 CloudFront 分发
4. 启用静态网站托管

#### Azure Static Web Apps

1. 在 Azure 门户创建 Static Web App
2. 配置构建：
   - App location: `/`
   - Build preset: `Custom`
   - Build command: `echo "Static site"`
3. 连接 Git 仓库
4. 自动部署

## 💻 本地开发

### 快速启动

```bash
# Python (推荐)
python -m http.server 8000

# 或者使用 Node.js 工具
npm install -g live-server
live-server --port=8000

# 或者使用 serve
npm install -g serve
serve . -p 8000

# 或者使用 PHP
php -S localhost:8000
```

### 开发环境配置

创建 `.env` 文件：
```env
NODE_ENV=development
PORT=8000
HOST=localhost
```

### 开发脚本

```bash
# 启动开发服务器
npm run dev

# 运行测试
npm test

# 代码格式化和检查
npm run lint
npm run format

# 验证项目
npm run validate
```

## ⚙️ 构建配置

### 预构建步骤

1. **代码格式化**
```bash
npm run format
```

2. **代码检查**
```bash
npm run lint
```

3. **运行测试**
```bash
npm test
```

4. **清理不必要的文件**
```bash
npm run clean
```

### 构建输出

静态网站不需要构建过程，直接部署源文件即可：
- `index.html` - 主页面
- `css/` - 样式文件
- `js/` - JavaScript 文件
- `assets/` - 静态资源

## 🔧 环境变量

### 开发环境
```env
NODE_ENV=development
PORT=8000
HOST=localhost
DEBUG=true
```

### 生产环境
```env
NODE_ENV=production
PORT=80
COMPRESSION=true
CACHE_CONTROL=public,max-age=31536000
```

## 🛠️ 故障排除

### 常见问题

#### 1. 部署后页面显示 404
- **原因**: 单页应用路由配置不正确
- **解决**: 确保配置了重定向规则，将所有路由指向 `index.html`

#### 2. 资源文件加载失败
- **原因**: 路径配置错误
- **解决**: 检查所有文件路径是否正确，确保相对路径或绝对路径一致

#### 3. 本地存储不工作
- **原因**: 某些部署平台的安全策略限制
- **解决**: 检查浏览器控制台错误，确保域名白名单

#### 4. 响应式布局失效
- **原因**: CSS 文件未正确加载
- **解决**: 检查 CSS 文件路径和网络请求

### 调试步骤

1. **检查控制台错误**
   - 打开浏览器开发者工具
   - 查看 Console 和 Network 面板

2. **验证文件结构**
   ```bash
   # 检查部署的文件结构
ls -la
   ```

3. **测试本地功能**
   ```bash
   # 在本地测试所有功能
   npm run dev
   # 访问 http://localhost:8000
   ```

4. **检查部署配置**
   - 确认构建命令正确
   - 确认发布目录正确
   - 确认重定向规则正确

### 获取帮助

如果遇到问题，可以：

1. **查看文档**
   - [README.md](README.md)
   - [CONTRIBUTING.md](CONTRIBUTING.md)

2. **创建 Issue**
   - 描述具体问题
   - 提供错误信息
   - 说明复现步骤

3. **联系维护者**
   - 通过 GitHub Issues
   - 通过项目联系方式

## 📞 支持

如果在部署过程中遇到问题，请：

1. 查看相关平台的官方文档
2. 搜索现有的 Issues
3. 创建新的 Issue 并提供详细信息

---

**祝您部署顺利！🎉**

如有问题，请随时联系我们。