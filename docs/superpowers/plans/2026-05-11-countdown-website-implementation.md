# 倒数日网站 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个功能完整的倒数日管理网站，支持多事件管理、分类筛选、提醒设置等功能

**Architecture:** 纯前端应用，采用模块化设计，分为UI组件、数据处理、本地存储管理三个核心模块，使用原生JavaScript实现响应式交互

**Tech Stack:** HTML5 + CSS3 + Vanilla JavaScript + localStorage

---

## 文件结构规划

- `index.html` - 主页面结构
- `css/style.css` - 主要样式和动画
- `css/responsive.css` - 响应式设计
- `js/app.js` - 主应用逻辑和初始化
- `js/storage.js` - localStorage数据管理
- `js/countdown.js` - 倒计时计算逻辑
- `js/ui.js` - 用户界面交互

## 任务分解

### Task 1: 项目初始化和HTML结构

**Files:**
- Create: `index.html`
- Create: `css/style.css`
- Create: `css/responsive.css`
- Create: `js/app.js`
- Create: `js/storage.js`
- Create: `js/countdown.js`
- Create: `js/ui.js`

- [ ] **Step 1: 创建主HTML文件**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>倒数日 - 记录每一个重要时刻</title>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/responsive.css">
</head>
<body>
    <div class="container">
        <header class="header">
            <h1>📅 倒数日</h1>
            <button id="addEventBtn" class="add-btn">+ 添加事件</button>
        </header>

        <div class="filter-tabs">
            <button class="filter-tab active" data-category="all">全部</button>
            <button class="filter-tab" data-category="birthday">🎂 生日</button>
            <button class="filter-tab" data-category="holiday">🎉 节日</button>
            <button class="filter-tab" data-category="anniversary">💕 纪念日</button>
            <button class="filter-tab" data-category="other">📅 其他</button>
        </div>

        <main class="events-container" id="eventsContainer">
            <!-- 事件卡片将在这里动态生成 -->
        </main>
    </div>

    <!-- 添加/编辑事件模态框 -->
    <div id="eventModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h2 id="modalTitle">添加倒数日</h2>
                <button class="close-btn">&times;</button>
            </div>
            <form id="eventForm">
                <div class="form-group">
                    <label for="eventTitle">事件标题</label>
                    <input type="text" id="eventTitle" required>
                </div>
                <div class="form-group">
                    <label for="eventDescription">事件描述</label>
                    <textarea id="eventDescription" rows="3"></textarea>
                </div>
                <div class="form-group">
                    <label for="targetDate">目标日期</label>
                    <input type="date" id="targetDate" required>
                </div>
                <div class="form-group">
                    <label for="eventCategory">分类</label>
                    <select id="eventCategory" required>
                        <option value="birthday">🎂 生日</option>
                        <option value="holiday">🎉 节日</option>
                        <option value="anniversary">💕 纪念日</option>
                        <option value="other">📅 其他</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="reminderDays">提前提醒（天）</label>
                    <input type="number" id="reminderDays" min="0" max="30" value="7">
                </div>
                <div class="modal-actions">
                    <button type="button" id="cancelBtn" class="btn-secondary">取消</button>
                    <button type="submit" class="btn-primary">保存</button>
                </div>
            </form>
        </div>
    </div>

    <script src="js/storage.js"></script>
    <script src="js/countdown.js"></script>
    <script src="js/ui.js"></script>
    <script src="js/app.js"></script>
</body>
</html>
```

- [ ] **Step 2: 创建空的CSS文件**

```css
/* css/style.css */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    color: #333;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
    background: rgba(255, 255, 255, 0.9);
    padding: 20px;
    border-radius: 15px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.header h1 {
    font-size: 2rem;
    color: #333;
}

.add-btn {
    background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
    color: white;
    border: none;
    padding: 12px 24px;
    border-radius: 25px;
    cursor: pointer;
    font-size: 1rem;
    font-weight: bold;
    transition: transform 0.3s ease;
}

.add-btn:hover {
    transform: translateY(-2px);
}

.filter-tabs {
    display: flex;
    gap: 10px;
    margin-bottom: 30px;
    overflow-x: auto;
    padding: 10px 0;
}

.filter-tab {
    background: rgba(255, 255, 255, 0.8);
    border: none;
    padding: 10px 20px;
    border-radius: 20px;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.3s ease;
    font-size: 0.9rem;
}

.filter-tab.active {
    background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
    color: white;
    transform: translateY(-2px);
}

.events-container {
    display: grid;
    gap: 20px;
}

.event-card {
    background: rgba(255, 255, 255, 0.9);
    border-radius: 15px;
    padding: 20px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    position: relative;
    overflow: hidden;
}

.event-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

.event-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #FF6B6B, #4ECDC4, #45B7D1, #96CEB4);
}

.event-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 15px;
}

.event-title {
    font-size: 1.2rem;
    font-weight: bold;
    color: #333;
    margin-bottom: 5px;
}

.event-category {
    font-size: 1.5rem;
    margin-left: 10px;
}

.event-description {
    color: #666;
    margin-bottom: 15px;
    line-height: 1.5;
}

.countdown {
    text-align: center;
    margin: 20px 0;
}

