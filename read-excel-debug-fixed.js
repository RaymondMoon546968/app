const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');
const { updateThemeFromExcel } = require('./theme-updater');

// 可配置的Logo名称变量（完整模式和模板模式下都使用）
let TEMPLATE_LOGO_NAME = 'xsgread.top'; // 为空时将从广告代码.xlsx的域名列自动读取

// 可配置的网站名称变量
let FOOTER_WEB_NAME = 'xsgread.top'; // 为空时将从广告代码.xlsx的域名列自动读取

// 从Excel文件中读取域名的函数
function getDomainFromExcel() {
    try {
        if (!fs.existsSync('广告代码.xlsx')) {
            console.warn('⚠️  找不到广告代码.xlsx文件，无法读取域名');
            return null;
        }

        const workbook = XLSX.readFile('广告代码.xlsx');
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const dataWithHeaders = XLSX.utils.sheet_to_json(worksheet);
        
        if (dataWithHeaders.length > 0) {
            // 查找域名列
            const possibleDomainColumns = ['域名', 'domain', 'Domain', '网站', 'website', 'site', 'url', 'URL'];
            
            for (const row of dataWithHeaders) {
                for (const col of possibleDomainColumns) {
                    if (row[col] && String(row[col]).trim()) {
                        const domainValue = String(row[col]).trim();
                        console.log(`✅ 从Excel中读取到域名: ${domainValue}`);
                        return domainValue;
                    }
                }
            }
        }
        
        console.warn('⚠️  在Excel中未找到域名信息');
        return null;
    } catch (error) {
        console.warn('⚠️  读取Excel中的域名失败:', error.message);
        return null;
    }
}

// 初始化TEMPLATE_LOGO_NAME和FOOTER_WEB_NAME，如果为空则从Excel读取域名
function initializeVariablesFromExcel() {
    console.log('\n🔧 初始化变量（TEMPLATE_LOGO_NAME和FOOTER_WEB_NAME）...');
    
    let domainFromExcel = null;
    let needsDomain = false;
    
    // 显示当前变量状态
    console.log(`📋 当前变量状态:`);
    console.log(`   TEMPLATE_LOGO_NAME: "${TEMPLATE_LOGO_NAME}"`);
    console.log(`   FOOTER_WEB_NAME: "${FOOTER_WEB_NAME}"`);
    
    // 检查是否需要从Excel读取域名
    if (!TEMPLATE_LOGO_NAME || TEMPLATE_LOGO_NAME.trim() === '') {
        console.log('🔍 TEMPLATE_LOGO_NAME为空，需要从广告代码.xlsx中读取域名...');
        needsDomain = true;
    } else {
        console.log(`✅ TEMPLATE_LOGO_NAME已设置为: "${TEMPLATE_LOGO_NAME}"`);
    }
    
    if (!FOOTER_WEB_NAME || FOOTER_WEB_NAME.trim() === '') {
        console.log('🔍 FOOTER_WEB_NAME为空，需要从广告代码.xlsx中读取域名...');
        needsDomain = true;
    } else {
        console.log(`✅ FOOTER_WEB_NAME已设置为: "${FOOTER_WEB_NAME}"`);
    }
    
    // 如果需要域名，则从Excel读取
    if (needsDomain) {
        console.log('📖 开始从广告代码.xlsx读取域名...');
        domainFromExcel = getDomainFromExcel();
        
        if (domainFromExcel) {
            console.log(`✅ 成功从Excel读取域名: "${domainFromExcel}"`);
        } else {
            console.warn('⚠️  未能从Excel读取到域名，将使用默认值');
        }
    }
    
    // 设置TEMPLATE_LOGO_NAME
    if (!TEMPLATE_LOGO_NAME || TEMPLATE_LOGO_NAME.trim() === '') {
        if (domainFromExcel) {
            TEMPLATE_LOGO_NAME = domainFromExcel;
            console.log(`✅ 已将TEMPLATE_LOGO_NAME设置为: "${TEMPLATE_LOGO_NAME}"`);
        } else {
            TEMPLATE_LOGO_NAME = 'DefaultLogo';
            console.warn(`⚠️  无法从Excel读取域名，TEMPLATE_LOGO_NAME使用默认值: "${TEMPLATE_LOGO_NAME}"`);
        }
    }
    
    // 设置FOOTER_WEB_NAME
    if (!FOOTER_WEB_NAME || FOOTER_WEB_NAME.trim() === '') {
        if (domainFromExcel) {
            FOOTER_WEB_NAME = domainFromExcel;
            console.log(`✅ 已将FOOTER_WEB_NAME设置为: "${FOOTER_WEB_NAME}"`);
        } else {
            FOOTER_WEB_NAME = 'DefaultWebsite';
            console.warn(`⚠️  无法从Excel读取域名，FOOTER_WEB_NAME使用默认值: "${FOOTER_WEB_NAME}"`);
        }
    }
    
    // 显示最终结果
    console.log(`\n📊 变量初始化完成:`);
    console.log(`   🏷️  Logo名称: "${TEMPLATE_LOGO_NAME}"`);
    console.log(`   🌐 网站名称: "${FOOTER_WEB_NAME}"`);
    console.log(`   📄 域名来源: ${domainFromExcel ? '广告代码.xlsx' : '变量预设值'}`);
    
    return { logoName: TEMPLATE_LOGO_NAME, webName: FOOTER_WEB_NAME, domain: domainFromExcel };
}

// 解析命令行参数
const args = process.argv.slice(2);
const isTemplateMode = args.includes('--templete');
const isCompressMode = args.includes('--compress');
const isCompress2Mode = args.includes('--compress2');
const showHelp = args.includes('--help') || args.includes('-h');

// 显示帮助信息
if (showHelp) {
    console.log('\n📚 脚本使用帮助');
    console.log('='.repeat(50));
    console.log('🎯 可用命令:');
    console.log('  node read-excel-debug-fixed.js              # 完整模式');
    console.log('  node read-excel-debug-fixed.js --templete   # 模板模式');
    console.log('  node read-excel-debug-fixed.js --compress   # 压缩模式');
    console.log('  node read-excel-debug-fixed.js --compress2  # 压缩模式2（包含healths文件夹）');
    console.log('  node read-excel-debug-fixed.js --help       # 显示帮助');
    console.log('\n📝 模式说明:');
    console.log('  完整模式: Excel处理 + 广告插入 + 主题更新 + 网站名称更新 + Logo生成');
    console.log('  模板模式: 清理广告 + 主题更新 + 网站名称更新 + Logo生成');
    console.log('  压缩模式: 清理旧压缩包 + 打包网站文件为ZIP（不包含healths文件夹）');
    console.log('  压缩模式2: 清理旧压缩包 + 打包网站文件为ZIP（包含healths文件夹）');
    console.log('\n🔧 配置变量:');
    const currentWebName = FOOTER_WEB_NAME || '(空值时将从广告代码.xlsx域名列读取)';
    console.log(`  FOOTER_WEB_NAME: ${currentWebName} (可修改网站名称)`);
    const currentLogoName = TEMPLATE_LOGO_NAME || '(空值时将从广告代码.xlsx域名列读取)';
    console.log(`  TEMPLATE_LOGO_NAME: ${currentLogoName} (模板模式Logo名称)`);
    console.log('='.repeat(50));
    process.exit(0);
}

// 检查无效参数
const validArgs = ['--templete', '--compress', '--compress2', '--help', '-h'];
const invalidArgs = args.filter(arg => arg.startsWith('--') && !validArgs.includes(arg));

if (invalidArgs.length > 0) {
    console.log('\n❌ 无效参数:', invalidArgs.join(', '));
    console.log('💡 使用 --help 查看可用命令\n');
    process.exit(1);
}

console.log(`\n🚀 脚本启动 - ${isCompress2Mode ? '压缩模式2' : (isCompressMode ? '压缩模式' : (isTemplateMode ? '模板模式' : '完整模式'))}`);
console.log('='.repeat(50));

if (isCompress2Mode) {
    console.log('📦 压缩模式2: 打包网站文件为ZIP压缩包（包含healths文件夹）');
} else if (isCompressMode) {
    console.log('📦 压缩模式: 打包网站文件为ZIP压缩包（不包含healths文件夹）');
} else if (isTemplateMode) {
    console.log('📝 模板模式: 清理广告代码、生成Logo和更新主题，跳过Excel处理');
    // 先初始化变量再显示
    const { logoName, webName } = initializeVariablesFromExcel();
    console.log(`🎨 Logo名称: ${logoName}`);
    console.log(`🌐 网站名称: ${webName}`);
} else {
    console.log('📊 完整模式: 执行Excel处理、广告插入、主题更新和Logo生成');
}
console.log('='.repeat(50));

// 检查文件/目录权限的辅助函数
function checkFilePermissions(filePath) {
    try {
        // 检查文件是否存在
        if (!fs.existsSync(filePath)) {
            return { exists: false, readable: false, writable: false };
        }

        // 检查读权限
        let readable = false;
        try {
            fs.accessSync(filePath, fs.constants.R_OK);
            readable = true;
        } catch (e) {
            readable = false;
        }

        // 检查写权限
        let writable = false;
        try {
            fs.accessSync(filePath, fs.constants.W_OK);
            writable = true;
        } catch (e) {
            writable = false;
        }

        return { exists: true, readable, writable };
    } catch (error) {
        return { exists: false, readable: false, writable: false, error: error.message };
    }
}

// 尝试修复文件权限
function fixFilePermissions(filePath) {
    try {
        // 尝试修改文件权限为可读写
        fs.chmodSync(filePath, 0o666);
        console.log(`🔧 已修复文件权限: ${filePath}`);
        return true;
    } catch (error) {
        console.warn(`⚠️  无法修复文件权限: ${filePath}, 错误: ${error.message}`);
        return false;
    }
}

// 读取Excel文件并调试
function readExcelToJS() {
    return new Promise((resolve, reject) => {
        try {
            console.log('开始读取 Excel 文件...');
            
            // 检查文件是否存在
            if (!fs.existsSync('广告代码.xlsx')) {
                console.error('错误：找不到文件 "广告代码.xlsx"');
                console.log('请确保文件在当前目录下，当前目录:', __dirname);
                reject(new Error('找不到文件 "广告代码.xlsx"'));
                return;
            }

        // 读取Excel文件
        const workbook = XLSX.readFile('广告代码.xlsx');
        console.log('✅ Excel文件读取成功');
        console.log('工作表列表:', workbook.SheetNames);
        
        const sheetName = workbook.SheetNames[0];
        console.log('使用工作表:', sheetName);
        
        const worksheet = workbook.Sheets[sheetName];
        
        // 转换为JSON数据
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        console.log('原始数据行数:', jsonData.length);
        console.log('前3行原始数据:', jsonData.slice(0, 3));
        
        // 转换为对象数组
        const dataWithHeaders = XLSX.utils.sheet_to_json(worksheet);
        console.log('转换后的数据行数:', dataWithHeaders.length);
        console.log('数据列名:', Object.keys(dataWithHeaders[0] || {}));
        console.log('第一行数据:', dataWithHeaders[0]);
        
        // 生成JavaScript代码
        generateHomeDetailJS(dataWithHeaders);
        
        // 在生成homegg.js和detailgg.js后，更新所有HTML文件的head标签
        updateAllHtmlFilesWithGA(dataWithHeaders);
        
        // 在生成homegg.js和detailgg.js后，自动插入到HTML文件中
        insertGGJSToHtmlFiles();            console.log('✅ Excel 处理完成');
            resolve(); // 成功完成
            
        } catch (error) {
            console.error('读取Excel文件失败:', error.message);
            console.error('错误详情:', error);
            reject(error); // 处理失败
        }
    });
}

