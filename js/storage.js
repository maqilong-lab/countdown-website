/**
 * 存储管理模块
 * 负责处理本地存储的事件数据CRUD操作
 */

/**
 * 存储管理器类
 * 封装了所有与localStorage相关的操作
 */
class StorageManager {
    /**
     * 构造函数
     * @param {string} storageKey - localStorage中使用的键名
     */
    constructor(storageKey = 'countdown_events') {
        this.storageKey = storageKey;
        this.defaultEvents = [
            {
                id: this.generateId(),
                title: '示例：新年',
                date: '2025-01-01',
                category: 'holiday',
                description: '新的一年，新的开始！',
                createdAt: new Date().toISOString()
            },
            {
                id: this.generateId(),
                title: '示例：生日',
                date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 15).toISOString().split('T')[0],
                category: 'birthday',
                description: '朋友的生日',
                createdAt: new Date().toISOString()
            }
        ];
    }

    /**
     * 生成唯一ID
     * @returns {string} 生成的唯一标识符
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * 获取所有事件
     * @returns {Array} 事件数组
     */
    getAllEvents() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (!stored) {
                // 如果没有存储数据，初始化默认数据
                this.setAllEvents(this.defaultEvents);
                return this.defaultEvents;
            }
            return JSON.parse(stored);
        } catch (error) {
            console.error('获取事件数据失败:', error);
            // 如果解析失败，返回默认数据
            this.setAllEvents(this.defaultEvents);
            return this.defaultEvents;
        }
    }

    /**
     * 设置所有事件
     * @param {Array} events - 事件数组
     */
    setAllEvents(events) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(events));
        } catch (error) {
            console.error('保存事件数据失败:', error);
            throw new Error('保存数据失败，请检查浏览器存储空间');
        }
    }

    /**
     * 添加新事件
     * @param {Object} eventData - 事件数据
     * @returns {Object} 添加后的事件对象（包含ID）
     */
    addEvent(eventData) {
        const events = this.getAllEvents();

        // 验证事件数据
        this.validateEventData(eventData);

        // 创建新事件对象
        const newEvent = {
            id: this.generateId(),
            title: eventData.title.trim(),
            date: eventData.date,
            category: eventData.category,
            description: eventData.description ? eventData.description.trim() : '',
            createdAt: new Date().toISOString()
        };

        // 添加到数组开头（最新的在前面）
        events.unshift(newEvent);

        // 保存到存储
        this.setAllEvents(events);

        console.log('事件添加成功:', newEvent);
        return newEvent;
    }

    /**
     * 更新事件
     * @param {string} eventId - 事件ID
     * @param {Object} eventData - 更新的事件数据
     * @returns {Object|null} 更新后的事件对象，如果未找到则返回null
     */
    updateEvent(eventId, eventData) {
        const events = this.getAllEvents();
        const eventIndex = events.findIndex(event => event.id === eventId);

        if (eventIndex === -1) {
            console.warn('未找到要更新的事件:', eventId);
            return null;
        }

        // 验证事件数据
        this.validateEventData(eventData);

        // 更新事件数据
        const updatedEvent = {
            ...events[eventIndex],
            title: eventData.title.trim(),
            date: eventData.date,
            category: eventData.category,
            description: eventData.description ? eventData.description.trim() : '',
            updatedAt: new Date().toISOString()
        };

        events[eventIndex] = updatedEvent;

        // 保存到存储
        this.setAllEvents(events);

        console.log('事件更新成功:', updatedEvent);
        return updatedEvent;
    }

    /**
     * 删除事件
     * @param {string} eventId - 事件ID
     * @returns {boolean} 是否成功删除
     */
    deleteEvent(eventId) {
        const events = this.getAllEvents();
        const initialLength = events.length;

        // 过滤掉指定ID的事件
        const filteredEvents = events.filter(event => event.id !== eventId);

        // 检查是否有事件被删除
        if (filteredEvents.length === initialLength) {
            console.warn('未找到要删除的事件:', eventId);
            return false;
        }

        // 保存更新后的事件列表
        this.setAllEvents(filteredEvents);

        console.log('事件删除成功:', eventId);
        return true;
    }

    /**
     * 根据ID获取单个事件
     * @param {string} eventId - 事件ID
     * @returns {Object|null} 事件对象，如果未找到则返回null
     */
    getEventById(eventId) {
        const events = this.getAllEvents();
        return events.find(event => event.id === eventId) || null;
    }

    /**
     * 根据分类过滤事件
     * @param {string} category - 分类名称
     * @returns {Array} 过滤后的事件数组
     */
    getEventsByCategory(category) {
        const events = this.getAllEvents();

        if (category === 'all' || !category) {
            return events;
        }

        return events.filter(event => event.category === category);
    }

    /**
     * 搜索事件
     * @param {string} searchTerm - 搜索关键词
     * @returns {Array} 匹配的事件数组
     */
    searchEvents(searchTerm) {
        const events = this.getAllEvents();
        const term = searchTerm.toLowerCase().trim();

        if (!term) {
            return events;
        }

        return events.filter(event => {
            return (
                event.title.toLowerCase().includes(term) ||
                event.description.toLowerCase().includes(term) ||
                event.category.toLowerCase().includes(term)
            );
        });
    }

    /**
     * 获取即将到期的前N个事件
     * @param {number} limit - 限制数量，默认为5
     * @returns {Array} 即将到期的事件数组
     */
    getUpcomingEvents(limit = 5) {
        const events = this.getAllEvents();
        const now = new Date();

        // 过滤出未来的事件并按日期排序
        return events
            .filter(event => new Date(event.date) >= now)
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, limit);
    }

    /**
     * 清理过期的事件
     * @param {number} daysThreshold - 过期天数阈值，默认为30天
     * @returns {number} 清理的事件数量
     */
    cleanupExpiredEvents(daysThreshold = 30) {
        const events = this.getAllEvents();
        const thresholdDate = new Date();
        thresholdDate.setDate(thresholdDate.getDate() - daysThreshold);

        const validEvents = events.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate >= thresholdDate;
        });

        const cleanedCount = events.length - validEvents.length;

        if (cleanedCount > 0) {
            this.setAllEvents(validEvents);
            console.log(`清理了 ${cleanedCount} 个过期事件`);
        }

        return cleanedCount;
    }

    /**
     * 验证事件数据
     * @param {Object} eventData - 事件数据
     * @throws {Error} 如果数据验证失败则抛出错误
     */
    validateEventData(eventData) {
        if (!eventData) {
            throw new Error('事件数据不能为空');
        }

        if (!eventData.title || eventData.title.trim().length === 0) {
            throw new Error('事件标题不能为空');
        }

        if (eventData.title.trim().length > 50) {
            throw new Error('事件标题不能超过50个字符');
        }

        if (!eventData.date) {
            throw new Error('事件日期不能为空');
        }

        // 验证日期格式
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(eventData.date)) {
            throw new Error('日期格式不正确，应为 YYYY-MM-DD');
        }

        // 验证是否为有效日期
        const eventDate = new Date(eventData.date);
        if (isNaN(eventDate.getTime())) {
            throw new Error('无效的日期');
        }

        if (!eventData.category) {
            throw new Error('事件分类不能为空');
        }

        // 验证分类是否在允许的范围内
        const validCategories = ['birthday', 'anniversary', 'holiday', 'work', 'personal'];
        if (!validCategories.includes(eventData.category)) {
            throw new Error(`无效的事件分类。允许的分类：${validCategories.join(', ')}`);
        }

        if (eventData.description && eventData.description.length > 200) {
            throw new Error('事件描述不能超过200个字符');
        }
    }

    /**
     * 导出事件数据
     * @returns {string} JSON格式的事件数据
     */
    exportEvents() {
        const events = this.getAllEvents();
        return JSON.stringify(events, null, 2);
    }

    /**
     * 导入事件数据
     * @param {string} jsonData - JSON格式的事件数据
     * @returns {number} 导入的事件数量
     */
    importEvents(jsonData) {
        try {
            const importedEvents = JSON.parse(jsonData);

            if (!Array.isArray(importedEvents)) {
                throw new Error('导入的数据格式不正确，应为事件数组');
            }

            // 验证每个事件的数据
            importedEvents.forEach((event, index) => {
                try {
                    this.validateEventData({
                        title: event.title,
                        date: event.date,
                        category: event.category,
                        description: event.description || ''
                    });
                } catch (error) {
                    throw new Error(`第 ${index + 1} 个事件验证失败: ${error.message}`);
                }
            });

            // 为导入的事件生成新的ID
            const processedEvents = importedEvents.map(event => ({
                ...event,
                id: this.generateId(),
                importedAt: new Date().toISOString()
            }));

            // 合并现有事件和导入的事件
            const existingEvents = this.getAllEvents();
            const allEvents = [...existingEvents, ...processedEvents];

            this.setAllEvents(allEvents);

            console.log(`成功导入 ${processedEvents.length} 个事件`);
            return processedEvents.length;

        } catch (error) {
            console.error('导入事件数据失败:', error);
            throw new Error(`导入失败: ${error.message}`);
        }
    }

    /**
     * 清空所有事件
     * @returns {boolean} 是否成功清空
     */
    clearAllEvents() {
        try {
            localStorage.removeItem(this.storageKey);
            console.log('所有事件已清空');
            return true;
        } catch (error) {
            console.error('清空事件失败:', error);
            return false;
        }
    }

    /**
     * 获取存储统计信息
     * @returns {Object} 存储统计信息
     */
    getStorageStats() {
        try {
            const events = this.getAllEvents();
            const storageSize = new Blob([JSON.stringify(events)]).size;

            // 按分类统计
            const categoryStats = events.reduce((acc, event) => {
                acc[event.category] = (acc[event.category] || 0) + 1;
                return acc;
            }, {});

            return {
                totalEvents: events.length,
                storageSize: storageSize,
                categoryStats: categoryStats,
                oldestEvent: events.length > 0 ? events[events.length - 1] : null,
                newestEvent: events.length > 0 ? events[0] : null
            };
        } catch (error) {
            console.error('获取存储统计失败:', error);
            return {
                totalEvents: 0,
                storageSize: 0,
                categoryStats: {},
                oldestEvent: null,
                newestEvent: null
            };
        }
    }
}

// 创建并导出存储管理器实例
const storageManager = new StorageManager();

// 导出到全局作用域，供其他模块使用
if (typeof window !== 'undefined') {
    window.storageManager = storageManager;
}

// 如果是Node.js环境，使用module.exports
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}