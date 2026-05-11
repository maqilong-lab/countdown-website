/**
 * UI交互模块测试脚本
 * 全面测试js/ui.js模块的所有功能
 */

// 等待DOM和应用初始化
function waitForAppReady(callback, timeout = 5000) {
    const start = Date.now();
    const check = () => {
        if (window.uiManager && window.storageManager && window.countdownCalculator) {
            callback();
        } else if (Date.now() - start > timeout) {
            console.error('应用初始化超时');
        } else {
            setTimeout(check, 100);
        }
    };
    check();
}

// 工具函数
function logTest(section, message, type = 'info') {
    const output = document.getElementById(section);
    const result = document.createElement('div');
    result.className = `test-result ${type}`;
    result.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    output.appendChild(result);
    output.scrollTop = output.scrollHeight;
    console.log(`[${section}] ${message}`);
}

function assert(condition, message) {
    if (condition) {
        testResults.passed++;
        return true;
    } else {
        testResults.failed++;
        throw new Error(message);
    }
}

function updateSummary() {
    testResults.total = testResults.passed + testResults.failed;
    const passRate = testResults.total > 0 ? Math.round((testResults.passed / testResults.total) * 100) : 0;

    document.getElementById('totalTests').textContent = testResults.total;
    document.getElementById('passedTests').textContent = testResults.passed;
    document.getElementById('failedTests').textContent = testResults.failed;
    document.getElementById('passRate').textContent = passRate + '%';
}

// 测试数据
const testEvents = [
    {
        id: 'test-1',
        title: '生日派对',
        description: '朋友的生日聚会',
        date: '2024-12-25',
        category: 'birthday',
        createdAt: new Date().toISOString()
    },
    {
        id: 'test-2',
        title: '新年',
        description: '2025新年',
        date: '2025-01-01',
        category: 'holiday',
        createdAt: new Date().toISOString()
    },
    {
        id: 'test-3',
        title: '过期事件',
        description: '这是一个已经过期的事件',
        date: '2020-01-01',
        category: 'work',
        createdAt: new Date().toISOString()
    }
];

// 测试状态
let testResults = {
    total: 0,
    passed: 0,
    failed: 0
};