// 更新所有HTML文件的head标签 - 新的统一函数
function updateAllHtmlFilesWithGA(data) {
    console.log('\n========== 开始更新所有HTML文件的GA代码和GPT脚本 ==========');
    
    // 查找GA列的数据
    let gaCode = '';
    
    // 尝试从多个可能的列名中找到GA代码
    const possibleGAColumns = ['GA', 'ga', 'Google Analytics', 'GoogleAnalytics', 'gtag', 'GA代码', 'GA4', 'analytics'];
    
    console.log('🔍 查找最新GA代码...');
    for (const row of data) {
        for (const col of possibleGAColumns) {
            if (row[col] && String(row[col]).trim()) {
                gaCode = String(row[col]).trim();
                console.log(`✅ 在列 "${col}" 找到最新GA代码:`, gaCode.substring(0, 100) + '...');
                break;
            }
        }
        if (gaCode) break;
    }
    
    // 如果没有找到专门的GA列，尝试从所有列中搜索包含GA相关的代码
    if (!gaCode) {
        console.log('🔍 未找到专门的GA列，搜索所有列中的GA相关代码...');
        for (const row of data) {
            for (const [key, value] of Object.entries(row)) {
                if (value && typeof value === 'string') {
                    const valueStr = value.toLowerCase();
                    if (valueStr.includes('gtag') || valueStr.includes('google-analytics') || 
                        valueStr.includes('ga4') || valueStr.includes('googletagmanager') ||
                        valueStr.includes('analytics') || valueStr.includes('measurement')) {
                        gaCode = String(value).trim();
                        console.log(`✅ 在列 "${key}" 中找到GA相关代码:`, gaCode.substring(0, 100) + '...');
                        break;
                    }
                }
            }
            if (gaCode) break;
        }
    }
    
    if (!gaCode) {
        console.warn('⚠️  未找到GA代码，将使用默认的Google Analytics 4代码示例');
        gaCode = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>`;
    }
    
    // 要处理的HTML文件
    const htmlFiles = [
        {
            path: './index.html',
            name: 'index.html'
        },
        {
            path: './detail.html',
            name: 'detail.html',
            scriptPrefix: './' // detail.html中的脚本路径需要./前缀
        }
    ];
    
    // 处理每个文件，强制更新模式
    htmlFiles.forEach(fileInfo => {
        updateSingleHtmlFileWithGA(fileInfo.path, fileInfo.name, gaCode, true); // 传入true表示强制更新
    });
    
    console.log('✅ 所有HTML文件的GA和GPT脚本强制更新完成！');
}

// 更新单个HTML文件的head标签（增强版，支持强制更新）
function updateSingleHtmlFileWithGA(filePath, fileName, gaCode, forceUpdate = false) {
    console.log(`\n--- 处理文件: ${fileName} ${forceUpdate ? '(强制更新模式)' : ''} ---`);
    
    let htmlContent = '';
    
    if (fs.existsSync(filePath)) {
        console.log(`✅ 找到文件: ${fileName}`);
        try {
            htmlContent = fs.readFileSync(filePath, 'utf8');
            console.log(`文件读取成功，长度: ${htmlContent.length}`);
        } catch (readError) {
            console.error(`❌ 读取${fileName}失败:`, readError.message);
            return;
        }
    } else {
        console.error(`❌ 找不到文件: ${fileName}`);
        return;
    }
    
    // 准备要插入的代码
    const gptScript = '    <script async src="https://securepubads.g.doubleclick.net/tag/js/gpt.js" crossorigin="anonymous"></script>';
    
    // 处理GA代码格式，确保正确的缩进
    let gaScript = '';
    if (gaCode.includes('<script')) {
        gaScript = gaCode.split('\n').map((line, index) => {
            if (index === 0) return '    ' + line;
            return line ? '    ' + line : line;
        }).join('\n');
    } else {
        gaScript = `    <script>\n${gaCode.split('\n').map(line => '        ' + line).join('\n')}\n    </script>`;
    }
    
    // 查找head标签
    const headMatch = htmlContent.match(/(<head[^>]*>)([\s\S]*?)(<\/head>)/i);
    
    if (headMatch) {
        console.log('✅ 找到head标签');
        
        let newHtmlContent = htmlContent;
        let headContent = headMatch[2];
        let contentChanged = false;
        
        if (forceUpdate) {
            console.log('🔄 强制更新模式：移除旧的GA和GPT脚本...');
            
            // 移除旧的GPT脚本
            headContent = headContent.replace(/\s*<script[^>]*src="[^"]*securepubads\.g\.doubleclick\.net\/tag\/js\/gpt\.js"[^>]*><\/script>\s*/gi, '');
            
            // 移除旧的GA脚本 - 更全面的正则表达式
            headContent = headContent.replace(/\s*<!-- Google tag \(gtag\.js\) -->[\s\S]*?<\/script>\s*/gi, '');
            headContent = headContent.replace(/\s*<script[^>]*src="[^"]*googletagmanager\.com\/gtag\/js[^"]*"[^>]*><\/script>[\s\S]*?<\/script>\s*/gi, '');
            headContent = headContent.replace(/\s*<script[^>]*>[\s\S]*?gtag[\s\S]*?<\/script>\s*/gi, '');
            headContent = headContent.replace(/\s*<script[^>]*>[\s\S]*?dataLayer[\s\S]*?<\/script>\s*/gi, '');
            
            console.log('🗑️ 已移除旧的GA和GPT脚本');
        }
        
        // 检查现有脚本
        const hasGPTScript = headContent.includes('securepubads.g.doubleclick.net/tag/js/gpt.js');
        const hasGAScript = headContent.includes('gtag') || headContent.includes('google-analytics') || headContent.includes('googletagmanager');
        
        console.log('当前脚本状态:');
        console.log('- GPT脚本存在:', hasGPTScript);
        console.log('- GA脚本存在:', hasGAScript);
        
        let scriptsToAdd = [];
        
        // 添加GPT脚本（如果不存在）
        if (!hasGPTScript) {
            scriptsToAdd.push(gptScript);
            console.log('📝 准备添加GPT脚本');
            contentChanged = true;
        }
        
        // 添加GA脚本（如果不存在或强制更新）
        if (!hasGAScript || forceUpdate) {
            scriptsToAdd.push(gaScript);
            console.log('📝 准备添加最新GA脚本');
            contentChanged = true;
        }
        
        if (scriptsToAdd.length > 0) {
            // 在head结束前插入脚本，确保格式正确
            const insertPosition = headContent.lastIndexOf('\n');
            let newHeadContent = headContent;
            
            if (insertPosition !== -1) {
                const beforeInsert = headContent.substring(0, insertPosition);
                const afterInsert = headContent.substring(insertPosition);
                newHeadContent = beforeInsert + '\n\n' + scriptsToAdd.join('\n\n') + afterInsert;
            } else {
                newHeadContent = headContent + '\n\n' + scriptsToAdd.join('\n\n') + '\n';
            }
            
            newHtmlContent = htmlContent.replace(headMatch[0], headMatch[1] + newHeadContent + headMatch[3]);
            contentChanged = true;
        } else if (forceUpdate && contentChanged) {
            // 即使没有新脚本要添加，但如果移除了旧脚本，也要更新
            newHtmlContent = htmlContent.replace(headMatch[0], headMatch[1] + headContent + headMatch[3]);
        }
        
        // 写入文件
        if (contentChanged) {
            try {
                fs.writeFileSync(filePath, newHtmlContent, 'utf8');
                console.log(`✅ ${fileName} 更新成功!`);
                console.log(`📝 已更新 ${scriptsToAdd.length} 个脚本${forceUpdate ? ' (强制更新)' : ''}`);
                
                // 输出最新的GA配置信息以便验证
                if (gaCode.includes('G-')) {
                    const gaIdMatch = gaCode.match(/G-[A-Z0-9]+/);
                    if (gaIdMatch) {
                        console.log(`🎯 GA4 ID: ${gaIdMatch[0]}`);
                    }
                }
            } catch (writeError) {
                console.error(`❌ 写入${fileName}失败:`, writeError.message);
            }
        } else {
            console.log(`ℹ️ ${fileName} 无需更新，所有脚本都是最新的`);
        }
        
    } else {
        console.error(`❌ 在${fileName}中未找到head标签`);
    }
}

// 检查并修复 index.html 的 GA 代码插入 (保留原函数作为备用)
function updateIndexHtmlWithGA(data) {
    console.log('\n========== 开始处理GA代码和更新index.html ==========');
    
    // 查找GA列的数据
    let gaCode = '';
    
    // 尝试从多个可能的列名中找到GA代码
    const possibleGAColumns = ['GA', 'ga', 'Google Analytics', 'GoogleAnalytics', 'gtag', 'GA代码', 'GA4', 'analytics'];
    
    console.log('查找GA代码...');
    for (const row of data) {
        console.log('检查行:', Object.keys(row));
        for (const col of possibleGAColumns) {
            if (row[col] && String(row[col]).trim()) {
                gaCode = String(row[col]).trim();
                console.log(`✅ 在列 "${col}" 找到GA代码:`, gaCode.substring(0, 100) + '...');
                break;
            }
        }
        if (gaCode) break;
    }
    
    // 如果没有找到专门的GA列，尝试从所有列中搜索包含GA相关的代码
    if (!gaCode) {
        console.log('未找到专门的GA列，搜索所有列中的GA相关代码...');
        for (const row of data) {
            for (const [key, value] of Object.entries(row)) {
                if (value && typeof value === 'string') {
                    const valueStr = value.toLowerCase();
                    // 扩大搜索范围
                    if (valueStr.includes('gtag') || valueStr.includes('google-analytics') || 
                        valueStr.includes('ga4') || valueStr.includes('googletagmanager') ||
                        valueStr.includes('analytics') || valueStr.includes('measurement')) {
                        gaCode = String(value).trim();
                        console.log(`✅ 在列 "${key}" 中找到GA相关代码:`, gaCode.substring(0, 100) + '...');
                        break;
                    }
                }
            }
            if (gaCode) break;
        }
    }
    
    if (!gaCode) {
        console.warn('⚠️  未找到GA代码，将使用默认的Google Analytics 4代码示例');
        // 提供一个默认的GA4代码模板
        gaCode = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>`;
    }
    
    console.log('✅ 准备更新index.html');
    
    // 检查index.html是否存在
    const indexPath = './index.html';
    let htmlContent = '';
    
    if (fs.existsSync(indexPath)) {
        console.log('✅ 找到现有的index.html文件');
        try {
            htmlContent = fs.readFileSync(indexPath, 'utf8');
            console.log('文件读取成功，长度:', htmlContent.length);
            console.log('当前head内容预览:', htmlContent.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1]?.substring(0, 200) + '...');
        } catch (readError) {
            console.error('❌ 读取index.html失败:', readError.message);
            return;
        }
    } else {
        console.error('❌ 找不到index.html文件');
        return;
    }
    
    // 准备要插入的代码
    const gptScript = '    <script async src="https://securepubads.g.doubleclick.net/tag/js/gpt.js" crossorigin="anonymous"></script>';
    
    // 处理GA代码格式，确保正确的缩进
    let gaScript = '';
    if (gaCode.includes('<script')) {
        // 如果GA代码已经包含完整的script标签，添加缩进
        gaScript = gaCode.split('\n').map((line, index) => {
            if (index === 0) return '    ' + line; // 第一行
            return line ? '    ' + line : line; // 其他行，保留空行
        }).join('\n');
    } else {
        // 如果没有script标签，添加
        gaScript = `    <script>\n${gaCode.split('\n').map(line => '        ' + line).join('\n')}\n    </script>`;
    }
    
    // 检查是否已经包含这些脚本
    const hasGPTScript = htmlContent.includes('securepubads.g.doubleclick.net/tag/js/gpt.js');
    const hasGAScript = htmlContent.includes('gtag') || htmlContent.includes('google-analytics') || 
                       htmlContent.includes(gaCode.replace(/<\/?script[^>]*>/gi, '').substring(0, 30));
    
    console.log('脚本检查结果:');
    console.log('- GPT脚本已存在:', hasGPTScript);
    console.log('- GA脚本已存在:', hasGAScript);
    
    // 查找head标签
    const headMatch = htmlContent.match(/(<head[^>]*>)([\s\S]*?)(<\/head>)/i);
    
    if (headMatch) {
        console.log('✅ 找到head标签');
        
        let headContent = headMatch[2];
        let scriptsToAdd = [];
        
        // 添加需要的脚本
        if (!hasGPTScript) {
            scriptsToAdd.push(gptScript);
            console.log('📝 准备添加GPT脚本');
        } else {
            console.log('ℹ️  GPT脚本已存在');
        }
        
        if (!hasGAScript) {
            scriptsToAdd.push(gaScript);
            console.log('📝 准备添加GA脚本');
        } else {
            console.log('ℹ️  GA脚本已存在');
        }
        
        if (scriptsToAdd.length > 0) {
            let newHtmlContent = htmlContent;
            
            // 分别处理GPT脚本和GA脚本的插入
            let gptScriptToAdd = '';
            let gaScriptToAdd = '';
            
            scriptsToAdd.forEach(script => {
                if (script.includes('securepubads.g.doubleclick.net/tag/js/gpt.js')) {
                    gptScriptToAdd = script;
                } else {
                    gaScriptToAdd = script;
                }
            });
            
            // 如果需要插入GPT脚本
            if (gptScriptToAdd) {
                // 查找Google Tag Manager脚本的结束标签位置
                const gtmScriptPattern = /<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js[^>]*><\/script>/i;
                const gtmMatch = newHtmlContent.match(gtmScriptPattern);
                
                if (gtmMatch) {
                    console.log('📝 找到GTM脚本，将GPT脚本插入到其后');
                    // 在GTM脚本后插入GPT脚本，保持原有的换行和缩进
                    newHtmlContent = newHtmlContent.replace(
                        gtmScriptPattern,
                        gtmMatch[0] + '\n' + gptScriptToAdd
                    );
                } else {
                    console.log('📝 未找到GTM脚本，将GPT脚本添加到head末尾');
                    // 如果没有找到GTM脚本，则添加到head末尾
                    newHtmlContent = newHtmlContent.replace(
                        /(<head[^>]*>)([\s\S]*?)(<\/head>)/i,
                        `$1$2\n${gptScriptToAdd}\n$3`
                    );
                }
            }
            
            // 如果需要插入GA脚本，添加到head末尾
            if (gaScriptToAdd) {
                console.log('📝 将GA脚本添加到head末尾');
                newHtmlContent = newHtmlContent.replace(
                    /(<head[^>]*>)([\s\S]*?)(<\/head>)/i,
                    `$1$2\n${gaScriptToAdd}\n$3`
                );
            }
            
            // 直接写入新文件，不创建备份
            try {
                fs.writeFileSync(indexPath, newHtmlContent, 'utf8');
                console.log('✅ index.html 更新成功!');
                
                // 验证更新结果
                console.log('\n📄 验证更新结果...');
                const updatedContent = fs.readFileSync(indexPath, 'utf8');
                const updatedHeadMatch = updatedContent.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
                if (updatedHeadMatch) {
                    console.log('更新后的head内容:');
                    console.log('=====================================');
                    console.log(updatedHeadMatch[1]);
                    console.log('=====================================');
                    
                    // 检查插入是否成功
                    const hasGPTAfter = updatedContent.includes('securepubads.g.doubleclick.net/tag/js/gpt.js');
                    const hasGAAfter = updatedContent.includes('gtag') || updatedContent.includes('google-analytics');
                    
                    console.log('\n验证结果:');
                    console.log('- GPT脚本插入成功:', hasGPTAfter);
                    console.log('- GA脚本插入成功:', hasGAAfter);
                } else {
                    console.warn('⚠️  无法验证head标签内容');
                }
                
            } catch (writeError) {
                console.error('❌ 写入文件失败:', writeError.message);
                console.log('\n请手动将以下内容添加到index.html的</head>标签之前:');
                console.log('=====================================');
                scriptsToAdd.forEach(script => {
                    console.log(script);
                });
                console.log('=====================================');
            }
            
            console.log('\n📄 已添加的脚本:');
            scriptsToAdd.forEach((script, index) => {
                console.log(`${index + 1}. ${script.replace(/\s+/g, ' ').substring(0, 80)}...`);
            });
        } else {
            console.log('ℹ️  所有必要的脚本都已存在，无需更新');
        }
        
    } else {
        console.error('❌ 未找到head标签');
        console.log('HTML文件开头500字符:');
        console.log(htmlContent.substring(0, 500));
    }
}

