/**
 * Segment Global 扩展示例
 *
 * 这个文件演示如何使用扩展的代码片段标记功能
 */

// ==========================================
// 示例 1: 使用标记创建代码片段
// ==========================================

// @ft code=start name: 数组去重
/**
 * 对数组进行去重
 * @param arr 输入数组
 * @returns 去重后的数组
 */
function uniqueArray<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

// 使用示例
const numbers = [1, 2, 2, 3, 3, 4];
console.log(uniqueArray(numbers)); // [1, 2, 3, 4]
// @ft code=end


// ==========================================
// 示例 2: 防抖函数片段
// ==========================================

// @ft code=start name: 防抖函数
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function (this: any, ...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}
// @ft code=end


// ==========================================
// 示例 3: 深拷贝片段
// ==========================================

// @ft code=start name: 深度克隆
function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as any;
  }

  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as any;
  }

  if (obj instanceof Object) {
    const clonedObj: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
}
// @ft code=end


// ==========================================
// 示例 4: 异步重试片段
// ==========================================

// @ft code=start name: 异步重试
async function retry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries exceeded');
}
// @ft code=end


// ==========================================
// 使用说明
// ==========================================

/*
 * 扩展功能说明：
 *
 * 1. 代码片段标记:
 *    使用 // @ft code=start 和 // @ft code=end 包裹代码
 *    可以使用 name: 参数指定片段名称
 *
 * 2. 侧边栏面板:
 *    - "我的片段": 查看和管理已收藏的片段
 *    - "检测到的片段": 自动检测当前文件中的标记片段
 *
 * 3. 操作功能:
 *    - 点击片段可以插入到当前编辑器
 *    - 右键可以复制代码
 *    - CodeLens 按钮可以直接收藏标记的片段
 *
 * 4. 分类管理:
 *    - 支持创建多个分类
 *    - 可以对片段进行分类管理
 */
