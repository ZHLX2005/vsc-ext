# Segment Global - 代码片段管理器

一个强大的 VSCode 代码片段收藏和管理扩展，支持自动检测和分类管理。

## 功能特性

### 1. 侧边栏面板
- **我的片段**: 查看和管理所有收藏的代码片段
- **检测到的片段**: 自动检测当前文件中的标记片段

### 2. 代码片段标记
使用特殊标记在代码中定义可收藏的片段：

```typescript
// @ft code=start name: 数组去重
function uniqueArray<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}
// @ft code=end
```

### 3. CodeLens 可点击按钮
在标记的代码上方显示快捷操作按钮：
- ❤️ 收藏片段 - 一键收藏到分类
- 📋 复制 - 复制代码到剪贴板

### 4. 分类管理
- 创建多个分类来组织片段
- 支持删除和重命名分类
- 删除分类时自动删除其下所有片段

### 5. 快速操作
- 插入片段到当前编辑器
- 复制片段代码
- 删除片段
- 重命名片段

## 使用方法

### 标记代码片段

在代码中使用以下格式标记片段：

```javascript
// @ft code=start name: 片段名称
// 你的代码在这里
// @ft code=end
```

`name` 参数是可选的，如果不指定会自动生成名称。

### 收藏片段

**方式一**: 通过侧边栏
1. 打开"检测到的片段"面板
2. 右键点击片段，选择"收藏此片段"
3. 选择要保存的分类

**方式二**: 通过 CodeLens
1. 在代码编辑器中找到标记的片段
2. 点击片段上方的"❤️ 收藏片段"按钮
3. 选择要保存的分类

**方式三**: 手动添加
1. 选中要收藏的代码（或不选则收藏整个文件）
2. 点击侧边栏的"+"按钮
3. 填写名称和描述，选择分类

### 使用收藏的片段

1. 打开"我的片段"面板
2. 展开分类找到想要的片段
3. 右键点击选择"插入代码"或"复制代码"

## 项目结构

```
segment-global/
├── src/
│   ├── extension.ts              # 扩展入口
│   ├── types.ts                  # 类型定义
│   ├── storageManager.ts         # 存储管理
│   ├── snippetTreeProvider.ts    # 片段树视图
│   ├── detectedSnippetsProvider.ts # 检测片段视图
│   ├── snippetDetector.ts        # 片段检测器
│   └── snippetCodeLensProvider.ts # CodeLens 提供器
├── resources/
│   └── icon.svg                  # 扩展图标
├── package.json                  # 扩展配置
├── tsconfig.json                 # TypeScript 配置
└── README.md                     # 文档
```

## 开发说明

### 安装依赖
```bash
pnpm install
```

### 编译
```bash
pnpm run compile
```

### 监听模式
```bash
pnpm run watch
```

### 调试
1. 按 F5 启动扩展开发主机
2. 在新窗口中测试扩展功能

### 打包
```bash
pnpm run package
```

## 示例

参见 [demo-example.ts](demo-example.ts) 查看完整的使用示例。

## 更新日志

### 0.0.1 (2025-01-20)
- 初始版本发布
- 支持代码片段标记和检测
- 支持分类管理
- 支持 CodeLens 快捷操作
- 支持侧边栏视图

---

**享受高效的代码片段管理！**