// 广告代码解析函数（保持原有逻辑）
function parseDefineSlotCode(code) {
    if (!code || typeof code !== 'string') {
        return null;
    }
    
    const patterns = [
        /googletag\.defineSlot\s*\(\s*["']([^"']+)["']\s*,\s*(\[[^\]]+\])\s*,\s*["']([^"']+)["']\s*\)/i,
        /defineSlot\s*\(\s*["']([^"']+)["']\s*,\s*(\[[^\]]+\])\s*,\s*["']([^"']+)["']\s*\)/i,
        /["']([^"']+\/[^"']+)["']\s*,\s*(\[[^\]]+\])\s*,\s*["']([^"']+)["']/i
    ];
    
    for (let i = 0; i < patterns.length; i++) {
        const match = code.match(patterns[i]);
        if (match) {
            const slot = match[1];
            const sizeString = match[2];
            const divId = match[3];
            
            let size;
            try {
                size = JSON.parse(sizeString);
                if (!Array.isArray(size) || size.length !== 2) {
                    throw new Error('尺寸格式不正确');
                }
            } catch (e) {
                size = [300, 250];
            }
            
            return {
                slot: slot,
                size: size,
                id: divId,
                divId: divId
            };
        }
    }
    
    return null;
}

// 广告类型判断函数（保持原有逻辑）
function getAdType(adName, slotPath = '') {
    if (!adName && !slotPath) {
        return 'banner';
    }
    
    const combinedName = (adName + ' ' + slotPath).toLowerCase().trim();
    
    if (combinedName.includes('home_anchor') || combinedName.includes('detail_anchor') || combinedName.includes('anchor')) {
        return 'anchor';
    }
    
    if (combinedName.includes('inter')) {
        return 'interstitial';
    }
    
    const homeNumberMatch = combinedName.match(/home\s*(\d+)/);
    const detailNumberMatch = combinedName.match(/detail\s*(\d+)/);
    
    if (homeNumberMatch || detailNumberMatch) {
        return 'banner';
    }
    
    if ((combinedName.includes('home') || combinedName.includes('detail')) && !combinedName.includes('anchor')) {
        return 'banner';
    }
    
    return 'banner';
}

// 生成homegg.js和detailgg.js文件
function generateHomeDetailJS(data) {
    console.log('\n========== 开始生成 homegg.js 和 detailgg.js 文件 ==========');
    
    let jsContentHome = `// 自动生成的首页广告配置文件 - 生成时间: ${new Date().toLocaleString()}

`;
    let jsContentDetail = `// 自动生成的详情页广告配置文件 - 生成时间: ${new Date().toLocaleString()}

`;

    // 分类处理不同类型的广告
    const bannerAdsHome = [];
    const bannerAdsDetail = [];
    const anchorAdsHome = [];
    const anchorAdsDetail = [];
    const interstitialAds = [];
    
    data.forEach((row, index) => {
        // 获取广告位名称：优先从域名列获取
        let adName = '';
        if (row['域名']) {
            adName = String(row['域名']).trim();
        } else {
            const possibleNameColumns = ['广告位名称', 'name', 'Name', '广告名称', '位置', 'position', '名称', 'adName'];
            for (const col of possibleNameColumns) {
                if (row[col]) {
                    adName = String(row[col]).trim();
                    break;
                }
            }
        }
        
        // 获取广告代码：优先从广告位列获取
        let adCode = '';
        if (row['广告位'] && String(row['广告位']).includes('googletag.defineSlot')) {
            adCode = String(row['广告位']).trim();
        } else {
            const possibleCodeColumns = ['广告位代码', '广告代码', 'code', 'adCode', 'defineSlot', 'slot', '代码'];
            for (const col of possibleCodeColumns) {
                if (row[col] && String(row[col]).includes('googletag.defineSlot')) {
                    adCode = String(row[col]).trim();
                    break;
                }
            }
        }
        
        // 添加调试信息
        if (index < 3) {
            console.log(`调试行${index}: adName="${adName}", adCode长度=${adCode.length}`);
            console.log(`  parsedAd存在: ${!!parseDefineSlotCode(adCode)}`);
            if (parseDefineSlotCode(adCode)) {
                const parsedAd = parseDefineSlotCode(adCode);
                console.log(`  slot: ${parsedAd.slot}`);
                console.log(`  包含home: ${parsedAd.slot.includes('home')}`);
                console.log(`  包含detail: ${parsedAd.slot.includes('detail')}`);
            }
        }
        
        if (!adCode) {
            for (const [key, value] of Object.entries(row)) {
                if (value && String(value).includes('googletag.defineSlot')) {
                    adCode = String(value).trim();
                    break;
                }
            }
        }
        
        if (adCode) {
            const parsedAd = parseDefineSlotCode(adCode);
            
            if (parsedAd) {
                const adType = getAdType(adName, parsedAd.slot);
                
                // 根据slot是否包含home或detail来分类
                const isHome = parsedAd.slot.includes('home');
                const isDetail = parsedAd.slot.includes('detail');
                
                switch (adType) {
                    case 'anchor':
                        if (isHome) {
                            anchorAdsHome.push({ slot: parsedAd.slot });
                        } else if (isDetail) {
                            anchorAdsDetail.push({ slot: parsedAd.slot });
                        }
                        break;
                    case 'interstitial':
                        interstitialAds.push({ slot: parsedAd.slot });
                        break;
                    case 'banner':
                    default:
                        if (isHome) {
                            bannerAdsHome.push(parsedAd);
                        } else if (isDetail) {
                            bannerAdsDetail.push(parsedAd);
                        }
                        break;
                }
            }
        }
    });

    console.log(`首页横幅广告: ${bannerAdsHome.length} 个`);
    console.log(`首页锚点广告: ${anchorAdsHome.length} 个`);
    console.log(`详情页横幅广告: ${bannerAdsDetail.length} 个`);
    console.log(`详情页锚点广告: ${anchorAdsDetail.length} 个`);
    console.log(`插页广告: ${interstitialAds.length} 个`);

    // 生成首页广告配置代码
    function generateAdConfig(jsContent, bannerAds, anchorAds, pageType) {
        jsContent += `// 横幅广告配置列表\nconst bannerAdList = [\n`;
        if (bannerAds.length === 0) {
            jsContent += `  // 暂无横幅广告配置\n`;
        } else {
            bannerAds.forEach((ad, index) => {
                jsContent += `  {\n    id: "${ad.id}",\n    size: [${ad.size.join(', ')}],\n    slot: "${ad.slot}",\n    divId: "${ad.divId}"\n  }${index < bannerAds.length - 1 ? ',' : ''}\n`;
            });
        }
        jsContent += `];\n\n`;

        jsContent += `// 锚点广告配置列表\nconst anchorAdList = [\n`;
        if (anchorAds.length === 0) {
            jsContent += `  // 暂无锚点广告配置\n`;
        } else {
            anchorAds.forEach((ad, index) => {
                jsContent += `  {\n    slot: "${ad.slot}"\n  }${index < anchorAds.length - 1 ? ',' : ''}\n`;
            });
        }
        jsContent += `];\n\n`;

        jsContent += `// 插页广告配置列表\nconst interstitialAdList = [\n`;
        if (interstitialAds.length === 0) {
            jsContent += `  // 暂无插页广告配置\n`;
        } else {
            interstitialAds.forEach((ad, index) => {
                jsContent += `  {\n    slot: "${ad.slot}"\n  }${index < interstitialAds.length - 1 ? ',' : ''}\n`;
            });
        }
        jsContent += `];\n\n`;

        return jsContent;
    }

    jsContentHome = generateAdConfig(jsContentHome, bannerAdsHome, anchorAdsHome, 'home');
    jsContentDetail = generateAdConfig(jsContentDetail, bannerAdsDetail, anchorAdsDetail, 'detail');

    // 添加广告管理代码到两个文件
    const commonAdCode = `// 广告管理代码
const checkGoogleAdSenseLoaded = () => {
  return window.googletag &&
    typeof window.googletag.defineSlot === 'function' &&
    typeof window.googletag.pubads === 'function' &&
    typeof window.googletag.enableServices === 'function' &&
    typeof window.googletag.display === 'function';
};

// 其他广告管理函数...
const loadBannerAd = (slotName, size, divId) => {
  try {
    console.log("Loading banner ad:", divId);
    if (!slotName) return;
    const slot = window.googletag.defineSlot(slotName, size, divId);
    if (slot) {
      slot.addService(window.googletag.pubads());
    }
  } catch (error) {
    console.error("Error loading banner ad:", error);
  }
};

const loadAnchorAd = (slotName) => {
  if (!slotName) return;
  try {
    const anchorSlot = googletag.defineOutOfPageSlot(slotName, googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR);
    if (anchorSlot) {
      anchorSlot.setTargeting("test", "anchor").addService(googletag.pubads());
    }
  } catch (error) {
    console.error("Error loading anchor ad:", error);
  }
};

const loadInterstitialAd = (slotName) => {
  if (!slotName) return;
  try {
    const interstitialSlot = window.googletag.defineOutOfPageSlot(slotName, googletag.enums.OutOfPageFormat.INTERSTITIAL);
    if (interstitialSlot) {
      interstitialSlot.addService(googletag.pubads()).setConfig({
        interstitial: { triggers: { navBar: true, unhideWindow: true } }
      });
    }
  } catch (error) {
    console.error("Error loading interstitial ad:", error);
  }
};
`;

    // 为首页生成特定的初始化逻辑
    const homeAdCode = `
const initializeAllAds = () => {
  if (!checkGoogleAdSenseLoaded()) {
    setTimeout(initializeAllAds, 100);
    return;
  }
  
  bannerAdList.forEach(ad => loadBannerAd(ad.slot, ad.size, ad.divId));

  // 直接加载首页锚点广告
  anchorAdList.forEach(ad => loadAnchorAd(ad.slot));
  
  // 加载插页广告
  interstitialAdList.forEach(ad => loadInterstitialAd(ad.slot));
  
  window.googletag.pubads().enableSingleRequest();
  window.googletag.enableServices();
  
  // 只显示DOM中已存在的广告位（首页通常广告位已预先插入）
  bannerAdList.forEach(ad => {
    const element = document.getElementById(ad.id);
    if (element) {
      try {
        window.googletag.display(ad.id);
        console.log("✅ 显示首页广告:", ad.id);
      } catch (error) {
        console.error("Error displaying home ad:", ad.id, error);
      }
    } else {
      console.log("⏳ 跳过不存在的首页广告容器:", ad.id);
    }
  });
};

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAllAds);
  } else {
    initializeAllAds();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { bannerAdList, anchorAdList, interstitialAdList };
}
`;

    // 为详情页生成特定的初始化逻辑
    const detailAdCode = `
const initializeAllAds = () => {
  if (!checkGoogleAdSenseLoaded()) {
    setTimeout(initializeAllAds, 100);
    return;
  }
  
  bannerAdList.forEach(ad => loadBannerAd(ad.slot, ad.size, ad.divId));

  // 直接加载详情页锚点广告
  anchorAdList.forEach(ad => loadAnchorAd(ad.slot));
  
  // 加载插页广告
  interstitialAdList.forEach(ad => loadInterstitialAd(ad.slot));
  
  window.googletag.pubads().enableSingleRequest();
  window.googletag.enableServices();
  
  console.log("✅ 所有广告位定义完成。");
  console.log("🔍 正在检查并显示已存在的静态广告...");

  // 仅显示页面加载时已存在的广告（静态广告）
  googletag.cmd.push(function() {
    bannerAdList.forEach(ad => {
        const element = document.getElementById(ad.id);
        if (element) {
         //   console.log(\`🎯 发现静态广告，立即显示: \${ad.id}\`);
            googletag.display(ad.id);
        } else {
         //   console.log(\`⏳ 跳过不存在的动态广告容器: \${ad.id}\`);
        }
    });
  });
};

// 全局函数：显示单个动态广告
window.displayDynamicAd = (adId) => {
    googletag.cmd.push(function() {
        console.log(\`📡 接收到显示请求，准备显示动态广告: \${adId}\`);
        const element = document.getElementById(adId);
        if (element) {
            try {
                googletag.display(adId);
                console.log(\`✅ 成功显示动态广告: \${adId}\`);
            } catch (error) {
                console.error(\`❌ 显示动态广告失败: \${adId}\`, error);
            }
        } else {
            console.error(\`❌ 找不到动态广告容器: \${adId}\`);
        }
    });
};

// 全局函数：显示所有动态广告
window.displayAllDynamicAds = () => {
  if (!checkGoogleAdSenseLoaded() || !window.googletag) {
    console.log("⏳ Google GPT未准备好，100ms后重试批量显示");
    setTimeout(window.displayAllDynamicAds, 100);
    return;
  }
  
  let displayedCount = 0;
  bannerAdList.forEach(ad => {
    const element = document.getElementById(ad.id);
    if (element) {
      try {
        window.googletag.display(ad.id);
        displayedCount++;
        console.log("🎯 批量显示广告成功:", ad.id);
      } catch (error) {
        console.error("❌ 批量显示广告失败:", ad.id, error);
      }
    }
  });
  console.log(\`📊 批量显示完成，成功显示 \${displayedCount}/\${bannerAdList.length} 个广告\`);
};

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAllAds);
  } else {
    initializeAllAds();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { bannerAdList, anchorAdList, interstitialAdList };
}
`;

    // 组合最终内容
    jsContentHome += commonAdCode + homeAdCode;
    jsContentDetail += commonAdCode + detailAdCode;

    try {
        fs.writeFileSync('./homegg.js', jsContentHome, 'utf8');
        fs.writeFileSync('./detailgg.js', jsContentDetail, 'utf8');
        console.log('✅ homegg.js 和 detailgg.js 文件生成成功!');
        
        // 新增：生成 script 标签
        generateScriptTagsFromDetailGG();
        
        // 直接插入静态广告HTML到页面
        insertStaticAdsToHTML(bannerAdsHome, bannerAdsDetail);
    } catch (error) {
        console.error('❌ 文件生成失败:', error.message);
    }
}

