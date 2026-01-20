import * as vscode from 'vscode';
import { StorageManager } from './storageManager';
import { Snippet, Category } from './types';
import { CategoryTreeItem, SnippetTreeItem } from './snippetTreeProvider';

/**
 * 树节点类型
 */
type TreeNode = CategoryTreeItem | SnippetTreeItem;

/**
 * 代码片段专用树数据提供器
 * 只显示 type === 'code' 的分类和片段
 */
export class CodeSnippetTreeProvider implements vscode.TreeDataProvider<TreeNode> {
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
      // 根节点 - 返回所有代码类型的分类（包括空分类）
      const categories = this.storageManager.getCategoriesByType('code');
      return categories.map(category =>
        new CategoryTreeItem(category, vscode.TreeItemCollapsibleState.Collapsed)
      );
    }

    if (element instanceof CategoryTreeItem) {
      // 分类节点 - 返回该分类下的代码片段
      const snippets = this.storageManager.getSnippetsByCategory(element.category.id);
      return snippets
        .filter(s => s.type !== 'command' && s.language !== 'command')
        .map(snippet => new SnippetTreeItem(snippet));
    }

    return [];
  }
}
