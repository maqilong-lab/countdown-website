#!/bin/bash

# ===========================================
# 倒数日网站部署脚本
# ===========================================
#
# 这个脚本帮助您将倒数日网站部署到各种平台
# 支持：GitHub Pages、Netlify、Vercel
#
# 使用方法：
# chmod +x deploy.sh
# ./deploy.sh --platform=github
#
# ===========================================

set -e  # 任何命令失败时退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # 无颜色

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 默认配置
PROJECT_NAME="countdown-website"
DEPLOY_PLATFORM=""
BUILD_DIR="dist"
SOURCE_BRANCH="main"
DEPLOY_BRANCH="gh-pages"
GITHUB_REPO=""

# 显示帮助信息
show_help() {
    cat << EOF
倒数日网站部署脚本

使用方法:
  ./deploy.sh [选项]

选项:
  -h, --help              显示此帮助信息
  -p, --platform=PLATFORM 指定部署平台 (github|netlify|vercel)
  -r, --repo=REPO         GitHub 仓库 URL (用于 GitHub Pages)
  -s, --source=BRANCH     源代码分支 (默认: main)
  -d, --deploy=BRANCH     部署分支 (默认: gh-pages)
  -b, --build=DIR         构建目录 (默认: dist)
      --dry-run           试运行，不执行实际操作

平台支持:
  github    - GitHub Pages
  netlify   - Netlify
  vercel    - Vercel

示例:
  ./deploy.sh --platform=github --repo=https://github.com/username/countdown-website.git
  ./deploy.sh --platform=netlify
  ./deploy.sh --platform=vercel

EOF
}

# 解析命令行参数
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -p|--platform=*)
                if [[ $1 == *=* ]]; then
                    DEPLOY_PLATFORM="${1#*=}"
                else
                    DEPLOY_PLATFORM="$2"
                    shift
                fi
                ;;
            -r|--repo=*)
                if [[ $1 == *=* ]]; then
                    GITHUB_REPO="${1#*=}"
                else
                    GITHUB_REPO="$2"
                    shift
                fi
                ;;
            -s|--source=*)
                if [[ $1 == *=* ]]; then
                    SOURCE_BRANCH="${1#*=}"
                else
                    SOURCE_BRANCH="$2"
                    shift
                fi
                ;;
            -d|--deploy=*)
                if [[ $1 == *=* ]]; then
                    DEPLOY_BRANCH="${1#*=}"
                else
                    DEPLOY_BRANCH="$2"
                    shift
                fi
                ;;
            -b|--build=*)
                if [[ $1 == *=* ]]; then
                    BUILD_DIR="${1#*=}"
                else
                    BUILD_DIR="$2"
                    shift
                fi
                ;;
            --dry-run)
                DRY_RUN=true
                ;;
            *)
                log_error "未知选项: $1"
                show_help
                exit 1
                ;;
        esac
        shift
    done
}

# 检查必要工具
check_requirements() {
    log_info "检查必要工具..."

    local missing_tools=()

    # 检查 Git
    if ! command -v git &> /dev/null; then
        missing_tools+=("git")
    fi

    # 检查 Node.js (如果需要)
    if [[ "$DEPLOY_PLATFORM" == "netlify" || "$DEPLOY_PLATFORM" == "vercel" ]]; then
        if ! command -v node &> /dev/null; then
            missing_tools+=("node")
        fi
    fi

    # 检查特定平台的 CLI 工具
    case "$DEPLOY_PLATFORM" in
        "netlify")
            if ! command -v netlify &> /dev/null; then
                log_warning "Netlify CLI 未安装，尝试通过 npm 安装..."
                if [[ -z "${DRY_RUN:-}" ]]; then
                    npm install -g netlify-cli
                fi
            fi
            ;;
        "vercel")
            if ! command -v vercel &> /dev/null; then
                log_warning "Vercel CLI 未安装，尝试通过 npm 安装..."
                if [[ -z "${DRY_RUN:-}" ]]; then
                    npm install -g vercel
                fi
            fi
            ;;
    esac

    # 报告缺失的工具
    if [[ ${#missing_tools[@]} -gt 0 ]]; then
        log_error "缺少必要的工具: ${missing_tools[*]}"
        log_info "请安装以下工具后重试:"
        for tool in "${missing_tools[@]}"; do
            case "$tool" in
                "git")
                    echo "  - Git: https://git-scm.com/downloads"
                    ;;
                "node")
                    echo "  - Node.js: https://nodejs.org/"
                    ;;
            esac
        done
        exit 1
    fi

    log_success "所有必要工具已安装"
}