// 新增：读取 detailgg.js 中的 bannerAdList 并生成 script 标签
function generateScriptTagsFromDetailGG() {
    console.log('\n========== 开始从 detailgg.js 读取 bannerAdList 并生成 script 标签 ==========');
    
    const detailggPath = './detailgg.js';
    
    // 检查 detailgg.js 是否存在
    if (!fs.existsSync(detailggPath)) {
        console.warn('⚠️  detailgg.js 文件不存在，跳过 script 标签生成');
        return;
    }
    
    try {
        // 读取 detailgg.js 文件内容
        let detailggContent = fs.readFileSync(detailggPath, 'utf8');
        console.log('✅ 成功读取 detailgg.js 文件');
        
        // 解析 bannerAdList 和 anchorAdList 数组
        const adLists = extractAdListsFromJS(detailggContent);
        
        if (!adLists || (!adLists.bannerAdList || adLists.bannerAdList.length === 0)) {
            console.warn('⚠️  未找到 bannerAdList 或数组为空');
            return;
        }
        
        console.log(`📊 找到 ${adLists.bannerAdList.length} 个横幅广告位配置`);
        if (adLists.anchorAdList && adLists.anchorAdList.length > 0) {
            console.log(`📊 找到 ${adLists.anchorAdList.length} 个锚点广告位配置`);
        }
        if (adLists.interstitialAdList && adLists.interstitialAdList.length > 0) {
            console.log(`📊 找到 ${adLists.interstitialAdList.length} 个插页广告位配置`);
        }
        
        // 生成 script 标签
        const scriptTags = generateGoogleTagScripts(adLists.bannerAdList, adLists.anchorAdList, adLists.interstitialAdList);
        
        // 插入到 detail.html - 已禁用，改为使用 detailgg.js 文件
        // insertScriptTagsToDetailHTML(scriptTags);
        
        // 插入插页广告的body显示脚本 - 已禁用，改为使用 detailgg.js 文件
        // if (adLists.interstitialAdList && adLists.interstitialAdList.length > 0) {
        //     insertInterstitialDisplayScript(adLists.interstitialAdList);
        // }
        
        // 新增：将 bannerAdList 写入到 public/js/inpublic.js 的顶部
        updateInpublicJSWithBannerAdList(adLists.bannerAdList);
        
        // 新增：将 homegg.js 中的 bannerAdList 写入到 public/js/inpublic.js 作为 bannerAdListbyhome
        updateInpublicJSWithHomeBannerAdList();
        
        console.log('✅ script 标签生成和插入完成！');
        
    } catch (error) {
        console.error('❌ 处理 detailgg.js 失败:', error.message);
    }
}

// 从 detailgg.js 内容中提取 bannerAdList 和 anchorAdList
function extractAdListsFromJS(jsContent) {
    try {
        const result = {
            bannerAdList: [],
            anchorAdList: [],
            interstitialAdList: []
        };
        
        // 提取 bannerAdList
        const bannerAdListMatch = jsContent.match(/const bannerAdList = \[([\s\S]*?)\];/);
        
        if (bannerAdListMatch) {
            const arrayContent = bannerAdListMatch[1];
            const objectMatches = arrayContent.match(/\{[\s\S]*?\}/g);
            
            if (objectMatches) {
                objectMatches.forEach((objStr, index) => {
                    try {
                        const idMatch = objStr.match(/id:\s*["']([^"']+)["']/);
                        const sizeMatch = objStr.match(/size:\s*\[([^\]]+)\]/);
                        const slotMatch = objStr.match(/slot:\s*["']([^"']+)["']/);
                        const divIdMatch = objStr.match(/divId:\s*["']([^"']+)["']/);
                        
                        if (idMatch && sizeMatch && slotMatch && divIdMatch) {
                            const sizeArray = sizeMatch[1].split(',').map(s => parseInt(s.trim()));
                            
                            result.bannerAdList.push({
                                id: idMatch[1],
                                size: sizeArray,
                                slot: slotMatch[1],
                                divId: divIdMatch[1]
                            });
                            
                            console.log(`📋 解析横幅广告位 ${index + 1}: ${idMatch[1]}`);
                        }
                    } catch (parseError) {
                        console.error(`❌ 解析第 ${index + 1} 个横幅广告对象时出错:`, parseError.message);
                    }
                });
            }
        }
        
        // 提取 anchorAdList
        const anchorAdListMatch = jsContent.match(/const anchorAdList = \[([\s\S]*?)\];/);
        
        if (anchorAdListMatch) {
            const arrayContent = anchorAdListMatch[1];
            const objectMatches = arrayContent.match(/\{[\s\S]*?\}/g);
            
            if (objectMatches) {
                objectMatches.forEach((objStr, index) => {
                    try {
                        const slotMatch = objStr.match(/slot:\s*["']([^"']+)["']/);
                        
                        if (slotMatch) {
                            result.anchorAdList.push({
                                slot: slotMatch[1]
                            });
                            
                            console.log(`📋 解析锚点广告位 ${index + 1}: ${slotMatch[1]}`);
                        }
                    } catch (parseError) {
                        console.error(`❌ 解析第 ${index + 1} 个锚点广告对象时出错:`, parseError.message);
                    }
                });
            }
        }
        
        // 提取 interstitialAdList
        const interstitialAdListMatch = jsContent.match(/const interstitialAdList = \[([\s\S]*?)\];/);
        
        if (interstitialAdListMatch) {
            const arrayContent = interstitialAdListMatch[1];
            const objectMatches = arrayContent.match(/\{[\s\S]*?\}/g);
            
            if (objectMatches) {
                objectMatches.forEach((objStr, index) => {
                    try {
                        const slotMatch = objStr.match(/slot:\s*["']([^"']+)["']/);
                        
                        if (slotMatch) {
                            result.interstitialAdList.push({
                                slot: slotMatch[1]
                            });
                            
                            console.log(`📋 解析插页广告位 ${index + 1}: ${slotMatch[1]}`);
                        }
                    } catch (parseError) {
                        console.error(`❌ 解析第 ${index + 1} 个插页广告对象时出错:`, parseError.message);
                    }
                });
            }
        }
        
        return result;
        
    } catch (error) {
        console.error('❌ 提取广告列表失败:', error.message);
        return null;
    }
}

// 根据 bannerAdList、anchorAdList 和 interstitialAdList 生成 Google Tag script 标签
function generateGoogleTagScripts(bannerAdList, anchorAdList, interstitialAdList) {
    const scriptTags = [];
    
    // 生成横幅广告的合并 script 标签
    if (bannerAdList && bannerAdList.length > 0) {
        const defineSlotCalls = [];
        
        bannerAdList.forEach((ad, index) => {
            const defineSlotCall = `            googletag.defineSlot('${ad.slot}', [[300, 250], [320, 50]], '${ad.id}').addService(googletag.pubads());`;
            defineSlotCalls.push(defineSlotCall);
            console.log(`🏷️  添加第 ${index + 1} 个横幅广告位定义: ${ad.id}`);
        });
        
        const bannerScriptTag = `    <script>
        window.googletag = window.googletag || { cmd: [] };
        googletag.cmd.push(function () {
${defineSlotCalls.join('\n')}
            googletag.pubads().enableSingleRequest();
            googletag.enableServices();
        });
    </script>`;
        
        scriptTags.push(bannerScriptTag);
        console.log(`✅ 生成横幅广告合并 script 标签，包含 ${bannerAdList.length} 个广告位定义`);
    }
    
    // 生成锚点广告的 script 标签
    if (anchorAdList && anchorAdList.length > 0) {
        anchorAdList.forEach((ad, index) => {
            const anchorScriptTag = `    <script>
        // anchor
        window.googletag = window.googletag || { cmd: [] };
        let anchorSlot;
        googletag.cmd.push(() => {
            anchorSlot = googletag.defineOutOfPageSlot(
                "${ad.slot}",
                document.body.clientWidth <= 500
                    ? googletag.enums.OutOfPageFormat.TOP_ANCHOR
                    : googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR,
            );
            if (anchorSlot) {
                anchorSlot.setTargeting("test", "anchor").addService(googletag.pubads());
            }
            googletag.pubads().enableSingleRequest();
            googletag.enableServices();
        });
    </script>`;
            
            scriptTags.push(anchorScriptTag);
            console.log(`🏷️  生成第 ${index + 1} 个锚点广告 script 标签: ${ad.slot}`);
        });
        
        console.log(`✅ 生成锚点广告 script 标签，包含 ${anchorAdList.length} 个广告位定义`);
    }
    
    // 生成插页广告的 script 标签
    if (interstitialAdList && interstitialAdList.length > 0) {
        interstitialAdList.forEach((ad, index) => {
            const interstitialScriptTag = `    <script>
        // int
        window.googletag = window.googletag || { cmd: [] };
        let interstitialSlot;
        googletag.cmd.push(() => {
            // Define a web interstitial ad slot.
            interstitialSlot = googletag.defineOutOfPageSlot("${ad.slot}", googletag.enums.OutOfPageFormat.INTERSTITIAL);
            // Slot returns null if the page or device does not support interstitials.
            if (interstitialSlot) {
                // Enable optional interstitial triggers and register the slot.
                interstitialSlot.addService(googletag.pubads()).setConfig({ interstitial: { triggers: { navBar: true, unhideWindow: true, }, }, });
            }
            // Enable SRA and services.
            googletag.pubads().enableSingleRequest();
            googletag.enableServices();
        });
    </script>`;
            
            scriptTags.push(interstitialScriptTag);
            console.log(`🏷️  生成第 ${index + 1} 个插页广告 script 标签: ${ad.slot}`);
        });
        
        console.log(`✅ 生成插页广告 script 标签，包含 ${interstitialAdList.length} 个广告位定义`);
    }
    
    return scriptTags;
}

// 将 script 标签插入到 detail.html 的 head 部分
function insertScriptTagsToDetailHTML(scriptTags) {
    const detailHtmlPath = './detail.html';
    
    if (!fs.existsSync(detailHtmlPath)) {
        console.warn('⚠️  detail.html 文件不存在');
        return;
    }
    
    try {
        let htmlContent = fs.readFileSync(detailHtmlPath, 'utf8');
        console.log('✅ 成功读取 detail.html 文件');
        
        // 检查是否已经存在类似的 script 标签
        const hasGoogleTagScripts = htmlContent.includes('window.googletag = window.googletag || { cmd: [] }');
        
        if (hasGoogleTagScripts) {
            console.log('🔄 检测到已存在的 GoogleTag script，先清理旧的标签...');
            // 清理已存在的 googletag script 标签
            htmlContent = cleanExistingGoogleTagScripts(htmlContent);
        }
        
        // 查找 head 标签的结束位置
        const headEndMatch = htmlContent.match(/(\s*)(<\/head>)/i);
        
        if (headEndMatch) {
            console.log('✅ 找到 </head> 标签');
            
            const indentation = headEndMatch[1] || '    ';
            const scriptTagsString = scriptTags.join('\n\n');
            
            // 在 </head> 前插入所有 script 标签
            const newHtmlContent = htmlContent.replace(
                /(\s*)(<\/head>)/i,
                `\n${scriptTagsString}\n$1$2`
            );
            
            // 写入更新后的内容
            fs.writeFileSync(detailHtmlPath, newHtmlContent, 'utf8');
            console.log(`✅ 成功插入 ${scriptTags.length} 个 Google Tag script 标签到 detail.html`);
            
            // 验证插入结果
            const updatedContent = fs.readFileSync(detailHtmlPath, 'utf8');
            const defineSlotCount = (updatedContent.match(/googletag\.defineSlot\(/g) || []).length;
            const anchorSlotCount = (updatedContent.match(/TOP_ANCHOR|BOTTOM_ANCHOR/g) || []).length;
            const interstitialSlotCount = (updatedContent.match(/INTERSTITIAL/g) || []).length;
            
            let validationMessage = '';
            if (defineSlotCount > 0) {
                validationMessage += `${defineSlotCount} 个横幅广告定义`;
            }
            if (anchorSlotCount > 0) {
                if (validationMessage) validationMessage += ', ';
                validationMessage += `${anchorSlotCount} 个锚点广告定义`;
            }
            if (interstitialSlotCount > 0) {
                if (validationMessage) validationMessage += ', ';
                validationMessage += `${interstitialSlotCount} 个插页广告定义`;
            }
            
            if (defineSlotCount > 0 || anchorSlotCount > 0 || interstitialSlotCount > 0) {
                console.log(`✅ 验证成功: script 中包含 ${validationMessage}`);
            } else {
                console.warn(`⚠️  验证异常: 未找到任何广告定义`);
            }
            
        } else {
            console.error('❌ 在 detail.html 中未找到 </head> 标签');
        }
        
    } catch (error) {
        console.error('❌ 处理 detail.html 失败:', error.message);
    }
}

// 清理已存在的 GoogleTag script 标签
function cleanExistingGoogleTagScripts(htmlContent) {
    // 匹配并移除现有的 googletag script 标签（包括 banner 和 anchor）
    const googletagScriptPattern = /<script>[\s\S]*?window\.googletag[\s\S]*?<\/script>/gi;
    
    let cleanedContent = htmlContent;
    const matches = htmlContent.match(googletagScriptPattern);
    
    if (matches) {
        console.log(`🧹 清理 ${matches.length} 个已存在的 GoogleTag script 标签`);
        cleanedContent = htmlContent.replace(googletagScriptPattern, '');
        
        // 清理多余的空行
        cleanedContent = cleanedContent.replace(/\n{3,}/g, '\n\n');
    }
    
    return cleanedContent;
}

// 将插页广告显示脚本插入到 detail.html 的 body 开始位置
function insertInterstitialDisplayScript(interstitialAdList) {
    const detailHtmlPath = 'detail.html';
    
    if (!fs.existsSync(detailHtmlPath)) {
        console.warn('⚠️  detail.html 文件不存在');
        return;
    }
    
    try {
        let htmlContent = fs.readFileSync(detailHtmlPath, 'utf8');
        console.log('✅ 成功读取 detail.html 文件（插页广告显示脚本）');
        
        // 生成插页广告显示脚本
        const displayScripts = [];
        
        interstitialAdList.forEach((ad, index) => {
            const displayScript = `    <script>
        googletag.cmd.push(() => {
            // interstitial is true this will Display it
            if (interstitialSlot) {
                googletag.display(interstitialSlot);
            }
        });
    </script>`;
            
            displayScripts.push(displayScript);
            console.log(`🏷️  生成第 ${index + 1} 个插页广告显示脚本`);
        });
        
        // 清理已存在的插页广告显示脚本
        const existingDisplayPattern = /<script>[\s\S]*?interstitial is true this will Display it[\s\S]*?<\/script>/gi;
        
        const existingDisplayMatches = htmlContent.match(existingDisplayPattern);
        if (existingDisplayMatches) {
            console.log(`🧹 清理 ${existingDisplayMatches.length} 个已存在的插页广告显示脚本`);
            htmlContent = htmlContent.replace(existingDisplayPattern, '');
        }
        
        // 查找 <body> 标签的开始位置
        const bodyStartMatch = htmlContent.match(/(<body[^>]*>)/i);
        
        if (bodyStartMatch) {
            console.log('✅ 找到 <body> 标签');
            
            const displayScriptsString = displayScripts.join('\n');
            
            // 在 <body> 后插入插页广告显示脚本
            const newHtmlContent = htmlContent.replace(
                /(<body[^>]*>)/i,
                `$1\n${displayScriptsString}`
            );
            
            // 写入更新后的内容
            fs.writeFileSync(detailHtmlPath, newHtmlContent, 'utf8');
            console.log(`✅ 成功插入 ${displayScripts.length} 个插页广告显示脚本到 detail.html body`);
            
            // 验证插入结果
            const updatedContent = fs.readFileSync(detailHtmlPath, 'utf8');
            const displayScriptCount = (updatedContent.match(/interstitial is true this will Display it/g) || []).length;
            
            if (displayScriptCount === displayScripts.length) {
                console.log(`✅ 验证成功: body 中包含 ${displayScriptCount} 个插页广告显示脚本`);
            } else {
                console.warn(`⚠️  验证异常: 期望插入 ${displayScripts.length} 个，实际找到 ${displayScriptCount} 个`);
            }
            
        } else {
            console.error('❌ 在 detail.html 中未找到 <body> 标签');
        }
        
    } catch (error) {
        console.error('❌ 处理 detail.html body 插页广告显示脚本失败:', error.message);
    }
}

// 清除已有的广告代码
function clearExistingAds(htmlContent, pageName) {
    console.log(`🧹 正在清除${pageName}已有的广告代码...`);
    
    let originalCount = 0;
    let cleanedContent = htmlContent;
    
    // 匹配所有的广告div（包含注释和残留结构）
    const adPatterns = [
        // 匹配 <!-- 第N个广告位 --> 注释及其周围的内容
        /\s*<!--\s*第\d+个广告位\s*-->\s*[\s\S]*?(?=<div class="articles-container"|<main|$)/g,
        // 匹配连续的ads div结构
        /\s*<div class="ads"[^>]*>[\s\S]*?<\/div>\s*(?:<div class="ads"[^>]*>[\s\S]*?<\/div>\s*)*/g,
        // 匹配残留的闭合标签组合
        /\s*<\/div><\/div><\/div><\/div><\/div><\/div><\/div>\s*/g,
        // 匹配单个残留的闭合标签
        /\s*<\/div>\s*(?=<div class="articles-container"|<main)/g,
        // 匹配孤立的ads结构
        /\s*<div class="ads">\s*<div id="[^"]*"><\/div>\s*<\/div>\s*/g
    ];
    
    adPatterns.forEach((pattern, index) => {
        const beforeClean = cleanedContent;
        cleanedContent = cleanedContent.replace(pattern, '');
        if (beforeClean !== cleanedContent) {
            console.log(`   - 清除模式${index + 1}: 清理完成`);
            originalCount++;
        }
    });
    
    // 清理多余的空行
    cleanedContent = cleanedContent.replace(/\n{3,}/g, '\n\n');
    
    if (originalCount > 0) {
        console.log(`✅ ${pageName}清除完成：执行了 ${originalCount} 个清理操作`);
    } else {
        console.log(`ℹ️  ${pageName}没有发现需要清除的广告位`);
    }
    
    return cleanedContent;
}

