import * as vscode from 'vscode';
import { StorageData, Snippet, Category } from './types';

/**
 * 存储管理器 - 负责代码片段的持久化存储
 */
export class StorageManager {
  private static readonly STORAGE_KEY = 'segmentGlobalData';

  constructor(private context: vscode.ExtensionContext) {}

  /**
   * 获取所有数据
   */
  getData(): StorageData {
    const data = this.context.globalState.get<StorageData>(StorageManager.STORAGE_KEY);
    if (!data) {
      // 初始化默认数据
      const defaultData: StorageData = {
        categories: [
          { id: 'default', name: '默认分类', createdAt: Date.now() }
        ],
        snippets: []
      };
      this.saveData(defaultData);
      return defaultData;
    }
    return data;
  }

  /**
   * 保存所有数据
   */
  private async saveData(data: StorageData): Promise<void> {
    await this.context.globalState.update(StorageManager.STORAGE_KEY, data);
  }

  /**
   * 获取所有分类
   */
  getCategories(): Category[] {
    return this.getData().categories;
  }

  /**
   * 获取所有片段
   */
  getSnippets(): Snippet[] {
    return this.getData().snippets;
  }

  /**
   * 根据分类ID获取片段
   */
  getSnippetsByCategory(categoryId: string): Snippet[] {
    return this.getSnippets().filter(s => s.categoryId === categoryId);
  }

  /**
   * 添加片段
   */
  async addSnippet(snippet: Omit<Snippet, 'id' | 'createdAt'>): Promise<Snippet> {
    const data = this.getData();
    const newSnippet: Snippet = {
      ...snippet,
      id: this.generateId(),
      createdAt: Date.now()
    };
    data.snippets.push(newSnippet);
    await this.saveData(data);
    return newSnippet;
  }

  /**
   * 更新片段
   */
  async updateSnippet(id: string, updates: Partial<Snippet>): Promise<boolean> {
    const data = this.getData();
    const index = data.snippets.findIndex(s => s.id === id);
    if (index === -1) return false;

    data.snippets[index] = { ...data.snippets[index], ...updates };
    await this.saveData(data);
    return true;
  }

  /**
   * 删除片段
   */
  async deleteSnippet(id: string): Promise<boolean> {
    const data = this.getData();
    const initialLength = data.snippets.length;
    data.snippets = data.snippets.filter(s => s.id !== id);
    if (data.snippets.length < initialLength) {
      await this.saveData(data);
      return true;
    }
    return false;
  }

  /**
   * 添加分类
   */
  async addCategory(name: string, parentId?: string): Promise<Category> {
    const data = this.getData();
    const newCategory: Category = {
      id: this.generateId(),
      name,
      parentId,
      createdAt: Date.now()
    };
    data.categories.push(newCategory);
    await this.saveData(data);
    return newCategory;
  }

  /**
   * 删除分类（会同时删除该分类下的所有片段）
   */
  async deleteCategory(id: string): Promise<boolean> {
    const data = this.getData();
    const initialLength = data.categories.length;
    data.categories = data.categories.filter(c => c.id !== id);
    // 同时删除该分类下的片段
    data.snippets = data.snippets.filter(s => s.categoryId !== id);

    if (data.categories.length < initialLength) {
      await this.saveData(data);
      return true;
    }
    return false;
  }

  /**
   * 重命名分类
   */
  async renameCategory(id: string, newName: string): Promise<boolean> {
    const data = this.getData();
    const category = data.categories.find(c => c.id === id);
    if (category) {
      category.name = newName;
      await this.saveData(data);
      return true;
    }
    return false;
  }

  /**
   * 生成唯一ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
