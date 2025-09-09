/**
 * 动态生成域名Logo图片功能
 * 读取广告代码.xlsx中的域名列，参考logo.png样式生成110*31尺寸的PNG图片
 * 下载到同级目录
 */

const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');

// 引入主题颜色配置
const ThemeColors = require('./theme-colors.js');

// 解析命令行参数
const args = process.argv.slice(2);
const isTemplateMode = args.includes('--template') || process.env.TEMPLATE_MODE === 'true';

// 解析logo名称参数
let customLogoName = null;
const logoNameIndex = args.indexOf('--logo-name');
if (logoNameIndex !== -1 && logoNameIndex + 1 < args.length) {
    customLogoName = args[logoNameIndex + 1];
}

console.log(`🔧 运行模式: ${isTemplateMode ? '模板模式' : '完整模式'}`);
if (customLogoName) {
    console.log(`🎨 自定义Logo名称: ${customLogoName}`);
}

class DomainLogoGenerator {
    constructor() {
        this.excelPath = path.join(__dirname, '广告代码.xlsx');
        this.outputDir = __dirname; // 修改为同级目录
        this.logoWidth = 2000;  // 提升到2000像素
        this.logoHeight = 700;  // 提升到700像素
        this.pixelRatio = 2; // 提升像素密度比例到2倍
        this.referenceLogo = path.join(__dirname, 'public', 'logo.png');
        this.referenceLogoData = null;
        this.publicDir = path.join(__dirname, 'public');
        
        // 从主题配置文件加载Logo背景色配置
        this.loadLogoColorConfig();
        
        // 加载参考logo
        this.loadReferenceLogo();
    }

    /**
     * 解析颜色值，支持动态引用
     * @param {string} colorValue - 颜色值或引用路径
     * @param {string} fallbackColor - 后备颜色
     * @returns {string} 解析后的颜色值
     */
    resolveColorValue(colorValue, fallbackColor = '#FF7043') {
        if (typeof colorValue !== 'string') {
            return fallbackColor;
        }

        // 如果是直接的颜色值（以#开头）
        if (colorValue.startsWith('#')) {
            return colorValue;
        }

        // 解析动态引用路径
        if (colorValue === 'primary.background') {
            const resolvedColor = ThemeColors.primary?.background || fallbackColor;
            console.log(`🔗 解析动态引用 ${colorValue} -> ${resolvedColor}`);
            return resolvedColor;
        }

        // 支持其他可能的引用格式
        const parts = colorValue.split('.');
        if (parts.length === 2) {
            const [category, property] = parts;
            const resolvedColor = ThemeColors[category]?.[property] || fallbackColor;
            console.log(`🔗 解析动态引用 ${colorValue} -> ${resolvedColor}`);
            return resolvedColor;
        }

        // 如果无法解析，返回后备颜色
        console.warn(`⚠️ 无法解析颜色引用: ${colorValue}，使用后备颜色: ${fallbackColor}`);
        return fallbackColor;
    }

    /**
     * 从主题配置加载Logo颜色配置
     */
    loadLogoColorConfig() {
        try {
            const logoConfig = ThemeColors.logo;
            
            if (logoConfig.backgroundColor !== undefined) {
                // 获取backgroundColor的值（支持getter属性和直接值）
                const backgroundColor = logoConfig.backgroundColor;
                console.log(`🎨 Logo使用动态背景色: ${backgroundColor} (来自primary.background)`);
                
                this.lightColors = [backgroundColor];
                this.colorMode = 'fixed';
            } else if (logoConfig.backgroundColors && Array.isArray(logoConfig.backgroundColors)) {
                // 如果配置了颜色数组，也支持动态引用
                this.lightColors = logoConfig.backgroundColors.map(color => {
                    if (color === 'primary.background') {
                        return ThemeColors.primary?.background || '#FF7043';
                    }
                    return color;
                });
                this.colorMode = logoConfig.mode || 'random';
            } else {
                // 使用默认的中度暖色背景颜色数组（作为后备）
                this.lightColors = [
                    '#FF7043', '#FF8A65', '#FFAB91', '#FFCC80', '#FFD54F', '#FFF176',
                    '#DCE775', '#AED581', '#81C784', '#66BB6A', '#42A5F5', '#5C6BC0'
                ];
                this.colorMode = 'random';
            }
            
            // 初始化序列索引
            this.sequenceIndex = logoConfig.sequenceIndex || 0;
            
            // 加载Logo文件名配置
            this.logoFileName = logoConfig.fileName || 'logo';
            
            console.log(`🎨 Logo颜色配置加载完成:`);
            console.log(`   - 文件名: ${this.logoFileName}.png`);
            console.log(`   - 颜色模式: ${this.colorMode}`);
            console.log(`   - 可用颜色: ${this.lightColors.length}个`);
            console.log(`   - 颜色列表: ${this.lightColors.join(', ')}`);
            
        } catch (error) {
            console.warn('⚠️ 加载主题配置失败，使用默认颜色配置:', error.message);
            // 使用默认配置
            this.lightColors = [
                '#FF7043', '#FF8A65', '#FFAB91', '#FFCC80', '#FFD54F', '#FFF176',
                '#DCE775', '#AED581', '#81C784', '#66BB6A', '#42A5F5', '#5C6BC0'
            ];
            this.colorMode = 'random';
            this.sequenceIndex = 0;
            this.logoFileName = 'logo'; // 默认文件名
        }
    }

