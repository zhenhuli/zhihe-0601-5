(function (global) {
  'use strict';

  class FileSystem {
    constructor() {
      this.root = {
        type: 'directory',
        name: '/',
        children: {
          'home': {
            type: 'directory',
            name: 'home',
            children: {
              'user': {
                type: 'directory',
                name: 'user',
                children: {
                  'readme.txt': {
                    type: 'file',
                    name: 'readme.txt',
                    content: 'Welcome to Geek Terminal v1.0\nType "help" for available commands.'
                  }
                }
              }
            }
          },
          'tmp': {
            type: 'directory',
            name: 'tmp',
            children: {}
          },
          'var': {
            type: 'directory',
            name: 'var',
            children: {
              'log': {
                type: 'directory',
                name: 'log',
                children: {}
              }
            }
          }
        }
      };
      this.currentPath = ['/', 'home', 'user'];
    }

    normalizePath(path) {
      if (!path || path === '') {
        return [...this.currentPath];
      }

      let parts;
      if (path.startsWith('/')) {
        parts = ['/'];
        const rest = path.slice(1).split('/').filter(p => p !== '');
        parts.push(...rest);
      } else {
        parts = [...this.currentPath];
        path.split('/').filter(p => p !== '').forEach(p => {
          if (p === '..') {
            if (parts.length > 1) {
              parts.pop();
            }
          } else if (p !== '.') {
            parts.push(p);
          }
        });
      }

      return parts;
    }

    pathToString(parts) {
      if (parts.length === 1) {
        return '/';
      }
      return parts.join('/').replace(/^\/+/, '/');
    }

    getCurrentPathString() {
      return this.pathToString(this.currentPath);
    }

    getNode(pathParts) {
      let node = this.root;
      for (let i = 1; i < pathParts.length; i++) {
        if (!node.children || !node.children[pathParts[i]]) {
          return null;
        }
        node = node.children[pathParts[i]];
      }
      return node;
    }

    getParentNode(pathParts) {
      if (pathParts.length <= 1) {
        return null;
      }
      const parentParts = pathParts.slice(0, -1);
      return this.getNode(parentParts);
    }

    cd(path) {
      const targetParts = this.normalizePath(path);
      const node = this.getNode(targetParts);

      if (!node) {
        return { success: false, error: `cd: ${path}: No such directory` };
      }

      if (node.type !== 'directory') {
        return { success: false, error: `cd: ${path}: Not a directory` };
      }

      this.currentPath = targetParts;
      return { success: true };
    }

    mkdir(path) {
      const targetParts = this.normalizePath(path);
      const dirName = targetParts[targetParts.length - 1];
      const parentNode = this.getParentNode(targetParts);

      if (!parentNode) {
        return { success: false, error: `mkdir: cannot create directory '${path}': No such file or directory` };
      }

      if (parentNode.children[dirName]) {
        return { success: false, error: `mkdir: cannot create directory '${path}': File exists` };
      }

      parentNode.children[dirName] = {
        type: 'directory',
        name: dirName,
        children: {}
      };

      return { success: true };
    }

    listFiles(path = '.') {
      const targetParts = this.normalizePath(path);
      const node = this.getNode(targetParts);

      if (!node) {
        return { success: false, error: `ls: cannot access '${path}': No such file or directory` };
      }

      if (node.type === 'file') {
        return { success: true, files: [{ name: node.name, type: 'file' }] };
      }

      const files = Object.keys(node.children).map(name => ({
        name: name,
        type: node.children[name].type
      }));

      files.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'directory' ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });

      return { success: true, files };
    }

    writeFile(path, content) {
      const targetParts = this.normalizePath(path);
      const fileName = targetParts[targetParts.length - 1];
      const parentNode = this.getParentNode(targetParts);

      if (!parentNode) {
        return { success: false, error: `write: cannot create file '${path}': No such file or directory` };
      }

      const existing = parentNode.children[fileName];
      if (existing && existing.type === 'directory') {
        return { success: false, error: `write: '${path}': Is a directory` };
      }

      parentNode.children[fileName] = {
        type: 'file',
        name: fileName,
        content: content
      };

      return { success: true };
    }

    readFile(path) {
      const targetParts = this.normalizePath(path);
      const node = this.getNode(targetParts);

      if (!node) {
        return { success: false, error: `cat: ${path}: No such file or directory` };
      }

      if (node.type === 'directory') {
        return { success: false, error: `cat: ${path}: Is a directory` };
      }

      return { success: true, content: node.content };
    }

    exportSnapshot() {
      return JSON.stringify({
        root: this.root,
        currentPath: this.currentPath
      }, null, 2);
    }

    importSnapshot(json) {
      try {
        const data = JSON.parse(json);
        if (!data.root || !data.currentPath) {
          return { success: false, error: 'Invalid snapshot format' };
        }
        this.root = data.root;
        this.currentPath = data.currentPath;
        return { success: true };
      } catch (e) {
        return { success: false, error: 'Failed to parse snapshot: ' + e.message };
      }
    }

    downloadSnapshot() {
      const snapshot = this.exportSnapshot();
      const blob = new Blob([snapshot], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `filesystem-snapshot-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  global.FileSystem = FileSystem;
})(window);
