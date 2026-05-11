/**
 * 倒计时计算模块
 * 负责计算和格式化时间差
 */

/**
 * 倒计时计算器类
 * 提供各种时间计算和格式化功能
 */
class CountdownCalculator {
    /**
     * 构造函数
     */
    constructor() {
        this.months = [
            '一月', '二月', '三月', '四月', '五月', '六月',
            '七月', '八月', '九月', '十月', '十一月', '十二月'
        ];

        this.weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

        // 时间单位常量
        this.TIME_UNITS = {
            MILLISECOND: 1,
            SECOND: 1000,
            MINUTE: 60 * 1000,
            HOUR: 60 * 60 * 1000,
            DAY: 24 * 60 * 60 * 1000,
            WEEK: 7 * 24 * 60 * 60 * 1000
        };
    }

    /**
     * 计算目标日期与当前日期的时间差
     * @param {string|Date} targetDate - 目标日期
     * @returns {Object} 时间差对象
     */
    calculate(targetDate) {
        const now = new Date();
        const target = new Date(targetDate);

        // 验证目标日期
        if (isNaN(target.getTime())) {
            throw new Error('无效的目标日期');
        }

        // 计算毫秒差
        const diffMs = target.getTime() - now.getTime();
        const isPast = diffMs < 0;
        const absDiffMs = Math.abs(diffMs);

        // 计算各个时间单位
        const days = Math.floor(absDiffMs / this.TIME_UNITS.DAY);
        const hours = Math.floor((absDiffMs % this.TIME_UNITS.DAY) / this.TIME_UNITS.HOUR);
        const minutes = Math.floor((absDiffMs % this.TIME_UNITS.HOUR) / this.TIME_UNITS.MINUTE);
        const seconds = Math.floor((absDiffMs % this.TIME_UNITS.MINUTE) / this.TIME_UNITS.SECOND);

        // 计算月份和年份（近似值）
        const targetYear = target.getFullYear();
        const targetMonth = target.getMonth();
        const nowYear = now.getFullYear();
        const nowMonth = now.getMonth();

        let monthsDiff = (targetYear - nowYear) * 12 + (targetMonth - nowMonth);
        if (target.getDate() < now.getDate()) {
            monthsDiff--;
        }

        const years = Math.floor(Math.abs(monthsDiff) / 12);
        const remainingMonths = Math.abs(monthsDiff) % 12;

        return {
            milliseconds: absDiffMs,
            seconds: absDiffMs / this.TIME_UNITS.SECOND,
            minutes: absDiffMs / this.TIME_UNITS.MINUTE,
            hours: absDiffMs / this.TIME_UNITS.HOUR,
            days: days,
            weeks: Math.floor(days / 7),
            months: Math.abs(monthsDiff),
            years: years,

            // 详细的倒计时信息
            countdown: {
                days: days,
                hours: hours,
                minutes: minutes,
                seconds: seconds
            },

            // 月份年份倒计时（仅当年份不同时）
            extended: {
                years: years,
                months: remainingMonths,
                days: days % 30 // 近似值
            },

            // 状态信息
            isPast: isPast,
            isToday: this.isToday(target),
            isTomorrow: this.isTomorrow(target),
            isYesterday: this.isYesterday(target),

            // 原始数据
            targetDate: target,
            currentDate: now,
            difference: diffMs
        };
    }

    /**
     * 格式化倒计时显示
     * @param {Object} countdownData - 倒计时数据
     * @param {string} format - 格式化类型
     * @returns {Object} 格式化后的倒计时信息
     */
    formatCountdown(countdownData, format = 'default') {
        const { countdown, isPast, isToday, isTomorrow, isYesterday, targetDate } = countdownData;

        // 如果是今天
        if (isToday) {
            return {
                primary: '今天',
                secondary: '就是今天！',
                className: 'countdown-today',
                isSpecial: true
            };
        }

        // 如果是明天
        if (isTomorrow) {
            return {
                primary: '明天',
                secondary: '1天后',
                className: 'countdown-tomorrow',
                isSpecial: true
            };
        }

        // 如果是昨天（已过去）
        if (isPast && isYesterday) {
            return {
                primary: '昨天',
                secondary: '昨天已过去',
                className: 'countdown-yesterday',
                isSpecial: true
            };
        }

        switch (format) {
            case 'compact':
                return this.formatCompact(countdown, isPast);

            case 'extended':
                return this.formatExtended(countdownData, isPast);

            case 'detailed':
                return this.formatDetailed(countdown, isPast);

            default:
                return this.formatDefault(countdown, isPast);
        }
    }