    /**
     * 移动生成的PNG文件到public目录
     */
    movePngToPublic(fileName) {
        try {
            const sourcePath = path.join(__dirname, fileName);
            const targetPath = path.join(this.publicDir, fileName);
            
            if (fs.existsSync(sourcePath)) {
                // 确保public目录存在
                if (!fs.existsSync(this.publicDir)) {
                    fs.mkdirSync(this.publicDir, { recursive: true });
                }
                
                // 复制文件到public目录
                fs.copyFileSync(sourcePath, targetPath);
                console.log(`📁 已移动 ${fileName} 到 public/ 目录`);
                return true;
            } else {
                console.log(`⚠️ 源文件不存在: ${fileName}`);
                return false;
            }
        } catch (error) {
            console.error(`❌ 移动文件失败: ${error.message}`);
            return false;
        }
    }

    /**
     * 更新HTML文件中的logo标签
     */
    updateHtmlLogoTags(logoName) {
        const htmlFiles = [
            { path: 'index.html', srcPrefix: 'public/' },
            { path: 'pages/about.html', srcPrefix: '../public/' },
            { path: 'pages/category.html', srcPrefix: '../public/' }, 
            { path: 'detail.html', srcPrefix: './public/' },
            { path: 'pages/privacy.html', srcPrefix: '../public/' },
            { path: 'pages/terms.html', srcPrefix: '../public/' }
        ];

        let updatedCount = 0;

        htmlFiles.forEach(htmlFile => {
            const htmlPath = path.join(__dirname, htmlFile.path);
            
            if (fs.existsSync(htmlPath)) {
                try {
                    let content = fs.readFileSync(htmlPath, 'utf8');
                    
                    // 更新src属性中的文件名为logo.png
                    const srcRegex = /src="(\.\.\/|\.\/)?public\/[^"]+\.png"/g;
                    const newSrc = `src="${htmlFile.srcPrefix}logo.png"`;
                    
                    // 更新alt属性为Logo
                    const altRegex = /alt="[^"]*Logo"/g;
                    const newAlt = `alt="Logo"`;
                    
                    let hasChanged = false;
                    
                    if (srcRegex.test(content)) {
                        content = content.replace(srcRegex, newSrc);
                        hasChanged = true;
                    }
                    
                    if (altRegex.test(content)) {
                        content = content.replace(altRegex, newAlt);
                        hasChanged = true;
                    }
                    
                    if (hasChanged) {
                        fs.writeFileSync(htmlPath, content, 'utf8');
                        updatedCount++;
                        console.log(`✅ 已更新 ${htmlFile.path} 中的logo标签`);
                    }
                } catch (error) {
                    console.error(`❌ 更新 ${htmlFile.path} 失败: ${error.message}`);
                }
            } else {
                console.log(`⚠️ 文件不存在: ${htmlFile.path}`);
            }
        });

        console.log(`📝 共更新了 ${updatedCount} 个HTML文件的logo标签`);
        return updatedCount;
    }

    /**
     * 加载参考logo.png文件
     */
    async loadReferenceLogo() {
        try {
            if (fs.existsSync(this.referenceLogo)) {
                this.referenceLogoData = await loadImage(this.referenceLogo);
                console.log(`📷 已加载参考Logo: ${this.referenceLogo}`);
            } else {
                console.log(`⚠️ 未找到参考Logo文件: ${this.referenceLogo}, 将使用默认样式`);
            }
        } catch (error) {
            console.log(`⚠️ 加载参考Logo失败: ${error.message}, 将使用默认样式`);
        }
    }

    /**
     * 读取Excel文件获取域名列表
     */
    readDomainsFromExcel() {
        try {
            console.log('📊 开始读取广告代码.xlsx文件...');
            
            if (!fs.existsSync(this.excelPath)) {
                throw new Error(`Excel文件不存在: ${this.excelPath}`);
            }

            const workbook = XLSX.readFile(this.excelPath);
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet);

            console.log(`📋 工作表: ${sheetName}, 数据行数: ${jsonData.length}`);

            // 查找域名列
            const domains = [];
            const domainColumns = ['域名', 'domain', 'Domain', '网站', 'website', 'Website', 'site', 'Site'];
            
            jsonData.forEach((row, index) => {
                for (const col of domainColumns) {
                    if (row[col] && typeof row[col] === 'string') {
                        let domain = row[col].trim();
                        
                        // 清理域名格式
                        domain = this.cleanDomainName(domain);
                        
                        if (domain && !domains.includes(domain)) {
                            domains.push(domain);
                        }
                        break;
                    }
                }
            });

            console.log(`🌐 找到 ${domains.length} 个唯一域名:`, domains);
            return domains;

        } catch (error) {
            console.error('❌ 读取Excel文件失败:', error.message);
            return [];
        }
    }

    /**
     * 清理域名名称
     */
    cleanDomainName(domain) {
        // 移除协议
        domain = domain.replace(/^https?:\/\//, '');
        // 移除www前缀
        domain = domain.replace(/^www\./, '');
        // 移除尾部斜杠
        domain = domain.replace(/\/$/, '');
        // 移除路径部分
        domain = domain.split('/')[0];
        // 移除端口号
        domain = domain.split(':')[0];
        // 截取域名前缀，去掉后缀（如.com, .top, .net等）
        domain = domain.split('.')[0];
        
        return domain;
    }

    /**
     * 生成logo.png文件（使用主题色背景）
     */
    async generateLogoFile() {
        try {
            // 创建高分辨率Canvas
            const canvasWidth = this.logoWidth * this.pixelRatio;
            const canvasHeight = this.logoHeight * this.pixelRatio;
            const canvas = createCanvas(canvasWidth, canvasHeight);
            const ctx = canvas.getContext('2d');

            // 设置高分辨率缩放
            ctx.scale(this.pixelRatio, this.pixelRatio);
            
            // 启用图像平滑和高质量渲染
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.textRenderingOptimization = 'optimizeQuality';

            // 使用主题色背景绘制Logo
            await this.drawLogoWithThemeColor(ctx);

            // 生成高质量PNG Buffer
            const buffer = canvas.toBuffer('image/png', { 
                compressionLevel: 6, // 降低压缩级别以保持质量
                filters: canvas.PNG_FILTER_NONE,
                resolution: 300 // 设置DPI为300
            });

            // 保存到同级目录
            const fileName = 'logo.png';
            const filePath = path.join(this.outputDir, fileName);
            
            fs.writeFileSync(filePath, buffer);
            
            const fileSize = (buffer.length / 1024).toFixed(2);
            console.log(`✅ 生成高分辨率Logo: ${fileName} (${fileSize}KB) - ${canvasWidth}x${canvasHeight}px`);

            return {
                domain: 'logo',
                fileName: fileName,
                filePath: filePath,
                fileSize: fileSize + 'KB',
                resolution: `${canvasWidth}x${canvasHeight}px (${this.pixelRatio}x)`
            };

        } catch (error) {
            console.error(`❌ 生成logo.png失败:`, error.message);
            return null;
        }
    }

    /**
     * 使用主题色背景绘制Logo
     */
    async drawLogoWithThemeColor(ctx) {
        // 获取主题色背景
        const backgroundColor = this.getRandomLightColor();
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, this.logoWidth, this.logoHeight);
        
        console.log(`🎨 使用主题色背景: ${backgroundColor}`);
        
        // 绘制Logo文字（使用网站名称或默认文字）
        const logoText = customLogoName || 'LOGO';
        this.drawArtisticDomainText(ctx, logoText);
        
        // 添加现代装饰
        this.addModernDecorations(ctx, logoText);
        
        // 添加品牌标识
        this.addArtisticBrandingElements(ctx, logoText);
    }

    /**
     * 生成单个域名的Logo图片（参考logo.png样式）
     */
    async generateDomainLogo(domain) {
        try {
            // 创建高分辨率Canvas
            const canvasWidth = this.logoWidth * this.pixelRatio;
            const canvasHeight = this.logoHeight * this.pixelRatio;
            const canvas = createCanvas(canvasWidth, canvasHeight);
            const ctx = canvas.getContext('2d');

            // 设置高分辨率缩放
            ctx.scale(this.pixelRatio, this.pixelRatio);
            
            // 启用图像平滑和高质量渲染
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.textRenderingOptimization = 'optimizeQuality';

            // 如果有参考logo，先分析其特征
            if (this.referenceLogoData) {
                // 使用参考logo作为背景模板
                await this.drawReferenceLogo(ctx, domain);
            } else {
                // 使用默认样式
                await this.drawDefaultLogo(ctx, domain);
            }

            // 生成高质量PNG Buffer
            const buffer = canvas.toBuffer('image/png', { 
                compressionLevel: 6, // 降低压缩级别以保持质量
                filters: canvas.PNG_FILTER_NONE,
                resolution: 300 // 设置DPI为300
            });

            // 保存到同级目录
            const fileName = this.sanitizeFileName(domain) + '.png';
            const filePath = path.join(this.outputDir, fileName);
            
            fs.writeFileSync(filePath, buffer);
            
            const fileSize = (buffer.length / 1024).toFixed(2);
            console.log(`✅ 生成高分辨率Logo: ${fileName} (${fileSize}KB) - ${canvasWidth}x${canvasHeight}px`);

            return {
                domain: domain,
                fileName: fileName,
                filePath: filePath,
                fileSize: fileSize + 'KB',
                resolution: `${canvasWidth}x${canvasHeight}px (${this.pixelRatio}x)`
            };

        } catch (error) {
            console.error(`❌ 生成${domain}的Logo失败:`, error.message);
            return null;
        }
    }

    /**
     * 绘制参考logo样式的域名Logo（使用主题色背景版本）
     */
    async drawReferenceLogo(ctx, domain) {
        // 使用主题色背景替代硬编码颜色
        const backgroundColor = this.getRandomLightColor();
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, this.logoWidth, this.logoHeight);
        
        console.log(`🎨 使用背景色: ${backgroundColor}`);
        
        // 绘制艺术字体域名文字
        this.drawArtisticDomainText(ctx, domain);
        
        // 添加现代装饰
        this.addModernDecorations(ctx, domain);
        
        // 添加品牌标识
        this.addArtisticBrandingElements(ctx, domain);
    }

    /**
     * 根据配置模式选择Logo背景颜色
     */
    getRandomLightColor() {
        if (this.lightColors.length === 0) {
            console.warn('⚠️ 没有可用的背景色配置，使用默认颜色');
            return '#FF7043'; // 默认颜色
        }

        if (this.lightColors.length === 1) {
            // 只有一个颜色时直接返回
            return this.lightColors[0];
        }

        switch (this.colorMode) {
            case 'fixed':
                // 固定模式：返回第一个颜色
                return this.lightColors[0];

            case 'sequence':
                // 序列模式：按顺序选择颜色
                const color = this.lightColors[this.sequenceIndex % this.lightColors.length];
                this.sequenceIndex++;
                
                // 更新配置文件中的序列索引（可选）
                try {
                    ThemeColors.logo.sequenceIndex = this.sequenceIndex;
                } catch (error) {
                    // 忽略更新错误
                }
                
                return color;

            case 'random':
            default:
                // 随机模式：使用时间戳确保随机性
                const now = Date.now();
                const randomIndex = Math.floor((Math.random() * now) % this.lightColors.length);
                return this.lightColors[randomIndex];
        }
    }

    /**
     * 绘制默认样式的Logo（浅色背景 + 艺术字体）
     */
    async drawDefaultLogo(ctx, domain) {
        // 设置随机浅色背景
        const backgroundColor = this.getRandomLightColor();
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, this.logoWidth, this.logoHeight);
        
        console.log(`🎨 使用背景色: ${backgroundColor}`);

        // 绘制艺术字体域名文字
        this.drawArtisticDomainText(ctx, domain);
        
        // 添加现代装饰元素
        this.addModernDecorations(ctx, domain);
    }

    /**
     * 绘制艺术字体域名文字
     */
    drawArtisticDomainText(ctx, domain) {
        const centerX = this.logoWidth / 2;
        const centerY = this.logoHeight / 2;
        
        // 动态调整字体大小 - 加大字体尺寸
        const maxWidth = this.logoWidth - 160; // 减少边距让字体更大
        let fontSize = 350; // 从280增加到350，进一步加大
        
        // 使用超粗体字体
        ctx.font = `900 ${fontSize}px "Helvetica Neue", "Arial Black", sans-serif`;
        
        while (ctx.measureText(domain).width > maxWidth && fontSize > 150) { // 最小字体提升到150
            fontSize -= 15; // 每次减少15，更快调整
            ctx.font = `900 ${fontSize}px "Helvetica Neue", "Arial Black", sans-serif`;
        }

        // 设置纯白色字体
        ctx.fillStyle = '#ffffff'; // 纯白色
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 绘制主文字 - 纯净无阴影效果
        ctx.fillText(domain, centerX, centerY);
    }

    /**
     * 添加艺术品牌标识元素
     */
    addArtisticBrandingElements(ctx, domain) {
        // 简洁设计，不添加右下角装饰点
        // 保持logo干净简洁的外观
    }

    /**
     * 添加现代装饰元素
     */
    addModernDecorations(ctx, domain) {
        // 完全简洁设计，不添加任何装饰元素
        // 只保留纯白色字体
    }

    /**
     * 计算字符串哈希值
     */
    hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // 转换为32位整数
        }
        return hash;
    }

    /**
     * 清理文件名
     */
    sanitizeFileName(domain) {
        return domain.replace(/[^a-zA-Z0-9.-]/g, '_').toLowerCase();
    }

    /**
     * 批量生成所有域名的Logo
     */
    async generateAllLogos() {
        console.log('🚀 开始域名Logo生成程序...');
        console.log(`📁 输出目录: ${this.outputDir} (同级目录)`);
        
        // 加载参考logo
        await this.loadReferenceLogo();
        
        let domains = [];
        
        // 根据运行模式决定Logo名称来源
        if (customLogoName) {
            console.log(`🎨 模板模式: 使用自定义Logo名称 "${customLogoName}"`);
            domains = [customLogoName];
        } else {
            console.log('📊 完整模式: 从Excel文件读取域名');
            domains = this.readDomainsFromExcel();
            if (domains.length === 0) {
                console.log('⚠️ 未找到有效域名数据');
                return [];
            }
        }

        const results = [];
        
        // 生成logo.png文件（使用主题色背景）
        console.log(`🎨 生成Logo: logo.png`);
        const result = await this.generateLogoFile();
        if (result) {
            results.push(result);
        }

        console.log(`🎉 Logo生成完成! 成功生成 ${results.length} 个Logo`);
        console.log(`📁 所有Logo已保存到同级目录: ${this.outputDir}`);
        
        // 生成汇总报告（也保存到同级目录）
        this.generateSummaryReport(results);
        
        return results;
    }

    /**
     * 生成汇总报告
     */
    generateSummaryReport(results) {
        const reportPath = path.join(this.outputDir, 'logo-generation-report.json');
        const report = {
            timestamp: new Date().toISOString(),
            totalLogos: results.length,
            outputDirectory: this.outputDir,
            logoSize: `${this.logoWidth}x${this.logoHeight}`,
            highResolution: `${this.logoWidth * this.pixelRatio}x${this.logoHeight * this.pixelRatio}`,
            pixelRatio: this.pixelRatio,
            referenceLogo: this.referenceLogo,
            hasReferenceLogo: !!this.referenceLogoData,
            logos: results.map(r => ({
                domain: r.domain,
                fileName: r.fileName,
                fileSize: r.fileSize,
                resolution: r.resolution
            }))
        };

        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
        console.log(`📋 生成汇总报告: ${reportPath}`);
    }
}

