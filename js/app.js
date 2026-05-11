/**
 * 主应用程序模块
 * 整合所有模块并协调应用程序逻辑
 */

/**
 * 倒数日主应用程序类
 * 负责整合所有模块并管理应用程序状态
 */
class CountdownApp {
    /**
     * 构造函数
     */
    constructor() {
        // 应用程序状态
        this.state = {
            events: [],
            currentFilter: 'all',
            isInitialized: false,
            lastUpdate: null
        };

        // 模块引用
        this.modules = {
            storage: null,
            countdown: null,
            ui: null
        };

        // 绑定事件处理函数
        this.handleAddEvent = this.handleAddEvent.bind(this);
        this.handleEditEvent = this.handleEditEvent.bind(this);
        this.handleDeleteEvent = this.handleDeleteEvent.bind(this);
        this.handleFilterChange = this.handleFilterChange.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleModalClose = this.handleModalClose.bind(this);
    }

    /**
     * 初始化应用程序
     */
    init() {
        try {
            console.log('🚀 开始初始化倒数日应用...');

            // 检查必需的模块
            this.validateDependencies();

            // 初始化模块
            this.initializeModules();

            // 加载数据
            this.loadEvents();

            // 绑定事件
            this.bindEvents();

            // 更新显示
            this.updateDisplay();

            // 设置定时更新
            this.setupAutoUpdate();

            this.state.isInitialized = true;
            this.state.lastUpdate = new Date();

            console.log('✅ 倒数日应用初始化完成');
            this.modules.ui.showToast('应用初始化完成！', 'success');

        } catch (error) {
            console.error('❌ 应用初始化失败:', error);
            this.modules.ui.showToast(`初始化失败: ${error.message}`, 'error');
        }
    }

    /**
     * 验证依赖模块
     */
    validateDependencies() {
        const requiredModules = ['storageManager', 'countdownCalculator', 'uiManager'];

        requiredModules.forEach(moduleName => {
            if (!window[moduleName]) {
                throw new Error(`必需的模块 ${moduleName} 未找到`);
            }
        });

        console.log('✅ 所有依赖模块验证通过');
    }

    /**
     * 初始化模块
     */
    initializeModules() {
        // 设置模块引用
        this.modules.storage = window.storageManager;
        this.modules.countdown = window.countdownCalculator;
        this.modules.ui = window.uiManager;

        console.log('✅ 模块初始化完成');
    }

