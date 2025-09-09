/**
 * 仅更新HTML中的Logo标签脚本
 * 用于模板模式，只更新HTML中的logo相关标签，不生成实际图片
 */

const fs = require('fs');
const path = require('path');

// 解析命令行参数
const args = process.argv.slice(2);
let customLogoName = null;

const logoNameIndex = args.indexOf('--logo-name');
if (logoNameIndex !== -1 && logoNameIndex + 1 < args.length) {
    customLogoName = args[logoNameIndex + 1];
}

console.log('🔧 Logo HTML更新脚本启动');
if (customLogoName) {
    console.log(`🎨 Logo名称: ${customLogoName}`);
}

class LogoHTMLUpdater {
    constructor() {
        this.logoName = customLogoName || 'logo';
        this.htmlFiles = [
            { path: 'index.html', name: 'index.html' },
            { path: 'detail.html', name: 'detail.html' },
            { path: 'pages/about.html', name: 'about.html' },
            { path: 'pages/category.html', name: 'category.html' },
            { path: 'pages/privacy.html', name: 'privacy.html' },
            { path: 'pages/terms.html', name: 'terms.html' }
        ];
    }

    /**
     * 更新HTML文件中的logo相关标签
     */
    updateLogoInHTML() {
        console.log(`🔄 开始更新HTML文件中的Logo标签...`);
        
        let updatedCount = 0;
        
        this.htmlFiles.forEach(fileInfo => {
            try {
                const filePath = path.join(__dirname, fileInfo.path);
                
                if (!fs.existsSync(filePath)) {
                    console.log(`⚠️  ${fileInfo.name} 文件不存在，跳过`);
                    return;
                }
                
                let content = fs.readFileSync(filePath, 'utf8');
                const originalContent = content;
                
                // 更新logo图片的alt属性
                const logoAltPattern = /(alt=["'][^"']*?)([^"']*?logo[^"']*?)(["'])/gi;
                content = content.replace(logoAltPattern, `$1${this.logoName} Logo$3`);
                
                // 更新logo相关的title属性
                const logoTitlePattern = /(title=["'][^"']*?)([^"']*?logo[^"']*?)(["'])/gi;
                content = content.replace(logoTitlePattern, `$1${this.logoName}$3`);
                
                // 更新img标签的src如果指向logo.png
                const logoSrcPattern = /(src=["'][^"']*?)logo\.png(["'])/gi;
                content = content.replace(logoSrcPattern, `$1logo.png$2`);
                
                // 更新相对路径的logo引用
                const relativeLogoPattern = /(src=["'][^"']*?)\.\/public\/logo\.png(["'])/gi;
                content = content.replace(relativeLogoPattern, `$1./public/logo.png$2`);
                
                const logoParentPattern = /(src=["'][^"']*?)\.\.\/public\/logo\.png(["'])/gi;
                content = content.replace(logoParentPattern, `$1../public/logo.png$2`);
                
                if (content !== originalContent) {
                    fs.writeFileSync(filePath, content, 'utf8');
                    console.log(`✅ ${fileInfo.name} Logo标签更新完成`);
                    updatedCount++;
                } else {
                    console.log(`ℹ️ ${fileInfo.name} 无需更新Logo标签`);
                }
                
            } catch (error) {
                console.error(`❌ 更新 ${fileInfo.name} 失败:`, error.message);
            }
        });
        
        console.log(`\n🎉 Logo HTML标签更新完成！共处理 ${updatedCount} 个文件`);
        
        // 检查logo.png文件是否存在
        const logoPath = path.join(__dirname, 'public', 'logo.png');
        if (fs.existsSync(logoPath)) {
            console.log('✅ logo.png 文件存在');
        } else {
            console.log('⚠️ logo.png 文件不存在，可能需要生成');
            console.log('💡 提示：运行完整模式或手动运行 node pic.js 生成logo图片');
        }
        
        return updatedCount;
    }

    /**
     * 运行HTML更新
     */
    run() {
        console.log('📝 开始Logo HTML标签更新任务...');
        
        try {
            const result = this.updateLogoInHTML();
            
            if (result > 0) {
                console.log('\n✅ Logo HTML更新任务完成！');
                process.exit(0);
            } else {
                console.log('\n⚠️ 没有文件需要更新');
                process.exit(0);
            }
            
        } catch (error) {
            console.error('❌ Logo HTML更新失败:', error.message);
            process.exit(1);
        }
    }
}

// 运行更新器
if (require.main === module) {
    const updater = new LogoHTMLUpdater();
    updater.run();
}

module.exports = LogoHTMLUpdater;