// 直接插入静态广告HTML到页面
function insertStaticAdsToHTML(bannerAdsHome, bannerAdsDetail) {
    console.log('\n========== 开始直接插入静态广告HTML到页面 ==========');
    
    // 插入首页广告
    if (bannerAdsHome && bannerAdsHome.length > 0) {
        const firstHomeAd = bannerAdsHome[0];
        console.log(`📄 处理首页广告插入: ${firstHomeAd.divId}`);
        insertStaticAdToIndexHTML(firstHomeAd);
    }
    
    // 插入详情页广告 - 使用detailgg.js中的第一个广告ID
    insertStaticAdToDetailHTML();
    
    console.log('✅ 静态广告HTML插入完成！');
}

// 向index.html插入静态广告
function insertStaticAdToIndexHTML(bannerAd) {
    const indexPath = './index.html';
    
    if (!fs.existsSync(indexPath)) {
        console.warn(`⚠️  文件不存在: ${indexPath}`);
        return;
    }
    
    try {
        let htmlContent = fs.readFileSync(indexPath, 'utf8');
        console.log(`📄 处理首页广告插入: ${bannerAd.divId}`);
        
        // 先清除已有的广告位（所有包含 class="ads" 的div）
        htmlContent = clearExistingAds(htmlContent, '首页');
        
        // 生成静态广告HTML
        const adHTML = `    <div class="ads">
        <div id="${bannerAd.divId}"></div>
    </div>`;
        
        // 查找 .articles-container 的位置，在其前面插入广告
        const articlesContainerMatch = htmlContent.match(/(\s*)<div class="articles-container"[^>]*>/);
        
        if (articlesContainerMatch) {
            const indentation = articlesContainerMatch[1] || '    ';
            htmlContent = htmlContent.replace(
                /(\s*)<div class="articles-container"([^>]*)>/,
                `${adHTML}\n$1<div class="articles-container"$2>`
            );
            
            fs.writeFileSync(indexPath, htmlContent, 'utf8');
            console.log(`✅ 已在首页 .articles-container 前插入广告: ${bannerAd.divId}`);
        } else {
            console.warn('⚠️  在index.html中未找到 .articles-container，跳过广告插入');
        }
    } catch (error) {
        console.error(`❌ 处理index.html失败:`, error.message);
    }
}

// 向detail.html插入静态广告
function insertStaticAdToDetailHTML() {
    console.log('\n📄 开始处理详情页静态广告插入...');
    
    const detailPath = 'detail.html';
    
    if (!fs.existsSync(detailPath)) {
        console.warn(`⚠️  文件不存在: ${detailPath}`);
        return;
    }
    
    // 读取 detailgg.js 获取第一个广告ID
    const detailggPath = './detailgg.js';
    if (!fs.existsSync(detailggPath)) {
        console.warn(`⚠️  detailgg.js 文件不存在，无法获取广告ID`);
        return;
    }
    
    try {
        // 读取 detailgg.js 文件并提取第一个广告ID
        const detailggContent = fs.readFileSync(detailggPath, 'utf8');
        const bannerAdListMatch = detailggContent.match(/const bannerAdList = \[([\s\S]*?)\];/);
        
        if (!bannerAdListMatch) {
            console.warn(`⚠️  在detailgg.js中未找到bannerAdList`);
            return;
        }
        
        // 提取第一个广告的ID
        const firstAdMatch = detailggContent.match(/id:\s*["']([^"']+)["']/);
        if (!firstAdMatch) {
            console.warn(`⚠️  在detailgg.js中未找到广告ID`);
            return;
        }
        
        const firstAdId = firstAdMatch[1];
        console.log(`📋 从detailgg.js获取到第一个广告ID: ${firstAdId}`);
        
        // 读取并处理detail.html
        let htmlContent = fs.readFileSync(detailPath, 'utf8');
        
        // 先清除已有的广告位
        htmlContent = clearExistingAds(htmlContent, '详情页');
        
        // 生成静态广告HTML
        const adHTML = `    <div class="ads">
        <div id="${firstAdId}"></div>
    </div>`;
        
        // 查找 main 标签的位置，在其前面插入广告
        const mainTagMatch = htmlContent.match(/(\s*)<main[^>]*>/);
        
        if (mainTagMatch) {
            const indentation = mainTagMatch[1] || '    ';
            htmlContent = htmlContent.replace(
                /(\s*)<main([^>]*)>/,
                `${adHTML}\n$1<main$2>`
            );
            
            fs.writeFileSync(detailPath, htmlContent, 'utf8');
            console.log(`✅ 已在详情页 main 标签前插入广告: ${firstAdId}`);
        } else {
            console.warn('⚠️  在detail.html中未找到 main 标签，跳过广告插入');
        }
        
    } catch (error) {
        console.error(`❌ 处理detail.html失败:`, error.message);
    }
}

// ===== 以下是保留的有效函数 =====

// 生成动态广告插入脚本 
function generateDynamicAdsScript(remainingAds) {
    const adsData = remainingAds.map(ad => ({
        divId: ad.divId,
        htmlCode: `                            <!-- ${ad.slot || 'Dynamic Ad'} -->
                            <div id='${ad.divId}' style='min-width: 300px; min-height: 50px;'>
                                <script>
                                    googletag.cmd.push(function () { googletag.display('${ad.divId}'); });
                                </script>
                            </div>`
    }));
    
    const adsDataString = JSON.stringify(adsData);
    
    return `
    <script>
    // 详情页广告纯文本内联插入脚本 - 基于设备高度的简化版本
    (function() {
        'use strict';
        
        const remainingAds = ${adsDataString};
        let screenHeight = window.innerHeight || 850; // 获取用户手机屏幕高度，默认850px
        
        console.log('初始化基于设备高度的广告插入');
        console.log('用户屏幕高度:', screenHeight + 'px');
        console.log('广告数量:', remainingAds.length);
        
        function insertPureTextAds() {
            // 等待文章内容加载完成
            setTimeout(function() {
                const articleContent = document.getElementById('articleContent');
                if (!articleContent) {
                    console.warn('未找到articleContent容器');
                    return;
                }
                
                // 基于设备高度计算插入位置（像素单位）
                const contentHeight = articleContent.scrollHeight;
                console.log('文章内容高度:', contentHeight + 'px');
                
                // 计算每个广告应该插入的位置（基于屏幕高度的倍数）
                const insertionPositions = [];
                remainingAds.forEach((ad, index) => {
                    // 每隔一半屏幕高度插入一个广告
                    const targetPosition = (index + 1) * screenHeight * 0.5;
                    insertionPositions.push({
                        ad: ad,
                        position: Math.min(targetPosition, contentHeight - 100), // 确保不超过内容高度
                        index: index
                    });
                });
                
                console.log('计算的插入位置:', insertionPositions.map(p => p.position + 'px'));
                
                // 获取所有段落元素作为插入点候选
                const paragraphs = articleContent.querySelectorAll('p, div, span');
                console.log('找到段落元素数量:', paragraphs.length);
                
                if (paragraphs.length < 2) {
                    console.warn('段落元素不足，无法插入广告');
                    return;
                }
                
                insertionPositions.forEach((item) => {
                    try {
                        // 找到最接近目标位置的段落元素
                        let bestElement = null;
                        let bestDistance = Infinity;
                        
                        paragraphs.forEach((element) => {
                            const rect = element.getBoundingClientRect();
                            const elementTop = rect.top + window.scrollY;
                            const distance = Math.abs(elementTop - item.position);
                            
                            if (distance < bestDistance && element.textContent.trim().length > 20) {
                                bestDistance = distance;
                                bestElement = element;
                            }
                        });
                        
                        if (bestElement && bestDistance < screenHeight) {
                            // 创建广告元素
                            const adElement = document.createElement('div');
                            adElement.innerHTML = item.ad.htmlCode;
                            adElement.style.margin = '10px 0';
                            
                            // 在目标元素后面插入广告
                            bestElement.parentNode.insertBefore(adElement, bestElement.nextSibling);
                            
                            console.log('✅ 第' + (item.index + 1) + '个广告已插入: ' + item.ad.divId);
                            console.log('   目标位置: ' + item.position + 'px, 实际插入距离: ' + bestDistance + 'px');
                        } else {
                            console.warn('未找到合适的插入位置，广告' + (item.index + 1) + '跳过');
                        }
                    } catch (error) {
                        console.error('插入第' + (item.index + 1) + '个广告时出错:', error);
                    }
                });
            }, 500); // 延迟500毫秒确保文章内容完全加载
        }
        
        // 页面加载完成后插入广告
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', insertPureTextAds);
        } else {
            insertPureTextAds();
        }
        

        console.log('纯文本内联广告插入脚本加载完成');
        
    })();
    </script>`;
}


// 新增功能：将homegg.js和detailgg.js插入到HTML文件底部
function insertGGJSToHtmlFiles() {
    console.log('\n========== 开始插入homegg.js和detailgg.js到HTML文件底部 ==========');
    
    // 要处理的HTML文件路径
    const htmlFiles = [
        {
            path: './index.html',
            name: 'index.html',
            type: 'home'
        },
        {
            path: './pages/about.html',
            name: 'pages/about.html', 
            type: 'detail'
        },
        {
            path: './pages/category.html',
            name: 'pages/category.html',
            type: 'detail'
        },
        {
            path: './detail.html',
            name: 'detail.html',
            type: 'detail'
        },
        {
            path: './pages/privacy.html',
            name: 'pages/privacy.html',
            type: 'detail'
        }
    ];
    
    htmlFiles.forEach(fileInfo => {
        const scriptTag = fileInfo.type === 'home' ? 
            '    <script src="./homegg.js"></script>' : 
            '    <script src="../detailgg.js"></script>';
        insertGGJSToSingleFile(fileInfo.path, fileInfo.name, scriptTag);
    });
    
    console.log('✅ homegg.js和detailgg.js插入操作完成！');
}