    /**
     * 加载事件数据
     */
    loadEvents() {
        try {
            this.state.events = this.modules.storage.getAllEvents();
            console.log(`✅ 加载了 ${this.state.events.length} 个事件`);

            // 清理过期事件（可选，每周清理一次）
            this.cleanupExpiredEvents();

        } catch (error) {
            console.error('❌ 加载事件数据失败:', error);
            this.modules.ui.showToast('加载数据失败', 'error');
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 添加事件按钮
        this.bindButtonEvent('addEventBtn', 'click', this.openAddModal);
        this.bindButtonEvent('addEventEmptyBtn', 'click', this.openAddModal);

        // 模态框按钮
        this.bindButtonEvent('modalCloseBtn', 'click', this.handleModalClose);
        this.bindButtonEvent('cancelBtn', 'click', this.handleModalClose);
        this.bindButtonEvent('saveBtn', 'click', this.handleFormSubmit);
        this.bindButtonEvent('deleteConfirmBtn', 'click', this.handleDeleteEvent);

        // 表单提交
        const eventForm = document.getElementById('eventForm');
        if (eventForm) {
            eventForm.addEventListener('submit', this.handleFormSubmit);
        }

        // 分类筛选按钮
        this.bindFilterButtons();

        console.log('✅ 事件监听器绑定完成');
    }

    /**
     * 绑定按钮事件
     */
    bindButtonEvent(elementId, eventType, handler) {
        const element = document.getElementById(elementId);
        if (element) {
            element.addEventListener(eventType, handler.bind(this));
        } else {
            console.warn(`元素 ${elementId} 未找到，跳过事件绑定`);
        }
    }

    /**
     * 绑定筛选按钮事件
     */
    bindFilterButtons() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = btn.dataset.category;
                this.handleFilterChange(category);
            });
        });
    }

    /**
     * 打开添加事件模态框
     */
    openAddModal() {
        this.modules.ui.openAddModal();
    }

    /**
     * 处理筛选变更
     * @param {string} category - 新的筛选分类
     */
    handleFilterChange(category) {
        if (this.state.currentFilter === category) {
            return; // 避免不必要的更新
        }

        this.state.currentFilter = category;
        this.modules.ui.updateFilterButtons(category);
        this.updateDisplay();

        console.log(`筛选变更: ${category}`);
    }

    /**
     * 处理表单提交
     * @param {Event} e - 表单提交事件
     */
    async handleFormSubmit(e) {
        e.preventDefault();

        try {
            // 获取表单数据
            const formData = this.modules.ui.getFormData();

            // 验证表单数据
            this.validateFormData(formData);

            // 处理添加或更新事件
            if (this.modules.ui.state.editingEventId) {
                await this.handleEditEvent(this.modules.ui.state.editingEventId, formData);
            } else {
                await this.handleAddEvent(formData);
            }

            // 关闭模态框
            this.modules.ui.closeModal('event');

        } catch (error) {
            console.error('表单提交失败:', error);
            this.modules.ui.showToast(error.message, 'error');
        }
    }

    /**
     * 处理添加事件
     * @param {Object} eventData - 事件数据
     */
    async handleAddEvent(eventData) {
        try {
            console.log('添加新事件:', eventData);

            // 显示加载状态
            this.modules.ui.showLoading(this.modules.ui.elements.saveBtn);

            // 添加事件到存储
            const newEvent = this.modules.storage.addEvent(eventData);

            // 更新本地状态
            this.state.events.unshift(newEvent);

            // 更新显示
            this.updateDisplay();

            console.log('✅ 事件添加成功:', newEvent);
            this.modules.ui.showToast('事件添加成功！', 'success');

            return newEvent;

        } catch (error) {
            console.error('❌ 添加事件失败:', error);
            throw new Error(`添加事件失败: ${error.message}`);
        } finally {
            // 隐藏加载状态
            this.modules.ui.hideLoading(this.modules.ui.elements.saveBtn);
        }
    }

    /**
     * 处理编辑事件
     * @param {string} eventId - 事件ID
     * @param {Object} eventData - 更新的事件数据
     */
    async handleEditEvent(eventId, eventData) {
        try {
            console.log('编辑事件:', eventId, eventData);

            // 显示加载状态
            this.modules.ui.showLoading(this.modules.ui.elements.saveBtn);

            // 更新存储中的事件
            const updatedEvent = this.modules.storage.updateEvent(eventId, eventData);

            if (!updatedEvent) {
                throw new Error('事件更新失败，可能事件不存在');
            }

            // 更新本地状态
            const eventIndex = this.state.events.findIndex(event => event.id === eventId);
            if (eventIndex !== -1) {
                this.state.events[eventIndex] = updatedEvent;
            }

            // 更新显示
            this.updateDisplay();

            console.log('✅ 事件更新成功:', updatedEvent);
            this.modules.ui.showToast('事件更新成功！', 'success');

            return updatedEvent;

        } catch (error) {
            console.error('❌ 更新事件失败:', error);
            throw new Error(`更新事件失败: ${error.message}`);
        } finally {
            // 隐藏加载状态
            this.modules.ui.hideLoading(this.modules.ui.elements.saveBtn);
        }
    }

    /**
     * 处理删除事件
     */
    async handleDeleteEvent() {
        const eventId = this.modules.ui.state.deleteEventId;
        if (!eventId) {
            console.warn('没有指定要删除的事件');
            return;
        }

        try {
            console.log('删除事件:', eventId);

            // 显示加载状态
            this.modules.ui.showLoading(this.modules.ui.elements.deleteConfirmBtn);

            // 从存储中删除事件
            const success = this.modules.storage.deleteEvent(eventId);

            if (!success) {
                throw new Error('删除失败，可能事件不存在');
            }

            // 更新本地状态
            this.state.events = this.state.events.filter(event => event.id !== eventId);

            // 更新显示
            this.updateDisplay();

            // 关闭模态框
            this.modules.ui.closeModal('delete');

            console.log('✅ 事件删除成功:', eventId);
            this.modules.ui.showToast('事件删除成功！', 'success');

        } catch (error) {
            console.error('❌ 删除事件失败:', error);
            this.modules.ui.showToast(`删除失败: ${error.message}`, 'error');
        } finally {
            // 隐藏加载状态
            this.modules.ui.hideLoading(this.modules.ui.elements.deleteConfirmBtn);
        }
    }

    /**
     * 处理模态框关闭
     */
    handleModalClose() {
        this.modules.ui.closeModal();
    }

    /**
     * 验证表单数据
     * @param {Object} formData - 表单数据
     */
    validateFormData(formData) {
        // 这里调用存储管理器的验证方法
        this.modules.storage.validateEventData(formData);
    }

    /**
     * 更新显示
     */
    updateDisplay() {
        try {
            // 更新事件列表显示
            this.modules.ui.displayEvents(this.state.events, this.state.currentFilter);

            // 更新最后更新时间
            this.state.lastUpdate = new Date();

            console.log('✅ 显示更新完成');

        } catch (error) {
            console.error('❌ 更新显示失败:', error);
        }
    }

    /**
     * 清理过期事件
     */
    cleanupExpiredEvents() {
        try {
            // 检查是否需要清理（每周清理一次）
            const lastCleanup = localStorage.getItem('last_cleanup');
            const now = new Date().getTime();

            if (!lastCleanup || (now - parseInt(lastCleanup)) > 7 * 24 * 60 * 60 * 1000) {
                console.log('执行定期清理...');
                const cleanedCount = this.modules.storage.cleanupExpiredEvents(30);

                if (cleanedCount > 0) {
                    console.log(`清理了 ${cleanedCount} 个过期事件`);
                    // 重新加载事件列表
                    this.loadEvents();
                }

                // 记录清理时间
                localStorage.setItem('last_cleanup', now.toString());
            }

        } catch (error) {
            console.error('清理过期事件失败:', error);
        }
    }

    /**
     * 设置自动更新
     * 每分钟更新一次倒计时显示
     */
    setupAutoUpdate() {
        setInterval(() => {
            if (this.state.isInitialized && this.state.events.length > 0) {
                // 只更新显示，不重新加载数据
                this.updateDisplay();
            }
        }, 60000); // 每分钟更新一次

        console.log('✅ 自动更新已设置');
    }

    /**
     * 搜索事件
     * @param {string} searchTerm - 搜索关键词
     */
    searchEvents(searchTerm) {
        try {
            const searchResults = this.modules.storage.searchEvents(searchTerm);
            this.modules.ui.displayEvents(searchResults, 'all');

            console.log(`搜索 '${searchTerm}' 找到 ${searchResults.length} 个结果`);

        } catch (error) {
            console.error('搜索事件失败:', error);
            this.modules.ui.showToast('搜索失败', 'error');
        }
    }

    /**
     * 导出数据
     * @returns {string} JSON格式的数据
     */
    exportData() {
        try {
            const exportData = this.modules.storage.exportEvents();
            console.log('数据导出成功');
            return exportData;

        } catch (error) {
            console.error('导出数据失败:', error);
            this.modules.ui.showToast('导出失败', 'error');
            return null;
        }
    }

    /**
     * 导入数据
     * @param {string} jsonData - JSON格式的数据
     */
    importData(jsonData) {
        try {
            const importedCount = this.modules.storage.importEvents(jsonData);

            // 重新加载事件列表
            this.loadEvents();
            this.updateDisplay();

            console.log(`成功导入 ${importedCount} 个事件`);
            this.modules.ui.showToast(`成功导入 ${importedCount} 个事件`, 'success');

            return importedCount;

        } catch (error) {
            console.error('导入数据失败:', error);
            this.modules.ui.showToast(`导入失败: ${error.message}`, 'error');
            return 0;
        }
    }

    /**
     * 获取应用程序统计信息
     * @returns {Object} 统计信息
     */
    getStats() {
        try {
            const storageStats = this.modules.storage.getStorageStats();

            return {
                ...storageStats,
                currentFilter: this.state.currentFilter,
                isInitialized: this.state.isInitialized,
                lastUpdate: this.state.lastUpdate,
                filteredCount: this.state.currentFilter === 'all' ?
                    storageStats.totalEvents :
                    this.state.events.filter(event => event.category === this.state.currentFilter).length
            };

        } catch (error) {
            console.error('获取统计信息失败:', error);
            return {
                totalEvents: 0,
                currentFilter: 'all',
                isInitialized: false,
                lastUpdate: null,
                filteredCount: 0
            };
        }
    }

    /**
     * 重置应用程序
     */
    reset() {
        try {
            console.log('重置应用程序...');

            // 清空所有事件
            this.modules.storage.clearAllEvents();

            // 重置状态
            this.state.events = [];
            this.state.currentFilter = 'all';
            this.state.lastUpdate = new Date();

            // 重新加载数据（会创建默认事件）
            this.loadEvents();
            this.updateDisplay();

            console.log('✅ 应用程序重置完成');
            this.modules.ui.showToast('应用程序已重置', 'info');

        } catch (error) {
            console.error('重置应用程序失败:', error);
            this.modules.ui.showToast('重置失败', 'error');
        }
    }

    /**
     * 销毁应用程序
     */
    destroy() {
        try {
            console.log('销毁应用程序...');

            // 销毁UI管理器
            if (this.modules.ui && typeof this.modules.ui.destroy === 'function') {
                this.modules.ui.destroy();
            }

            // 重置状态
            this.state = {
                events: [],
                currentFilter: 'all',
                isInitialized: false,
                lastUpdate: null
            };

            console.log('✅ 应用程序销毁完成');

        } catch (error) {
            console.error('销毁应用程序失败:', error);
        }
    }
}

// 创建应用程序实例
const countdownApp = new CountdownApp();

// 导出到全局作用域
if (typeof window !== 'undefined') {
    window.CountdownApp = countdownApp;

    // 添加调试接口
    if (process?.env?.NODE_ENV === 'development') {
        window.debug = {
            app: countdownApp,
            storage: window.storageManager,
            countdown: window.countdownCalculator,
            ui: window.uiManager
        };
    }
}

// 如果是Node.js环境，使用module.exports
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CountdownApp;
}

// 应用程序启动日志
console.log('🎉 倒数日应用程序已准备就绪！');
console.log('使用方式:');
console.log('  - window.CountdownApp - 主应用程序实例');
console.log('  - window.storageManager - 存储管理器');
console.log('  - window.countdownCalculator - 倒计时计算器');
console.log('  - window.uiManager - UI管理器');
console.log('开发调试:');
console.log('  - window.debug - 调试接口 (仅在开发环境可用)');