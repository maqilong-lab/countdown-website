#!/usr/bin/env node

/**
 * UI交互模块测试执行脚本
 * 在Node.js环境中模拟测试UI功能
 */

// 模拟DOM环境
const { JSDOM } = require('jsdom');

// 创建模拟的DOM环境
const dom = new JSDOM(`
<!DOCTYPE html>
<html>
<head>
    <title>Test</title>
</head>
<body>
    <div id="eventsContainer"></div>
    <div id="emptyState"></div>
    <div id="countNumber">0</div>
    <div id="eventModal" class="modal"></div>
    <div id="deleteModal" class="modal"></div>
    <form id="eventForm"></form>
    <input id="eventTitle" />
    <input id="eventDate" />
    <select id="eventCategory"></select>
    <textarea id="eventDescription"></textarea>
    <div id="charCount">0</div>
    <div id="toastContainer"></div>
</body>
</html>`, {
    url: 'http://localhost:8080',
    pretendToBeVisual: true,
    resources: 'usable'
});

// 设置全局变量
global.window = dom.window;
global.document = dom.window.document;
global.HTMLElement = dom.window.HTMLElement;
global.Event = dom.window.Event;
global.KeyboardEvent = dom.window.KeyboardEvent;
global.MouseEvent = dom.window.MouseEvent;

// 导入测试模块
const fs = require('fs');
const path = require('path');

// 读取并执行UI管理器
const uiJsContent = fs.readFileSync(path.join(__dirname, 'js/ui.js'), 'utf8');
eval(uiJsContent);

// 读取并执行存储管理器
const storageJsContent = fs.readFileSync(path.join(__dirname, 'js/storage.js'), 'utf8');
eval(storageJsContent);

// 读取并执行倒计时计算器
const countdownJsContent = fs.readFileSync(path.join(__dirname, 'js/countdown.js'), 'utf8');
eval(countdownJsContent);

// 模拟控制台输出
const originalLog = console.log;
const originalError = console.error;

let testResults = {
    total: 0,
    passed: 0,
    failed: 0
};

function logTest(testName, message, passed = true) {
    const status = passed ? '✅' : '❌';
    originalLog(`${status} ${testName}: ${message}`);

    testResults.total++;
    if (passed) {
        testResults.passed++;
    } else {
        testResults.failed++;
    }
}

function runTest(testName, testFn) {
    try {
        originalLog(`\n🔍 开始测试: ${testName}`);
        testFn();
        logTest(testName, '测试完成', true);
    } catch (error) {
        logTest(testName, `测试失败: ${error.message}`, false);
    }
}

