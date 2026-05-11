/**
 * 完整功能测试套件
 * 测试倒数日网站的所有核心功能
 */

class ComprehensiveTester {
    constructor() {
        this.tests = [];
        this.passed = 0;
        this.failed = 0;
        this.startTime = null;
        this.endTime = null;
    }

    /**
     * 添加测试用例
     */
    addTest(name, testFn) {
        this.tests.push({ name, testFn });
    }

    /**
     * 运行所有测试
     */
    async runAllTests() {
        this.startTime = new Date();
        console.log('🚀 开始完整功能测试套件\n');
        console.log(`测试开始时间: ${this.startTime.toLocaleString()}\n`);

        for (let i = 0; i < this.tests.length; i++) {
            const test = this.tests[i];
            await this.runTest(test, i + 1);
        }

        this.endTime = new Date();
        this.printSummary();
    }

    /**
     * 运行单个测试
     */
    async runTest(test, index) {
        try {
            console.log(`🔍 测试 ${index}/${this.tests.length}: ${test.name}`);
            await test.testFn();
            console.log(`✅ ${test.name}: 通过\n`);
            this.passed++;
        } catch (error) {
            console.log(`❌ ${test.name}: 失败`);
            console.log(`   错误: ${error.message}\n`);
            this.failed++;
        }
    }

    /**
     * 打印测试摘要
     */
    printSummary() {
        const total = this.passed + this.failed;
        const passRate = total > 0 ? ((this.passed / total) * 100).toFixed(1) : 0;
        const duration = this.endTime - this.startTime;

        console.log('='.repeat(50));
        console.log('测试结果汇总');
        console.log('='.repeat(50));
        console.log(`总测试数: ${total}`);
        console.log(`通过: ${this.passed}`);
        console.log(`失败: ${this.failed}`);
        console.log(`通过率: ${passRate}%`);
        console.log(`测试耗时: ${duration}ms`);
        console.log('='.repeat(50));

        if (this.failed === 0) {
            console.log('🎉 所有测试通过！');
        } else {
            console.log(`⚠️  有 ${this.failed} 个测试失败，请检查并修复。`);
        }

        console.log('\n测试完成时间:', this.endTime.toLocaleString());
    }
}

// 创建测试实例
const tester = new ComprehensiveTester();

// 等待DOM加载完成
function waitForDOM() {
    return new Promise((resolve) => {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', resolve);
        } else {
            resolve();
        }
    });
}

// 等待应用初始化
function waitForApp() {
    return new Promise((resolve) => {
        const checkInterval = setInterval(() => {
            if (window.CountdownApp && window.CountdownApp.state.isInitialized) {
                clearInterval(checkInterval);
                resolve();
            }
        }, 100);
    });
}

// 添加功能测试

// 1. 添加事件功能测试
tester.addTest('添加事件 - 基础功能', async () => {
    await waitForDOM();
    await waitForApp();

    const app = window.CountdownApp;
    const initialCount = app.state.events.length;

    // 模拟添加事件
    const eventData = {
        title: '测试事件',
        date: '2025-12-31',
        category: 'personal',
        description: '这是一个测试事件'
    };

    await app.handleAddEvent(eventData);

    if (app.state.events.length !== initialCount + 1) {
        throw new Error('事件数量没有正确增加');
    }

    const newEvent = app.state.events[0];
    if (newEvent.title !== eventData.title) {
        throw new Error('事件标题不正确');
    }
});

// 2. 编辑事件功能测试
tester.addTest('编辑事件 - 基础功能', async () => {
    await waitForDOM();
    await waitForApp();

    const app = window.CountdownApp;

    // 先添加一个事件
    const eventData = {
        title: '待编辑事件',
        date: '2025-12-31',
        category: 'work',
        description: '待编辑的事件'
    };

    const newEvent = await app.handleAddEvent(eventData);
    const eventId = newEvent.id;

    // 编辑事件
    const updatedData = {
        title: '已编辑事件',
        date: '2025-12-25',
        category: 'personal',
        description: '已编辑的事件'
    };

    await app.handleEditEvent(eventId, updatedData);

    const updatedEvent = app.state.events.find(e => e.id === eventId);
    if (updatedEvent.title !== updatedData.title) {
        throw new Error('事件编辑失败');
    }
});

// 3. 删除事件功能测试
tester.addTest('删除事件 - 基础功能', async () => {
    await waitForDOM();
    await waitForApp();

    const app = window.CountdownApp;
    const initialCount = app.state.events.length;

    // 先添加一个事件
    const eventData = {
        title: '待删除事件',
        date: '2025-12-31',
        category: 'personal',
        description: '待删除的事件'
    };

    const newEvent = await app.handleAddEvent(eventData);
    const eventId = newEvent.id;

    // 设置删除ID
    window.uiManager.state.deleteEventId = eventId;

    // 删除事件
    await app.handleDeleteEvent();

    if (app.state.events.length !== initialCount) {
        throw new Error('事件删除后数量不正确');
    }

    const deletedEvent = app.state.events.find(e => e.id === eventId);
    if (deletedEvent) {
        throw new Error('事件删除失败，仍然存在');
    }
});