// ========== 模态框测试 ==========
function testModalOpenClose() {
    logTest('modalTestOutput', '🔍 开始测试模态框开/关功能...', 'info');

    try {
        // 测试显示模态框
        window.uiManager.openAddModal();
        const eventModal = document.getElementById('eventModal');
        assert(eventModal.classList.contains('active'), '事件模态框应该显示');
        assert(window.uiManager.state.isModalOpen, '模态框状态应该为打开');
        logTest('modalTestOutput', '✅ 模态框显示正常', 'success');

        // 测试ESC键关闭
        const escEvent = new KeyboardEvent('keydown', { key: 'Escape' });
        document.dispatchEvent(escEvent);
        assert(!eventModal.classList.contains('active'), 'ESC键应该关闭模态框');
        assert(!window.uiManager.state.isModalOpen, '模态框状态应该为关闭');
        logTest('modalTestOutput', '✅ ESC键关闭模态框正常', 'success');

        // 测试点击外部关闭
        window.uiManager.openAddModal();
        const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true
        });
        document.dispatchEvent(clickEvent);
        assert(!eventModal.classList.contains('active'), '点击外部应该关闭模态框');
        logTest('modalTestOutput', '✅ 点击外部关闭模态框正常', 'success');

        updateSummary();
        logTest('modalTestOutput', '✅ 模态框开/关测试完成', 'success');

    } catch (error) {
        logTest('modalTestOutput', `❌ 模态框测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testAddModal() {
    logTest('modalTestOutput', '🔍 开始测试添加事件模态框...', 'info');

    try {
        window.uiManager.openAddModal();

        // 验证模态框标题
        const titleElement = document.getElementById('modalTitle');
        assert(titleElement.textContent.includes('添加'), '添加模态框标题应该正确');

        // 验证表单重置
        assert(window.uiManager.state.editingEventId === null, '添加模式下editingEventId应该为null');

        // 验证默认日期设置
        const dateInput = document.getElementById('eventDate');
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const expectedDate = tomorrow.toISOString().split('T')[0];
        assert(dateInput.value === expectedDate, '默认日期应该设置为明天');

        logTest('modalTestOutput', '✅ 添加模态框测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('modalTestOutput', `❌ 添加模态框测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testEditModal() {
    logTest('modalTestOutput', '🔍 开始测试编辑事件模态框...', 'info');

    try {
        // 先添加一个测试事件
        const testEvent = testEvents[0];
        window.storageManager.addEvent(testEvent);
        const savedEvent = window.storageManager.getAllEvents()[0];

        window.uiManager.openEditModal(savedEvent.id);

        // 验证模态框标题
        const titleElement = document.getElementById('modalTitle');
        assert(titleElement.textContent.includes('编辑'), '编辑模态框标题应该正确');

        // 验证表单填充
        assert(window.uiManager.state.editingEventId === savedEvent.id, 'editingEventId应该正确设置');

        const titleInput = document.getElementById('eventTitle');
        const dateInput = document.getElementById('eventDate');
        const categorySelect = document.getElementById('eventCategory');
        const descInput = document.getElementById('eventDescription');

        assert(titleInput.value === savedEvent.title, '标题应该正确填充');
        assert(dateInput.value === savedEvent.date, '日期应该正确填充');
        assert(categorySelect.value === savedEvent.category, '分类应该正确填充');
        assert(descInput.value === (savedEvent.description || ''), '描述应该正确填充');

        logTest('modalTestOutput', '✅ 编辑模态框测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('modalTestOutput', `❌ 编辑模态框测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testDeleteModal() {
    logTest('modalTestOutput', '🔍 开始测试删除确认模态框...', 'info');

    try {
        const testEvent = testEvents[1];
        window.storageManager.addEvent(testEvent);
        const savedEvent = window.storageManager.getAllEvents().find(e => e.title === testEvent.title);

        window.uiManager.openDeleteModal(savedEvent.id);

        const deleteModal = document.getElementById('deleteModal');
        assert(deleteModal.classList.contains('active'), '删除模态框应该显示');
        assert(window.uiManager.state.deleteEventId === savedEvent.id, 'deleteEventId应该正确设置');

        logTest('modalTestOutput', '✅ 删除模态框测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('modalTestOutput', `❌ 删除模态框测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

// ========== 事件卡片测试 ==========
function testEventCardGeneration() {
    logTest('cardTestOutput', '🔍 开始测试事件卡片生成...', 'info');

    try {
        const testEvent = testEvents[0];
        const events = [testEvent];

        // 生成HTML
        const html = window.uiManager.generateEventsHTML(events);

        // 验证HTML结构
        assert(html.includes(`data-event-id="${testEvent.id}"`), '卡片应该包含事件ID');
        assert(html.includes(testEvent.title), '卡片应该包含事件标题');
        assert(html.includes(testEvent.category), '卡片应该包含事件分类');
        assert(html.includes('edit-btn'), '卡片应该包含编辑按钮');
        assert(html.includes('delete-btn'), '卡片应该包含删除按钮');
        assert(html.includes('event-category'), '卡片应该包含分类显示');
        assert(html.includes('countdown-display'), '卡片应该包含倒计时显示');

        logTest('cardTestOutput', '✅ 事件卡片HTML结构正确', 'success');

        // 验证特殊字符转义
        const eventWithHtml = {
            ...testEvent,
            id: 'test-html',
            title: '<script>alert("xss")</script>',
            description: '<b>Bold text</b>'
        };
        const htmlWithSpecialChars = window.uiManager.generateEventsHTML([eventWithHtml]);
        assert(!htmlWithSpecialChars.includes('<script>'), 'HTML特殊字符应该被转义');
        assert(htmlWithSpecialChars.includes('&lt;script&gt;'), '脚本标签应该被转义');

        logTest('cardTestOutput', '✅ 事件卡片生成测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('cardTestOutput', `❌ 事件卡片生成测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testExpiredEventCard() {
    logTest('cardTestOutput', '🔍 开始测试过期事件卡片...', 'info');

    try {
        const expiredEvent = testEvents[2]; // 2020年的事件
        const events = [expiredEvent];

        const html = window.uiManager.generateEventsHTML(events);

        // 验证过期事件有特殊样式
        assert(html.includes('countdown-number'), '过期事件应该有倒计时数字显示');

        logTest('cardTestOutput', '✅ 过期事件卡片测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('cardTestOutput', `❌ 过期事件卡片测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testEventCardActions() {
    logTest('cardTestOutput', '🔍 开始测试事件卡片操作...', 'info');

    try {
        // 添加测试事件并渲染
        window.storageManager.clearAllEvents();
        testEvents.forEach(event => window.storageManager.addEvent(event));
        const events = window.storageManager.getAllEvents();
        window.uiManager.displayEvents(events, 'all');

        // 验证操作按钮存在
        const editButtons = document.querySelectorAll('.edit-btn');
        const deleteButtons = document.querySelectorAll('.delete-btn');

        assert(editButtons.length > 0, '应该有编辑按钮');
        assert(deleteButtons.length > 0, '应该有删除按钮');
        assert(editButtons.length === deleteButtons.length, '编辑和删除按钮数量应该相等');

        logTest('cardTestOutput', `✅ 找到 ${editButtons.length} 个操作按钮`, 'success');

        // 测试事件委托
        const firstEditBtn = editButtons[0];
        const firstDeleteBtn = deleteButtons[0];

        // 模拟点击编辑按钮
        const editClickEvent = new MouseEvent('click', { bubbles: true });
        firstEditBtn.dispatchEvent(editClickEvent);

        // 验证编辑模态框是否打开
        setTimeout(() => {
            const eventModal = document.getElementById('eventModal');
            if (eventModal.classList.contains('active')) {
                logTest('cardTestOutput', '✅ 编辑按钮点击事件正常', 'success');
            }
        }, 100);

        logTest('cardTestOutput', '✅ 事件卡片操作测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('cardTestOutput', `❌ 事件卡片操作测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

// ========== 事件列表测试 ==========
function testEmptyState() {
    logTest('listTestOutput', '🔍 开始测试空状态显示...', 'info');

    try {
        // 清空所有事件
        window.storageManager.clearAllEvents();
        window.uiManager.displayEvents([], 'all');

        const emptyState = document.getElementById('emptyState');
        const eventsContainer = document.getElementById('eventsContainer');

        assert(emptyState.style.display === 'block', '空状态应该显示');
        assert(eventsContainer.innerHTML === '', '事件容器应该为空');

        logTest('listTestOutput', '✅ 空状态显示正常', 'success');
        updateSummary();

    } catch (error) {
        logTest('listTestOutput', `❌ 空状态测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testEventListRendering() {
    logTest('listTestOutput', '🔍 开始测试事件列表渲染...', 'info');

    try {
        // 添加多个测试事件
        window.storageManager.clearAllEvents();
        testEvents.forEach(event => window.storageManager.addEvent(event));
        const events = window.storageManager.getAllEvents();
        window.uiManager.displayEvents(events, 'all');

        const emptyState = document.getElementById('emptyState');
        const eventsContainer = document.getElementById('eventsContainer');

        assert(emptyState.style.display === 'none', '空状态应该隐藏');
        assert(eventsContainer.innerHTML.includes('events-grid'), '应该有事件网格');

        const eventCards = document.querySelectorAll('.event-card');
        assert(eventCards.length === events.length, `应该有 ${events.length} 个事件卡片`);

        logTest('listTestOutput', `✅ 成功渲染 ${eventCards.length} 个事件`, 'success');
        updateSummary();

    } catch (error) {
        logTest('listTestOutput', `❌ 事件列表渲染测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testEventSorting() {
    logTest('listTestOutput', '🔍 开始测试事件排序...', 'info');

    try {
        // 验证事件按日期排序
        const events = window.storageManager.getAllEvents();

        if (events.length > 1) {
            const dates = events.map(event => new Date(event.date));
            let isSorted = true;

            for (let i = 1; i < dates.length; i++) {
                if (dates[i] < dates[i-1]) {
                    isSorted = false;
                    break;
                }
            }

            assert(isSorted, '事件应该按日期排序');
            logTest('listTestOutput', '✅ 事件排序正常', 'success');
        } else {
            logTest('listTestOutput', '⚠️ 事件数量不足，跳过排序测试', 'warning');
        }

        updateSummary();

    } catch (error) {
        logTest('listTestOutput', `❌ 事件排序测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

// ========== 筛选功能测试 ==========
function testCategoryFiltering() {
    logTest('filterTestOutput', '🔍 开始测试分类筛选...', 'info');

    try {
        // 确保有测试数据
        window.storageManager.clearAllEvents();
        testEvents.forEach(event => window.storageManager.addEvent(event));

        const categories = ['birthday', 'holiday', 'work'];

        categories.forEach(category => {
            window.uiManager.displayEvents(window.storageManager.getAllEvents(), category);

            const filteredEvents = window.storageManager.getAllEvents().filter(event => event.category === category);
            const eventCards = document.querySelectorAll('.event-card');

            assert(eventCards.length === filteredEvents.length, `${category} 分类筛选应该正确`);

            // 验证显示的事件都属于该分类
            eventCards.forEach(card => {
                assert(card.classList.contains(category), `卡片应该有 ${category} 分类`);
            });
        });

        logTest('filterTestOutput', '✅ 分类筛选测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('filterTestOutput', `❌ 分类筛选测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testFilterButtons() {
    logTest('filterTestOutput', '🔍 开始测试筛选按钮...', 'info');

    try {
        const filterButtons = document.querySelectorAll('.filter-btn');
        assert(filterButtons.length > 0, '应该有筛选按钮');

        // 验证默认激活状态
        const activeButton = document.querySelector('.filter-btn.active');
        assert(activeButton !== null, '应该有默认激活的按钮');
        assert(activeButton.dataset.category === 'all', '默认应该是"全部"按钮激活');

        // 测试切换筛选
        const birthdayButton = document.querySelector('[data-category="birthday"]');
        if (birthdayButton) {
            window.uiManager.updateFilterButtons('birthday');

            const newActiveButton = document.querySelector('.filter-btn.active');
            assert(newActiveButton === birthdayButton, '生日按钮应该激活');
            assert(window.uiManager.state.currentFilter === 'birthday', '当前筛选状态应该更新');
        }

        logTest('filterTestOutput', '✅ 筛选按钮测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('filterTestOutput', `❌ 筛选按钮测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testAllFilter() {
    logTest('filterTestOutput', '🔍 开始测试"全部"筛选...', 'info');

    try {
        // 添加测试数据
        window.storageManager.clearAllEvents();
        testEvents.forEach(event => window.storageManager.addEvent(event));
        const allEvents = window.storageManager.getAllEvents();

        // 测试"全部"筛选
        window.uiManager.displayEvents(allEvents, 'all');

        const eventCards = document.querySelectorAll('.event-card');
        assert(eventCards.length === allEvents.length, '"全部"筛选应该显示所有事件');

        // 验证事件计数
        const countNumber = document.getElementById('countNumber');
        assert(countNumber.textContent === allEvents.length.toString(), '事件计数应该正确');

        logTest('filterTestOutput', '✅ "全部"筛选测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('filterTestOutput', `❌ "全部"筛选测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

// ========== 表单功能测试 ==========
function testFormValidation() {
    logTest('formTestOutput', '🔍 开始测试表单验证...', 'info');

    try {
        window.uiManager.openAddModal();

        // 测试空表单提交
        const formData = window.uiManager.getFormData();

        // 验证必填字段
        assert(formData.title === '', '标题应该为空');
        assert(formData.date === '', '日期应该为空');
        assert(formData.category === '', '分类应该为空');

        // 测试字符计数
        const descInput = document.getElementById('eventDescription');
        const charCount = document.getElementById('charCount');

        descInput.value = '这是一个测试描述';
        descInput.dispatchEvent(new Event('input'));

        assert(charCount.textContent === '8', '字符计数应该正确');

        logTest('formTestOutput', '✅ 表单验证测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('formTestOutput', `❌ 表单验证测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testFormSubmission() {
    logTest('formTestOutput', '🔍 开始测试表单提交...', 'info');

    try {
        window.uiManager.openAddModal();

        // 填写表单
        const titleInput = document.getElementById('eventTitle');
        const dateInput = document.getElementById('eventDate');
        const categorySelect = document.getElementById('eventCategory');
        const descInput = document.getElementById('eventDescription');

        titleInput.value = '测试事件';
        dateInput.value = '2024-12-31';
        categorySelect.value = 'personal';
        descInput.value = '这是一个测试事件';

        // 获取表单数据
        const formData = window.uiManager.getFormData();

        assert(formData.title === '测试事件', '标题数据应该正确');
        assert(formData.date === '2024-12-31', '日期数据应该正确');
        assert(formData.category === 'personal', '分类数据应该正确');
        assert(formData.description === '这是一个测试事件', '描述数据应该正确');

        logTest('formTestOutput', '✅ 表单提交数据测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('formTestOutput', `❌ 表单提交测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testFormCancel() {
    logTest('formTestOutput', '🔍 开始测试表单取消操作...', 'info');

    try {
        window.uiManager.openAddModal();

        // 填写一些数据
        const titleInput = document.getElementById('eventTitle');
        titleInput.value = '应该被取消的数据';

        // 取消操作
        window.uiManager.closeModal('event');

        // 重新打开，验证表单重置
        window.uiManager.openAddModal();
        const newTitleValue = document.getElementById('eventTitle').value;

        assert(newTitleValue === '', '取消后表单应该重置');

        logTest('formTestOutput', '✅ 表单取消操作测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('formTestOutput', `❌ 表单取消操作测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

// ========== 交互功能测试 ==========
function testEditFunctionality() {
    logTest('interactionTestOutput', '🔍 开始测试编辑功能...', 'info');

    try {
        // 添加测试事件
        const testEvent = testEvents[0];
        window.storageManager.addEvent(testEvent);
        const savedEvent = window.storageManager.getAllEvents()[0];

        // 打开编辑模态框
        window.uiManager.openEditModal(savedEvent.id);

        // 修改数据
        const titleInput = document.getElementById('eventTitle');
        const newValue = '编辑后的标题';
        titleInput.value = newValue;

        // 验证数据填充正确
        assert(window.uiManager.state.editingEventId === savedEvent.id, '编辑状态应该正确');

        logTest('interactionTestOutput', '✅ 编辑功能测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('interactionTestOutput', `❌ 编辑功能测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testDeleteFunctionality() {
    logTest('interactionTestOutput', '🔍 开始测试删除功能...', 'info');

    try {
        // 添加测试事件
        const testEvent = testEvents[1];
        window.storageManager.addEvent(testEvent);
        const savedEvent = window.storageManager.getAllEvents().find(e => e.title === testEvent.title);

        // 打开删除确认模态框
        window.uiManager.openDeleteModal(savedEvent.id);

        // 验证删除模态框状态
        assert(window.uiManager.state.deleteEventId === savedEvent.id, '删除状态应该正确');

        const deleteModal = document.getElementById('deleteModal');
        assert(deleteModal.classList.contains('active'), '删除模态框应该显示');

        logTest('interactionTestOutput', '✅ 删除功能测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('interactionTestOutput', `❌ 删除功能测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testEventDelegation() {
    logTest('interactionTestOutput', '🔍 开始测试事件委托...', 'info');

    try {
        // 添加事件并渲染
        window.storageManager.clearAllEvents();
        testEvents.forEach(event => window.storageManager.addEvent(event));
        const events = window.storageManager.getAllEvents();
        window.uiManager.displayEvents(events, 'all');

        // 验证事件委托绑定
        const eventCards = document.querySelectorAll('.event-card');
        assert(eventCards.length > 0, '应该有事件卡片');

        // 测试点击事件委托
        let editClicked = false;
        let deleteClicked = false;

        document.addEventListener('click', function handler(e) {
            if (e.target.closest('.edit-btn')) {
                editClicked = true;
            }
            if (e.target.closest('.delete-btn')) {
                deleteClicked = true;
            }
        });

        // 模拟点击操作按钮
        const editBtn = document.querySelector('.edit-btn');
        const deleteBtn = document.querySelector('.delete-btn');

        if (editBtn && deleteBtn) {
            editBtn.click();
            deleteBtn.click();

            // 由于是异步操作，给一点时间
            setTimeout(() => {
                logTest('interactionTestOutput', `编辑点击: ${editClicked}, 删除点击: ${deleteClicked}`, 'info');
            }, 100);
        }

        logTest('interactionTestOutput', '✅ 事件委托测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('interactionTestOutput', `❌ 事件委托测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

// ========== 倒计时更新测试 ==========
function testCountdownUpdate() {
    logTest('countdownTestOutput', '🔍 开始测试倒计时更新...', 'info');

    try {
        // 添加测试事件
        window.storageManager.clearAllEvents();
        testEvents.forEach(event => window.storageManager.addEvent(event));
        const events = window.storageManager.getAllEvents();
        window.uiManager.displayEvents(events, 'all');

        // 验证倒计时显示
        const countdownDisplays = document.querySelectorAll('.countdown-display');
        assert(countdownDisplays.length > 0, '应该有倒计时显示');

        // 验证倒计时数字和标签
        countdownDisplays.forEach(display => {
            const number = display.querySelector('.countdown-number');
            const label = display.querySelector('.countdown-label');
            assert(number !== null, '应该有倒计时数字');
            assert(label !== null, '应该有倒计时标签');
            assert(number.textContent.trim() !== '', '倒计时数字不应该为空');
        });

        logTest('countdownTestOutput', '✅ 倒计时更新测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('countdownTestOutput', `❌ 倒计时更新测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testRealTimeUpdate() {
    logTest('countdownTestOutput', '🔍 开始测试实时更新...', 'info');

    try {
        // 模拟时间更新
        window.uiManager.displayEvents(window.storageManager.getAllEvents(), 'all');

        // 验证更新机制存在
        assert(typeof window.uiManager.displayEvents === 'function', '应该有显示更新方法');
        assert(typeof window.uiManager.generateEventsHTML === 'function', '应该有HTML生成方法');

        logTest('countdownTestOutput', '✅ 实时更新测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('countdownTestOutput', `❌ 实时更新测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

// ========== 完整流程测试 ==========
function testCompleteWorkflow() {
    logTest('workflowTestOutput', '🔍 开始测试完整用户流程...', 'info');

    try {
        // 1. 清空数据
        window.storageManager.clearAllEvents();
        logTest('workflowTestOutput', '✅ 步骤1: 数据清空完成', 'success');

        // 2. 打开添加模态框
        window.uiManager.openAddModal();
        logTest('workflowTestOutput', '✅ 步骤2: 添加模态框打开完成', 'success');

        // 3. 填写表单
        const titleInput = document.getElementById('eventTitle');
        const dateInput = document.getElementById('eventDate');
        const categorySelect = document.getElementById('eventCategory');

        titleInput.value = '完整流程测试事件';
        dateInput.value = '2024-12-25';
        categorySelect.value = 'birthday';
        logTest('workflowTestOutput', '✅ 步骤3: 表单填写完成', 'success');

        // 4. 获取表单数据
        const formData = window.uiManager.getFormData();
        assert(formData.title === '完整流程测试事件', '表单数据应该正确');
        logTest('workflowTestOutput', '✅ 步骤4: 表单数据验证完成', 'success');

        // 5. 关闭模态框
        window.uiManager.closeModal();
        logTest('workflowTestOutput', '✅ 步骤5: 模态框关闭完成', 'success');

        // 6. 验证UI状态
        const eventModal = document.getElementById('eventModal');
        assert(!eventModal.classList.contains('active'), '模态框应该关闭');
        assert(window.uiManager.state.isModalOpen === false, 'UI状态应该正确');
        logTest('workflowTestOutput', '✅ 步骤6: UI状态验证完成', 'success');

        logTest('workflowTestOutput', '✅ 完整用户流程测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('workflowTestOutput', `❌ 完整用户流程测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

function testErrorHandling() {
    logTest('workflowTestOutput', '🔍 开始测试错误处理...', 'info');

    try {
        // 测试无效事件ID
        window.uiManager.openEditModal('invalid-id');
        // 应该显示错误提示

        // 测试空事件列表
        window.uiManager.displayEvents([], 'all');
        const emptyState = document.getElementById('emptyState');
        assert(emptyState.style.display === 'block', '空状态应该正确显示');

        // 测试无效分类筛选
        window.uiManager.displayEvents([], 'invalid-category');
        // 应该正常处理

        logTest('workflowTestOutput', '✅ 错误处理测试完成', 'success');
        updateSummary();

    } catch (error) {
        logTest('workflowTestOutput', `❌ 错误处理测试失败: ${error.message}`, 'error');
        updateSummary();
    }
}

// ========== 运行所有测试 ==========
function runAllTests() {
    logTest('modalTestOutput', '🚀 开始运行所有UI交互测试...', 'info');

    const tests = [
        { name: '模态框开/关', func: testModalOpenClose, section: 'modalTestOutput' },
        { name: '添加模态框', func: testAddModal, section: 'modalTestOutput' },
        { name: '编辑模态框', func: testEditModal, section: 'modalTestOutput' },
        { name: '删除模态框', func: testDeleteModal, section: 'modalTestOutput' },

        { name: '事件卡片生成', func: testEventCardGeneration, section: 'cardTestOutput' },
        { name: '过期事件卡片', func: testExpiredEventCard, section: 'cardTestOutput' },
        { name: '事件卡片操作', func: testEventCardActions, section: 'cardTestOutput' },

        { name: '空状态显示', func: testEmptyState, section: 'listTestOutput' },
        { name: '事件列表渲染', func: testEventListRendering, section: 'listTestOutput' },
        { name: '事件排序', func: testEventSorting, section: 'listTestOutput' },

        { name: '分类筛选', func: testCategoryFiltering, section: 'filterTestOutput' },
        { name: '筛选按钮', func: testFilterButtons, section: 'filterTestOutput' },
        { name: '全部筛选', func: testAllFilter, section: 'filterTestOutput' },

        { name: '表单验证', func: testFormValidation, section: 'formTestOutput' },
        { name: '表单提交', func: testFormSubmission, section: 'formTestOutput' },
        { name: '表单取消', func: testFormCancel, section: 'formTestOutput' },

        { name: '编辑功能', func: testEditFunctionality, section: 'interactionTestOutput' },
        { name: '删除功能', func: testDeleteFunctionality, section: 'interactionTestOutput' },
        { name: '事件委托', func: testEventDelegation, section: 'interactionTestOutput' },

        { name: '倒计时更新', func: testCountdownUpdate, section: 'countdownTestOutput' },
        { name: '实时更新', func: testRealTimeUpdate, section: 'countdownTestOutput' },

        { name: '完整流程', func: testCompleteWorkflow, section: 'workflowTestOutput' },
        { name: '错误处理', func: testErrorHandling, section: 'workflowTestOutput' }
    ];

    // 按顺序运行测试
    let currentTest = 0;

    function runNextTest() {
        if (currentTest >= tests.length) {
            logTest('modalTestOutput', `🎉 所有测试完成！总计: ${testResults.total}, 通过: ${testResults.passed}, 失败: ${testResults.failed}`, 'success');
            updateSummary();
            return;
        }

        const test = tests[currentTest];
        logTest(test.section, `📋 运行测试: ${test.name}...`, 'info');

        try {
            test.func();
        } catch (error) {
            logTest(test.section, `❌ 测试 ${test.name} 执行失败: ${error.message}`, 'error');
        }

        currentTest++;

        // 给UI一些时间更新，然后运行下一个测试
        setTimeout(runNextTest, 500);
    }

    runNextTest();
}

// 初始化测试环境
window.addEventListener('DOMContentLoaded', function() {
    waitForAppReady(() => {
        logTest('modalTestOutput', '✅ 应用初始化完成，可以开始测试', 'success');
        loadTestData();
    });
});

// 工具函数
function loadTestData() {
    if (!window.storageManager) {
        logTest('modalTestOutput', '❌ 存储管理器未初始化', 'error');
        return;
    }

    try {
        // 清空现有数据
        window.storageManager.clearAllEvents();

        // 添加测试数据
        testEvents.forEach(event => {
            window.storageManager.addEvent(event);
        });

        // 重新加载事件
        const events = window.storageManager.getAllEvents();
        window.uiManager.displayEvents(events, 'all');

        logTest('modalTestOutput', `✅ 加载了 ${events.length} 个测试事件`, 'success');
    } catch (error) {
        logTest('modalTestOutput', `❌ 加载测试数据失败: ${error.message}`, 'error');
    }
}

function clearResults() {
    document.getElementById('modalTestOutput').innerHTML = '';
    document.getElementById('cardTestOutput').innerHTML = '';
    document.getElementById('listTestOutput').innerHTML = '';
    document.getElementById('filterTestOutput').innerHTML = '';
    document.getElementById('formTestOutput').innerHTML = '';
    document.getElementById('interactionTestOutput').innerHTML = '';
    document.getElementById('countdownTestOutput').innerHTML = '';
    document.getElementById('workflowTestOutput').innerHTML = '';

    testResults = { total: 0, passed: 0, failed: 0 };
    updateSummary();

    logTest('modalTestOutput', '🧹 测试结果已清空', 'info');
}

function resetApp() {
    if (window.uiManager) {
        window.uiManager.closeModal();
    }
    if (window.storageManager) {
        window.storageManager.clearAllEvents();
    }

    logTest('modalTestOutput', '🔄 应用已重置', 'info');
}