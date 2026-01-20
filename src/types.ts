/**
 * 代码片段数据结构
 */
export interface Snippet {
  id: string;
  name: string;
  code: string;
  language: string;
  categoryId: string;
  createdAt: number;
  description?: string;
  type?: 'code' | 'command';
}

/**
 * 分类/分支数据结构
 */
export interface Category {
  id: string;
  name: string;
  parentId?: string;
  type: 'code' | 'command'; // 分类类型
  createdAt: number;
}

/**
 * 检测到的代码片段
 */
export interface DetectedSnippet {
  name: string;
  code: string;
  startLine: number;
  endLine: number;
  language: string;
  filePath: string;
}

/**
 * 存储数据结构
 */
export interface StorageData {
  categories: Category[];
  snippets: Snippet[];
}
