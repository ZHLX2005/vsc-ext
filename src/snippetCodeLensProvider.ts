import * as vscode from 'vscode';
import { SnippetDetector } from './snippetDetector';

/**
 * CodeLens 提供器 - 在编辑器中显示可点击的操作按钮
 */
export class SnippetCodeLensProvider implements vscode.CodeLensProvider {
  private _onDidChangeCodeLenses = new vscode.EventEmitter<void>();
  readonly onDidChangeCodeLenses = this._onDidChangeCodeLenses.event;

  private codeLenses: vscode.CodeLens[] = [];

  refresh(): void {
    this._onDidChangeCodeLenses.fire();
  }

  provideCodeLenses(
    document: vscode.TextDocument,
    token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.CodeLens[]> {
    const codeLenses: vscode.CodeLens[] = [];
    const text = document.getText();
    const lines = text.split('\n');

    let snippetStart = -1;
    let snippetName = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // 检测开始标记
      if (line.startsWith('// @ft code=start')) {
        snippetStart = i;
        const nameMatch = line.match(/name:\s*(.+?)(?:\s|$)/);
        snippetName = nameMatch ? nameMatch[1].trim() : `片段`;
        continue;
      }

      // 检测结束标记
      if (line.startsWith('// @ft code=end') && snippetStart >= 0) {
        // 在开始标记行添加 CodeLens
        const range = new vscode.Range(snippetStart, 0, snippetStart, lines[snippetStart].length);

        // 添加收藏按钮
        codeLenses.push(new vscode.CodeLens(range, {
          title: '$(heart) 收藏片段',
          command: 'segmentGlobal.collectFromCodeLens',
          arguments: [{ snippetName, document, startLine: snippetStart, endLine: i - 1 }]
        }));

        // 添加复制按钮
        codeLenses.push(new vscode.CodeLens(range, {
          title: '$(copy) 复制',
          command: 'segmentGlobal.copyDetectedSnippet',
          arguments: [{ document, startLine: snippetStart, endLine: i - 1 }]
        }));

        snippetStart = -1;
      }
    }

    this.codeLenses = codeLenses;
    return codeLenses;
  }
}
