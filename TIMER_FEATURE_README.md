# 积分墙任务计时器功能说明

## 功能概述

在detail页面的右下角添加了一个15秒倒计时的任务计时器，用户需要满足以下两个条件才能完成任务：
1. 等待15秒倒计时结束
2. 滚动页面到底部

## 功能特点

### 1. 倒计时显示
- 大字体显示剩余秒数
- 圆形进度条动态显示倒计时进度
- 时钟图标增强视觉效果

### 2. 滚动检测
- 实时检测用户是否滚动到页面底部
- 滚动到底部后显示绿色勾选标记
- 未滚动到底部会有动画提示

### 3. 任务完成提示
- 当倒计时结束且用户已滚动到底部时，显示"Task Complete!"
- 显示绿色完成图标和动画效果
- 提供"Continue"按钮供用户点击继续

### 4. 智能提示
- 如果时间到了但用户还没滚动到底部，会有震动警告
- 滚动提示文字会变成黄色并提醒"Please scroll to bottom!"
- 滚动提示图标会持续跳动动画

## UI设计

### 配色方案
- 主背景：紫色渐变 (667eea → 764ba2)
- 完成状态：绿色渐变 (22c55e → 16a34a)
- 警告状态：黄色 (#fbbf24)

### 动画效果
- 脉冲动画：提示用户关注
- 弹跳动画：滚动提示图标
- 震动动画：时间到了但未完成任务
- 缩放进入动画：完成界面

### 响应式设计
- 桌面端：320px宽度，位于右下角
- 平板端：自适应宽度
- 移动端：全宽显示，字体大小优化

## 使用方法

### 基本使用
计时器会在页面加载时自动启动，无需额外配置。

### 跳转配置
在URL中添加`redirect`参数可以指定任务完成后的跳转地址：
```
detail.html?id=1&redirect=https://example.com/offer
```

### 修改倒计时时长
在`detail.js`中找到`initTaskTimer()`方法，修改：
```javascript
this.timerDuration = 15; // 改为你需要的秒数
```

## 文件修改说明

### 1. detail.html
添加了计时器HTML结构：
- 计时器容器
- 进度显示
- 滚动提示
- 完成界面

### 2. public/style/inpublic.css
添加了完整的计时器样式：
- 计时器布局和美化
- 动画效果定义
- 响应式适配

### 3. detail.js
添加了计时器逻辑：
- `initTaskTimer()` - 初始化计时器
- `startTimer()` - 启动倒计时
- `setupScrollDetection()` - 设置滚动检测
- `checkIfScrolledToBottom()` - 检查是否滚动到底
- `checkTaskCompletion()` - 检查任务完成状态
- `showTaskComplete()` - 显示完成界面
- `handleTaskComplete()` - 处理完成后的跳转

## 测试页面

创建了`timer-test.html`测试页面，可以独立测试计时器功能而不影响主页面。

## 自定义建议

### 修改样式
可以在`inpublic.css`中修改：
- `.task-timer-widget` - 主容器样式
- 颜色渐变
- 字体大小
- 位置和间距

### 修改逻辑
可以在`detail.js`中调整：
- 倒计时时长
- 滚动检测灵敏度（当前允许50px误差）
- 完成后的行为

### 添加数据统计
在`handleTaskComplete()`方法中可以添加：
```javascript
// 发送完成统计
fetch('/api/task-complete', {
  method: 'POST',
  body: JSON.stringify({
    articleId: this.articleId,
    duration: this.timerDuration,
    timestamp: Date.now()
  })
});
```

## 注意事项

1. 计时器位置经过优化，不会与返回顶部、返回首页按钮重叠
2. 移动端会自动适配屏幕宽度
3. 计时器会在所有detail页面显示
4. 如果需要针对特定页面显示，可以添加条件判断

## 浏览器兼容性

- Chrome/Edge: 完全支持
- Firefox: 完全支持
- Safari: 完全支持
- 移动浏览器: 完全支持

## 性能优化

- 使用CSS动画而非JavaScript动画提升性能
- 滚动检测使用防抖优化
- 进度条使用CSS transform减少重绘
