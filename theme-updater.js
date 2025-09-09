const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

/**
 * 读取主题色配置并更新主题颜色
 * 如果theme-colors.js中的primary.background有值，则使用该值
 * 如果没有值，则从Excel中随机选择
 */
function updateThemeFromExcel() {
    const excelFilePath = path.join(__dirname, '主题色.xlsx');
    const themeColorsPath = path.join(__dirname, 'theme-colors.js');
    const themeVariablesPath = path.join(__dirname, 'theme-variables.css');
    
    try {
        console.log('🎨 开始检查主题色配置...');
        
        // 首先检查theme-colors.js中是否已有固定值
        let selectedColor = null;
        
        if (fs.existsSync(themeColorsPath)) {
            try {
                // 读取当前的theme-colors.js文件
                delete require.cache[require.resolve('./theme-colors.js')];
                const ThemeColors = require('./theme-colors.js');
                
                if (ThemeColors && ThemeColors.primary && ThemeColors.primary.background) {
                    const currentBackground = ThemeColors.primary.background.trim();
                    // 检查是否为有效的颜色值（不为空且不为占位符）
                    if (currentBackground && currentBackground !== '' && currentBackground !== '#' && 
                        currentBackground !== 'null' && currentBackground !== 'undefined' && 
                        /^#[0-9A-Fa-f]{6}$/.test(currentBackground)) {
                        selectedColor = currentBackground;
                        console.log(`✅ 使用theme-colors.js中的固定主题色: ${selectedColor}`);
                    }
                }
            } catch (error) {
                console.log('⚠️ 读取theme-colors.js失败，将从Excel随机选择');
            }
        }
        
        // 如果没有固定值，则从Excel中随机选择
        if (!selectedColor) {
            console.log('📊 primary.background为空或无效，开始从Excel文件随机选择颜色...');
            
            // 检查Excel文件是否存在
            if (!fs.existsSync(excelFilePath)) {
                throw new Error('主题色.xlsx 文件不存在');
            }
            
            // 读取Excel文件
            const workbook = XLSX.readFile(excelFilePath);
            const sheetName = workbook.SheetNames[0]; // 使用第一个工作表
            const worksheet = workbook.Sheets[sheetName];
            
            console.log(`📊 正在处理工作表: ${sheetName}`);
            
            // 将工作表转换为JSON数据
            const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            
            if (data.length === 0) {
                throw new Error('Excel文件为空');
            }
            
            // 查找"主题色"列
            const headers = data[0];
            const themeColorColumnIndex = headers.findIndex(header => 
                header && header.toString().includes('主题色')
            );
            
            if (themeColorColumnIndex === -1) {
                throw new Error('未找到"主题色"列');
            }
            
            console.log(`✅ 找到主题色列，列索引: ${themeColorColumnIndex}`);
            
            // 提取主题色数据（跳过标题行）
            const themeColors = [];
            for (let i = 1; i < data.length; i++) {
                const colorValue = data[i][themeColorColumnIndex];
                if (colorValue && colorValue.toString().trim()) {
                    let color = colorValue.toString().trim();
                    // 确保颜色格式正确（以#开头）
                    if (!color.startsWith('#')) {
                        color = '#' + color;
                    }
                    // 验证颜色格式（6位十六进制）
                    if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
                        themeColors.push(color);
                    }
                }
            }
            
            if (themeColors.length === 0) {
                throw new Error('未找到有效的主题色数据');
            }
            
            console.log(`🎨 找到 ${themeColors.length} 个有效主题色:`, themeColors);
            
            // 随机选择一个颜色
            selectedColor = themeColors[Math.floor(Math.random() * themeColors.length)];
            console.log(`🎯 随机选中颜色: ${selectedColor}`);
        }
        
        // 更新theme-colors.js文件
        updateThemeColorsJS(themeColorsPath, selectedColor);
        
        // 更新theme-variables.css文件
        updateThemeVariablesCSS(themeVariablesPath, selectedColor);
        
        console.log('✅ 主题色更新完成！');
        return selectedColor;
        
    } catch (error) {
        console.error('❌ 更新主题色时发生错误:', error.message);
        throw error;
    }
}

/**
 * 更新theme-colors.js文件
 */
function updateThemeColorsJS(filePath, newColor) {
    try {
        let content = fs.readFileSync(filePath, 'utf-8');
        
        // 使用正则表达式替换background的值（支持空值）
        const backgroundRegex = /(background:\s*['"`])([^'"`]*)(['"`])/;
        const match = content.match(backgroundRegex);
        
        if (match) {
            const oldColor = match[2] || '(空)';
            content = content.replace(backgroundRegex, `$1${newColor}$3`);
            console.log(`📝 theme-colors.js: ${oldColor} → ${newColor}`);
        } else {
            throw new Error('未找到background属性');
        }
        
        fs.writeFileSync(filePath, content, 'utf-8');
        
    } catch (error) {
        console.error('❌ 更新theme-colors.js失败:', error.message);
        throw error;
    }
}

/**
 * 更新theme-variables.css文件
 */
function updateThemeVariablesCSS(filePath, newColor) {
    try {
        let content = fs.readFileSync(filePath, 'utf-8');
        
        // 使用正则表达式替换CSS变量的值
        const cssVarRegex = /(--primary-background:\s*)([^;]+)(;)/;
        const match = content.match(cssVarRegex);
        
        if (match) {
            const oldColor = match[2].trim();
            content = content.replace(cssVarRegex, `$1${newColor}$3`);
            console.log(`🎨 theme-variables.css: ${oldColor} → ${newColor}`);
        } else {
            throw new Error('未找到--primary-background变量');
        }
        
        fs.writeFileSync(filePath, content, 'utf-8');
        
    } catch (error) {
        console.error('❌ 更新theme-variables.css失败:', error.message);
        throw error;
    }
}

/**
 * 主执行函数
 */
async function main() {
    try {
        console.log('🚀 开始主题色随机更新程序...');
        const selectedColor = updateThemeFromExcel();
        console.log(`🎉 主题色已更新为: ${selectedColor}`);
        console.log('💡 请刷新浏览器查看效果！');
    } catch (error) {
        console.error('❌ 程序执行失败:', error.message);
        process.exit(1);
    }
}

// 如果直接运行此文件，则执行主函数
if (require.main === module) {
    main();
}

// 导出函数供其他模块使用
module.exports = {
    updateThemeFromExcel,
    updateThemeColorsJS,
    updateThemeVariablesCSS
};