// 等待DOM加载
setTimeout(() => {
    originalLog('🚀 开始UI交互模块测试\n');

    // ========== 模态框测试 ==========
    runTest('模态框初始化', () => {
        if (!window.uiManager) {
            throw new Error('UI管理器未初始化');
        }

        if (!window.uiManager.elements) {
            throw new Error('UI元素未初始化');
        }

        if (!window.uiManager.elements.eventModal) {
            throw new Error('事件模态框元素未找到');
        }

        logTest('模态框初始化', 'UI管理器初始化成功');
    });

    // ========== 模态框操作测试 ==========
    runTest('模态框显示/隐藏', () => {
        // 测试显示模态框
        window.uiManager.openAddModal();

        const eventModal = document.getElementById('eventModal');
        if (!eventModal.classList.contains('active')) {
            throw new Error('模态框应该显示为激活状态');
        }

        if (!window.uiManager.state.isModalOpen) {
            throw new Error('模态框状态应该为打开');
        }

        // 测试关闭模态框
        window.uiManager.closeModal('event');

        if (eventModal.classList.contains('active')) {
            throw new Error('模态框应该关闭');
        }

        if (window.uiManager.state.isModalOpen) {
            throw new Error('模态框状态应该为关闭');
        }

        logTest('模态框操作', '模态框显示/隐藏功能正常');
    });

    // ========== 事件卡片生成测试 ==========
    runTest('事件卡片生成', () => {
        const testEvents = [
            {
                id: 'test-1',
                title: '测试事件',
                description: '测试描述',
                date: '2024-12-25',
                category: 'birthday'
            }
        ];

        const html = window.uiManager.generateEventsHTML(testEvents);

        if (!html.includes('test-1')) {
            throw new Error('生成的HTML应该包含事件ID');
        }

        if (!html.includes('测试事件')) {
            throw new Error('生成的HTML应该包含事件标题');
        }

        if (!html.includes('edit-btn')) {
            throw new Error('生成的HTML应该包含编辑按钮');
        }

        if (!html.includes('delete-btn')) {
            throw new Error('生成的HTML应该包含删除按钮');
        }

        logTest('事件卡片生成', '事件卡片HTML生成正常');
    });

    // ========== 事件列表显示测试 ==========
    runTest('事件列表显示', () => {
        const testEvents = [
            {
                id: 'test-1',
                title: '测试事件1',
                date: '2024-12-25',
                category: 'birthday'
            },
            {
                id: 'test-2',
                title: '测试事件2',
                date: '2024-12-31',
                category: 'holiday'
            }
        ];

        // 测试显示事件
        window.uiManager.displayEvents(testEvents, 'all');

        const eventsContainer = document.getElementById('eventsContainer');
        if (!eventsContainer.innerHTML.includes('events-grid')) {
            throw new Error('事件容器应该包含事件网格');
        }

        // 测试空状态
        window.uiManager.displayEvents([], 'all');

        const emptyState = document.getElementById('emptyState');
        if (emptyState.style.display !== 'block') {
            throw new Error('空状态应该显示');
        }

        logTest('事件列表显示', '事件列表显示功能正常');
    });

    // ========== 表单数据处理测试 ==========
    runTest('表单数据处理', () => {
        // 模拟表单数据
        const titleInput = document.getElementById('eventTitle');
        const dateInput = document.getElementById('eventDate');
        const categorySelect = document.getElementById('eventCategory');
        const descInput = document.getElementById('eventDescription');

        titleInput.value = '测试事件';
        dateInput.value = '2024-12-25';

        // 为select元素添加选项
        categorySelect.innerHTML = '<option value="">请选择</option><option value="birthday">生日</option>';
        categorySelect.value = 'birthday';

        descInput.value = '测试描述';

        const formData = window.uiManager.getFormData();

        if (formData.title !== '测试事件') {
            throw new Error('表单标题数据不正确');
        }

        if (formData.date !== '2024-12-25') {
            throw new Error('表单日期数据不正确');
        }

        if (formData.category !== 'birthday') {
            throw new Error(`表单分类数据不正确: 期望 'birthday', 实际 '${formData.category}'`);
        }

        if (formData.description !== '测试描述') {
            throw new Error('表单描述数据不正确');
        }

        logTest('表单数据处理', '表单数据获取功能正常');
    });

    // ========== 字符计数测试 ==========
    runTest('字符计数', () => {
        const descInput = document.getElementById('eventDescription');
        const charCount = document.getElementById('charCount');

        descInput.value = '这是一个测试描述';
        descInput.dispatchEvent(new Event('input'));

        if (charCount.textContent !== '8') {
            throw new Error(`字符计数应该为8，实际为${charCount.textContent}`);
        }

        logTest('字符计数', '字符计数功能正常');
    });

    // ========== HTML转义测试 ==========
    runTest('HTML转义', () => {
        const testHtml = '<script>alert("xss")</script>';
        const escaped = window.uiManager.escapeHtml(testHtml);

        if (!escaped.includes('&lt;script&gt;')) {
            throw new Error('HTML特殊字符应该被转义');
        }

        if (escaped.includes('<script>')) {
            throw new Error('HTML特殊字符不应该原样显示');
        }

        logTest('HTML转义', 'HTML转义功能正常');
    });

    // ========== 消息提示测试 ==========
    runTest('消息提示', () => {
        window.uiManager.showToast('测试消息', 'success', 100);

        const toastContainer = document.getElementById('toastContainer');
        const toasts = toastContainer.querySelectorAll('.toast');

        if (toasts.length === 0) {
            throw new Error('应该显示消息提示');
        }

        if (!toasts[0].classList.contains('success')) {
            throw new Error('消息提示应该有正确类型');
        }

        logTest('消息提示', '消息提示功能正常');
    });

    // ========== 筛选按钮测试 ==========
    runTest('筛选按钮状态', () => {
        // 模拟筛选按钮
        const filterContainer = document.createElement('div');
        filterContainer.innerHTML = `
            <button class="filter-btn active" data-category="all">全部</button>
            <button class="filter-btn" data-category="birthday">生日</button>
            <button class="filter-btn" data-category="holiday">节日</button>
        `;
        document.body.appendChild(filterContainer);

        window.uiManager.updateFilterButtons('birthday');

        const birthdayBtn = filterContainer.querySelector('[data-category="birthday"]');
        const allBtn = filterContainer.querySelector('[data-category="all"]');

        if (!birthdayBtn.classList.contains('active')) {
            throw new Error('生日按钮应该激活');
        }

        if (allBtn.classList.contains('active')) {
            throw new Error('全部按钮应该取消激活');
        }

        logTest('筛选按钮', '筛选按钮状态更新正常');
    });

    // ========== 分类名称和表情符号测试 ==========
    runTest('分类名称和表情符号', () => {
        const birthdayEmoji = window.uiManager.getCategoryEmoji('birthday');
        if (birthdayEmoji !== '🎂') {
            throw new Error('生日分类表情符号不正确');
        }

        const birthdayName = window.uiManager.getCategoryName('birthday');
        if (birthdayName !== '生日') {
            throw new Error('生日分类名称不正确');
        }

        const defaultEmoji = window.uiManager.getCategoryEmoji('unknown');
        if (defaultEmoji !== '📅') {
            throw new Error('未知分类应该使用默认表情符号');
        }

        const defaultName = window.uiManager.getCategoryName('unknown');
        if (defaultName !== '其他') {
            throw new Error('未知分类应该使用默认名称');
        }

        logTest('分类名称和表情符号', '分类名称和表情符号功能正常');
    });

    // ========== 加载状态测试 ==========
    runTest('加载状态', () => {
        const testElement = document.createElement('div');
        testElement.innerHTML = '<p>原始内容</p>';
        document.body.appendChild(testElement);

        window.uiManager.showLoading(testElement);

        if (!testElement.innerHTML.includes('loading-spinner')) {
            throw new Error('加载状态应该显示加载动画');
        }

        if (testElement.style.opacity !== '0.7') {
            throw new Error('加载状态应该有透明度变化');
        }

        window.uiManager.hideLoading(testElement);

        if (!testElement.innerHTML.includes('原始内容')) {
            throw new Error('隐藏加载状态后应该恢复原始内容');
        }

        logTest('加载状态', '加载状态功能正常');
    });

    // ========== 事件ID提取测试 ==========
    runTest('事件ID提取', () => {
        const testCard = document.createElement('div');
        testCard.className = 'event-card';
        testCard.dataset.eventId = 'test-event-123';

        const testButton = document.createElement('button');
        testButton.className = 'edit-btn';
        testCard.appendChild(testButton);
        document.body.appendChild(testCard);

        const eventId = window.uiManager.getEventIdFromElement(testButton);

        if (eventId !== 'test-event-123') {
            throw new Error(`提取的事件ID不正确，期望: test-event-123, 实际: ${eventId}`);
        }

        logTest('事件ID提取', '事件ID提取功能正常');
    });

    // 显示测试结果
    setTimeout(() => {
        originalLog('\n📊 测试结果汇总');
        originalLog('================');
        originalLog(`总测试数: ${testResults.total}`);
        originalLog(`通过: ${testResults.passed}`);
        originalLog(`失败: ${testResults.failed}`);

        const passRate = testResults.total > 0 ? Math.round((testResults.passed / testResults.total) * 100) : 0;
        originalLog(`通过率: ${passRate}%`);

        if (testResults.failed === 0) {
            originalLog('\n🎉 所有UI交互测试通过！');
        } else {
            originalLog(`\n⚠️  ${testResults.failed} 个测试失败，需要修复`);
        }

        process.exit(testResults.failed > 0 ? 1 : 0);
    }, 1000);

}, 100);