// 向单个HTML文件插入广告脚本
function insertGGJSToSingleFile(filePath, fileName, scriptTag) {
    console.log(`\n--- 处理文件: ${fileName} ---`);
    
    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
        console.warn(`⚠️  文件不存在: ${filePath}`);
        return;
    }
    
    try {
        // 读取HTML文件内容
        let htmlContent = fs.readFileSync(filePath, 'utf8');
        console.log(`✅ 成功读取文件: ${fileName}`);
        
        // 检查是否已经包含相关的广告脚本（移除gg.js检查）
        const hasAdScript = htmlContent.includes('src="./homegg.js"') ||
                           htmlContent.includes('src="homegg.js"') ||
                           htmlContent.includes('src="../homegg.js"') ||
                           htmlContent.includes('src="./detailgg.js"') ||
                           htmlContent.includes('src="detailgg.js"') ||
                           htmlContent.includes('src="../detailgg.js"');
        
        if (hasAdScript) {
            console.log(`ℹ️  ${fileName} 已包含广告脚本，跳过插入`);
            return;
        }
        
        // 使用传入的scriptTag，不需要再调整路径
        let adjustedScriptTag = scriptTag;
        
        // 查找</body>标签
        const bodyEndMatch = htmlContent.match(/(\s*)(<\/body>)/i);
        
        if (bodyEndMatch) {
            console.log(`✅ 在 ${fileName} 中找到</body>标签`);
            
            // 在</body>标签前插入广告脚本
            const indentation = bodyEndMatch[1] || '    '; // 使用原有缩进或默认4个空格
            const newHtmlContent = htmlContent.replace(
                /(\s*)(<\/body>)/i,
                `${indentation}${adjustedScriptTag}\n$1$2`
            );
            
            // 写入修改后的文件
            fs.writeFileSync(filePath, newHtmlContent, 'utf8');
            console.log(`✅ 成功向 ${fileName} 插入广告脚本`);
            
            // 验证插入结果
            const updatedContent = fs.readFileSync(filePath, 'utf8');
            const hasScriptAfterUpdate = updatedContent.includes('homegg.js') || updatedContent.includes('detailgg.js');
            
            if (hasScriptAfterUpdate) {
                console.log(`✅ 验证成功: ${fileName} 中已包含gg.js脚本`);
                
                // 显示插入的位置上下文
                const contextMatch = updatedContent.match(/([\s\S]{50})<script src="[^"]*gg\.js"><\/script>([\s\S]{50})/);
                if (contextMatch) {
                    console.log('插入位置上下文:');
                    console.log('---');
                    console.log(contextMatch[0]);
                    console.log('---');
                }
            } else {
                console.error(`❌ 验证失败: ${fileName} 中未找到gg.js脚本`);
            }
            
        } else {
            console.error(`❌ 在 ${fileName} 中未找到</body>标签`);
            console.log('文件末尾100字符预览:');
            console.log(htmlContent.slice(-100));
            
            // 尝试在文件末尾添加
            console.log(`🔧 尝试在 ${fileName} 文件末尾添加script标签`);
            const newHtmlContent = htmlContent + '\n' + adjustedScriptTag + '\n';
            
            try {
                fs.writeFileSync(filePath, newHtmlContent, 'utf8');
                console.log(`✅ 成功在 ${fileName} 文件末尾添加gg.js脚本`);
            } catch (error) {
                console.error(`❌ 向 ${fileName} 添加脚本失败:`, error.message);
            }
        }
        
    } catch (error) {
        console.error(`❌ 处理文件 ${fileName} 失败:`, error.message);
    }
}

