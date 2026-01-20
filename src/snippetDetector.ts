import * as vscode from 'vscode';
import { DetectedSnippet } from './types';

/**
 * 代码片段检测器 - 检测特殊标记的代码片段
 * 标记格式: // @ft code=start 和 // @ft code=end
 */
export class SnippetDetector {
  private static readonly START_MARK = '// @ft code=start';
  private static readonly END_MARK = '// @ft code=end';

  /**
   * 从文档中检测所有标记的代码片段
   */
  static detectFromDocument(document: vscode.TextDocument): DetectedSnippet[] {
    const snippets: DetectedSnippet[] = [];
    const text = document.getText();
    const lines = text.split('\n');

    let currentSnippet: {
      name: string;
      startLine: number;
      codeLines: string[];
    } | null = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // 检测开始标记
      if (line.startsWith(this.START_MARK)) {
        // 提取片段名称（可选）
        const nameMatch = line.match(/name:\s*(.+?)(?:\s|$)/);
        const name = nameMatch ? nameMatch[1].trim() : `片段 ${snippets.length + 1}`;

        currentSnippet = {
          name,
          startLine: i,
          codeLines: []
        };
        continue;
      }

      // 检测结束标记
      if (line.startsWith(this.END_MARK) && currentSnippet) {
        snippets.push({
          name: currentSnippet.name,
          code: currentSnippet.codeLines.join('\n'),
          startLine: currentSnippet.startLine,
          endLine: i - 1,
          language: document.languageId,
          filePath: document.uri.fsPath
        });
        currentSnippet = null;
        continue;
      }

      // 收集代码行
      if (currentSnippet) {
        currentSnippet.codeLines.push(lines[i]);
      }
    }

    return snippets;
  }

  /**
   * 从当前活动的编辑器中检测片段
   */
  static detectFromActiveEditor(): DetectedSnippet[] {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      return [];
    }

    return this.detectFromDocument(editor.document);
  }

  /**
   * 从工作区所有打开的文档中检测片段
   */
  static detectFromAllDocuments(): DetectedSnippet[] {
    const allSnippets: DetectedSnippet[] = [];

    for (const document of vscode.workspace.textDocuments) {
      const snippets = this.detectFromDocument(document);
      allSnippets.push(...snippets);
    }

    return allSnippets;
  }

  /**
   * 从选中的文本创建检测片段
   */
  static createFromSelection(): DetectedSnippet | null {
    const editor = vscode.window.activeTextEditor;
    if (!editor || editor.selection.isEmpty) {
      return null;
    }

    const selection = editor.selection;
    const startLine = selection.start.line;
    const endLine = selection.end.line;

    const codeLines: string[] = [];
    for (let i = startLine; i <= endLine; i++) {
      codeLines.push(editor.document.lineAt(i).text);
    }

    return {
      name: `选中片段 ${Date.now()}`,
      code: codeLines.join('\n'),
      startLine,
      endLine,
      language: editor.document.languageId,
      filePath: editor.document.uri.fsPath
    };
  }
}
