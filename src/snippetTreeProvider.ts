import * as vscode from 'vscode';
import { StorageManager } from './storageManager';
import { Snippet, Category } from './types';

/**
 * 树节点类型
 */
type TreeNode = CategoryTreeItem | SnippetTreeItem;

/**
 * 分类树节点
 */
export class CategoryTreeItem extends vscode.TreeItem {
  constructor(
    public readonly category: Category,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(category.name, collapsibleState);
    this.id = category.id;
    this.contextValue = 'category';
    this.iconPath = new vscode.ThemeIcon('folder');
  }
}

/**
 * 代码片段树节点
 */
export class SnippetTreeItem extends vscode.TreeItem {
  constructor(
    public readonly snippet: Snippet
  ) {
    super(snippet.name, vscode.TreeItemCollapsibleState.None);
    this.id = snippet.id;

    // 判断是否为指令类型
    const isCommand = snippet.type === 'command' || snippet.language === 'command';
    this.contextValue = isCommand ? 'command' : 'snippet';

    // 根据类型显示不同图标
    if (isCommand) {
      this.iconPath = new vscode.ThemeIcon('terminal');
    } else {
      this.iconPath = new vscode.ThemeIcon('code');
    }

    this.description = isCommand ? '指令' : snippet.language;
    this.tooltip = `${snippet.name}\n${snippet.description || '无描述'}`;
  }
}

/**
 * 代码片段树数据提供器
 */
export class SnippetTreeProvider implements vscode.TreeDataProvider<TreeNode> {
  private _onDidChangeTreeData = new vscode.EventEmitter<TreeNode | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(private storageManager: StorageManager) {}

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: TreeNode): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: TreeNode): Promise<TreeNode[]> {
    if (!element) {
      // 根节点 - 返回所有分类
      const categories = this.storageManager.getCategories();
      return categories.map(category =>
        new CategoryTreeItem(category, vscode.TreeItemCollapsibleState.Collapsed)
      );
    }

    if (element instanceof CategoryTreeItem) {
      // 分类节点 - 返回该分类下的片段
      const snippets = this.storageManager.getSnippetsByCategory(element.category.id);
      return snippets.map(snippet => new SnippetTreeItem(snippet));
    }

    return [];
  }

  /**
   * 根据ID获取节点
   */
  async getItemById(id: string): Promise<TreeNode | undefined> {
    const categories = this.storageManager.getCategories();
    const category = categories.find(c => c.id === id);
    if (category) {
      return new CategoryTreeItem(category, vscode.TreeItemCollapsibleState.Collapsed);
    }

    const snippets = this.storageManager.getSnippets();
    const snippet = snippets.find(s => s.id === id);
    if (snippet) {
      return new SnippetTreeItem(snippet);
    }

    return undefined;
  }
}
