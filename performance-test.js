/**
 * 性能测试套件
 * 测试倒数日网站的性能指标
 */

class PerformanceTester {
    constructor() {
        this.tests = [];
        this.results = [];
        this.memorySnapshots = [];
    }

    /**
     * 添加性能测试
     */
    addTest(name, testFn, options = {}) {
        this.tests.push({
            name,
            testFn,
            iterations: options.iterations || 100,
            timeout: options.timeout || 5000,
            maxMemory: options.maxMemory || 1024 * 1024 * 10 // 10MB
        });
    }

    /**
     * 测量函数执行时间
     */
    async measureExecutionTime(fn, iterations = 1) {
        const times = [];

        for (let i = 0; i < iterations; i++) {
            const start = performance.now();
            await fn();
            const end = performance.now();
            times.push(end - start);
        }

        return {
            min: Math.min(...times),
            max: Math.max(...times),
            avg: times.reduce((a, b) => a + b, 0) / times.length,
            times
        };
    }

    /**
     * 测量内存使用
     */
    measureMemory() {
        if (performance.memory) {
            return {
                used: performance.memory.usedJSHeapSize,
                total: performance.memory.totalJSHeapSize,
                limit: performance.memory.jsHeapSizeLimit
            };
        }
        return null;
    }

    /**
     * 运行性能测试
     */
    async runPerformanceTest(test) {
        console.log(`🚀 开始性能测试: ${test.name}`);

        const startTime = performance.now();
        const startMemory = this.measureMemory();

        try {
            const result = await this.measureExecutionTime(test.testFn, test.iterations);
            const endTime = performance.now();
            const endMemory = this.measureMemory();

            const testResult = {
                name: test.name,
                passed: true,
                executionTime: result,
                totalTime: endTime - startTime,
                memoryDelta: startMemory && endMemory ?
                    endMemory.used - startMemory.used : null,
                memoryUsage: endMemory
            };

            this.results.push(testResult);

            console.log(`✅ ${test.name}: 通过`);
            console.log(`   平均执行时间: ${result.avg.toFixed(3)}ms`);
            console.log(`   最小执行时间: ${result.min.toFixed(3)}ms`);
            console.log(`   最大执行时间: ${result.max.toFixed(3)}ms`);
            console.log(`   总测试时间: ${(endTime - startTime).toFixed(3)}ms`);

            if (testResult.memoryDelta !== null) {
                console.log(`   内存变化: ${(testResult.memoryDelta / 1024 / 1024).toFixed(2)}MB`);
            }
            console.log('');

            return testResult;

        } catch (error) {
            console.log(`❌ ${test.name}: 失败`);
            console.log(`   错误: ${error.message}\n`);

            this.results.push({
                name: test.name,
                passed: false,
                error: error.message,
                totalTime: performance.now() - startTime
            });

            throw error;
        }
    }

    /**
     * 运行所有性能测试
     */
    async runAllTests() {
        console.log('🚀 开始性能测试套件\n');
        console.log(`测试开始时间: ${new Date().toLocaleString()}\n`);

        for (const test of this.tests) {
            await this.runPerformanceTest(test);
        }

        this.printPerformanceReport();
    }

    /**
     * 打印性能报告
     */
    printPerformanceReport() {
        const passed = this.results.filter(r => r.passed).length;
        const failed = this.results.filter(r => !r.passed).length;
        const total = this.results.length;

        console.log('='.repeat(60));
        console.log('性能测试报告');
        console.log('='.repeat(60));
        console.log(`总测试数: ${total}`);
        console.log(`通过: ${passed}`);
        console.log(`失败: ${failed}`);
        console.log(`通过率: ${((passed / total) * 100).toFixed(1)}%`);
        console.log('');

        // 性能分析
        console.log('📊 性能分析:');
        this.results.forEach(result => {
            if (result.passed && result.executionTime) {
                const avg = result.executionTime.avg;
                let rating = '❌ 差';

                if (avg < 10) rating = '✅ 优秀';
                else if (avg < 50) rating = '✅ 良好';
                else if (avg < 100) rating = '⚠️  一般';
                else if (avg < 500) rating = '⚠️  较慢';

                console.log(`   ${result.name}: ${avg.toFixed(2)}ms ${rating}`);
            }
        });

        console.log('\n🏁 性能测试完成');
    }

    /**
     * 内存泄漏检测
     */
    async detectMemoryLeaks() {
        console.log('🔍 开始内存泄漏检测...');

        const snapshots = [];
        const iterations = 10;

        for (let i = 0; i < iterations; i++) {
            // 执行一些操作
            if (window.CountdownApp) {
                const app = window.CountdownApp;

                // 添加和删除事件
                for (let j = 0; j < 10; j++) {
                    const eventData = {
                        title: `内存测试事件 ${i}-${j}`,
                        date: '2025-12-31',
                        category: 'personal',
                        description: '内存泄漏测试'
                    };

                    const newEvent = await app.handleAddEvent(eventData);
                    window.uiManager.state.deleteEventId = newEvent.id;
                    await app.handleDeleteEvent();
                }
            }

            // 等待垃圾回收
            await new Promise(resolve => setTimeout(resolve, 100));

            const memory = this.measureMemory();
            if (memory) {
                snapshots.push(memory.used);
            }
        }

        if (snapshots.length > 0) {
            const startMemory = snapshots[0];
            const endMemory = snapshots[snapshots.length - 1];
            const growth = endMemory - startMemory;
            const growthPercent = (growth / startMemory) * 100;

            console.log(`初始内存: ${(startMemory / 1024 / 1024).toFixed(2)}MB`);
            console.log(`最终内存: ${(endMemory / 1024 / 1024).toFixed(2)}MB`);
            console.log(`内存增长: ${(growth / 1024 / 1024).toFixed(2)}MB (${growthPercent.toFixed(2)}%)`);

            if (growthPercent > 50) {
                console.log('⚠️  检测到可能的内存泄漏');
            } else {
                console.log('✅ 内存使用正常');
            }
        }
    }
}

