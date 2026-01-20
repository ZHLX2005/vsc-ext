import * as vscode from 'vscode';
import { StorageManager } from './storageManager';
import { CategoryTreeItem, SnippetTreeItem } from './snippetTreeProvider';
import { CodeSnippetTreeProvider } from './codeSnippetTreeProvider';
import { CommandSnippetTreeProvider } from './commandSnippetTreeProvider';
import { DetectedSnippetsProvider, DetectedSnippetTreeItem } from './detectedSnippetsProvider';
import { SnippetDetector } from './snippetDetector';
import { SnippetCodeLensProvider } from './snippetCodeLensProvider';
import { Category, Snippet, DetectedSnippet } from './types';

/**
 * 扩展激活入口
 */
export function activate(context: vscode.ExtensionContext) {
  console.log('Segment Global 扩展已激活');

  // 初始化存储管理器
  const storageManager = new StorageManager(context);

  // 初始化代码片段树提供器
  const codeSnippetTreeProvider = new CodeSnippetTreeProvider(storageManager);
  vscode.window.registerTreeDataProvider('segmentGlobalCodeSnippets', codeSnippetTreeProvider);

  // 初始化指令片段树提供器
  const commandSnippetTreeProvider = new CommandSnippetTreeProvider(storageManager);
  vscode.window.registerTreeDataProvider('segmentGlobalCommands', commandSnippetTreeProvider);

  // 初始化检测片段树提供器
  const detectedSnippetsProvider = new DetectedSnippetsProvider();
  vscode.window.registerTreeDataProvider('segmentGlobalDetected', detectedSnippetsProvider);

  // 初始化 CodeLens 提供器
  const codeLensProvider = new SnippetCodeLensProvider();
  vscode.languages.registerCodeLensProvider('*', codeLensProvider);

  // ============================================
  // 命令注册
  // ============================================

  // 添加片段
  const addSnippetCommand = vscode.commands.registerCommand(
    'segmentGlobal.addSnippet',
    async () => {
      // 只获取代码类型的分类
      const categories = storageManager.getCategoriesByType('code');
      if (categories.length === 0) {
        vscode.window.showErrorMessage('请先创建分类');
        return;
      }

      // 选择分类
      const categoryItems = categories.map(c => ({
        label: c.name,
        description: '',
        category: c
      }));

      const selectedCategory = await vscode.window.showQuickPick(categoryItems, {
        placeHolder: '选择分类'
      });

      if (!selectedCategory) {
        return;
      }

      // 获取片段信息
      const name = await vscode.window.showInputBox({
        placeHolder: '输入片段名称',
        prompt: '请给代码片段起个名字'
      });

      if (!name) {
        return;
      }

      const description = await vscode.window.showInputBox({
        placeHolder: '输入片段描述（可选）',
        prompt: '添加一段描述来帮助记忆这个片段'
      });

      // 获取编辑器中的选中内容或整个文档
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showWarningMessage('请先打开一个文件');
        return;
      }

      let code: string;
      if (editor.selection.isEmpty) {
        code = editor.document.getText();
      } else {
        code = editor.document.getText(editor.selection);
      }

      if (!code.trim()) {
        vscode.window.showWarningMessage('没有可收藏的代码');
        return;
      }

      // 保存片段
      await storageManager.addSnippet({
        name,
        code,
        language: editor.document.languageId,
        categoryId: selectedCategory.category.id,
        description: description || undefined,
        type: 'code'
      });

      codeSnippetTreeProvider.refresh();
      commandSnippetTreeProvider.refresh();
      vscode.window.showInformationMessage(`已添加片段: ${name}`);
    }
  );

  // 删除片段
  const deleteSnippetCommand = vscode.commands.registerCommand(
    'segmentGlobal.deleteSnippet',
    async (item: SnippetTreeItem | CategoryTreeItem | undefined) => {
      if (!item) {
        vscode.window.showWarningMessage('请选择要删除的项目');
        return;
      }

      if (item instanceof SnippetTreeItem) {
        const confirmed = await vscode.window.showWarningMessage(
          `确定要删除片段 "${item.snippet.name}" 吗？`,
          { modal: true },
          '确定',
          '取消'
        );

        if (confirmed === '确定') {
          await storageManager.deleteSnippet(item.snippet.id);
          codeSnippetTreeProvider.refresh();
      commandSnippetTreeProvider.refresh();
          vscode.window.showInformationMessage('已删除片段');
        }
      } else if (item instanceof CategoryTreeItem) {
        const confirmed = await vscode.window.showWarningMessage(
          `确定要删除分类 "${item.category.name}" 及其所有片段吗？`,
          { modal: true },
          '确定',
          '取消'
        );

        if (confirmed === '确定') {
          await storageManager.deleteCategory(item.category.id);
          codeSnippetTreeProvider.refresh();
      commandSnippetTreeProvider.refresh();
          vscode.window.showInformationMessage('已删除分类');
        }
      }
    }
  );

  // 重命名
  const renameCommand = vscode.commands.registerCommand(
    'segmentGlobal.renameSnippet',
    async (item: SnippetTreeItem | CategoryTreeItem | undefined) => {
      if (!item) {
        vscode.window.showWarningMessage('请选择要重命名的项目');
        return;
      }

      let currentName: string;
      let isCategory = false;

      if (item instanceof SnippetTreeItem) {
        currentName = item.snippet.name;
      } else {
        currentName = item.category.name;
        isCategory = true;
      }

      const newName = await vscode.window.showInputBox({
        placeHolder: '输入新名称',
        value: currentName,
        prompt: '输入新的名称'
      });

      if (newName && newName !== currentName) {
        if (isCategory) {
          await storageManager.renameCategory((item as CategoryTreeItem).category.id, newName);
        } else {
          await storageManager.updateSnippet((item as SnippetTreeItem).snippet.id, { name: newName });
        }
        codeSnippetTreeProvider.refresh();
      commandSnippetTreeProvider.refresh();
        vscode.window.showInformationMessage('重命名成功');
      }
    }
  );

  // 添加指令收藏
  const addCommandCommand = vscode.commands.registerCommand(
    'segmentGlobal.addCommand',
    async () => {
      // 只获取指令类型的分类
      const categories = storageManager.getCategoriesByType('command');
      if (categories.length === 0) {
        vscode.window.showErrorMessage('请先创建分类');
        return;
      }

      // 选择分类
      const categoryItems = categories.map(c => ({
        label: c.name,
        description: '',
        category: c
      }));

      const selectedCategory = await vscode.window.showQuickPick(categoryItems, {
        placeHolder: '选择分类'
      });

      if (!selectedCategory) {
        return;
      }

      // 获取指令信息
      const name = await vscode.window.showInputBox({
        placeHolder: '输入指令名称',
        prompt: '给这个指令起个名字（如：安装依赖、启动服务器等）'
      });

      if (!name) {
        return;
      }

      const command = await vscode.window.showInputBox({
        placeHolder: '输入命令行指令',
        prompt: '输入要保存的命令（如：npm install, npm run dev, git push 等）'
      });

      if (!command) {
        return;
      }

      const description = await vscode.window.showInputBox({
        placeHolder: '输入描述（可选）',
        prompt: '添加一段描述来帮助记忆这个指令'
      });

      // 保存指令
      await storageManager.addSnippet({
        name,
        code: command,
        language: 'command',
        categoryId: selectedCategory.category.id,
        description: description || undefined,
        type: 'command'
      });

      codeSnippetTreeProvider.refresh();
      commandSnippetTreeProvider.refresh();
      vscode.window.showInformationMessage(`已添加指令: ${name}`);
    }
  );

  // 添加代码分类
  const addCodeCategoryCommand = vscode.commands.registerCommand(
    'segmentGlobal.addCodeCategory',
    async () => {
      const name = await vscode.window.showInputBox({
        placeHolder: '输入分类名称',
        prompt: '给新分类起个名字',
        validateInput: (value) => {
          if (!value || value.trim().length === 0) {
            return '分类名称不能为空';
          }
          return null;
        }
      });

      if (name && name.trim()) {
        try {
          await storageManager.addCategory(name.trim(), 'code');
          codeSnippetTreeProvider.refresh();
          vscode.window.showInformationMessage(`已添加分类: ${name}`);
        } catch (error) {
          vscode.window.showErrorMessage(`添加分类失败: ${error}`);
        }
      }
    }
  );

  // 添加指令分类
  const addCommandCategoryCommand = vscode.commands.registerCommand(
    'segmentGlobal.addCommandCategory',
    async () => {
      const name = await vscode.window.showInputBox({
        placeHolder: '输入分类名称',
        prompt: '给新分类起个名字',
        validateInput: (value) => {
          if (!value || value.trim().length === 0) {
            return '分类名称不能为空';
          }
          return null;
        }
      });

      if (name && name.trim()) {
        try {
          await storageManager.addCategory(name.trim(), 'command');
          commandSnippetTreeProvider.refresh();
          vscode.window.showInformationMessage(`已添加分类: ${name}`);
        } catch (error) {
          vscode.window.showErrorMessage(`添加分类失败: ${error}`);
        }
      }
    }
  );

  // 执行指令
  const executeCommandCommand = vscode.commands.registerCommand(
    'segmentGlobal.executeCommand',
    async (item: SnippetTreeItem | undefined) => {
      if (!item || !(item instanceof SnippetTreeItem)) {
        vscode.window.showWarningMessage('请选择要执行的指令');
        return;
      }

      // 检查是否为指令类型
      const isCommand = item.snippet.type === 'command' || item.snippet.language === 'command';
      if (!isCommand) {
        vscode.window.showWarningMessage('请选择要执行的指令');
        return;
      }

      const command = item.snippet.code;
      const name = item.snippet.name;

      // 创建或使用终端
      let terminal = vscode.window.terminals.find(t => t.name === 'Segment Global');
      if (!terminal) {
        terminal = vscode.window.createTerminal('Segment Global');
      }

      terminal.show();
      terminal.sendText(command);

      vscode.window.showInformationMessage(`正在执行: ${name}`);
    }
  );

  // 刷新
  const refreshCommand = vscode.commands.registerCommand(
    'segmentGlobal.refreshSnippets',
    async () => {
      codeSnippetTreeProvider.refresh();
      commandSnippetTreeProvider.refresh();

      // 重新检测片段
      const detected = SnippetDetector.detectFromAllDocuments();
      detectedSnippetsProvider.refresh(detected);

      codeLensProvider.refresh();
      vscode.window.showInformationMessage('已刷新');
    }
  );

  // 收藏检测到的片段
  const collectSnippetCommand = vscode.commands.registerCommand(
    'segmentGlobal.collectSnippet',
    async (item: DetectedSnippetTreeItem) => {
      if (!item) {
        return;
      }

      // 选择分类
      const categories = storageManager.getCategories();
      const categoryItems = categories.map(c => ({
        label: c.name,
        description: '',
        category: c
      }));

      const selectedCategory = await vscode.window.showQuickPick(categoryItems, {
        placeHolder: '选择要保存到哪个分类'
      });

      if (!selectedCategory) {
        return;
      }

      // 保存片段
      await storageManager.addSnippet({
        name: item.snippet.name,
        code: item.snippet.code,
        language: item.snippet.language,
        categoryId: selectedCategory.category.id
      });

      codeSnippetTreeProvider.refresh();
      commandSnippetTreeProvider.refresh();
      vscode.window.showInformationMessage(`已收藏: ${item.snippet.name}`);
    }
  );

  // 插入代码片段
  const insertSnippetCommand = vscode.commands.registerCommand(
    'segmentGlobal.insertSnippet',
    async (item: SnippetTreeItem | undefined) => {
      // 如果没有传递 item，尝试从当前选中的树节点获取
      if (!item || !(item instanceof SnippetTreeItem)) {
        vscode.window.showWarningMessage('请选择要插入的片段');
        return;
      }

      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showWarningMessage('请先打开一个文件');
        return;
      }

      const code = item.snippet?.code;
      if (!code) {
        vscode.window.showWarningMessage('片段代码为空');
        return;
      }

      const position = editor.selection.active;
      await editor.edit(editBuilder => {
        editBuilder.insert(position, code);
      });

      vscode.window.showInformationMessage(`已插入: ${item.snippet.name}`);
    }
  );

  // 复制代码
  const copySnippetCommand = vscode.commands.registerCommand(
    'segmentGlobal.copySnippet',
    async (item: SnippetTreeItem | undefined) => {
      if (!item || !(item instanceof SnippetTreeItem)) {
        vscode.window.showWarningMessage('请选择要复制的片段');
        return;
      }

      await vscode.env.clipboard.writeText(item.snippet.code);
      vscode.window.showInformationMessage('已复制到剪贴板');
    }
  );

  // 从 CodeLens 收藏片段
  const collectFromCodeLensCommand = vscode.commands.registerCommand(
    'segmentGlobal.collectFromCodeLens',
    async (args: { snippetName: string; document: vscode.TextDocument; startLine: number; endLine: number }) => {
      const { snippetName, document, startLine, endLine } = args;

      // 提取代码
      const codeLines: string[] = [];
      for (let i = startLine + 1; i <= endLine; i++) {
        codeLines.push(document.lineAt(i).text);
      }
      const code = codeLines.join('\n');

      // 选择分类
      const categories = storageManager.getCategories();
      const categoryItems = categories.map(c => ({
        label: c.name,
        description: '',
        category: c
      }));

      const selectedCategory = await vscode.window.showQuickPick(categoryItems, {
        placeHolder: '选择要保存到哪个分类'
      });

      if (!selectedCategory) {
        return;
      }

      // 保存片段
      await storageManager.addSnippet({
        name: snippetName,
        code,
        language: document.languageId,
        categoryId: selectedCategory.category.id
      });

      codeSnippetTreeProvider.refresh();
      commandSnippetTreeProvider.refresh();
      vscode.window.showInformationMessage(`已收藏: ${snippetName}`);
    }
  );

  // 复制检测到的片段
  const copyDetectedSnippetCommand = vscode.commands.registerCommand(
    'segmentGlobal.copyDetectedSnippet',
    async (args: { document: vscode.TextDocument; startLine: number; endLine: number }) => {
      const { document, startLine, endLine } = args;

      const codeLines: string[] = [];
      for (let i = startLine + 1; i <= endLine; i++) {
        codeLines.push(document.lineAt(i).text);
      }
      const code = codeLines.join('\n');

      await vscode.env.clipboard.writeText(code);
      vscode.window.showInformationMessage('已复制到剪贴板');
    }
  );

  // ============================================
  // 事件监听
  // ============================================

  // 监听文档变化，自动检测片段
  const documentChangeListener = vscode.workspace.onDidChangeTextDocument(() => {
    const detected = SnippetDetector.detectFromAllDocuments();
    detectedSnippetsProvider.refresh(detected);
    codeLensProvider.refresh();
  });

  // 监听文档打开/关闭
  const documentOpenListener = vscode.workspace.onDidOpenTextDocument(() => {
    const detected = SnippetDetector.detectFromAllDocuments();
    detectedSnippetsProvider.refresh(detected);
    codeLensProvider.refresh();
  });

  const documentCloseListener = vscode.workspace.onDidCloseTextDocument(() => {
    const detected = SnippetDetector.detectFromAllDocuments();
    detectedSnippetsProvider.refresh(detected);
    codeLensProvider.refresh();
  });

  // 监听编辑器切换
  const editorChangeListener = vscode.window.onDidChangeActiveTextEditor(() => {
    const detected = SnippetDetector.detectFromAllDocuments();
    detectedSnippetsProvider.refresh(detected);
    codeLensProvider.refresh();
  });

  // 初始检测
  setTimeout(() => {
    const detected = SnippetDetector.detectFromAllDocuments();
    detectedSnippetsProvider.refresh(detected);
  }, 1000);

  // 注册所有 dispose
  context.subscriptions.push(
    addSnippetCommand,
    deleteSnippetCommand,
    renameCommand,
    addCodeCategoryCommand,
    addCommandCategoryCommand,
    addCommandCommand,
    executeCommandCommand,
    refreshCommand,
    collectSnippetCommand,
    insertSnippetCommand,
    copySnippetCommand,
    collectFromCodeLensCommand,
    copyDetectedSnippetCommand,
    documentChangeListener,
    documentOpenListener,
    documentCloseListener,
    editorChangeListener
  );
}

/**
 * 扩展停载
 */
export function deactivate() {}