.countdown-number {
    font-size: 2.5rem;
    font-weight: bold;
    color: #333;
    display: block;
}

.countdown-label {
    font-size: 0.9rem;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 1px;
}

.event-date {
    color: #666;
    font-size: 0.9rem;
    margin-bottom: 15px;
}

.event-actions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
}

.event-action-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.2rem;
    padding: 5px;
    border-radius: 5px;
    transition: background 0.3s ease;
}

.event-action-btn:hover {
    background: rgba(0, 0, 0, 0.1);
}

/* Modal styles */
.modal {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1000;
    animation: fadeIn 0.3s ease;
}

.modal.show {
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-content {
    background: white;
    border-radius: 15px;
    width: 90%;
    max-width: 500px;
    max-height: 90vh;
    overflow-y: auto;
    animation: slideUp 0.3s ease;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #eee;
}

.modal-header h2 {
    font-size: 1.5rem;
    color: #333;
}

.close-btn {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: #666;
    padding: 0;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    transition: background 0.3s ease;
}

.close-btn:hover {
    background: rgba(0, 0, 0, 0.1);
}

#eventForm {
    padding: 20px;
}

.form-group {
    margin-bottom: 20px;
}

.form-group label {
    display: block;
    margin-bottom: 5px;
    font-weight: bold;
    color: #333;
}

.form-group input,
.form-group textarea,
.form-group select {
    width: 100%;
    padding: 10px;
    border: 2px solid #eee;
    border-radius: 8px;
    font-size: 1rem;
    transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
    outline: none;
    border-color: #4ECDC4;
}

.modal-actions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 20px;
}

.btn-primary,
.btn-secondary {
    padding: 10px 20px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 1rem;
    transition: all 0.3s ease;
}

.btn-primary {
    background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
    color: white;
}

.btn-secondary {
    background: #f0f0f0;
    color: #333;
}