    /**
     * 默认格式化（主要显示天数）
     */
    formatDefault(countdown, isPast) {
        const { days, hours, minutes } = countdown;

        let primary, secondary, className;

        if (days > 0) {
            primary = `${days}`;
            secondary = `${days === 1 ? '天' : '天'}`;
            className = isPast ? 'countdown-past' : 'countdown-future';
        } else if (hours > 0) {
            primary = `${hours}`;
            secondary = `${hours === 1 ? '小时' : '小时'}`;
            className = isPast ? 'countdown-past' : 'countdown-soon';
        } else if (minutes > 0) {
            primary = `${minutes}`;
            secondary = `${minutes === 1 ? '分钟' : '分钟'}`;
            className = isPast ? 'countdown-past' : 'countdown-very-soon';
        } else {
            primary = '现在';
            secondary = isPast ? '已过去' : '马上到来';
            className = 'countdown-now';
        }

        if (isPast) {
            secondary = '前';
        }

        return { primary, secondary, className, isSpecial: false };
    }

    /**
     * 紧凑格式化
     */
    formatCompact(countdown, isPast) {
        const { days, hours, minutes, seconds } = countdown;
        let display, unit, className;

        if (days >= 365) {
            const years = Math.floor(days / 365);
            display = years;
            unit = '年';
            className = 'countdown-years';
        } else if (days >= 30) {
            const months = Math.floor(days / 30);
            display = months;
            unit = '月';
            className = 'countdown-months';
        } else if (days >= 7) {
            const weeks = Math.floor(days / 7);
            display = weeks;
            unit = '周';
            className = 'countdown-weeks';
        } else if (days > 0) {
            display = days;
            unit = '天';
            className = 'countdown-days';
        } else if (hours > 0) {
            display = hours;
            unit = '时';
            className = 'countdown-hours';
        } else if (minutes > 0) {
            display = minutes;
            unit = '分';
            className = 'countdown-minutes';
        } else {
            display = seconds;
            unit = '秒';
            className = 'countdown-seconds';
        }

        if (isPast) {
            className += ' countdown-past';
            unit = unit + '前';
        } else {
            className += ' countdown-future';
        }

        return {
            primary: display,
            secondary: unit,
            className: className,
            isSpecial: false
        };
    }

    /**
     * 扩展格式化（显示年和月）
     */
    formatExtended(countdownData, isPast) {
        const { extended } = countdownData;
        const { years, months, days } = extended;

        let parts = [];
        if (years > 0) parts.push(`${years}年`);
        if (months > 0) parts.push(`${months}个月`);
        if (days > 0 && years === 0) parts.push(`${days}天`);

        const display = parts.length > 0 ? parts.join('') : '不到1个月';
        const className = isPast ? 'countdown-past' : 'countdown-future';

        return {
            primary: display,
            secondary: isPast ? '已过去' : '剩余',
            className: className,
            isSpecial: false
        };
    }

    /**
     * 详细格式化
     */
    formatDetailed(countdown, isPast) {
        const { days, hours, minutes, seconds } = countdown;

        const parts = [];
        if (days > 0) parts.push(`${days}天`);
        if (hours > 0) parts.push(`${hours}小时`);
        if (minutes > 0) parts.push(`${minutes}分钟`);
        if (seconds > 0 && days === 0 && hours === 0) parts.push(`${seconds}秒`);

        const display = parts.length > 0 ? parts.join(' ') : '现在';
        const className = isPast ? 'countdown-past' : 'countdown-future';

        return {
            primary: display,
            secondary: isPast ? '前' : '后',
            className: className,
            isSpecial: false
        };
    }

    /**
     * 检查指定日期是否为今天
     */
    isToday(date) {
        const today = new Date();
        return date.toDateString() === today.toDateString();
    }