# 检查项目文件
check_project() {
    log_info "检查项目文件..."

    local required_files=("index.html" "css" "js")
    local missing_files=()

    for file in "${required_files[@]}"; do
        if [[ ! -e "$file" ]]; then
            missing_files+=("$file")
        fi
    done

    if [[ ${#missing_files[@]} -gt 0 ]]; then
        log_error "缺少必要的项目文件: ${missing_files[*]}"
        log_info "请确保在项目根目录运行此脚本"
        exit 1
    fi

    log_success "项目文件检查完成"
}

# 创建构建目录和文件
prepare_build() {
    log_info "准备构建文件..."

    if [[ -n "${DRY_RUN:-}" ]]; then
        log_info "[试运行] 将创建构建目录: $BUILD_DIR"
        return
    fi

    # 创建构建目录
    if [[ ! -d "$BUILD_DIR" ]]; then
        mkdir -p "$BUILD_DIR"
        log_info "创建构建目录: $BUILD_DIR"
    fi

    # 复制所有文件到构建目录
    cp -r ./* "$BUILD_DIR/" 2>/dev/null || true
    cp -r .[^.]* "$BUILD_DIR/" 2>/dev/null || true

    # 移除不必要的文件
    rm -rf "$BUILD_DIR/node_modules" "$BUILD_DIR/.git"
    rm -f "$BUILD_DIR/deploy.sh"

    log_success "构建文件准备完成"
}

# 部署到 GitHub Pages
deploy_github() {
    log_info "开始部署到 GitHub Pages..."

    if [[ -z "$GITHUB_REPO" ]]; then
        log_error "GitHub 仓库 URL 未指定"
        log_info "使用: --repo=https://github.com/username/countdown-website.git"
        exit 1
    fi

    if [[ -n "${DRY_RUN:-}" ]]; then
        log_info "[试运行] 将部署到 GitHub Pages"
        log_info "[试运行] 仓库: $GITHUB_REPO"
        log_info "[试运行] 部署分支: $DEPLOY_BRANCH"
        return
    fi

    # 检查是否在 Git 仓库中
    if [[ ! -d ".git" ]]; then
        log_info "初始化 Git 仓库..."
        git init
        git add .
        git commit -m "Initial commit"
    fi

    # 添加远程仓库
    if ! git remote | grep -q "origin"; then
        git remote add origin "$GITHUB_REPO"
    fi

    # 切换到部署分支
    if git show-ref --verify --quiet "refs/heads/$DEPLOY_BRANCH"; then
        git checkout "$DEPLOY_BRANCH"
    else
        git checkout --orphan "$DEPLOY_BRANCH"
        git rm -rf .
    fi

    # 复制构建文件到当前目录
    if [[ -d "$BUILD_DIR" ]]; then
        cp -r "$BUILD_DIR"/* .
        rm -rf "$BUILD_DIR"
    fi

    # 提交并推送
    git add .
    git commit -m "Deploy to GitHub Pages $(date '+%Y-%m-%d %H:%M:%S')" || true
    git push origin "$DEPLOY_BRANCH" --force

    log_success "成功部署到 GitHub Pages!"
    log_info "访问地址: https://$(echo $GITHUB_REPO | sed 's/.*github.com[\/:]\(.*\)\.git/\1/').github.io/$(basename $GITHUB_REPO .git)"
}

# 部署到 Netlify
deploy_netlify() {
    log_info "开始部署到 Netlify..."

    if [[ -n "${DRY_RUN:-}" ]]; then
        log_info "[试运行] 将部署到 Netlify"
        log_info "[试运行] 构建命令: cp -r . $BUILD_DIR"
        log_info "[试运行] 发布目录: $BUILD_DIR"
        return
    fi

    # 创建 Netlify 配置文件
    cat > netlify.toml << EOF
[build]
  publish = "$BUILD_DIR"
  command = "cp -r . $BUILD_DIR"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
EOF

    # 准备构建
    prepare_build

    # 部署到 Netlify
    if command -v netlify &> /dev/null; then
        netlify deploy --dir="$BUILD_DIR" --prod
    else
        log_error "Netlify CLI 未安装"
        log_info "请运行: npm install -g netlify-cli"
        exit 1
    fi

    log_success "Netlify 部署完成!"
}

# 部署到 Vercel
deploy_vercel() {
    log_info "开始部署到 Vercel..."

    if [[ -n "${DRY_RUN:-}" ]]; then
        log_info "[试运行] 将部署到 Vercel"
        log_info "[试运行] 项目目录: $(pwd)"
        return
    fi

    # 创建 Vercel 配置文件
    cat > vercel.json << EOF
{
  "version": 2,
  "builds": [
    {
      "src": "index.html",
      "use": "@vercel/static"
    },
    {
      "src": "css/**",
      "use": "@vercel/static"
    },
    {
      "src": "js/**",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "github": {
    "enabled": true
  }
}
EOF

    # 部署到 Vercel
    if command -v vercel &> /dev/null; then
        vercel --prod
    else
        log_error "Vercel CLI 未安装"
        log_info "请运行: npm install -g vercel"
        exit 1
    fi

    log_success "Vercel 部署完成!"
}

# 清理构建文件
cleanup() {
    log_info "清理临时文件..."

    if [[ -n "${DRY_RUN:-}" ]]; then
        log_info "[试运行] 将清理构建目录: $BUILD_DIR"
        return
    fi

    if [[ -d "$BUILD_DIR" ]]; then
        rm -rf "$BUILD_DIR"
        log_info "删除构建目录: $BUILD_DIR"
    fi
}

# 显示部署说明
show_deployment_guide() {
    cat << EOF

${BLUE}==================================================${NC}
${GREEN}部署说明${NC}
${BLUE}==================================================${NC}

${YELLOW}GitHub Pages 手动部署:${NC}
1. 在 GitHub 仓库设置中启用 Pages
2. 选择 '$DEPLOY_BRANCH' 分支
3. 选择根目录 '/'
4. 保存设置，等待部署完成

${YELLOW}Netlify 手动部署:${NC}
1. 访问 https://app.netlify.com/
2. 点击 'New site from Git'
3. 选择你的 GitHub 仓库
4. 构建设置:
   - Build command: cp -r . $BUILD_DIR
   - Publish directory: $BUILD_DIR
5. 点击 'Deploy site'

${YELLOW}Vercel 手动部署:${NC}
1. 访问 https://vercel.com/
2. 点击 'Import Project'
3. 导入你的 GitHub 仓库
4. 保持默认设置
5. 点击 'Deploy'

${BLUE}==================================================${NC}

EOF
}

# 主函数
main() {
    log_info "倒数日网站部署脚本 v1.0.0"
    log_info "平台: ${DEPLOY_PLATFORM:-未指定}"

    # 解析参数
    parse_args "$@"

    # 如果未指定平台，显示帮助
    if [[ -z "$DEPLOY_PLATFORM" ]]; then
        show_help
        echo
        show_deployment_guide
        exit 0
    fi

    # 检查要求
    check_requirements
    check_project

    # 执行部署
    case "$DEPLOY_PLATFORM" in
        "github")
            prepare_build
            deploy_github
            ;;
        "netlify")
            deploy_netlify
            ;;
        "vercel")
            deploy_vercel
            ;;
        *)
            log_error "不支持的平台: $DEPLOY_PLATFORM"
            log_info "支持的平台: github, netlify, vercel"
            exit 1
            ;;
    esac

    # 清理
    cleanup

    log_success "部署完成! 🎉"
}

# 运行主函数
main "$@"