.btn-primary:hover,
.btn-secondary:hover {
    transform: translateY(-2px);
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(30px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
```

- [ ] **Step 3: 创建空的响应式CSS文件**

```css
/* css/responsive.css */
/* 响应式设计 - 初始为空，后续任务中填充 */
```

- [ ] **Step 4: 创建空的JavaScript文件**

```javascript
// js/storage.js - 存储管理模块

// js/countdown.js - 倒计时计算模块

// js/ui.js - 用户界面模块

// js/app.js - 主应用模块
```

- [ ] **Step 5: 提交初始文件结构**

```bash
git add index.html css/style.css css/responsive.css js/storage.js js/countdown.js js/ui.js js/app.js
git commit -m "feat: 初始化项目文件结构"
```

### Task 2: 数据存储管理模块

**Files:**
- Modify: `js/storage.js`

- [ ] **Step 1: 编写存储模块测试代码**

```javascript
// 测试存储功能
describe('Storage Module', () => {
    test('should save and load events from localStorage', () => {
        const testEvent = {
            id: 'test-1',
            title: 'Test Event',
            description: 'Test Description',
            targetDate: '2024-12-25',
            category: 'birthday',
            reminderDays: 7,
            color: '#FF6B6B',
            createdAt: '2024-01-01T00:00:00Z'
        };
        
        saveEvent(testEvent);
        const events = loadEvents();
        
        expect(events).toContainEqual(testEvent);
    });
    
    test('should delete events from localStorage', () => {
        const testEvent = {
            id: 'test-delete',
            title: 'Delete Test',
            targetDate: '2024-12-25',
            category: 'other'
        };
        
        saveEvent(testEvent);
        deleteEvent('test-delete');
        const events = loadEvents();
        
        expect(events.find(e => e.id === 'test-delete')).toBeUndefined();
    });
});
```

- [ ] **Step 2: 实现存储管理模块**

```javascript
// js/storage.js
const STORAGE_KEY = 'countdown_events';

/**
 * 从localStorage加载所有事件
 * @returns {Array} 事件数组
 */
function loadEvents() {
    try {
        const events = localStorage.getItem(STORAGE_KEY);
        return events ? JSON.parse(events) : [];
    } catch (error) {
        console.error('加载事件失败:', error);
        return [];
    }
}

/**
 * 保存事件到localStorage
 * @param {Object} event 事件对象
 */
function saveEvent(event) {
    try {
        const events = loadEvents();
        const existingIndex = events.findIndex(e => e.id === event.id);
        
        if (existingIndex >= 0) {
            events[existingIndex] = event;
        } else {
            events.push(event);
        }
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch (error) {
        console.error('保存事件失败:', error);
    }
}

/**
 * 删除事件
 * @param {string} eventId 事件ID
 */
function deleteEvent(eventId) {
    try {
        const events = loadEvents();
        const filteredEvents = events.filter(event => event.id !== eventId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredEvents));
    } catch (error) {
        console.error('删除事件失败:', error);
    }
}

/**
 * 根据分类筛选事件
 * @param {string} category 分类名称
 * @returns {Array} 筛选后的事件数组
 */
function getEventsByCategory(category) {
    const events = loadEvents();
    if (category === 'all') {
        return events;
    }
    return events.filter(event => event.category === category);
}

/**
 * 生成唯一ID
 * @returns {string} 唯一标识符
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * 清除所有数据（用于测试）
 */
function clearAllEvents() {
    localStorage.removeItem(STORAGE_KEY);
}
```

- [ ] **Step 3: 测试存储模块功能**

```bash
# 在浏览器控制台测试
eval(`
// 测试保存事件
const testEvent = {
    id: generateId(),
    title: '测试事件',
    description: '这是一个测试事件',
    targetDate: '2024-12-25',
    category: 'birthday',
    reminderDays: 7,
    color: '#FF6B6B',
    createdAt: new Date().toISOString()
};

saveEvent(testEvent);
console.log('保存后的事件:', loadEvents());

// 测试删除事件
deleteEvent(testEvent.id);
console.log('删除后的事件:', loadEvents());
`)
```

- [ ] **Step 4: 提交存储模块**

```bash
git add js/storage.js
git commit -m "feat: 实现本地存储管理模块"
```

### Task 3: 倒计时计算模块

**Files:**
- Modify: `js/countdown.js`

- [ ] **Step 1: 编写倒计时计算函数**

```javascript
// js/countdown.js

/**
 * 计算距离目标日期的剩余时间
 * @param {string} targetDate 目标日期 (YYYY-MM-DD格式)
 * @returns {Object} 剩余时间对象
 */
function calculateCountdown(targetDate) {
    const now = new Date();
    const target = new Date(targetDate);
    const diff = target.getTime() - now.getTime();
    
    if (diff <= 0) {
        return {
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0,
            isExpired: true,
            total: 0
        };
    }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return {
        days,
        hours,
        minutes,
        seconds,
        isExpired: false,
        total: diff
    };
}

/**
 * 格式化倒计时显示
 * @param {Object} countdown 倒计时对象
 * @returns {string} 格式化的倒计时文本
 */
function formatCountdown(countdown) {
    if (countdown.isExpired) {
        return '已过期';
    }
    
    if (countdown.days > 0) {
        return `${countdown.days}天 ${countdown.hours}小时`;
    } else if (countdown.hours > 0) {
        return `${countdown.hours}小时 ${countdown.minutes}分钟`;
    } else if (countdown.minutes > 0) {
        return `${countdown.minutes}分钟 ${countdown.seconds}秒`;
    } else {
        return `${countdown.seconds}秒`;
    }
}

/**
 * 检查是否需要提醒
 * @param {Object} event 事件对象
 * @returns {boolean} 是否需要提醒
 */
function shouldRemind(event) {
    const countdown = calculateCountdown(event.targetDate);
    return countdown.days <= event.reminderDays && !countdown.isExpired;
}

/**
 * 获取事件状态
 * @param {Object} event 事件对象
 * @returns {string} 状态文本
 */
function getEventStatus(event) {
    const countdown = calculateCountdown(event.targetDate);
    
    if (countdown.isExpired) {
        return '已过期';
    } else if (countdown.days === 0) {
        return '今天';
    } else if (countdown.days === 1) {
        return '明天';
    } else {
        return `${countdown.days}天后`;
    }
}
```

- [ ] **Step 2: 测试倒计时功能**

```javascript
// 测试倒计时计算
const testDate = new Date();
testDate.setDate(testDate.getDate() + 5); // 5天后

const countdown = calculateCountdown(testDate.toISOString().split('T')[0]);
console.log('倒计时结果:', countdown);
console.log('格式化显示:', formatCountdown(countdown));

// 测试已过期事件
const pastDate = new Date();
pastDate.setDate(pastDate.getDate() - 1); // 1天前

const expiredCountdown = calculateCountdown(pastDate.toISOString().split('T')[0]);
console.log('过期事件:', expiredCountdown);
console.log('过期显示:', formatCountdown(expiredCountdown));
```

- [ ] **Step 3: 提交倒计时模块**

```bash
git add js/countdown.js
git commit -m "feat: 实现倒计时计算模块"
```

### Task 4: 用户界面交互模块

**Files:**
- Modify: `js/ui.js`

- [ ] **Step 1: 实现模态框控制**

```javascript
// js/ui.js

// DOM元素引用
const modal = document.getElementById('eventModal');
const addEventBtn = document.getElementById('addEventBtn');
const closeBtn = modal?.querySelector('.close-btn');
const cancelBtn = document.getElementById('cancelBtn');
const eventForm = document.getElementById('eventForm');
const modalTitle = document.getElementById('modalTitle');

// 分类配置
const categories = {
    birthday: { name: '生日', color: '#FF6B6B', icon: '🎂' },
    holiday: { name: '节日', color: '#4ECDC4', icon: '🎉' },
    anniversary: { name: '纪念日', color: '#45B7D1', icon: '💕' },
    other: { name: '其他', color: '#96CEB4', icon: '📅' }
};

let currentEventId = null;
let currentFilter = 'all';

/**
 * 显示模态框
 * @param {string} mode 'add' 或 'edit'
 * @param {Object|null} event 事件对象（编辑模式时）
 */
function showModal(mode = 'add', event = null) {
    currentEventId = mode === 'edit' ? event.id : null;
    modalTitle.textContent = mode === 'add' ? '添加倒数日' : '编辑倒数日';
    
    if (mode === 'edit' && event) {
        document.getElementById('eventTitle').value = event.title;
        document.getElementById('eventDescription').value = event.description || '';
        document.getElementById('targetDate').value = event.targetDate;
        document.getElementById('eventCategory').value = event.category;
        document.getElementById('reminderDays').value = event.reminderDays || 7;
    } else {
        eventForm.reset();
        document.getElementById('reminderDays').value = 7;
    }
    
    modal.classList.add('show');
}

/**
 * 隐藏模态框
 */
function hideModal() {
    modal.classList.remove('show');
    currentEventId = null;
}

/**
 * 创建事件卡片HTML
 * @param {Object} event 事件对象
 * @returns {string} HTML字符串
 */
function createEventCard(event) {
    const countdown = calculateCountdown(event.targetDate);
    const category = categories[event.category];
    const status = getEventStatus(event);
    
    return `
        <div class="event-card" data-id="${event.id}" style="border-left-color: ${category.color}">
            <div class="event-header">
                <div>
                    <h3 class="event-title">
                        <span class="event-category">${category.icon}</span>
                        ${event.title}
                    </h3>
                    <div class="event-status ${countdown.isExpired ? 'expired' : ''}">
                        ${status}
                    </div>
                </div>
                <div class="event-actions">
                    <button class="event-action-btn edit-btn" data-id="${event.id}">✏️</button>
                    <button class="event-action-btn delete-btn" data-id="${event.id}">🗑️</button>
                </div>
            </div>
            
            ${event.description ? `<p class="event-description">${event.description}</p>` : ''}
            
            <div class="countdown">
                <span class="countdown-number ${countdown.isExpired ? 'expired' : ''}">
                    ${countdown.isExpired ? '已过期' : countdown.days}
                </span>
                <span class="countdown-label">
                    ${countdown.isExpired ? '' : '天'}
                </span>
            </div>
            
            <div class="event-date">
                📅 ${new Date(event.targetDate).toLocaleDateString('zh-CN')}
            </div>
        </div>
    `;
}

/**
 * 渲染事件列表
 * @param {Array} events 事件数组
 */
function renderEvents(events = []) {
    const container = document.getElementById('eventsContainer');
    
    if (events.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📅</div>
                <h3>还没有倒数日事件</h3>
                <p>点击"添加事件"创建你的第一个倒数日</p>
            </div>
        `;
        return;
    }
    
    const sortedEvents = events.sort((a, b) => new Date(a.targetDate) - new Date(b.targetDate));
    container.innerHTML = sortedEvents.map(createEventCard).join('');
}

/**
 * 更新倒计时显示
 */
function updateCountdowns() {
    const cards = document.querySelectorAll('.event-card');
    
    cards.forEach(card => {
        const eventId = card.dataset.id;
        const events = loadEvents();
        const event = events.find(e => e.id === eventId);
        
        if (event) {
            const countdown = calculateCountdown(event.targetDate);
            const countdownElement = card.querySelector('.countdown-number');
            const statusElement = card.querySelector('.event-status');
            
            if (countdownElement) {
                countdownElement.textContent = countdown.isExpired ? '已过期' : countdown.days;
                countdownElement.classList.toggle('expired', countdown.isExpired);
            }
            
            if (statusElement) {
                statusElement.textContent = getEventStatus(event);
                statusElement.classList.toggle('expired', countdown.isExpired);
            }
        }
    });
}

/**
 * 绑定事件监听器
 */
function bindEventListeners() {
    // 模态框控制
    addEventBtn?.addEventListener('click', () => showModal('add'));
    closeBtn?.addEventListener('click', hideModal);
    cancelBtn?.addEventListener('click', hideModal);
    
    // 点击模态框背景关闭
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideModal();
        }
    });
    
    // 表单提交
    eventForm?.addEventListener('submit', handleFormSubmit);
    
    // 分类筛选
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', handleFilterChange);
    });
    
    // 事件委托处理编辑和删除
    document.getElementById('eventsContainer')?.addEventListener('click', (e) => {
        if (e.target.classList.contains('edit-btn')) {
            const eventId = e.target.dataset.id;
            const events = loadEvents();
            const event = events.find(e => e.id === eventId);
            if (event) {
                showModal('edit', event);
            }
        }
        
        if (e.target.classList.contains('delete-btn')) {
            const eventId = e.target.dataset.id;
            if (confirm('确定要删除这个事件吗？')) {
                deleteEvent(eventId);
                loadAndRenderEvents();
            }
        }
    });
}

/**
 * 处理表单提交
 * @param {Event} e 表单提交事件
 */
function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const eventData = {
        id: currentEventId || generateId(),
        title: formData.get('eventTitle'),
        description: formData.get('eventDescription'),
        targetDate: formData.get('targetDate'),
        category: formData.get('eventCategory'),
        reminderDays: parseInt(formData.get('reminderDays')) || 7,
        color: categories[formData.get('eventCategory')].color,
        createdAt: currentEventId ? loadEvents().find(e => e.id === currentEventId)?.createdAt : new Date().toISOString()
    };
    
    saveEvent(eventData);
    hideModal();
    loadAndRenderEvents();
}

/**
 * 处理分类筛选
 * @param {Event} e 点击事件
 */
function handleFilterChange(e) {
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    e.target.classList.add('active');
    currentFilter = e.target.dataset.category;
    loadAndRenderEvents();
}

/**
 * 加载并渲染事件
 */
function loadAndRenderEvents() {
    const events = getEventsByCategory(currentFilter);
    renderEvents(events);
}

/**
 * 初始化UI
 */
function initUI() {
    bindEventListeners();
    loadAndRenderEvents();
    
    // 每秒更新倒计时
    setInterval(updateCountdowns, 1000);
}

- [ ] **Step 2: 测试UI交互功能**

```javascript
// 测试模态框显示/隐藏
showModal('add');
console.log('模态框应该显示');
hideModal();
console.log('模态框应该隐藏');

// 测试事件卡片生成
const testEvent = {
    id: 'test-1',
    title: '测试事件',
    description: '测试描述',
    targetDate: '2024-12-25',
    category: 'birthday',
    reminderDays: 7,
    color: '#FF6B6B',
    createdAt: new Date().toISOString()
};

const cardHTML = createEventCard(testEvent);
console.log('生成的卡片HTML:', cardHTML);

// 测试筛选功能
const allEvents = getEventsByCategory('all');
const birthdayEvents = getEventsByCategory('birthday');
console.log('所有事件:', allEvents.length);
console.log('生日事件:', birthdayEvents.length);
```

- [ ] **Step 3: 提交UI模块**

```bash
git add js/ui.js
git commit -m "feat: 实现用户界面交互模块"
```

### Task 6: 响应式设计实现

**Files:**
- Modify: `css/responsive.css`

- [ ] **Step 1: 实现响应式样式**

```css
/* css/responsive.css */

/* 平板设备 (768px - 1024px) */
@media screen and (min-width: 768px) {
    .events-container {
        grid-template-columns: repeat(2, 1fr);
    }
    
    .header {
        padding: 25px;
    }
    
    .header h1 {
        font-size: 2.2rem;
    }
    
    .filter-tabs {
        justify-content: center;
    }
    
    .filter-tab {
        padding: 12px 24px;
        font-size: 1rem;
    }
}

/* 桌面设备 (1024px以上) */
@media screen and (min-width: 1024px) {
    .events-container {
        grid-template-columns: repeat(3, 1fr);
        gap: 25px;
    }
    
    .container {
        padding: 30px;
    }
    
    .header {
        padding: 30px;
    }
    
    .header h1 {
        font-size: 2.5rem;
    }
    
    .event-card {
        padding: 25px;
    }
    
    .countdown-number {
        font-size: 3rem;
    }
}

/* 大型桌面设备 (1440px以上) */
@media screen and (min-width: 1440px) {
    .container {
        max-width: 1400px;
    }
    
    .events-container {
        grid-template-columns: repeat(4, 1fr);
    }
}

/* 移动设备 (小于768px) */
@media screen and (max-width: 767px) {
    .events-container {
        grid-template-columns: 1fr;
    }
    
    .container {
        padding: 15px;
    }
    
    .header {
        flex-direction: column;
        gap: 15px;
        text-align: center;
        padding: 20px 15px;
    }
    
    .header h1 {
        font-size: 1.8rem;
    }
    
    .add-btn {
        width: 100%;
        padding: 15px;
        font-size: 1.1rem;
    }
    
    .filter-tabs {
        flex-wrap: nowrap;
        gap: 8px;
        padding: 10px 0;
        margin-bottom: 20px;
    }
    
    .filter-tab {
        padding: 8px 16px;
        font-size: 0.85rem;
        flex-shrink: 0;
    }
    
    .event-card {
        margin-bottom: 15px;
    }
    
    .event-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
    }
    
    .event-actions {
        align-self: flex-end;
    }
    
    .countdown-number {
        font-size: 2rem;
    }
    
    .modal-content {
        width: 95%;
        margin: 10px;
    }
    
    .modal-actions {
        flex-direction: column;
    }
    
    .btn-primary,
    .btn-secondary {
        width: 100%;
        padding: 15px;
    }
    
    .empty-state {
        padding: 40px 20px;
    }
    
    .empty-icon {
        font-size: 4rem;
    }
}

/* 小屏幕手机 (小于480px) */
@media screen and (max-width: 480px) {
    .container {
        padding: 10px;
    }
    
    .header {
        padding: 15px 10px;
    }
    
    .header h1 {
        font-size: 1.5rem;
    }
    
    .filter-tab {
        padding: 6px 12px;
        font-size: 0.8rem;
    }
    
    .event-card {
        padding: 15px;
    }
    
    .event-title {
        font-size: 1.1rem;
    }
    
    .countdown-number {
        font-size: 1.8rem;
    }
    
    .modal-content {
        width: 98%;
        margin: 5px;
    }
    
    .form-group input,
    .form-group textarea,
    .form-group select {
        padding: 12px;
        font-size: 16px; /* 防止iOS自动缩放 */
    }
}

/* 横屏模式优化 */
@media screen and (max-height: 500px) and (orientation: landscape) {
    .modal-content {
        max-height: 95vh;
    }
    
    .header {
        padding: 15px;
        margin-bottom: 15px;
    }
    
    .filter-tabs {
        margin-bottom: 15px;
    }
    
    .events-container {
        gap: 15px;
    }
    
    .event-card {
        padding: 15px;
    }
}

/* 高对比度模式支持 */
@media (prefers-contrast: high) {
    .event-card {
        border: 2px solid #333;
    }
    
    .filter-tab {
        border: 1px solid #333;
    }
    
    .btn-primary,
    .btn-secondary {
        border: 2px solid;
    }
}

/* 减少动画偏好支持 */
@media (prefers-reduced-motion: reduce) {
    * {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
    }
}

/* 暗色模式支持 */
@media (prefers-color-scheme: dark) {
    body {
        background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
    }
    
    .event-card,
    .header {
        background: rgba(45, 45, 45, 0.9);
        color: #fff;
    }
    
    .event-title,
    .header h1 {
        color: #fff;
    }
    
    .event-description,
    .event-date {
        color: #ccc;
    }
    
    .filter-tab {
        background: rgba(60, 60, 60, 0.8);
        color: #fff;
    }
    
    .filter-tab.active {
        background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
    }
    
    .modal-content {
        background: #2d2d2d;
        color: #fff;
    }
    
    .form-group input,
    .form-group textarea,
    .form-group select {
        background: #3d3d3d;
        border-color: #555;
        color: #fff;
    }
}

/* 打印样式 */
@media print {
    .header,
    .filter-tabs,
    .event-actions,
    .add-btn {
        display: none;
    }
    
    .event-card {
        break-inside: avoid;
        box-shadow: none;
        border: 1px solid #ccc;
        margin-bottom: 20px;
    }
    
    body {
        background: white;
        color: black;
    }
}

- [ ] **Step 2: 测试响应式设计**

```bash
# 使用浏览器开发者工具测试不同屏幕尺寸
# 1. 打开Chrome开发者工具 (F12)
# 2. 切换到设备工具栏 (Ctrl+Shift+M)
# 3. 测试以下断点：
#    - 320px (iPhone SE)
#    - 375px (iPhone 12)
#    - 414px (iPhone 12 Pro Max)
#    - 768px (iPad)
#    - 1024px (iPad Pro)
#    - 1440px (桌面显示器)
# 4. 检查横屏和竖屏显示
# 5. 测试暗色模式切换
```

- [ ] **Step 3: 提交响应式样式**

```bash
git add css/responsive.css
git commit -m "feat: 实现完整的响应式设计"
```

### Task 7: 功能测试和优化

**Files:**
- Test: 手动测试所有功能
- Optimize: 性能优化和错误处理

- [ ] **Step 1: 功能测试清单**

```javascript
// 测试用例 1: 添加事件功能
console.log('=== 测试添加事件 ===');
// 1. 点击添加按钮
// 2. 填写表单：标题、描述、日期、分类
// 3. 点击保存
// 4. 验证事件是否显示在页面上
// 5. 验证localStorage是否保存

// 测试用例 2: 编辑事件功能
console.log('=== 测试编辑事件 ===');
// 1. 点击现有事件的编辑按钮
// 2. 修改事件信息
// 3. 点击保存
// 4. 验证修改是否生效

// 测试用例 3: 删除事件功能
console.log('=== 测试删除事件 ===');
// 1. 点击删除按钮
// 2. 确认删除对话框
// 3. 验证事件是否被删除

// 测试用例 4: 分类筛选功能
console.log('=== 测试分类筛选 ===');
// 1. 点击不同分类标签
// 2. 验证只显示对应分类的事件
// 3. 测试"全部"标签

// 测试用例 5: 倒计时计算
console.log('=== 测试倒计时 ===');
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const countdown = calculateCountdown(tomorrow.toISOString().split('T')[0]);
console.log('明天的倒计时:', countdown);
console.assert(countdown.days === 1, '倒计时计算错误');

// 测试用例 6: 数据持久化
console.log('=== 测试数据持久化 ===');
const testEvents = loadEvents();
console.log('当前事件数量:', testEvents.length);
// 刷新页面后验证数据仍然存在

// 测试用例 7: 响应式设计
console.log('=== 测试响应式 ===');
// 1. 调整浏览器窗口大小
// 2. 验证布局自适应
// 3. 测试移动设备显示
```

- [ ] **Step 2: 性能优化**

```javascript
// 在js/ui.js中添加性能优化

/**
 * 优化后的倒计时更新（使用防抖）
 */
let countdownUpdateTimeout;
function optimizedUpdateCountdowns() {
    clearTimeout(countdownUpdateTimeout);
    countdownUpdateTimeout = setTimeout(updateCountdowns, 100);
}

/**
 * 批量DOM操作优化
 */
function batchUpdateEvents(events) {
    const fragment = document.createDocumentFragment();
    
    events.forEach(event => {
        const card = document.createElement('div');
        card.innerHTML = createEventCard(event);
        fragment.appendChild(card.firstElementChild);
    });
    
    const container = document.getElementById('eventsContainer');
    container.innerHTML = '';
    container.appendChild(fragment);
}

/**
 * 内存泄漏预防
 */
function cleanupEventListeners() {
    // 移除不需要的事件监听器
    // 清理定时器
    clearInterval(window.countdownInterval);
}

// 页面卸载时清理
window.addEventListener('beforeunload', cleanupEventListeners);
```

- [ ] **Step 3: 错误处理和验证**

```javascript
// 在js/app.js中增强错误处理

/**
 * 表单验证
 */
function validateEventForm(data) {
    const errors = [];
    
    if (!data.title || data.title.trim().length === 0) {
        errors.push('请输入事件标题');
    }
    
    if (!data.targetDate) {
        errors.push('请选择目标日期');
    } else {
        const targetDate = new Date(data.targetDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (targetDate < today) {
            console.warn('目标日期已过，但仍允许保存');
        }
    }
    
    if (data.reminderDays < 0 || data.reminderDays > 365) {
        errors.push('提醒天数应在0-365之间');
    }
    
    return errors;
}

/**
 * 显示错误信息
 */
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-toast';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ff4757;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 3000);
}

// 增强表单提交处理
eventForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const eventData = {
        id: currentEventId || generateId(),
        title: formData.get('eventTitle'),
        description: formData.get('eventDescription'),
        targetDate: formData.get('targetDate'),
        category: formData.get('eventCategory'),
        reminderDays: parseInt(formData.get('reminderDays')) || 7,
        color: categories[formData.get('eventCategory')].color,
        createdAt: currentEventId ? loadEvents().find(e => e.id === currentEventId)?.createdAt : new Date().toISOString()
    };
    
    // 验证表单
    const errors = validateEventForm(eventData);
    if (errors.length > 0) {
        showError(errors.join('；'));
        return;
    }
    
    try {
        saveEvent(eventData);
        hideModal();
        loadAndRenderEvents();
        
        // 显示成功提示
        showSuccess('事件保存成功！');
    } catch (error) {
        showError('保存失败，请重试');
        console.error('保存事件错误:', error);
    }
});

/**
 * 显示成功信息
 */
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-toast';
    successDiv.textContent = message;
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #2ed573;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.remove();
    }, 2000);
}
```

- [ ] **Step 4: 添加CSS动画和提示样式**

```css
/* 在css/style.css末尾添加 */

/* 提示动画 */
@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateX(100%);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}

/* 空状态样式 */
.empty-state {
    text-align: center;
    padding: 60px 20px;
    color: rgba(255, 255, 255, 0.8);
}

.empty-icon {
    font-size: 5rem;
    margin-bottom: 20px;
    opacity: 0.6;
}

.empty-state h3 {
    font-size: 1.5rem;
    margin-bottom: 10px;
    color: white;
}

.empty-state p {
    font-size: 1rem;
    opacity: 0.8;
}

/* 已过期事件样式 */
.event-status.expired {
    color: #ff4757;
    font-weight: bold;
}

.countdown-number.expired {
    color: #ff4757;
}

.event-card.expired {
    opacity: 0.7;
}

/* 今天的事件特殊样式 */
.event-card.today {
    border: 2px solid #ffa502;
    box-shadow: 0 8px 32px rgba(255, 165, 2, 0.3);
}

/* 加载动画 */
.loading {
    display: inline-block;
    width: 20px;
    height: 20px;
    border: 3px solid rgba(255,255,255,.3);
    border-radius: 50%;
    border-top-color: #fff;
    animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}
```

- [ ] **Step 5: 最终测试和提交**

```bash
# 运行完整测试
npm test  # 如果有测试配置

# 手动测试清单：
# ✅ 添加事件功能
# ✅ 编辑事件功能  
# ✅ 删除事件功能
# ✅ 分类筛选功能
# ✅ 倒计时计算准确性
# ✅ 数据持久化
# ✅ 响应式设计
# ✅ 错误处理
# ✅ 浏览器兼容性

# 提交最终版本
git add .
git commit -m "feat: 完成倒数日网站核心功能"
git tag v1.0.0
git push origin main --tags
```

### Task 8: 部署准备

**Files:**
- Create: `README.md`
- Create: `.gitignore`

- [ ] **Step 1: 创建项目文档**

```markdown
# 📅 倒数日网站

一个简洁美观的倒数日管理网站，帮助您记录和追踪每一个重要的日子。

## ✨ 功能特点

- 🎯 **多事件管理** - 添加、编辑、删除倒数日事件
- 📂 **分类筛选** - 生日、节日、纪念日、其他分类
- ⏰ **实时倒计时** - 精确到秒的倒计时显示
- 🎨 **活泼界面** - 彩色卡片设计，支持暗色模式
- 📱 **响应式设计** - 完美适配手机、平板、电脑
- 💾 **本地存储** - 数据保存在浏览器，保护隐私
- 🔔 **提醒功能** - 可设置提前提醒天数

## 🚀 快速开始

### 在线使用
访问：https://your-domain.com

### 本地运行
```bash
# 克隆项目
git clone https://github.com/your-username/countdown-website.git

# 进入项目目录
cd countdown-website

# 使用本地服务器运行（推荐）
npx serve
# 或使用Python内置服务器
python -m http.server 8000
```

## 🛠️ 技术栈

- HTML5 + CSS3 + Vanilla JavaScript
- localStorage 数据持久化
- 响应式设计
- 无依赖，纯前端实现

## 📖 使用说明

1. **添加事件** - 点击"添加事件"按钮，填写事件信息
2. **管理事件** - 点击编辑或删除按钮管理现有事件
3. **筛选事件** - 使用分类标签筛选不同类型的事件
4. **查看倒计时** - 实时查看距离目标日期的剩余时间

## 🎨 自定义

### 修改分类
编辑 `js/ui.js` 中的 `categories` 对象：

```javascript
const categories = {
    birthday: { name: '生日', color: '#FF6B6B', icon: '🎂' },
    // 添加新的分类...
};
```

### 修改颜色主题
编辑 `css/style.css` 中的颜色变量和渐变背景。

## 📝 更新日志

### v1.0.0 (2026-05-11)
- 🎉 首次发布
- ✨ 实现核心倒数日功能
- 🎨 完成响应式设计
- 🔧 添加错误处理和优化

## 📄 许可证

MIT License
```

- [ ] **Step 2: 创建.gitignore文件**

```gitignore
# 操作系统文件
.DS_Store
Thumbs.db

# 编辑器文件
.vscode/
.idea/
*.swp
*.swo

# 依赖目录
node_modules/

# 构建输出
dist/
build/

# 环境变量
.env
.env.local

# 日志文件
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# 临时文件
*.tmp
*.temp
```

- [ ] **Step 3: 部署到静态托管平台**

```bash
# 部署到GitHub Pages
# 1. 创建GitHub仓库
# 2. 推送代码
git remote add origin https://github.com/your-username/countdown-website.git
git push -u origin main

# 3. 在GitHub仓库设置中启用GitHub Pages
# 4. 选择main分支和根目录

# 或者部署到Netlify
# 1. 登录Netlify
# 2. 拖拽项目文件夹到Netlify界面
# 3. 等待自动部署完成
```

- [ ] **Step 4: 项目完成**

```bash
git add README.md .gitignore
git commit -m "docs: 添加项目文档和.gitignore"
git push origin main

echo "🎉 倒数日网站开发完成！"
echo "📁 项目结构："
tree -L 2
echo "\n🌐 现在可以部署到任何静态网站托管平台！"
```

### Task 5: 主应用模块和初始化

**Files:**
- Modify: `js/app.js`

- [ ] **Step 1: 实现主应用逻辑**

```javascript
// js/app.js

/**
 * 应用初始化
 */
function initializeApp() {
    console.log('倒数日应用启动中...');
    
    // 检查浏览器支持
    if (!checkBrowserSupport()) {
        showBrowserWarning();
        return;
    }
    
    // 初始化UI
    initUI();
    
    // 显示欢迎信息（首次访问）
    if (isFirstVisit()) {
        showWelcomeMessage();
    }
    
    console.log('应用初始化完成');
}

/**
 * 检查浏览器支持
 * @returns {boolean} 是否支持
 */
function checkBrowserSupport() {
    return typeof localStorage !== 'undefined' && 
           typeof document.addEventListener !== 'undefined' &&
           typeof JSON !== 'undefined';
}

/**
 * 显示浏览器不支持警告
 */
function showBrowserWarning() {
    const container = document.querySelector('.container');
    container.innerHTML = `
        <div class="browser-warning">
            <h2>😞 浏览器不支持</h2>
            <p>您的浏览器不支持此应用所需的功能。</p>
            <p>请使用现代浏览器（Chrome、Firefox、Safari、Edge）访问此网站。</p>
        </div>
    `;
}

/**
 * 检查是否首次访问
 * @returns {boolean} 是否首次访问
 */
function isFirstVisit() {
    const hasVisited = localStorage.getItem('countdown_has_visited');
    if (!hasVisited) {
        localStorage.setItem('countdown_has_visited', 'true');
        return true;
    }
    return false;
}

/**
 * 显示欢迎信息
 */
function showWelcomeMessage() {
    console.log('欢迎使用倒数日应用！');
    
    // 创建示例数据
    const sampleEvents = [
        {
            id: generateId(),
            title: '新年',
            description: '2025年新年的到来',
            targetDate: '2025-01-01',
            category: 'holiday',
            reminderDays: 7,
            color: '#4ECDC4',
            createdAt: new Date().toISOString()
        },
        {
            id: generateId(),
            title: '示例生日',
            description: '这是一个示例生日事件',
            targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            category: 'birthday',
            reminderDays: 3,
            color: '#FF6B6B',
            createdAt: new Date().toISOString()
        }
    ];
    
    sampleEvents.forEach(event => saveEvent(event));
    
    // 重新加载事件
    setTimeout(() => {
        loadAndRenderEvents();
        alert('🎉 欢迎使用倒数日！已为您创建了示例事件。');
    }, 100);
}

/**
 * 应用错误处理
 * @param {Error} error 错误对象
 */
function handleAppError(error) {
    console.error('应用错误:', error);
    
    // 显示用户友好的错误信息
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <div class="error-content">
            <h3>😅 出现了一些问题</h3>
            <p>抱歉，应用遇到了错误。请刷新页面重试。</p>
            <button onclick="location.reload()">刷新页面</button>
        </div>
    `;
    
    document.body.appendChild(errorDiv);
}

// 全局错误处理
window.addEventListener('error', (e) => {
    handleAppError(e.error);
});

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', initializeApp);

// 暴露必要的全局函数（用于调试）
window.countdownApp = {
    loadEvents,
    saveEvent,
    deleteEvent,
    calculateCountdown,
    initUI
};