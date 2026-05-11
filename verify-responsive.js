#!/usr/bin/env node

/**
 * 响应式设计验证脚本
 * 验证css/responsive.css在不同断点的表现
 */

const fs = require('fs');
const path = require('path');

// 读取CSS文件内容
function readCSSFile(filePath) {
    try {
        return fs.readFileSync(filePath, 'utf8');
    } catch (error) {
        console.error(`Error reading file ${filePath}:`, error.message);
        return null;
    }
}

// 分析媒体查询
function analyzeMediaQueries(cssContent) {
    const mediaQueries = [];

    // 匹配媒体查询
    const mediaQueryRegex = /@media[^{]+\{/g;
    const ruleRegex = /([^{]+)\{([^}]+)\}?/g;

    let mediaMatch;
    while ((mediaMatch = mediaQueryRegex.exec(cssContent)) !== null) {
        const mediaQuery = mediaMatch[0];
        const startIndex = mediaMatch.index + mediaMatch[0].length;

        // 找到对应的结束括号
        let bracketCount = 1;
        let endIndex = startIndex;
        while (bracketCount > 0 && endIndex < cssContent.length) {
            if (cssContent[endIndex] === '{') bracketCount++;
            if (cssContent[endIndex] === '}') bracketCount--;
            endIndex++;
        }

        const content = cssContent.substring(startIndex, endIndex - 1);

        mediaQueries.push({
            query: mediaQuery.trim(),
            content: content.trim(),
            type: categorizeMediaQuery(mediaQuery)
        });
    }

    return mediaQueries;
}

// 分类媒体查询类型
function categorizeMediaQuery(query) {
    if (query.includes('max-width: 767px')) return 'mobile';
    if (query.includes('min-width: 768px') && query.includes('max-width: 1024px')) return 'tablet';
    if (query.includes('min-width: 1025px')) return 'desktop';
    if (query.includes('min-width: 1440px')) return 'large-desktop';
    if (query.includes('orientation: landscape')) return 'landscape';
    if (query.includes('prefers-color-scheme: dark')) return 'dark-mode';
    if (query.includes('prefers-contrast: high')) return 'high-contrast';
    if (query.includes('prefers-reduced-motion: reduce')) return 'reduced-motion';
    if (query.includes('@media print')) return 'print';
    return 'other';
}

// 验证关键CSS属性
function validateCSSProperties(cssContent) {
    const validations = {
        gridLayout: {
            name: '网格布局',
            tests: [
                { pattern: /grid-template-columns:\s*1fr/, description: '单列布局' },
                { pattern: /grid-template-columns:\s*repeat\(2,\s*1fr\)/, description: '双列布局' },
                { pattern: /grid-template-columns:\s*repeat\(3,\s*1fr\)/, description: '三列布局' },
                { pattern: /grid-template-columns:\s*repeat\(4,\s*1fr\)/, description: '四列布局' }
            ]
        },
        flexLayout: {
            name: '弹性布局',
            tests: [
                { pattern: /flex-direction:\s*column/, description: '垂直布局' },
                { pattern: /justify-content:\s*center/, description: '居中对齐' },
                { pattern: /align-items:\s*center/, description: '项目居中' }
            ]
        },
        spacing: {
            name: '间距系统',
            tests: [
                { pattern: /var\(--space-[a-z]+\)/, description: 'CSS变量间距' },
                { pattern: /padding:[^;]+;/, description: '内边距定义' },
                { pattern: /gap:[^;]+;/, description: '网格间距' }
            ]
        },
        responsive: {
            name: '响应式特性',
            tests: [
                { pattern: /max-width:[^;]+;/, description: '最大宽度限制' },
                { pattern: /width:[^;]+;/, description: '宽度定义' },
                { pattern: /font-size:[^;]+;/, description: '字体大小适配' }
            ]
        }
    };

    const results = {};

    Object.entries(validations).forEach(([key, validation]) => {
        results[key] = {
            name: validation.name,
            passed: 0,
            total: validation.tests.length,
            details: validation.tests.map(test => ({
                description: test.description,
                found: test.pattern.test(cssContent)
            }))
        };

        results[key].passed = results[key].details.filter(d => d.found).length;
    });

    return results;
}

// 生成测试报告
function generateReport(mediaQueries, validations, filePath) {
    const report = {
        timestamp: new Date().toISOString(),
        filePath: path.basename(filePath),
        summary: {
            totalMediaQueries: mediaQueries.length,
            breakpoints: {
                mobile: mediaQueries.filter(mq => mq.type === 'mobile').length,
                tablet: mediaQueries.filter(mq => mq.type === 'tablet').length,
                desktop: mediaQueries.filter(mq => mq.type === 'desktop').length,
                largeDesktop: mediaQueries.filter(mq => mq.type === 'large-desktop').length,
                landscape: mediaQueries.filter(mq => mq.type === 'landscape').length,
                darkMode: mediaQueries.filter(mq => mq.type === 'dark-mode').length,
                highContrast: mediaQueries.filter(mq => mq.type === 'high-contrast').length,
                reducedMotion: mediaQueries.filter(mq => mq.type === 'reduced-motion').length,
                print: mediaQueries.filter(mq => mq.type === 'print').length
            }
        },
        mediaQueries: mediaQueries.map(mq => ({
            type: mq.type,
            query: mq.query.replace(/\s+/g, ' ').trim()
        })),
        validations: validations,
        score: calculateScore(validations, mediaQueries)
    };

    return report;
}

// 计算得分
function calculateScore(validations, mediaQueries) {
    const validationScore = Object.values(validations)
        .reduce((sum, v) => sum + (v.passed / v.total), 0) / Object.keys(validations).length;

    const breakpointScore = mediaQueries.filter(mq =>
        ['mobile', 'tablet', 'desktop', 'large-desktop'].includes(mq.type)
    ).length >= 4 ? 1 : 0;

    const accessibilityScore = mediaQueries.filter(mq =>
        ['dark-mode', 'high-contrast', 'reduced-motion'].includes(mq.type)
    ).length >= 3 ? 1 : 0;

    return Math.round((validationScore * 0.4 + breakpointScore * 0.3 + accessibilityScore * 0.3) * 100);
}

// 主函数
function main() {
    console.log('🔍 开始响应式设计验证...\n');

    const cssFilePath = path.join(__dirname, 'css', 'responsive.css');
    const cssContent = readCSSFile(cssFilePath);

    if (!cssContent) {
        console.error('❌ 无法读取CSS文件');
        process.exit(1);
    }

    console.log(`✅ 成功读取CSS文件: ${path.basename(cssFilePath)}`);

    // 分析媒体查询
    const mediaQueries = analyzeMediaQueries(cssContent);
    console.log(`\n📊 找到 ${mediaQueries.length} 个媒体查询`);

    // 显示媒体查询类型统计
    const typeStats = mediaQueries.reduce((stats, mq) => {
        stats[mq.type] = (stats[mq.type] || 0) + 1;
        return stats;
    }, {});

    console.log('\n📱 媒体查询分布:');
    Object.entries(typeStats).forEach(([type, count]) => {
        console.log(`   ${type}: ${count} 个`);
    });

    // 验证CSS属性
    const validations = validateCSSProperties(cssContent);
    console.log('\n✅ CSS属性验证:');
    Object.entries(validations).forEach(([key, validation]) => {
        const percentage = Math.round((validation.passed / validation.total) * 100);
        console.log(`   ${validation.name}: ${validation.passed}/${validation.total} (${percentage}%)`);
    });

    // 生成完整报告
    const report = generateReport(mediaQueries, validations, cssFilePath);

    // 保存报告
    const reportPath = path.join(__dirname, 'responsive-validation-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');

    console.log(`\n📝 详细报告已保存到: ${reportPath}`);

    // 显示评分
    console.log(`\n🎯 响应式设计评分: ${report.score}/100`);

    if (report.score >= 90) {
        console.log('🌟 优秀的响应式设计实现！');
    } else if (report.score >= 70) {
        console.log('✅ 良好的响应式设计，有改进空间');
    } else {
        console.log('⚠️  需要优化响应式设计');
    }

    // 显示关键发现
    console.log('\n🔍 关键发现:');

    const essentialBreakpoints = ['mobile', 'tablet', 'desktop'];
    const hasAllBreakpoints = essentialBreakpoints.every(bp => typeStats[bp]);

    if (hasAllBreakpoints) {
        console.log('✅ 覆盖所有基本断点');
    } else {
        console.log('⚠️  缺少基本断点覆盖');
    }

    const accessibilityFeatures = ['dark-mode', 'high-contrast', 'reduced-motion'];
    const accessibilityCount = accessibilityFeatures.filter(feature => typeStats[feature]).length;

    if (accessibilityCount >= 3) {
        console.log('✅ 完整可访问性支持');
    } else if (accessibilityCount >= 1) {
        console.log('⚠️  部分可访问性支持');
    } else {
        console.log('❌ 缺少可访问性支持');
    }

    console.log('\n✅ 响应式设计验证完成！');

    return report.score;
}

// 执行验证
if (require.main === module) {
    main();
}

module.exports = { main, analyzeMediaQueries, validateCSSProperties };