// 清理HTML文件中的广告代码（仅在模板模式下使用）
function cleanAdCodesFromHTML() {
    console.log('\n🧹 模板模式：开始清理HTML文件中的广告代码...');
    
    const htmlFiles = [
        { path: './index.html', name: 'index.html' },
        { path: './detail.html', name: 'detail.html' },
        { path: './pages/about.html', name: 'pages/about.html' },
        { path: './pages/category.html', name: 'pages/category.html' },
        { path: './pages/privacy.html', name: 'pages/privacy.html' },
    ];
    
    let cleanedFilesCount = 0;
    
    htmlFiles.forEach(fileInfo => {
        if (!fs.existsSync(fileInfo.path)) {
            console.log(`⚠️ 文件不存在: ${fileInfo.name}`);
            return;
        }
        
        try {
            let content = fs.readFileSync(fileInfo.path, 'utf8');
            let originalContent = content;
            let cleaned = false;
            
            console.log(`\n--- 清理文件: ${fileInfo.name} ---`);
            
            // 1. 清理 GPT 脚本
            const gptScriptPattern = /<script[^>]*src=["']https:\/\/securepubads\.g\.doubleclick\.net\/tag\/js\/gpt\.js["'][^>]*><\/script>/gi;
            if (gptScriptPattern.test(content)) {
                content = content.replace(gptScriptPattern, '');
                console.log('✅ 已移除 GPT 脚本');
                cleaned = true;
            }
            
            // 2. 清理 Google Analytics 脚本
            const gaScriptPattern = /<!-- Google tag \(gtag\.js\) -->[\s\S]*?<script[^>]*gtag[^>]*>[\s\S]*?<\/script>/gi;
            if (gaScriptPattern.test(content)) {
                content = content.replace(gaScriptPattern, '');
                console.log('✅ 已移除 Google Analytics 脚本');
                cleaned = true;
            }
            
            // 3. 清理 gtag 相关的独立脚本块
            const gtagScriptPattern = /<script[^>]*>[\s\S]*?gtag[\s\S]*?<\/script>/gi;
            if (gtagScriptPattern.test(content)) {
                content = content.replace(gtagScriptPattern, '');
                console.log('✅ 已移除 gtag 相关脚本');
                cleaned = true;
            }
            
            // 4. 清理 AdSense 广告位（改进版）
            const adsensePattern1 = /<ins[^>]*class=["']adsbygoogle["'][^>]*>[\s\S]*?<\/ins>/gi;
            const adsensePattern2 = /<script>[\s\S]*?\(adsbygoogle[\s\S]*?\)[\s\S]*?<\/script>/gi;
            const adsensePattern3 = /\s*\(adsbygoogle[\s\S]*?\);?\s*/gi;
            
            if (adsensePattern1.test(content)) {
                content = content.replace(adsensePattern1, '');
                console.log('✅ 已移除 AdSense 广告位标签');
                cleaned = true;
            }
            
            if (adsensePattern2.test(content)) {
                content = content.replace(adsensePattern2, '');
                console.log('✅ 已移除 AdSense 初始化脚本');
                cleaned = true;
            }
            
            if (adsensePattern3.test(content)) {
                content = content.replace(adsensePattern3, '');
                console.log('✅ 已移除残留的 AdSense 代码');
                cleaned = true;
            }
            
            // 5. 清理带有 class="ads" 的广告标签（增强版）
            let adsClassCount = 0;
            
            // 清理各种形式的 ads class
            const adsClassPatterns = [
                // 标准的 class="ads"
                /<div[^>]*class=["'][^"']*\bads\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
                // 单独的 class="ads"
                /<div[^>]*class=["']ads["'][^>]*>[\s\S]*?<\/div>/gi,
                // 包含多个class且包含ads的
                /<div[^>]*class=["'][^"']*ads[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
                // ads开头的class
                /<div[^>]*class=["']ads[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
                // 以ads结尾的class
                /<div[^>]*class=["'][^"']*ads["'][^>]*>[\s\S]*?<\/div>/gi
            ];
            
            adsClassPatterns.forEach((pattern, index) => {
                const matches = content.match(pattern);
                if (matches) {
                    adsClassCount += matches.length;
                    content = content.replace(pattern, '');
                }
            });
            
            if (adsClassCount > 0) {
                console.log(`✅ 已移除 ${adsClassCount} 个 class="ads" 的广告标签`);
                cleaned = true;
            }
            
            // 6. 清理广告相关的script标签
            const adScriptPatterns = [
                // 动态广告插入脚本
                /<script>[\s\S]*?动态广告插入[\s\S]*?<\/script>/gi,
                /<script>[\s\S]*?广告插入脚本[\s\S]*?<\/script>/gi,
                /<script>[\s\S]*?insertArticleIntervalAds[\s\S]*?<\/script>/gi,
                /<script>[\s\S]*?remainingAds[\s\S]*?<\/script>/gi,
                // 内存安全版本的广告脚本
                /<script>[\s\S]*?内存安全版本[\s\S]*?<\/script>/gi,
                /<script>[\s\S]*?safeSetTimeout[\s\S]*?<\/script>/gi,
            ];
            
            let adScriptCount = 0;
            adScriptPatterns.forEach(pattern => {
                const matches = content.match(pattern);
                if (matches) {
                    adScriptCount += matches.length;
                    content = content.replace(pattern, '');
                }
            });
            
            if (adScriptCount > 0) {
                console.log(`✅ 已移除 ${adScriptCount} 个广告相关脚本`);
                cleaned = true;
            }
            
            // 7. 清理广告样式
            const adStylePatterns = [
                // 广告相关样式
                /<style[^>]*>[\s\S]*?\.ads[\s\S]*?<\/style>/gi,
                /<style[^>]*id=["']dynamic-ad-styles["'][^>]*>[\s\S]*?<\/style>/gi,
            ];
            
            let adStyleCount = 0;
            adStylePatterns.forEach(pattern => {
                const matches = content.match(pattern);
                if (matches) {
                    adStyleCount += matches.length;
                    content = content.replace(pattern, '');
                }
            });
            
            if (adStyleCount > 0) {
                console.log(`✅ 已移除 ${adStyleCount} 个广告样式块`);
                cleaned = true;
            }
            
            // 8. 清理动态广告插入相关的Observer和事件监听器代码
            const observerPatterns = [
                /\/\/ 监听文章更新[\s\S]*?const observer = new MutationObserver[\s\S]*?startObserver\(\)[\s\S]*?}/gi,
                /const startObserver[\s\S]*?}[\s\S]*?startObserver\(\)/gi,
            ];
            
            let observerCount = 0;
            observerPatterns.forEach(pattern => {
                const matches = content.match(pattern);
                if (matches) {
                    observerCount += matches.length;
                    content = content.replace(pattern, '');
                }
            });
            
            if (observerCount > 0) {
                console.log(`✅ 已移除 ${observerCount} 个Observer相关代码块`);
                cleaned = true;
            }
            
            // 9. 清理 homegg.js 和相关广告配置文件引用
            const configFilePatterns = [
                /<script[^>]*src=["'][^"']*homegg\.js["'][^>]*><\/script>/gi,
                /<script[^>]*src=["'][^"']*gg\.js["'][^>]*><\/script>/gi,
            ];
            
            let configFileCount = 0;
            configFilePatterns.forEach(pattern => {
                const matches = content.match(pattern);
                if (matches) {
                    configFileCount += matches.length;
                    content = content.replace(pattern, '');
                }
            });
            
            if (configFileCount > 0) {
                console.log(`✅ 已移除 ${configFileCount} 个广告配置文件引用`);
                cleaned = true;
            }
            
            // 10. 清理多余的空行和空白
            content = content.replace(/\n\s*\n\s*\n/g, '\n\n');
            content = content.replace(/^\s*\n/gm, '\n'); // 移除只有空白的行
            content = content.trim(); // 清理开头和结尾的空白
            
            if (cleaned) {
                // 直接写入清理后的内容，不创建备份
                fs.writeFileSync(fileInfo.path, content, 'utf8');
                console.log(`✅ ${fileInfo.name} 广告代码清理完成`);
                cleanedFilesCount++;
            } else {
                console.log(`ℹ️ ${fileInfo.name} 无需清理广告代码`);
            }
            
        } catch (error) {
            console.error(`❌ 清理 ${fileInfo.name} 失败:`, error.message);
        }
    });
    
    console.log(`\n🎉 广告代码清理完成！共处理 ${cleanedFilesCount} 个文件`);
}

// 更新所有HTML文件中的网站名称
function updateFooterWebName() {
    console.log(`\n🌐 开始更新网站名称为: ${FOOTER_WEB_NAME}`);
    
    const htmlFiles = [
        { path: 'index.html', name: 'index.html' },
        { path: 'pages/about.html', name: 'about.html' },
        { path: 'pages/category.html', name: 'category.html' },
        { path: 'detail.html', name: 'detail.html' },
        { path: 'pages/privacy.html', name: 'privacy.html' },
        { path: 'pages/terms.html', name: 'terms.html' }
    ];
    
    let updatedFilesCount = 0;
    
    htmlFiles.forEach(fileInfo => {
        try {
            const filePath = path.join(__dirname, fileInfo.path);
            
            if (!fs.existsSync(filePath)) {
                console.log(`⚠️  ${fileInfo.name} 文件不存在，跳过`);
                return;
            }
            
            let content = fs.readFileSync(filePath, 'utf8');
            const originalContent = content;
            
            // 替换footer-copyright中的网站名称
            // 处理标准格式: "Copyright © 2025 网站名. All rights reserved."
            const footerPattern = /(Copyright © \d{4} )(.+?)(\. All rights reserved\.)/g;
            content = content.replace(footerPattern, `$1${FOOTER_WEB_NAME}$3`);
            
            // 专门处理about.html中privacy-section里的版权信息
            if (fileInfo.name === 'about.html') {
                const privacySectionPattern = /(<p>Copyright © \d{4} )(.+?)(\. All rights reserved\.<\/p>)/g;
                content = content.replace(privacySectionPattern, `$1${FOOTER_WEB_NAME}$3`);
            }
            
            if (content !== originalContent) {
                fs.writeFileSync(filePath, content, 'utf8');
                console.log(`✅ ${fileInfo.name} 网站名称更新完成`);
                updatedFilesCount++;
            } else {
                console.log(`ℹ️ ${fileInfo.name} 无需更新网站名称`);
            }
            
        } catch (error) {
            console.error(`❌ 更新 ${fileInfo.name} 失败:`, error.message);
        }
    });
    
    console.log(`\n🎉 网站名称更新完成！共处理 ${updatedFilesCount} 个文件`);
}

// 压缩网站文件功能
async function compressWebsiteFiles() {
    console.log('📦 开始压缩网站文件...');
    
    try {
        const archiver = require('archiver');
        
        // 清理旧的压缩文件
        const currentDir = __dirname;
        const files = fs.readdirSync(currentDir);
        const oldZipFiles = files.filter(file => file.startsWith('website-package-') && file.endsWith('.zip'));
        
        if (oldZipFiles.length > 0) {
            console.log(`🗑️ 发现 ${oldZipFiles.length} 个旧压缩文件，开始清理...`);
            for (const zipFile of oldZipFiles) {
                const filePath = path.join(currentDir, zipFile);
                try {
                    fs.unlinkSync(filePath);
                    console.log(`✅ 已删除: ${zipFile}`);
                } catch (error) {
                    console.log(`⚠️ 删除失败: ${zipFile} - ${error.message}`);
                }
            }
        }
        
        // 生成新的文件名
        const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
        const zipFileName = `website-package-${timestamp}.zip`;
        const output = fs.createWriteStream(zipFileName);
        const archive = archiver('zip', { zlib: { level: 9 } });
        
        console.log(`📄 创建压缩文件: ${zipFileName}`);
        
        // 处理压缩完成事件
        output.on('close', function() {
            const sizeInMB = (archive.pointer() / (1024 * 1024)).toFixed(2);
            console.log('\n' + '='.repeat(60));
            console.log('🎉 网站文件压缩完成！');
            console.log(`📁 文件名: ${zipFileName}`);
            console.log(`📊 压缩包大小: ${sizeInMB} MB`);
            console.log(`📦 包含项目: ${archive.pointer()} bytes`);
            console.log('='.repeat(60));
        });
        
        // 处理压缩错误
        output.on('error', function(err) {
            console.error('❌ 压缩过程中发生错误:', err);
        });
        
        archive.on('error', function(err) {
            console.error('❌ 创建压缩包时发生错误:', err);
        });
        
        // 连接输出流
        archive.pipe(output);
        
        // 添加文件和文件夹（不包含healths文件夹）
        const filesToCompress = [
            { source: 'pages/', dest: 'pages/' },
            { source: 'public/', dest: 'public/' },
            { source: 'theme-applier.js', dest: 'theme-applier.js' },
            { source: 'theme-applier-fixed.js', dest: 'theme-applier-fixed.js' },
            { source: 'homegg.js', dest: 'homegg.js' },
            { source: 'theme-variables.css', dest: 'theme-variables.css' },
            { source: 'detailgg.js', dest: 'detailgg.js' },
            { source: 'theme-colors.js', dest: 'theme-colors.js' },
            { source: 'index.html', dest: 'index.html' },
            { source: 'detail.html', dest: 'detail.html' },
            { source: 'detail.js', dest: 'detail.js' }
        ];
        
        let addedCount = 0;
        for (const item of filesToCompress) {
            if (fs.existsSync(item.source)) {
                const stat = fs.statSync(item.source);
                if (stat.isDirectory()) {
                    archive.directory(item.source, item.dest);
                    console.log(`📂 添加文件夹: ${item.source}`);
                } else {
                    archive.file(item.source, { name: item.dest });
                    console.log(`📄 添加文件: ${item.source}`);
                }
                addedCount++;
            } else {
                console.log(`⚠️ 文件不存在，跳过: ${item.source}`);
            }
        }
        
        console.log(`\n📊 总计添加 ${addedCount} 个项目到压缩包`);
        console.log('🔄 正在压缩文件...');
        
        // 完成压缩
        archive.finalize();
        
    } catch (error) {
        if (error.code === 'MODULE_NOT_FOUND') {
            console.error('❌ 缺少archiver模块，请先安装: npm install archiver');
        } else {
            console.error('❌ 压缩过程中发生错误:', error.message);
        }
    }
}

// 压缩网站文件功能（包含healths文件夹）
async function compressWebsiteFilesWithHealths() {
    console.log('📦 开始压缩网站文件（包含healths文件夹）...');
    
    try {
        const archiver = require('archiver');
        
        // 清理旧的压缩文件
        const currentDir = __dirname;
        const files = fs.readdirSync(currentDir);
        const oldZipFiles = files.filter(file => file.startsWith('website-package-') && file.endsWith('.zip'));
        
        if (oldZipFiles.length > 0) {
            console.log(`🗑️ 发现 ${oldZipFiles.length} 个旧压缩文件，开始清理...`);
            for (const zipFile of oldZipFiles) {
                const filePath = path.join(currentDir, zipFile);
                try {
                    fs.unlinkSync(filePath);
                    console.log(`✅ 已删除: ${zipFile}`);
                } catch (error) {
                    console.log(`⚠️ 删除失败: ${zipFile} - ${error.message}`);
                }
            }
        }
        
        // 生成新的文件名
        const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
        const zipFileName = `website-package-${timestamp}.zip`;
        const output = fs.createWriteStream(zipFileName);
        const archive = archiver('zip', { zlib: { level: 9 } });
        
        console.log(`📄 创建压缩文件: ${zipFileName}`);
        
        // 处理压缩完成事件
        output.on('close', function() {
            const sizeInMB = (archive.pointer() / (1024 * 1024)).toFixed(2);
            console.log('\n' + '='.repeat(60));
            console.log('🎉 网站文件压缩完成！');
            console.log(`📁 文件名: ${zipFileName}`);
            console.log(`📊 压缩包大小: ${sizeInMB} MB`);
            console.log(`📦 包含项目: ${archive.pointer()} bytes`);
            console.log('='.repeat(60));
        });
        
        // 处理压缩错误
        output.on('error', function(err) {
            console.error('❌ 压缩过程中发生错误:', err);
        });
        
        archive.on('error', function(err) {
            console.error('❌ 创建压缩包时发生错误:', err);
        });
        
        // 连接输出流
        archive.pipe(output);
        
        // 添加文件和文件夹（包含healths文件夹）
        const filesToCompress = [
            { source: 'healths/', dest: 'healths/' },
            { source: 'pages/', dest: 'pages/' },
            { source: 'public/', dest: 'public/' },
            { source: 'theme-applier.js', dest: 'theme-applier.js' },
            { source: 'theme-applier-fixed.js', dest: 'theme-applier-fixed.js' },
            { source: 'homegg.js', dest: 'homegg.js' },
            { source: 'theme-variables.css', dest: 'theme-variables.css' },
            { source: 'detailgg.js', dest: 'detailgg.js' },
            { source: 'theme-colors.js', dest: 'theme-colors.js' },
            { source: 'index.html', dest: 'index.html' },
            { source: 'detail.html', dest: 'detail.html' },
            { source: 'detail.js', dest: 'detail.js' }
        ];
        
        let addedCount = 0;
        for (const item of filesToCompress) {
            if (fs.existsSync(item.source)) {
                const stat = fs.statSync(item.source);
                if (stat.isDirectory()) {
                    archive.directory(item.source, item.dest);
                    console.log(`📂 添加文件夹: ${item.source}`);
                } else {
                    archive.file(item.source, { name: item.dest });
                    console.log(`📄 添加文件: ${item.source}`);
                }
                addedCount++;
            } else {
                console.log(`⚠️ 文件不存在，跳过: ${item.source}`);
            }
        }
        
        console.log(`\n📊 总计添加 ${addedCount} 个项目到压缩包`);
        console.log('🔄 正在压缩文件...');
        
        // 完成压缩
        archive.finalize();
        
    } catch (error) {
        if (error.code === 'MODULE_NOT_FOUND') {
            console.error('❌ 缺少archiver模块，请先安装: npm install archiver');
        } else {
            console.error('❌ 压缩过程中发生错误:', error.message);
        }
    }
}

// 主执行逻辑
async function runScript() {
    if (isCompress2Mode) {
        // 压缩模式2：打包网站文件（包含healths文件夹）
        console.log('\n📦 压缩模式2：开始打包网站文件（包含healths文件夹）...');
        await compressWebsiteFilesWithHealths();
        
    } else if (isCompressMode) {
        // 压缩模式：打包网站文件（不包含healths文件夹）
        console.log('\n📦 压缩模式：开始打包网站文件...');
        await compressWebsiteFiles();
        
    } else if (isTemplateMode) {
        // 模板模式：清理广告代码，更新网站名称，更新主题色，生成Logo
        
        // 初始化变量（TEMPLATE_LOGO_NAME和FOOTER_WEB_NAME）
        initializeVariablesFromExcel();
        
        console.log('\n🧹 模板模式：开始清理HTML文件中的广告代码...');
        cleanAdCodesFromHTML();
        
        // 更新网站名称
        updateFooterWebName();
        
        console.log('\n🎨 模板模式：开始更新主题色...');
        try {
            const selectedColor = updateThemeFromExcel();
            console.log(`✅ 主题色已随机更新为: ${selectedColor}`);
        } catch (error) {
            console.log('⚠️ 主题色更新失败:', error.message);
        }
        
        // 检查Canvas依赖并运行Logo生成
        console.log('\n🖼️ 模板模式：开始检查Logo生成依赖...');
        try {
            // 检查canvas模块是否可用
            require.resolve('canvas');
            console.log('✅ Canvas模块检查通过，开始生成Logo...');
            
            const { spawn } = require('child_process');
            const picProcess = spawn('node', ['pic.js', '--logo-name', TEMPLATE_LOGO_NAME], {
                stdio: 'inherit',
                cwd: __dirname
            });
            
            picProcess.on('error', (error) => {
                console.error('❌ 启动Logo生成程序失败:', error.message);
                console.log('💡 请手动运行: node pic.js --logo-name', TEMPLATE_LOGO_NAME);
            });
            
            picProcess.on('close', (picCode) => {
                console.log('\n' + '='.repeat(60));
                if (picCode === 0) {
                    console.log('🎉 模板模式任务完成！');
                    console.log('✅ 广告代码清理 - 完成');
                    console.log('✅ 网站名称更新 - 完成');
                    console.log('✅ 主题色更新 - 完成');
                    console.log('✅ Logo生成和更新 - 完成');
                    console.log('📁 Logo已移动到public目录并更新所有HTML文件');
                    console.log('🧹 所有HTML文件已清理广告相关代码');
                } else {
                    console.log('❌ Logo生成过程中出现错误');
                    console.log('✅ 广告代码清理、网站名称更新和主题色更新已完成');
                }
                console.log('='.repeat(60));
            });
            
        } catch (error) {
            console.log('⚠️ Canvas模块未安装，跳过Logo生成');
            console.log('💡 如需生成Logo，请先安装依赖: npm install canvas');
            console.log('🔄 但仍然尝试更新HTML中的Logo标签...');
            
            try {
                // 调用仅HTML更新脚本
                const { spawn } = require('child_process');
                const htmlUpdateProcess = spawn('node', ['update-logo-html-only.js', '--logo-name', TEMPLATE_LOGO_NAME], {
                    stdio: 'inherit',
                    cwd: __dirname
                });
                
                htmlUpdateProcess.on('close', (htmlCode) => {
                    console.log('\n' + '='.repeat(60));
                    console.log('🎉 模板模式任务完成（Logo图片生成跳过，HTML已更新）！');
                    console.log('✅ 广告代码清理 - 完成');
                    console.log('✅ 网站名称更新 - 完成');
                    console.log('✅ 主题色更新 - 完成');
                    if (htmlCode === 0) {
                        console.log('✅ Logo HTML标签更新 - 完成');
                    } else {
                        console.log('⚠️ Logo HTML标签更新 - 出现错误');
                    }
                    console.log('⏭️ Logo图片生成 - 跳过（缺少Canvas依赖）');
                    console.log('🧹 所有HTML文件已清理广告相关代码');
                    console.log('='.repeat(60));
                });
                
                htmlUpdateProcess.on('error', (htmlError) => {
                    console.error('❌ HTML更新脚本启动失败:', htmlError.message);
                    console.log('\n' + '='.repeat(60));
                    console.log('🎉 模板模式任务完成（跳过Logo相关操作）！');
                    console.log('✅ 广告代码清理 - 完成');
                    console.log('✅ 网站名称更新 - 完成');
                    console.log('✅ 主题色更新 - 完成');
                    console.log('⏭️ Logo生成和HTML更新 - 跳过（依赖问题）');
                    console.log('🧹 所有HTML文件已清理广告相关代码');
                    console.log('='.repeat(60));
                });
                
            } catch (htmlUpdateError) {
                console.log('\n' + '='.repeat(60));
                console.log('🎉 模板模式任务完成（跳过Logo操作）！');
                console.log('✅ 广告代码清理 - 完成');
                console.log('✅ 网站名称更新 - 完成');
                console.log('✅ 主题色更新 - 完成');
                console.log('⏭️ Logo生成和HTML更新 - 跳过（依赖问题）');
                console.log('🧹 所有HTML文件已清理广告相关代码');
                console.log('='.repeat(60));
            }
        }
        
    } else {
        // 完整模式：执行完整的Excel处理流程
        console.log('\n📊 完整模式：开始Excel数据处理...');
        
        // 初始化变量（TEMPLATE_LOGO_NAME和FOOTER_WEB_NAME）
        initializeVariablesFromExcel();
        
        // 执行读取
        readExcelToJS().then(() => {
            console.log('\n' + '='.repeat(50));
            console.log('🚀 Excel 处理完成，现在自动运行主题色更新和广告位配置...');
            console.log('='.repeat(50));
            
            // 先运行主题色更新
            try {
                console.log('🎨 正在随机更新主题色...');
                const selectedColor = updateThemeFromExcel();
                console.log(`✅ 主题色已随机更新为: ${selectedColor}`);
            } catch (error) {
                console.log('⚠️ 主题色更新失败:', error.message);
                console.log('📝 继续执行其他任务...');
            }
            
            // 更新网站名称
            updateFooterWebName();
            
            // 自动运行 TransformationID.js
            const { spawn } = require('child_process');
            const transformProcess = spawn('node', ['TransformationID.js'], {
                stdio: 'inherit',
                cwd: __dirname
            });
            
            transformProcess.on('close', (code) => {
                console.log('\n' + '='.repeat(50));
                if (code === 0) {
                    console.log('✅ 广告位配置完成！现在检查Logo生成依赖...');
                    console.log('='.repeat(50));
                    
                    // 检查canvas模块是否可用
                    try {
                        require.resolve('canvas');
                        console.log('✅ Canvas模块检查通过，开始生成Logo...');
                        
                        // 自动运行 pic.js，传递TEMPLATE_LOGO_NAME作为logo名称
                        const picProcess = spawn('node', ['pic.js', '--logo-name', TEMPLATE_LOGO_NAME], {
                            stdio: 'inherit',
                            cwd: __dirname
                        });
                        
                        picProcess.on('error', (error) => {
                            console.error('❌ 启动Logo生成程序失败:', error.message);
                            console.log('💡 请手动运行: node pic.js --logo-name ' + TEMPLATE_LOGO_NAME);
                        });
                        
                        picProcess.on('close', (picCode) => {
                            console.log('\n' + '='.repeat(60));
                            if (picCode === 0) {
                                console.log('🎉 全部任务完成！');
                                console.log('✅ Excel 数据处理 - 完成');
                                console.log('✅ 主题色更新 - 完成');
                                console.log('✅ 网站名称更新 - 完成');
                                console.log('✅ 广告位配置 - 完成');
                                console.log('✅ Logo生成和更新 - 完成');
                                console.log('📁 Logo已移动到public目录并更新所有HTML文件');
                            } else {
                                console.log('❌ Logo生成过程中出现错误');
                                console.log('✅ 前面的任务（Excel处理、主题更新、网站名称更新、广告配置）已完成');
                            }
                            console.log('='.repeat(60));
                        });
                        
                    } catch (error) {
                        console.log('⚠️ Canvas模块未安装，跳过Logo生成');
                        console.log('💡 如需生成Logo，请先安装依赖: npm install canvas');
                        console.log('\n' + '='.repeat(60));
                        console.log('🎉 任务完成（跳过Logo生成）！');
                        console.log('✅ Excel 数据处理 - 完成');
                        console.log('✅ 主题色更新 - 完成');
                        console.log('✅ 网站名称更新 - 完成');
                        console.log('✅ 广告位配置 - 完成');
                        console.log('⏭️ Logo生成 - 跳过（缺少Canvas依赖）');
                        console.log('='.repeat(60));
                    }
                    
                } else {
                    console.log('❌ 广告位配置过程中出现错误，跳过Logo生成');
                }
            });
        }).catch((error) => {
            console.error('❌ Excel 处理失败:', error);
        });
    }
}

// 新增：将 bannerAdList 更新到 public/js/inpublic.js 的顶部
function updateInpublicJSWithBannerAdList(bannerAdList) {
    console.log('\n========== 开始更新 public/js/inpublic.js 的 bannerAdList ==========');
    
    const inpublicJSPath = './public/js/inpublic.js';
    
    // 检查文件是否存在
    if (!fs.existsSync(inpublicJSPath)) {
        console.warn('⚠️  public/js/inpublic.js 文件不存在，跳过更新');
        return;
    }
    
    try {
        // 读取现有文件内容
        let inpublicContent = fs.readFileSync(inpublicJSPath, 'utf8');
        console.log('✅ 成功读取 public/js/inpublic.js 文件');
        
        // 生成 bannerAdList 的 JavaScript 代码
        const bannerAdListCode = `// 从 detailgg.js 获取的广告配置 - 自动生成于 ${new Date().toLocaleString()}
window.bannerAdList = ${JSON.stringify(bannerAdList, null, 2)};
console.log('📋 已加载 ' + window.bannerAdList.length + ' 个广告配置');

`;
        
        // 使用更简单直接的方法清除所有相关内容
        console.log('🧹 正在清除已有的 window.bannerAdList 定义...');
        
        // 找到第一个 window.bannerAdList 的位置
        const firstBannerIndex = inpublicContent.indexOf('window.bannerAdList');
        
        if (firstBannerIndex !== -1) {
            console.log('📍 找到现有的 window.bannerAdList，准备清除...');
            
            // 找到这个定义之前的注释开始位置
            let startIndex = firstBannerIndex;
            let lines = inpublicContent.substring(0, firstBannerIndex).split('\n');
            
            // 向前查找注释行
            for (let i = lines.length - 1; i >= 0; i--) {
                const line = lines[i].trim();
                if (line.startsWith('// 从 detailgg.js 获取的广告配置')) {
                    // 找到注释开始位置
                    startIndex = inpublicContent.indexOf(line);
                    break;
                }
            }
            
            // 从开始位置截取到后面，然后找到下一个重要代码块
            const afterStartContent = inpublicContent.substring(startIndex);
            
            // 查找下一个重要代码的位置（函数、类、注释等）
            const patterns = [
                /\n\/\/[^/]/,  // 下一个注释
                /\nfunction\s/,  // 函数定义
                /\nclass\s/,     // 类定义
                /\ndocument\./,  // document 调用
                /\nwindow\.(?!bannerAdList)/,  // 其他 window 属性
                /\n[a-zA-Z_$][a-zA-Z0-9_$]*\s*\(/,  // 函数调用
                /\n[a-zA-Z_$][a-zA-Z0-9_$]*\s*=/   // 变量赋值
            ];
            
            let endIndex = afterStartContent.length;
            for (const pattern of patterns) {
                const match = afterStartContent.match(pattern);
                if (match && match.index < endIndex) {
                    endIndex = match.index;
                }
            }
            
            // 清除从开始到结束的所有内容
            const beforeContent = inpublicContent.substring(0, startIndex);
            const afterContent = afterStartContent.substring(endIndex);
            
            inpublicContent = beforeContent + afterContent;
            
            // 清理多余的空行
            inpublicContent = inpublicContent.replace(/\n\s*\n\s*\n+/g, '\n\n');
            
            console.log('✅ 清除完成');
        } else {
            console.log('ℹ️  没有找到现有的 window.bannerAdList 定义');
        }
        
        // 在文件顶部插入新的 bannerAdList 定义
        const commentRegex = /^(\/\/ 公共JavaScript功能\s*\n)/;
        if (commentRegex.test(inpublicContent)) {
            inpublicContent = inpublicContent.replace(commentRegex, `$1\n${bannerAdListCode}`);
        } else {
            // 如果没找到注释，就在文件最开头插入
            inpublicContent = bannerAdListCode + inpublicContent;
        }
        
        // 写回文件
        fs.writeFileSync(inpublicJSPath, inpublicContent, 'utf8');
        
        console.log(`✅ 成功更新 public/js/inpublic.js，添加了 ${bannerAdList.length} 个广告配置`);
        console.log(`📍 配置已添加到文件顶部作为 window.bannerAdList`);
        
    } catch (error) {
        console.error('❌ 更新 public/js/inpublic.js 失败:', error.message);
    }
}

// 新增：将 homegg.js 中的 bannerAdList 更新到 public/js/inpublic.js
function updateInpublicJSWithHomeBannerAdList() {
    console.log('\n========== 开始从 homegg.js 读取 bannerAdList 并更新到 inpublic.js ==========');
    
    const homeggPath = './homegg.js';
    const inpublicJSPath = './public/js/inpublic.js';
    
    // 检查 homegg.js 是否存在
    if (!fs.existsSync(homeggPath)) {
        console.warn('⚠️  homegg.js 文件不存在，跳过 bannerAdListbyhome 更新');
        return;
    }
    
    // 检查 inpublic.js 是否存在
    if (!fs.existsSync(inpublicJSPath)) {
        console.warn('⚠️  public/js/inpublic.js 文件不存在，跳过 bannerAdListbyhome 更新');
        return;
    }
    
    try {
        // 读取 homegg.js 文件内容
        let homeggContent = fs.readFileSync(homeggPath, 'utf8');
        console.log('✅ 成功读取 homegg.js 文件');
        
        // 解析 bannerAdList 数组
        const homeBannerAdList = extractBannerAdListFromJS(homeggContent);
        
        if (!homeBannerAdList || homeBannerAdList.length === 0) {
            console.warn('⚠️  homegg.js 中未找到 bannerAdList 或数组为空');
            return;
        }
        
        console.log(`📊 从 homegg.js 找到 ${homeBannerAdList.length} 个横幅广告位配置`);
        
        // 读取现有 inpublic.js 文件内容
        let inpublicContent = fs.readFileSync(inpublicJSPath, 'utf8');
        console.log('✅ 成功读取 public/js/inpublic.js 文件');
        
        // 生成 bannerAdListbyhome 的 JavaScript 代码
        const bannerAdListByHomeCode = `// 从 homegg.js 获取的首页广告配置 - 自动生成于 ${new Date().toLocaleString()}
window.bannerAdListbyhome = ${JSON.stringify(homeBannerAdList, null, 2)};
console.log('🏠 已加载 ' + window.bannerAdListbyhome.length + ' 个首页广告配置');

`;
        
        // 清除已有的 window.bannerAdListbyhome 定义
        console.log('🧹 正在清除已有的 window.bannerAdListbyhome 定义...');
        
        const firstBannerByHomeIndex = inpublicContent.indexOf('window.bannerAdListbyhome');
        
        if (firstBannerByHomeIndex !== -1) {
            console.log('📍 找到现有的 window.bannerAdListbyhome，准备清除...');
            
            // 找到这个定义之前的注释开始位置
            let startIndex = firstBannerByHomeIndex;
            let lines = inpublicContent.substring(0, firstBannerByHomeIndex).split('\n');
            
            // 向前查找注释行
            for (let i = lines.length - 1; i >= 0; i--) {
                const line = lines[i].trim();
                if (line.startsWith('// 从 homegg.js 获取的首页广告配置')) {
                    // 找到注释开始位置
                    startIndex = inpublicContent.indexOf(line);
                    break;
                }
            }
            
            // 从开始位置截取到后面，然后找到下一个重要代码块
            const afterStartContent = inpublicContent.substring(startIndex);
            
            // 查找下一个重要代码的位置（函数、类、注释等）
            const patterns = [
                /\n\/\/[^/]/,  // 下一个注释
                /\nfunction\s/,  // 函数定义
                /\nclass\s/,     // 类定义
                /\ndocument\./,  // document 调用
                /\nwindow\.(?!bannerAdListbyhome)/,  // 其他 window 属性
                /\n[a-zA-Z_$][a-zA-Z0-9_$]*\s*\(/,  // 函数调用
                /\n[a-zA-Z_$][a-zA-Z0-9_$]*\s*=/   // 变量赋值
            ];
            
            let endIndex = afterStartContent.length;
            for (const pattern of patterns) {
                const match = afterStartContent.match(pattern);
                if (match && match.index < endIndex) {
                    endIndex = match.index;
                }
            }
            
            // 清除从开始到结束的所有内容
            const beforeContent = inpublicContent.substring(0, startIndex);
            const afterContent = afterStartContent.substring(endIndex);
            
            inpublicContent = beforeContent + afterContent;
            
            // 清理多余的空行
            inpublicContent = inpublicContent.replace(/\n\s*\n\s*\n+/g, '\n\n');
            
            console.log('✅ 清除完成');
        } else {
            console.log('ℹ️  没有找到现有的 window.bannerAdListbyhome 定义');
        }
        
        // 在 window.bannerAdList 之后插入新的 bannerAdListbyhome 定义
        const consoleLogText = "console.log('📋 已加载 ' + window.bannerAdList.length + ' 个广告配置');";
        const consoleLogIndex = inpublicContent.indexOf(consoleLogText);
        
        if (consoleLogIndex !== -1) {
            // 找到console.log行，在其后插入
            const insertIndex = inpublicContent.indexOf('\n', consoleLogIndex) + 1;
            inpublicContent = inpublicContent.substring(0, insertIndex) + '\n' + bannerAdListByHomeCode + inpublicContent.substring(insertIndex);
            console.log('✅ 在 console.log 行之后插入了 bannerAdListbyhome');
        } else {
            // 如果没找到console.log，就尝试在window.bannerAdList定义后插入
            const bannerAdListStartIndex = inpublicContent.indexOf('window.bannerAdList');
            if (bannerAdListStartIndex !== -1) {
                // 找到 window.bannerAdList 的结束位置
                const afterBannerAdList = inpublicContent.substring(bannerAdListStartIndex);
                const arrayEndMatch = afterBannerAdList.match(/\];/);
                if (arrayEndMatch) {
                    const arrayEndIndex = bannerAdListStartIndex + afterBannerAdList.indexOf(arrayEndMatch[0]) + arrayEndMatch[0].length;
                    const insertIndex = inpublicContent.indexOf('\n', arrayEndIndex) + 1;
                    inpublicContent = inpublicContent.substring(0, insertIndex) + '\n' + bannerAdListByHomeCode + inpublicContent.substring(insertIndex);
                    console.log('✅ 在 window.bannerAdList 数组之后插入了 bannerAdListbyhome');
                } else {
                    console.log('⚠️  无法找到 window.bannerAdList 数组的结束位置');
                    inpublicContent = bannerAdListByHomeCode + '\n' + inpublicContent;
                    console.log('⚠️  已在文件开头插入 bannerAdListbyhome');
                }
            } else {
                // 最后的回退方案：在文件开头插入
                console.log('⚠️  无法找到合适的插入位置，将在文件开头插入');
                inpublicContent = bannerAdListByHomeCode + '\n' + inpublicContent;
            }
        }
        
        // 写回文件
        fs.writeFileSync(inpublicJSPath, inpublicContent, 'utf8');
        
        console.log(`✅ 成功更新 public/js/inpublic.js，添加了 ${homeBannerAdList.length} 个首页广告配置`);
        console.log(`📍 配置已添加到文件中作为 window.bannerAdListbyhome`);
        
    } catch (error) {
        console.error('❌ 更新 public/js/inpublic.js 的 bannerAdListbyhome 失败:', error.message);
    }
}

// 从 JavaScript 内容中提取 bannerAdList 数组
function extractBannerAdListFromJS(jsContent) {
    try {
        // 提取 bannerAdList
        const bannerAdListMatch = jsContent.match(/const bannerAdList = \[([\s\S]*?)\];/);
        
        if (bannerAdListMatch) {
            const arrayContent = bannerAdListMatch[1];
            const objectMatches = arrayContent.match(/\{[\s\S]*?\}/g);
            
            if (objectMatches) {
                const bannerAdList = [];
                
                objectMatches.forEach(objStr => {
                    try {
                        // 清理对象字符串，确保属性名有引号
                        let cleanObjStr = objStr
                            .replace(/(\w+):/g, '"$1":')  // 属性名加引号
                            .replace(/'/g, '"')           // 单引号改双引号
                            .trim();
                        
                        const obj = JSON.parse(cleanObjStr);
                        bannerAdList.push(obj);
                    } catch (parseError) {
                        console.warn('⚠️  解析广告对象失败:', objStr.substring(0, 50) + '...');
                    }
                });
                
                return bannerAdList;
            }
        }
        
        console.warn('⚠️  未找到有效的 bannerAdList 定义');
        return [];
        
    } catch (error) {
        console.error('❌ 解析 bannerAdList 失败:', error.message);
        return [];
    }
}

// 启动脚本
runScript();