(function (global) {
  'use strict';

  const { FileSystem } = global.FileSystemModule || global;
  const { History } = global.HistoryModule || global;
  const { MacroRecorder } = global.MacroRecorderModule || global;
  const { Executor } = global.ExecutorModule || global;
  const { parse, ParseError } = global.ParserModule || global;

  class UITerminal {
    constructor(options = {}) {
      this.options = Object.assign({
        containerId: 'terminal-container',
        toggleKey: 'k',
        toggleModifier: 'ctrl',
        maxHistory: 100
      }, options);

      this.fs = new FileSystem();
      this.history = new History(this.options.maxHistory);
      this.macroRecorder = new MacroRecorder();
      this.executor = new Executor(this.fs);

      this.executor.setMacroRecorder(this.macroRecorder);
      this.executor.setHistory(this.history);

      this.isVisible = false;
      this.isLoading = false;
      this.isExecuting = false;

      this.container = null;
      this.terminal = null;
      this.output = null;
      this.input = null;
      this.pathDisplay = null;
      this.loadingIndicator = null;
      this.recordingIndicator = null;

      this.init();
    }

    init() {
      this.createDOM();
      this.setupEventListeners();
      this.setupExecutorCallbacks();
      this.showWelcome();
    }

    createDOM() {
      this.container = document.getElementById(this.options.containerId);
      if (!this.container) {
        this.container = document.createElement('div');
        this.container.id = this.options.containerId;
        document.body.appendChild(this.container);
      }

      this.container.innerHTML = `
        <div class="terminal-overlay" id="terminal-overlay">
          <div class="terminal-panel" id="terminal-panel">
            <div class="terminal-header">
              <div class="terminal-title">
                <span class="terminal-icon">⌨</span>
                GEEK TERMINAL v1.0
              </div>
              <div class="terminal-status">
                <span class="recording-indicator" id="recording-indicator" style="display:none;">
                  <span class="recording-dot"></span> REC
                </span>
                <span class="path-display" id="path-display">/home/user</span>
                <button class="terminal-close" id="terminal-close" title="Close (Esc)">×</button>
              </div>
            </div>
            <div class="terminal-body">
              <div class="terminal-output" id="terminal-output"></div>
              <div class="terminal-input-line">
                <span class="terminal-prompt" id="terminal-prompt">/home/user $</span>
                <input type="text" class="terminal-input" id="terminal-input" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
                <span class="loading-indicator" id="loading-indicator" style="display:none;">
                  <span class="spinner"></span>
                </span>
              </div>
            </div>
            <div class="terminal-footer">
              <span class="hint">Ctrl+K 切换显示 · 上下键 浏览历史 · Tab 自动补全</span>
            </div>
          </div>
        </div>
        <button class="terminal-toggle-btn" id="terminal-toggle-btn" title="Open Terminal (Ctrl+K)">
          <span class="btn-icon">⌨</span>
          <span class="btn-text">终端</span>
          <span class="btn-shortcut">Ctrl+K</span>
        </button>
      `;

      this.terminal = document.getElementById('terminal-overlay');
      this.output = document.getElementById('terminal-output');
      this.input = document.getElementById('terminal-input');
      this.pathDisplay = document.getElementById('path-display');
      this.loadingIndicator = document.getElementById('loading-indicator');
      this.recordingIndicator = document.getElementById('recording-indicator');
      this.prompt = document.getElementById('terminal-prompt');
    }

    setupEventListeners() {
      document.addEventListener('keydown', (e) => this.handleGlobalKeyDown(e));

      this.input.addEventListener('keydown', (e) => this.handleInputKeyDown(e));
      this.input.addEventListener('input', () => this.history.resetNavigation());

      document.getElementById('terminal-close').addEventListener('click', () => this.hide());
      document.getElementById('terminal-toggle-btn').addEventListener('click', () => this.toggle());

      this.terminal.addEventListener('click', (e) => {
        if (e.target === this.terminal) {
          this.hide();
        }
      });
    }

    setupExecutorCallbacks() {
      this.executor.onLoadingChange = (loading) => {
        this.setLoading(loading);
      };

      this.executor.onPathChange = (path) => {
        this.updatePathDisplay(path);
      };

      this.executor.onOutput = (text) => {
        this.appendOutput(text);
      };
    }

    handleGlobalKeyDown(e) {
      if (e.ctrlKey && e.key.toLowerCase() === this.options.toggleKey.toLowerCase()) {
        e.preventDefault();
        this.toggle();
      }

      if (e.key === 'Escape' && this.isVisible) {
        e.preventDefault();
        this.hide();
      }
    }

    handleInputKeyDown(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.executeCurrentInput();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = this.history.getPrevious();
        if (prev !== null) {
          this.input.value = prev;
          setTimeout(() => {
            this.input.selectionStart = this.input.selectionEnd = this.input.value.length;
          }, 0);
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = this.history.getNext();
        if (next !== null) {
          this.input.value = next;
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        this.handleTabCompletion();
      } else if (e.ctrlKey && e.key === 'l') {
        e.preventDefault();
        this.clearOutput();
      } else if (e.ctrlKey && e.key === 'c') {
        e.preventDefault();
        this.input.value = '';
        this.history.resetNavigation();
      }
    }

    handleTabCompletion() {
      const value = this.input.value.trim();
      if (!value) return;

      const parts = value.split(/\s+/);
      const lastPart = parts[parts.length - 1];

      const commands = Object.keys(this.executor.customCommands);
      const matches = commands.filter(cmd => cmd.startsWith(lastPart));

      if (matches.length === 1) {
        parts[parts.length - 1] = matches[0];
        this.input.value = parts.join(' ') + ' ';
      } else if (matches.length > 1) {
        this.appendOutput(`<span class="dim">${matches.join('  ')}</span>`);
      }
    }

    async executeCurrentInput() {
      const input = this.input.value.trim();

      if (input === '') {
        this.appendOutput(`<span class="prompt">${this.fs.getCurrentPathString()} $</span>`);
        return;
      }

      if (this.isExecuting) {
        this.appendOutput(`<span class="error">System busy, please wait...</span>`);
        return;
      }

      this.history.add(input);
      this.macroRecorder.recordCommand(input);
      this.updateRecordingIndicator();

      this.appendOutput(`<span class="prompt">${this.fs.getCurrentPathString()} $</span> ${escapeHtml(input)}`);
      this.input.value = '';
      this.history.resetNavigation();

      this.isExecuting = true;

      try {
        const result = await this.executor.execute(input);

        if (result && result.__CLEAR__) {
          this.clearOutput();
        } else if (result !== undefined && result !== '') {
          this.appendOutput(result);
        }
      } catch (error) {
        let errorMsg;
        if (error instanceof ParseError) {
          errorMsg = `<span class="error">Parse Error: ${error.message}</span>`;
        } else {
          errorMsg = `<span class="error">Error: ${error.message}</span>`;
        }
        this.appendOutput(errorMsg);
      } finally {
        this.isExecuting = false;
      }
    }

    appendOutput(text) {
      const line = document.createElement('div');
      line.className = 'output-line';
      line.innerHTML = text;
      this.output.appendChild(line);
      this.scrollToBottom();
    }

    clearOutput() {
      this.output.innerHTML = '';
    }

    scrollToBottom() {
      this.output.scrollTop = this.output.scrollHeight;
    }

    updatePathDisplay(path) {
      this.pathDisplay.textContent = path;
      this.prompt.textContent = `${path} $`;
    }

    setLoading(loading) {
      this.isLoading = loading;
      this.loadingIndicator.style.display = loading ? 'inline-block' : 'none';
      this.input.disabled = loading;
      if (!loading) {
        setTimeout(() => this.input.focus(), 50);
      }
    }

    updateRecordingIndicator() {
      if (this.macroRecorder.isRecordingActive()) {
        this.recordingIndicator.style.display = 'inline-flex';
      } else {
        this.recordingIndicator.style.display = 'none';
      }
    }

    showWelcome() {
      const welcome = `
<span class="welcome-logo">
 ██████╗ ███████╗███████╗██╗  ██╗    ████████╗███████╗██████╗ ███╗   ███╗
 ██╔══██╗██╔════╝██╔════╝██║ ██╔╝    ╚══██╔══╝██╔════╝██╔══██╗████╗ ████║
 ██████╔╝█████╗  █████╗  █████╔╝        ██║   █████╗  ██████╔╝██╔████╔██║
 ██╔══██╗██╔══╝  ██╔══╝  ██╔═██╗        ██║   ██╔══╝  ██╔══██╗██║╚██╔╝██║
 ██████╔╝███████╗███████╗██║  ██╗       ██║   ███████╗██║  ██║██║ ╚═╝ ██║
 ╚═════╝ ╚══════╝╚══════╝╚═╝  ╚═╝       ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝
</span>
<span class="welcome-text">Welcome to <span class="highlight">Geek Terminal</span> v1.0</span>
<span class="welcome-sub">Type <span class="cmd">help</span> to see available commands</span>
<span class="welcome-sub">Press <span class="key">Ctrl+K</span> to toggle this terminal</span>
<span class="welcome-sep">────────────────────────────────────────────────────</span>
`;
      this.appendOutput(welcome.trim());
    }

    show() {
      this.isVisible = true;
      this.terminal.classList.add('visible');
      document.body.style.overflow = 'hidden';
      setTimeout(() => this.input.focus(), 100);
    }

    hide() {
      this.isVisible = false;
      this.terminal.classList.remove('visible');
      document.body.style.overflow = '';
    }

    toggle() {
      if (this.isVisible) {
        this.hide();
      } else {
        this.show();
      }
    }

    getCurrentPath() {
      return this.fs.getCurrentPathString();
    }
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  global.UITerminal = UITerminal;

  document.addEventListener('DOMContentLoaded', () => {
    global.terminal = new UITerminal();
  });
})(window);
