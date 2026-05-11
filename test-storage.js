/**
 * Storage Module Test Runner
 * 用于验证 storage.js 模块功能的Node.js测试脚本
 */

// 模拟浏览器环境
class MockLocalStorage {
    constructor() {
        this.store = {};
    }

    getItem(key) {
        return this.store[key] || null;
    }

    setItem(key, value) {
        this.store[key] = value;
    }

    removeItem(key) {
        delete this.store[key];
    }

    clear() {
        this.store = {};
    }
}

// 设置全局变量
global.localStorage = new MockLocalStorage();
global.window = { localStorage: global.localStorage };

// 导入StorageManager
const StorageManager = require('./js/storage.js');

class StorageTester {
    constructor() {
        this.manager = new StorageManager();
        this.testCount = 0;
        this.passCount = 0;
        this.failCount = 0;
    }

    log(message, type = 'info') {
        const timestamp = new Date().toISOString();
        const icon = type === 'pass' ? '✓' : type === 'fail' ? '✗' : 'ℹ';
        const color = type === 'pass' ? '\x1b[32m' : type === 'fail' ? '\x1b[31m' : '\x1b[36m';
        console.log(`${color}${icon} [${timestamp}] ${message}\x1b[0m`);
    }

    test(description, testFn) {
        this.testCount++;
        try {
            testFn();
            this.passCount++;
            this.log(`Test ${this.testCount}: ${description}`, 'pass');
        } catch (error) {
            this.failCount++;
            this.log(`Test ${this.testCount}: ${description} - FAILED: ${error.message}`, 'fail');
        }
    }