// 主函数
async function main() {
    try {
        console.log('🚀 开始域名Logo生成程序...');
        console.log('📁 输出目录:', __dirname, '(同级目录)');
        
        const generator = new DomainLogoGenerator();
        const results = await generator.generateAllLogos();
        
        if (results.length > 0) {
            console.log('\n📊 生成统计:');
            results.forEach((result, index) => {
                console.log(`  ${index + 1}. ${result.domain} -> ${result.fileName} (${result.fileSize})`);
            });
            
            // 自动移动logo.png到public目录并更新HTML
            const firstResult = results[0];
            if (firstResult) {
                console.log(`\n🔄 自动处理Logo文件`);
                
                // 移动logo.png文件到public目录
                const moveSuccess = generator.movePngToPublic('logo.png');
                
                if (moveSuccess) {
                    // 更新所有HTML文件中的logo标签
                    const updatedCount = generator.updateHtmlLogoTags('logo');
                    
                    console.log(`✅ 自动处理完成:`);
                    console.log(`   - 文件已移动到 public/logo.png`);
                    console.log(`   - 已更新 ${updatedCount} 个HTML文件的logo标签`);
                    console.log(`   - src="public/logo.png"`);
                    console.log(`   - alt="Logo"`);
                } else {
                    console.log('❌ 文件移动失败，跳过HTML更新');
                }
            }
        }
        
    } catch (error) {
        console.error('❌ 程序执行失败:', error);
    }
}

// 导出类和主函数
module.exports = { DomainLogoGenerator, main };

// 如果直接运行此文件
if (require.main === module) {
    main();
}
