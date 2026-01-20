import * as vscode from 'vscode';
import { DetectedSnippet } from './types';

/**
 * 检测到的片段树节点
 */
export class DetectedSnippetTreeItem extends vscode.TreeItem {
  constructor(
    public readonly snippet: DetectedSnippet
  ) {
    super(snippet.name, vscode.TreeItemCollapsibleState.None);
    this.id = `${snippet.filePath}-${snippet.startLine}`;
    this.contextValue = 'detectedSnippet';
    this.iconPath = new vscode.ThemeIcon('search');
    this.description = `${snippet.filePath}:${snippet.startLine + 1}`;
    this.tooltip = `检测位置: ${snippet.filePath}:${snippet.startLine + 1}\n语言: ${snippet.language}`;
  }
}

/**
 * 检测到的片段树数据提供器
 */
export class DetectedSnippetsProvider implements vscode.TreeDataProvider<DetectedSnippetTreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<DetectedSnippetTreeItem | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  private detectedSnippets: DetectedSnippet[] = [];

  refresh(snippets?: DetectedSnippet[]): void {
    if (snippets !== undefined) {
      this.detectedSnippets = snippets;
    }
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: DetectedSnippetTreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(element?: DetectedSnippetTreeItem): DetectedSnippetTreeItem[] {
    if (!element) {
      return this.detectedSnippets.map(s => new DetectedSnippetTreeItem(s));
    }
    return [];
  }

  /**
   * 清空检测到的片段
   */
  clear(): void {
    this.detectedSnippets = [];
    this.refresh();
  }

  /**
   * 获取所有检测到的片段
   */
  getAllDetectedSnippets(): DetectedSnippet[] {
    return [...this.detectedSnippets];
  }
}