    runTests() {
        console.log('\n=== 开始存储模块测试 ===\n');

        // 清理之前的测试数据
        global.localStorage.clear();

        // 测试数据
        const testEvent = {
            title: '测试生日',
            description: '这是一个测试生日事件',
            date: '2024-12-25',
            category: 'birthday'
        };

        const testEvent2 = {
            title: '工作截止日期',
            description: '项目交付',
            date: '2024-11-30',
            category: 'work'
        };

        // 1. 基本功能测试
        this.test('ID生成功能', () => {
            const id1 = this.manager.generateId();
            const id2 = this.manager.generateId();
            if (!id1 || !id2 || id1 === id2) {
                throw new Error('ID生成功能异常');
            }
        });

        this.test('初始数据加载', () => {
            const events = this.manager.getAllEvents();
            if (!Array.isArray(events)) {
                throw new Error('初始数据加载失败，返回的不是数组');
            }
        });

        // 2. CRUD操作测试
        this.test('添加事件', () => {
            const newEvent = this.manager.addEvent(testEvent);
            if (!newEvent || !newEvent.id || newEvent.title !== testEvent.title) {
                throw new Error('添加事件失败');
            }
        });

        this.test('获取单个事件', () => {
            const events = this.manager.getAllEvents();
            const lastEvent = events[0];
            const foundEvent = this.manager.getEventById(lastEvent.id);
            if (!foundEvent || foundEvent.id !== lastEvent.id) {
                throw new Error('获取单个事件失败');
            }
        });

        this.test('更新事件', () => {
            const events = this.manager.getAllEvents();
            const eventToUpdate = events[0];
            const updatedData = {
                title: '更新后的标题',
                date: '2025-01-01',
                category: 'personal',
                description: '更新后的描述'
            };
            const result = this.manager.updateEvent(eventToUpdate.id, updatedData);
            if (!result || result.title !== updatedData.title) {
                throw new Error('更新事件失败');
            }
        });

        this.test('删除事件', () => {
            const events = this.manager.getAllEvents();
            const eventToDelete = events[0];
            const deleteResult = this.manager.deleteEvent(eventToDelete.id);
            if (!deleteResult) {
                throw new Error('删除事件失败');
            }
            const deletedEvent = this.manager.getEventById(eventToDelete.id);
            if (deletedEvent) {
                throw new Error('事件删除后仍然存在');
            }
        });

        // 3. 筛选和搜索测试
        this.test('添加更多测试数据', () => {
            this.manager.addEvent(testEvent2);
            this.manager.addEvent({
                title: '假期开始',
                description: '年假开始',
                date: '2024-12-20',
                category: 'holiday'
            });
        });

        this.test('按分类筛选', () => {
            const birthdayEvents = this.manager.getEventsByCategory('birthday');
            const workEvents = this.manager.getEventsByCategory('work');
            if (!Array.isArray(birthdayEvents) || !Array.isArray(workEvents)) {
                throw new Error('按分类筛选失败');
            }
        });

        this.test('搜索功能', () => {
            const searchResults = this.manager.searchEvents('生日');
            if (!Array.isArray(searchResults)) {
                throw new Error('搜索功能失败');
            }
        });

        this.test('获取即将到期的事件', () => {
            const upcoming = this.manager.getUpcomingEvents(5);
            if (!Array.isArray(upcoming)) {
                throw new Error('获取即将到期事件失败');
            }
        });

        // 4. 数据持久化测试
        this.test('数据持久化', () => {
            // 添加一个测试事件
            const persistentEvent = this.manager.addEvent({
                title: '持久化测试事件',
                description: '测试数据持久化',
                date: '2024-12-31',
                category: 'personal'
            });

            // 检查localStorage
            const stored = global.localStorage.getItem('countdown_events');
            if (!stored) {
                throw new Error('数据未保存到localStorage');
            }

            const storedEvents = JSON.parse(stored);
            const foundStored = storedEvents.find(e => e.id === persistentEvent.id);
            if (!foundStored) {
                throw new Error('事件未正确保存到localStorage');
            }
        });

        // 5. 错误处理测试
        this.test('数据验证 - 空数据', () => {
            try {
                this.manager.validateEventData(null);
                throw new Error('应该抛出错误但没有抛出');
            } catch (error) {
                if (!error.message.includes('事件数据不能为空')) {
                    throw new Error(`错误的错误消息: ${error.message}`);
                }
            }
        });

        this.test('数据验证 - 空标题', () => {
            try {
                this.manager.validateEventData({ title: '', date: '2024-12-25', category: 'birthday' });
                throw new Error('应该抛出错误但没有抛出');
            } catch (error) {
                if (!error.message.includes('事件标题不能为空')) {
                    throw new Error(`错误的错误消息: ${error.message}`);
                }
            }
        });

        this.test('数据验证 - 无效分类', () => {
            try {
                this.manager.validateEventData({ title: '测试', date: '2024-12-25', category: 'invalid' });
                throw new Error('应该抛出错误但没有抛出');
            } catch (error) {
                if (!error.message.includes('无效的事件分类')) {
                    throw new Error(`错误的错误消息: ${error.message}`);
                }
            }
        });

        this.test('更新不存在的事件', () => {
            const result = this.manager.updateEvent('non-existent-id', testEvent);
            if (result !== null) {
                throw new Error('更新不存在的事件应该返回null');
            }
        });

        this.test('删除不存在的事件', () => {
            const result = this.manager.deleteEvent('non-existent-id');
            if (result !== false) {
                throw new Error('删除不存在的事件应该返回false');
            }
        });

        // 6. 存储统计测试
        this.test('获取存储统计', () => {
            const stats = this.manager.getStorageStats();
            if (!stats || typeof stats.totalEvents !== 'number' || !stats.categoryStats) {
                throw new Error('获取存储统计失败');
            }
        });

        // 7. 导入导出测试
        this.test('导出事件数据', () => {
            const exported = this.manager.exportEvents();
            if (!exported || typeof exported !== 'string') {
                throw new Error('导出事件数据失败');
            }
            const parsed = JSON.parse(exported);
            if (!Array.isArray(parsed)) {
                throw new Error('导出的数据格式不正确');
            }
        });

        // 8. 清理过期事件测试
        this.test('清理过期事件', () => {
            // 添加一个过期的事件
            const pastEvent = {
                id: this.manager.generateId(),
                title: '过期事件',
                date: '2020-01-01',
                category: 'personal',
                createdAt: new Date().toISOString()
            };
            const events = this.manager.getAllEvents();
            events.push(pastEvent);
            this.manager.setAllEvents(events);

            // 清理过期事件
            const cleanedCount = this.manager.cleanupExpiredEvents(30);
            if (typeof cleanedCount !== 'number') {
                throw new Error('清理过期事件失败');
            }
        });

        console.log(`\n=== 测试完成 ===`);
        console.log(`总测试数: ${this.testCount}`);
        console.log(`通过: ${this.passCount}`);
        console.log(`失败: ${this.failCount}`);
        console.log(`通过率: ${((this.passCount / this.testCount) * 100).toFixed(1)}%`);

        if (this.failCount === 0) {
            console.log('\x1b[32m所有测试通过！\x1b[0m');
            return true;
        } else {
            console.log('\x1b[31m部分测试失败，请检查代码。\x1b[0m');
            return false;
        }
    }
}

// 运行测试
if (require.main === module) {
    const tester = new StorageTester();
    const success = tester.runTests();
    process.exit(success ? 0 : 1);
}

module.exports = StorageTester;