    /**
     * 检查指定日期是否为明天
     */
    isTomorrow(date) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return date.toDateString() === tomorrow.toDateString();
    }

    /**
     * 检查指定日期是否为昨天
     */
    isYesterday(date) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return date.toDateString() === yesterday.toDateString();
    }

    /**
     * 获取相对时间描述
     * @param {Date} date - 目标日期
     * @returns {string} 相对时间描述
     */
    getRelativeTime(date) {
        const countdown = this.calculate(date);
        const { countdown: timeLeft, isPast } = countdown;

        if (countdown.isToday) return '今天';
        if (countdown.isTomorrow) return '明天';
        if (countdown.isYesterday) return '昨天';

        const days = timeLeft.days;
        const hours = timeLeft.hours;
        const minutes = timeLeft.minutes;

        if (isPast) {
            if (days > 365) return `${Math.floor(days / 365)}年前`;
            if (days > 30) return `${Math.floor(days / 30)}个月前`;
            if (days > 7) return `${Math.floor(days / 7)}周前`;
            if (days > 0) return `${days}天前`;
            if (hours > 0) return `${hours}小时前`;
            if (minutes > 0) return `${minutes}分钟前`;
            return '刚刚';
        } else {
            if (days > 365) return `${Math.floor(days / 365)}年后`;
            if (days > 30) return `${Math.floor(days / 30)}个月后`;
            if (days > 7) return `${Math.floor(days / 7)}周后`;
            if (days > 0) return `${days}天后`;
            if (hours > 0) return `${hours}小时后`;
            if (minutes > 0) return `${minutes}分钟后`;
            return '马上';
        }
    }

    /**
     * 格式化日期显示
     * @param {Date|string} date - 日期对象或日期字符串
     * @param {string} format - 格式化类型
     * @returns {string} 格式化后的日期字符串
     */
    formatDate(date, format = 'default') {
        const targetDate = new Date(date);

        if (isNaN(targetDate.getTime())) {
            return '无效日期';
        }

        switch (format) {
            case 'short':
                return targetDate.toLocaleDateString('zh-CN', {
                    month: 'short',
                    day: 'numeric'
                });

            case 'medium':
                return targetDate.toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });

            case 'long':
                return targetDate.toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    weekday: 'long'
                });

            case 'month':
                return `${this.months[targetDate.getMonth()]} ${targetDate.getDate()}`;

            case 'full':
                return targetDate.toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    weekday: 'long',
                    hour: '2-digit',
                    minute: '2-digit'
                });

            default:
                return targetDate.toLocaleDateString('zh-CN');
        }
    }

    /**
     * 获取日期详细信息
     * @param {Date|string} date - 日期
     * @returns {Object} 日期详细信息
     */
    getDateInfo(date) {
        const targetDate = new Date(date);

        if (isNaN(targetDate.getTime())) {
            return null;
        }

        const now = new Date();
        const isThisYear = targetDate.getFullYear() === now.getFullYear();

        return {
            date: targetDate,
            year: targetDate.getFullYear(),
            month: this.months[targetDate.getMonth()],
            monthNumber: targetDate.getMonth() + 1,
            day: targetDate.getDate(),
            weekday: this.weekdays[targetDate.getDay()],
            isThisYear: isThisYear,
            formatted: {
                short: this.formatDate(targetDate, 'short'),
                medium: this.formatDate(targetDate, 'medium'),
                long: this.formatDate(targetDate, 'long'),
                month: this.formatDate(targetDate, 'month'),
                full: this.formatDate(targetDate, 'full')
            },
            countdown: this.calculate(targetDate)
        };
    }

    /**
     * 检查是否为闰年
     */
    isLeapYear(year) {
        return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
    }

    /**
     * 获取月份的天数
     */
    getDaysInMonth(year, month) {
        return new Date(year, month, 0).getDate();
    }

    /**
     * 计算两个日期之间的天数差
     */
    daysBetween(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diffTime = Math.abs(d2 - d1);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    /**
     * 获取倒计时进度条百分比
     * @param {Date} startDate - 开始日期
     * @param {Date} endDate - 结束日期
     * @returns {number} 进度百分比 (0-100)
     */
    getProgressPercentage(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const now = new Date();

        if (now <= start) return 0;
        if (now >= end) return 100;

        const totalDuration = end.getTime() - start.getTime();
        const elapsed = now.getTime() - start.getTime();

        return Math.round((elapsed / totalDuration) * 100);
    }
}

// 创建并导出倒计时计算器实例
const countdownCalculator = new CountdownCalculator();

// 导出到全局作用域，供其他模块使用
if (typeof window !== 'undefined') {
    window.countdownCalculator = countdownCalculator;
}

// 如果是Node.js环境，使用module.exports
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CountdownCalculator;
}