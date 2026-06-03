(function (global) {
  'use strict';

  const { parse, evaluateExpression, TokenType } = global.ParserModule;

  const CommandStatus = {
    PENDING: 'pending',
    RUNNING: 'running',
    COMPLETED: 'completed',
    FAILED: 'failed'
  };

  class Task {
    constructor(command, input = null) {
      this.command = command;
      this.input = input;
      this.status = CommandStatus.PENDING;
      this.output = null;
      this.error = null;
      this.isAsync = false;
      this.promise = null;
    }
  }

  class TaskQueue {
    constructor() {
      this.queue = [];
      this.isProcessing = false;
      this.onStatusChange = null;
    }

    enqueue(task) {
      this.queue.push(task);
      this.processQueue();
    }

    async processQueue() {
      if (this.isProcessing || this.queue.length === 0) {
        return;
      }

      this.isProcessing = true;

      while (this.queue.length > 0) {
        const task = this.queue.shift();
        task.status = CommandStatus.RUNNING;
        this.notifyStatusChange(task);

        try {
          const result = await task.promise;
          task.output = result;
          task.status = CommandStatus.COMPLETED;
        } catch (error) {
          task.error = error;
          task.status = CommandStatus.FAILED;
        }

        this.notifyStatusChange(task);
      }

      this.isProcessing = false;
    }

    notifyStatusChange(task) {
      if (this.onStatusChange) {
        this.onStatusChange(task);
      }
    }

    isBusy() {
      return this.isProcessing || this.queue.length > 0;
    }
  }

  class Executor {
    constructor(fileSystem) {
      this.fs = fileSystem;
      this.taskQueue = new TaskQueue();
      this.onOutput = null;
      this.onLoadingChange = null;
      this.onPathChange = null;
      this.customCommands = this.buildCommandRegistry();
    }

    buildCommandRegistry() {
      return {
        help: this.cmdHelp.bind(this),
        calc: this.cmdCalc.bind(this),
        'list-files': this.cmdListFiles.bind(this),
        ls: this.cmdListFiles.bind(this),
        mkdir: this.cmdMkdir.bind(this),
        cd: this.cmdCd.bind(this),
        pwd: this.cmdPwd.bind(this),
        write: this.cmdWrite.bind(this),
        cat: this.cmdCat.bind(this),
        echo: this.cmdEcho.bind(this),
        clear: this.cmdClear.bind(this),
        cls: this.cmdClear.bind(this),
        grep: this.cmdGrep.bind(this),
        delay: this.cmdDelay.bind(this),
        sleep: this.cmdDelay.bind(this),
        date: this.cmdDate.bind(this),
        whoami: this.cmdWhoami.bind(this),
        uname: this.cmdUname.bind(this),
        export: this.cmdExport.bind(this),
        'export-snapshot': this.cmdExport.bind(this),
        'import-snapshot': this.cmdImport.bind(this),
        'record-start': this.cmdRecordStart.bind(this),
        'record-stop': this.cmdRecordStop.bind(this),
        'macro-play': this.cmdMacroPlay.bind(this),
        'macro-list': this.cmdMacroList.bind(this),
        'macro-save': this.cmdMacroSave.bind(this),
        'macro-load': this.cmdMacroLoad.bind(this),
        history: this.cmdHistory.bind(this)
      };
    }

    setMacroRecorder(recorder) {
      this.macroRecorder = recorder;
    }

    setHistory(history) {
      this.history = history;
    }

    async execute(input, pipedInput = null) {
      try {
        const ast = parse(input);
        if (!ast) {
          return '';
        }

        return await this.executePipeline(ast, pipedInput);
      } catch (error) {
        throw error;
      }
    }

    async executePipeline(pipeline, initialInput = null) {
      let currentInput = initialInput;

      for (const command of pipeline.commands) {
        currentInput = await this.executeCommand(command, currentInput);
      }

      return currentInput;
    }

    async executeCommand(command, pipedInput = null) {
      const cmdName = command.name;
      const args = command.args;

      if (this.customCommands[cmdName]) {
        return await this.customCommands[cmdName](args, pipedInput);
      }

      throw new Error(`Command not found: ${cmdName}. Type 'help' for available commands.`);
    }

    async executeAsync(command, args, pipedInput = null) {
      const task = new Task(command, pipedInput);
      task.isAsync = true;

      const cmdFunc = this.customCommands[command];
      if (!cmdFunc) {
        throw new Error(`Command not found: ${command}`);
      }

      task.promise = cmdFunc(args, pipedInput);

      return new Promise((resolve, reject) => {
        const originalNotify = this.taskQueue.onStatusChange;
        this.taskQueue.onStatusChange = (t) => {
          if (t === task) {
            if (this.onLoadingChange) {
              this.onLoadingChange(t.status === CommandStatus.RUNNING);
            }
            if (t.status === CommandStatus.COMPLETED) {
              resolve(t.output);
            } else if (t.status === CommandStatus.FAILED) {
              reject(t.error);
            }
          }
          if (originalNotify) originalNotify(t);
        };

        this.taskQueue.enqueue(task);
      });
    }

    formatFilesOutput(files) {
      const lines = [];
      files.forEach(f => {
        if (f.type === 'directory') {
          lines.push(`<span class="dir">${f.name}/</span>`);
        } else {
          lines.push(f.name);
        }
      });
      return lines.join('\n');
    }

    cmdHelp() {
      const helpText = `
<span class="help-header">╔══════════════════════════════════════════════════════════════╗</span>
<span class="help-header">║                GEEK TERMINAL v1.0 - HELP                    ║</span>
<span class="help-header">╚══════════════════════════════════════════════════════════════╝</span>

<span class="cmd-category">【 基础命令 】</span>
  <span class="cmd">help</span>        - 显示此帮助信息
  <span class="cmd">clear</span> / <span class="cmd">cls</span> - 清屏
  <span class="cmd">history</span>     - 显示命令历史
  <span class="cmd">date</span>        - 显示当前日期时间
  <span class="cmd">whoami</span>      - 显示当前用户
  <span class="cmd">uname</span>       - 显示系统信息

<span class="cmd-category">【 文件系统 】</span>
  <span class="cmd">pwd</span>                      - 显示当前路径
  <span class="cmd">ls</span> / <span class="cmd">list-files</span> [path]  - 列出目录内容
  <span class="cmd">cd</span> <span class="arg">path</span>                 - 切换目录
  <span class="cmd">mkdir</span> <span class="arg">name</span>              - 创建目录
  <span class="cmd">write</span> <span class="arg">file</span> <span class="arg">"content"</span>    - 写入文件内容
  <span class="cmd">cat</span> <span class="arg">file</span>                 - 显示文件内容
  <span class="cmd">echo</span> <span class="arg">text</span>                - 输出文本

<span class="cmd-category">【 计算与处理 】</span>
  <span class="cmd">calc</span> <span class="arg">expression</span>  - 计算表达式 (支持 + - * / 和括号)
  <span class="cmd">grep</span> <span class="arg">pattern</span>     - 过滤输入 (与管道配合)

<span class="cmd-category">【 系统命令 】</span>
  <span class="cmd">delay</span> / <span class="cmd">sleep</span> <span class="arg">ms</span>  - 等待指定毫秒数
  <span class="cmd">export-snapshot</span>      - 导出文件系统快照
  <span class="cmd">import-snapshot</span> <span class="arg">json</span> - 导入文件系统快照

<span class="cmd-category">【 宏录制 】</span>
  <span class="cmd">record-start</span>           - 开始录制宏
  <span class="cmd">record-stop</span>            - 停止录制宏
  <span class="cmd">macro-play</span> <span class="arg">[name]</span>     - 播放宏
  <span class="cmd">macro-list</span>             - 列出所有宏
  <span class="cmd">macro-save</span> <span class="arg">name</span>       - 保存当前录制为宏
  <span class="cmd">macro-load</span> <span class="arg">name</span>       - 加载宏到当前录制

<span class="cmd-category">【 管道操作 】</span>
  使用 <span class="pipe">|</span> 连接命令，前一个命令的输出作为后一个的输入
  示例: <span class="example">list-files | grep txt</span>

<span class="help-footer">═══════════════════════════════════════════════════════════════</span>
`;
      return helpText.trim();
    }

    cmdCalc(args) {
      if (args.length === 0) {
        throw new Error('Usage: calc <expression>');
      }

      const tokens = args.map(a => ({
        type: a.type,
        value: a.value
      }));

      try {
        const result = evaluateExpression(tokens);
        return String(result);
      } catch (e) {
        throw new Error(`calc: ${e.message}`);
      }
    }

    cmdListFiles(args) {
      const path = args.length > 0 ? String(args[0].value) : '.';
      const result = this.fs.listFiles(path);

      if (!result.success) {
        throw new Error(result.error);
      }

      return this.formatFilesOutput(result.files);
    }

    cmdMkdir(args) {
      if (args.length === 0) {
        throw new Error('Usage: mkdir <directory>');
      }

      const path = String(args[0].value);
      const result = this.fs.mkdir(path);

      if (!result.success) {
        throw new Error(result.error);
      }

      return '';
    }

    cmdCd(args) {
      if (args.length === 0) {
        this.fs.cd('/home/user');
      } else {
        const path = String(args[0].value);
        const result = this.fs.cd(path);

        if (!result.success) {
          throw new Error(result.error);
        }
      }

      if (this.onPathChange) {
        this.onPathChange(this.fs.getCurrentPathString());
      }

      return '';
    }

    cmdPwd() {
      return this.fs.getCurrentPathString();
    }

    cmdWrite(args) {
      if (args.length < 2) {
        throw new Error('Usage: write <file> "<content>"');
      }

      const path = String(args[0].value);
      const content = String(args[1].value);
      const result = this.fs.writeFile(path, content);

      if (!result.success) {
        throw new Error(result.error);
      }

      return '';
    }

    cmdCat(args) {
      if (args.length === 0) {
        throw new Error('Usage: cat <file>');
      }

      const path = String(args[0].value);
      const result = this.fs.readFile(path);

      if (!result.success) {
        throw new Error(result.error);
      }

      return result.content;
    }

    cmdEcho(args, pipedInput) {
      if (pipedInput !== null) {
        return pipedInput;
      }
      return args.map(a => String(a.value)).join(' ');
    }

    cmdClear() {
      return { __CLEAR__: true };
    }

    cmdGrep(args, pipedInput) {
      if (args.length === 0) {
        throw new Error('Usage: grep <pattern>');
      }

      if (pipedInput === null) {
        throw new Error('grep: no input provided (use with pipe)');
      }

      const pattern = String(args[0].value);
      const regex = new RegExp(pattern);
      const lines = pipedInput.split('\n');
      const matched = lines.filter(line => {
        const plainLine = line.replace(/<[^>]*>/g, '');
        return regex.test(plainLine);
      });

      return matched.join('\n');
    }

    async cmdDelay(args) {
      if (args.length === 0) {
        throw new Error('Usage: delay <milliseconds>');
      }

      const ms = Number(args[0].value);
      if (isNaN(ms) || ms < 0) {
        throw new Error('delay: invalid milliseconds');
      }

      if (this.onLoadingChange) {
        this.onLoadingChange(true);
      }

      await new Promise(resolve => setTimeout(resolve, ms));

      if (this.onLoadingChange) {
        this.onLoadingChange(false);
      }

      return `<span class="delay-output">[Slept for ${ms}ms]</span>`;
    }

    cmdDate() {
      return new Date().toLocaleString();
    }

    cmdWhoami() {
      return 'guest@geek-terminal';
    }

    cmdUname(args) {
      if (args.length > 0 && args[0].value === '-a') {
        return 'GeekOS 1.0.0 x86_64 JavaScript/Browser';
      }
      return 'GeekOS';
    }

    cmdExport() {
      this.fs.downloadSnapshot();
      return '<span class="success">✓ Snapshot downloaded successfully</span>';
    }

    cmdImport(args) {
      if (args.length === 0) {
        throw new Error('Usage: import-snapshot <json-string>');
      }

      const json = String(args[0].value);
      const result = this.fs.importSnapshot(json);

      if (!result.success) {
        throw new Error(result.error);
      }

      if (this.onPathChange) {
        this.onPathChange(this.fs.getCurrentPathString());
      }

      return '<span class="success">✓ Snapshot imported successfully</span>';
    }

    cmdRecordStart() {
      if (!this.macroRecorder) {
        throw new Error('Macro recorder not available');
      }
      this.macroRecorder.startRecording();
      return '<span class="success">● Macro recording started</span>';
    }

    cmdRecordStop() {
      if (!this.macroRecorder) {
        throw new Error('Macro recorder not available');
      }
      const count = this.macroRecorder.stopRecording();
      return `<span class="success">◼ Macro recording stopped (${count} commands recorded)</span>`;
    }

    async cmdMacroPlay(args) {
      if (!this.macroRecorder) {
        throw new Error('Macro recorder not available');
      }

      const name = args.length > 0 ? String(args[0].value) : null;
      const commands = this.macroRecorder.getPlaybackCommands(name);

      if (!commands || commands.length === 0) {
        throw new Error('No macro to playback');
      }

      let output = `<span class="success">▶ Playing macro${name ? ` "${name}"` : ''} (${commands.length} commands)...</span>\n`;
      const results = [];

      for (const cmd of commands) {
        try {
          if (this.onOutput) {
            this.onOutput(`<span class="prompt">${this.fs.getCurrentPathString()} $</span> ${cmd}`);
          }

          const result = await this.execute(cmd);
          if (result && !result.__CLEAR__) {
            results.push(result);
            if (this.onOutput) {
              this.onOutput(result);
            }
          }
        } catch (e) {
          const errorMsg = `<span class="error">Error: ${e.message}</span>`;
          results.push(errorMsg);
          if (this.onOutput) {
            this.onOutput(errorMsg);
          }
        }
      }

      output += `<span class="success">✓ Macro playback complete</span>`;
      return output;
    }

    cmdMacroList() {
      if (!this.macroRecorder) {
        throw new Error('Macro recorder not available');
      }

      const macros = this.macroRecorder.listMacros();
      if (macros.length === 0) {
        return 'No saved macros';
      }

      return macros.map(m => {
        return `  <span class="cmd">${m.name}</span> (${m.count} commands)`;
      }).join('\n');
    }

    cmdMacroSave(args) {
      if (!this.macroRecorder) {
        throw new Error('Macro recorder not available');
      }

      if (args.length === 0) {
        throw new Error('Usage: macro-save <name>');
      }

      const name = String(args[0].value);
      this.macroRecorder.saveMacro(name);

      return `<span class="success">✓ Macro saved as "${name}"</span>`;
    }

    cmdMacroLoad(args) {
      if (!this.macroRecorder) {
        throw new Error('Macro recorder not available');
      }

      if (args.length === 0) {
        throw new Error('Usage: macro-load <name>');
      }

      const name = String(args[0].value);
      const count = this.macroRecorder.loadMacro(name);

      return `<span class="success">✓ Macro "${name}" loaded (${count} commands)</span>`;
    }

    cmdHistory() {
      if (!this.history) {
        throw new Error('History not available');
      }

      const items = this.history.getItems();
      if (items.length === 0) {
        return 'No command history';
      }

      return items.map((item, i) => {
        const num = String(i + 1).padStart(4, ' ');
        return `  <span class="history-num">${num}</span>  ${item}`;
      }).join('\n');
    }
  }

  global.ExecutorModule = {
    CommandStatus,
    Task,
    TaskQueue,
    Executor
  };
})(window);