// 创建性能测试实例
const perfTester = new PerformanceTester();

// 等待应用加载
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

// 性能测试套件

// 1. DOM操作性能测试
perfTester.addTest('DOM操作 - 事件列表渲染', async () => {
    const ui = window.uiManager;
    const events = window.CountdownApp.state.events;

    // 渲染事件列表
    ui.displayEvents(events, 'all');
}, {
    iterations: 50,
    maxMemory: 5 * 1024 * 1024 // 5MB
});

// 2. 倒计时计算性能测试
perfTester.addTest('倒计时计算 - 批量计算', async () => {
    const calculator = window.countdownCalculator;
    const events = window.CountdownApp.state.events;

    // 批量计算倒计时
    events.forEach(event => {
        calculator.calculate(event.date);
        calculator.formatCountdown(calculator.calculate(event.date));
    });
}, {
    iterations: 100,
    maxMemory: 2 * 1024 * 1024 // 2MB
});

// 3. 存储操作性能测试
perfTester.addTest('存储操作 - CRUD操作', async () => {
    const storage = window.storageManager;
    const app = window.CountdownApp;

    // 添加事件
    const eventData = {
        title: '性能测试事件',
        date: '2025-12-31',
        category: 'personal',
        description: '性能测试'
    };

    const newEvent = storage.addEvent(eventData);

    // 更新事件
    storage.updateEvent(newEvent.id, {
        ...eventData,
        title: '更新后的性能测试事件'
    });

    // 获取事件
    storage.getEventById(newEvent.id);

    // 删除事件
    storage.deleteEvent(newEvent.id);
}, {
    iterations: 200,
    maxMemory: 1 * 1024 * 1024 // 1MB
});

// 4. 表单验证性能测试
perfTester.addTest('表单验证 - 数据处理', async () => {
    const ui = window.uiManager;

    // 测试数据
    const testData = [
        {
            title: '性能测试事件1',
            date: '2025-12-31',
            category: 'personal',
            description: '性能测试描述1'
        },
        {
            title: '性能测试事件2',
            date: '2025-12-31',
            category: 'work',
            description: '性能测试描述2'
        }
    ];

    // 批量验证
    testData.forEach(data => {
        ui.validateFormData(data);
        ui.getFormData();
    });
}, {
    iterations: 500,
    maxMemory: 512 * 1024 // 512KB
});

// 5. UI交互性能测试
perfTester.addTest('UI交互 - 模态框操作', async () => {
    const ui = window.uiManager;

    // 打开和关闭模态框
    ui.openAddModal();
    ui.closeModal();
    ui.openDeleteModal('test-id');
    ui.closeModal('delete');
}, {
    iterations: 100,
    maxMemory: 1 * 1024 * 1024 // 1MB
});

// 6. 筛选功能性能测试
perfTester.addTest('筛选功能 - 分类筛选', async () => {
    const app = window.CountdownApp;
    const categories = ['all', 'birthday', 'anniversary', 'holiday', 'work', 'personal'];

    // 测试各种筛选
    categories.forEach(category => {
        app.handleFilterChange(category);
    });
}, {
    iterations: 100,
    maxMemory: 1 * 1024 * 1024 // 1MB
});

// 7. 搜索性能测试
perfTester.addTest('搜索功能 - 事件搜索', async () => {
    const app = window.CountdownApp;

    // 测试搜索
    const searchTerms = ['生日', '纪念', '工作', '测试'];
    searchTerms.forEach(term => {
        app.searchEvents(term);
    });
}, {
    iterations: 50,
    maxMemory: 512 * 1024 // 512KB
});

// 8. 数据导出导入性能测试
perfTester.addTest('数据操作 - 导出导入', async () => {
    const app = window.CountdownApp;

    // 导出数据
    const exportedData = app.exportData();

    // 导入数据（如果导出了数据）
    if (exportedData) {
        // 先保存当前状态
        const originalEvents = [...app.state.events];

        // 重置应用
        app.reset();

        // 导入数据
        app.importData(exportedData);

        // 恢复原始状态
        app.state.events = originalEvents;
    }
}, {
    iterations: 20,
    maxMemory: 2 * 1024 * 1024 // 2MB
});

// 导出到全局作用域
if (typeof window !== 'undefined') {
    window.PerformanceTester = PerformanceTester;
    window.perfTester = perfTester;

    // 页面加载完成后运行性能测试
    document.addEventListener('DOMContentLoaded', () => {
        waitForApp().then(() => {
            console.log('应用初始化完成，准备运行性能测试...');

            setTimeout(() => {
                perfTester.runAllTests().then(() => {
                    // 运行内存泄漏检测
                    perfTester.detectMemoryLeaks().then(() => {
                        console.log('性能测试套件执行完成');
                    });
                });
            }, 2000);
        });
    });
}

// Node.js导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceTester;
}