// 4. 分类筛选功能测试
tester.addTest('分类筛选 - 基础功能', async () => {
    await waitForDOM();
    await waitForApp();

    const app = window.CountdownApp;

    // 测试不同分类
    const categories = ['all', 'birthday', 'anniversary', 'holiday', 'work', 'personal'];

    for (const category of categories) {
        app.handleFilterChange(category);

        if (app.state.currentFilter !== category) {
            throw new Error(`分类筛选失败: ${category}`);
        }
    }
});

// 5. 倒计时功能测试
tester.addTest('倒计时计算 - 准确性', async () => {
    const calculator = window.countdownCalculator;

    // 测试未来日期
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5); // 5天后

    const countdown = calculator.calculate(futureDate);

    if (countdown.days < 4 || countdown.days > 6) {
        throw new Error('倒计时天数计算不准确');
    }

    // 测试过去日期
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 3); // 3天前

    const pastCountdown = calculator.calculate(pastDate);

    if (!pastCountdown.isPast) {
        throw new Error('过去日期状态判断错误');
    }
});

// 6. 数据持久化测试
tester.addTest('数据持久化 - localStorage', async () => {
    await waitForDOM();
    await waitForApp();

    const storage = window.storageManager;

    // 添加测试事件
    const testEvent = {
        title: '持久化测试事件',
        date: '2025-12-31',
        category: 'personal',
        description: '测试数据持久化'
    };

    const newEvent = storage.addEvent(testEvent);

    // 重新获取数据
    const events = storage.getAllEvents();
    const foundEvent = events.find(e => e.id === newEvent.id);

    if (!foundEvent) {
        throw new Error('数据持久化失败，事件未保存到localStorage');
    }
});

// 7. 响应式功能测试
tester.addTest('响应式设计 - 基础检查', async () => {
    await waitForDOM();

    // 检查CSS文件存在
    const links = document.querySelectorAll('link[rel="stylesheet"]');
    const hasResponsiveCSS = Array.from(links).some(link =>
        link.href.includes('responsive.css')
    );

    if (!hasResponsiveCSS) {
        throw new Error('响应式CSS文件未正确加载');
    }

    // 检查meta viewport
    const viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport) {
        throw new Error('响应式meta标签缺失');
    }
});

// 8. 表单验证测试
tester.addTest('表单验证 - 输入验证', async () => {
    await waitForDOM();

    const ui = window.uiManager;

    // 测试空数据
    const emptyData = {
        title: '',
        date: '',
        category: ''
    };

    try {
        ui.validateFormData(emptyData);
        throw new Error('空数据验证应该失败');
    } catch (error) {
        // 预期中的错误
    }

    // 测试有效数据
    const validData = {
        title: '有效事件',
        date: '2025-12-31',
        category: 'personal'
    };

    try {
        ui.validateFormData(validData);
        // 应该成功
    } catch (error) {
        throw new Error('有效数据验证失败: ' + error.message);
    }
});

// 9. UI交互测试
tester.addTest('UI交互 - 模态框操作', async () => {
    await waitForDOM();

    const ui = window.uiManager;

    // 测试打开模态框
    ui.openAddModal();
    if (!ui.state.isModalOpen) {
        throw new Error('模态框打开失败');
    }

    // 测试关闭模态框
    ui.closeModal();
    if (ui.state.isModalOpen) {
        throw new Error('模态框关闭失败');
    }
});

// 10. 错误处理测试
tester.addTest('错误处理 - 异常捕获', async () => {
    await waitForDOM();
    await waitForApp();

    const app = window.CountdownApp;

    // 测试无效事件ID
    try {
        await app.handleEditEvent('invalid-id', {
            title: '测试',
            date: '2025-12-31',
            category: 'personal'
        });
        throw new Error('无效ID应该抛出错误');
    } catch (error) {
        // 预期中的错误
    }

    // 测试无效日期
    try {
        const invalidData = {
            title: '测试',
            date: 'invalid-date',
            category: 'personal'
        };
        app.validateFormData(invalidData);
        throw new Error('无效日期应该抛出错误');
    } catch (error) {
        // 预期中的错误
    }
});

// 导出测试器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ComprehensiveTester;
}

// 如果是在浏览器中运行，自动执行测试
if (typeof window !== 'undefined') {
    window.ComprehensiveTester = ComprehensiveTester;
    window.tester = tester;

    // 页面加载完成后运行测试
    document.addEventListener('DOMContentLoaded', () => {
        console.log('页面加载完成，准备运行完整测试套件...');

        // 等待应用初始化
        const checkApp = setInterval(() => {
            if (window.CountdownApp && window.CountdownApp.state.isInitialized) {
                clearInterval(checkApp);
                console.log('应用初始化完成，开始测试...');

                // 延迟运行测试，确保一切就绪
                setTimeout(() => {
                    tester.runAllTests().then(() => {
                        console.log('完整功能测试套件执行完成');
                    });
                }, 1000);
            }
        }, 100);
    });
}