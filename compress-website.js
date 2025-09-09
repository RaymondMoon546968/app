const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

// 要打包的文件和文件夹列表
const filesToPack = [
    'healths',
    'pages',
    'public',
    'theme-applier.js',
    'homegg.js',
    'theme-variables.css',
    'detailgg.js',
    'theme-colors.js',
    'index.html',
    'detail.html',
    'update-logo-html-only.js'
];

async function createZipArchive() {
    return new Promise((resolve, reject) => {
        console.log('🚀 开始创建压缩包...');
        console.log('='.repeat(50));
        
        // 生成压缩包文件名（带时间戳）
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
        const zipFileName = `website-package-${timestamp}.zip`;
        const zipFilePath = path.join(__dirname, zipFileName);
        
        // 创建输出流
        const output = fs.createWriteStream(zipFilePath);
        const archive = archiver('zip', {
            zlib: { level: 9 } // 设置压缩级别
        });
        
        output.on('close', () => {
            const sizeInMB = (archive.pointer() / 1024 / 1024).toFixed(2);
            console.log('\n' + '='.repeat(50));
            console.log('🎉 压缩包创建成功！');
            console.log(`📦 文件名: ${zipFileName}`);
            console.log(`📊 大小: ${sizeInMB} MB (${archive.pointer()} bytes)`);
            console.log(`📁 位置: ${zipFilePath}`);
            console.log('='.repeat(50));
            resolve(zipFilePath);
        });
        
        output.on('error', (err) => {
            console.error('❌ 创建压缩包失败:', err);
            reject(err);
        });
        
        archive.on('warning', (err) => {
            if (err.code === 'ENOENT') {
                console.warn('⚠️ 警告:', err);
            } else {
                reject(err);
            }
        });
        
        archive.on('error', (err) => {
            console.error('❌ 压缩过程中出错:', err);
            reject(err);
        });
        
        // 连接输出流
        archive.pipe(output);
        
        console.log('📋 开始添加文件到压缩包...\n');
        
        // 添加文件和文件夹
        let addedCount = 0;
        let skippedCount = 0;
        
        filesToPack.forEach(item => {
            const itemPath = path.join(__dirname, item);
            
            if (!fs.existsSync(itemPath)) {
                console.log(`⚠️ 跳过不存在的项目: ${item}`);
                skippedCount++;
                return;
            }
            
            const stats = fs.statSync(itemPath);
            
            if (stats.isDirectory()) {
                // 添加整个文件夹
                archive.directory(itemPath, item);
                console.log(`📁 已添加文件夹: ${item}/`);
                addedCount++;
            } else if (stats.isFile()) {
                // 添加单个文件
                archive.file(itemPath, { name: item });
                console.log(`📄 已添加文件: ${item}`);
                addedCount++;
            }
        });
        
        console.log(`\n📊 统计信息:`);
        console.log(`   - 成功添加: ${addedCount} 项`);
        console.log(`   - 跳过项目: ${skippedCount} 项`);
        console.log('\n🔄 正在压缩，请稍等...');
        
        // 完成压缩
        archive.finalize();
    });
}

// 主函数
async function main() {
    try {
        console.log('📦 网站文件压缩工具');
        console.log('='.repeat(50));
        console.log('📍 工作目录:', __dirname);
        console.log('⏰ 开始时间:', new Date().toLocaleString());
        
        await createZipArchive();
        
        console.log('✅ 压缩任务完成！');
        
    } catch (error) {
        console.error('\n❌ 压缩失败:', error.message);
        process.exit(1);
    }
}

// 如果直接运行此文件
if (require.main === module) {
    main();
}

module.exports = { createZipArchive, filesToPack };
