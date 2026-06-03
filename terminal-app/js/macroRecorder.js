(function (global) {
  'use strict';

  class MacroRecorder {
    constructor() {
      this.isRecording = false;
      this.currentRecording = [];
      this.savedMacros = {};
    }

    startRecording() {
      if (this.isRecording) {
        return;
      }
      this.isRecording = true;
      this.currentRecording = [];
    }

    stopRecording() {
      if (!this.isRecording) {
        return 0;
      }
      this.isRecording = false;
      const count = this.currentRecording.length;
      return count;
    }

    recordCommand(command) {
      if (this.isRecording && command && command.trim() !== '') {
        const cmd = command.trim();
        if (cmd !== 'record-start' && cmd !== 'record-stop') {
          this.currentRecording.push(cmd);
        }
      }
    }

    isRecordingActive() {
      return this.isRecording;
    }

    getCurrentRecording() {
      return [...this.currentRecording];
    }

    getPlaybackCommands(name = null) {
      if (name) {
        return this.savedMacros[name] || null;
      }
      return this.currentRecording.length > 0 ? [...this.currentRecording] : null;
    }

    saveMacro(name) {
      if (!name || this.currentRecording.length === 0) {
        throw new Error('Cannot save empty macro');
      }
      this.savedMacros[name] = [...this.currentRecording];
    }

    loadMacro(name) {
      if (!this.savedMacros[name]) {
        throw new Error(`Macro "${name}" not found`);
      }
      this.currentRecording = [...this.savedMacros[name]];
      return this.currentRecording.length;
    }

    listMacros() {
      return Object.keys(this.savedMacros).map(name => ({
        name: name,
        count: this.savedMacros[name].length
      }));
    }

    deleteMacro(name) {
      if (!this.savedMacros[name]) {
        throw new Error(`Macro "${name}" not found`);
      }
      delete this.savedMacros[name];
    }

    exportMacros() {
      return JSON.stringify(this.savedMacros, null, 2);
    }

    importMacros(json) {
      try {
        const data = JSON.parse(json);
        if (typeof data !== 'object') {
          throw new Error('Invalid macro format');
        }
        this.savedMacros = data;
        return true;
      } catch (e) {
        throw new Error('Failed to import macros: ' + e.message);
      }
    }
  }

  global.MacroRecorderModule = {
    MacroRecorder
  };
})(window);
