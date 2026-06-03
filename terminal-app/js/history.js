(function (global) {
  'use strict';

  class History {
    constructor(maxSize = 100) {
      this.items = [];
      this.maxSize = maxSize;
      this.currentIndex = -1;
      this.navigatingIndex = -1;
    }

    add(command) {
      if (!command || command.trim() === '') {
        return;
      }

      if (this.items.length > 0 && this.items[this.items.length - 1] === command) {
        return;
      }

      this.items.push(command);

      if (this.items.length > this.maxSize) {
        this.items.shift();
      }

      this.currentIndex = this.items.length;
      this.navigatingIndex = -1;
    }

    getPrevious() {
      if (this.items.length === 0) {
        return null;
      }

      if (this.navigatingIndex === -1) {
        this.navigatingIndex = this.items.length - 1;
      } else if (this.navigatingIndex > 0) {
        this.navigatingIndex--;
      }

      return this.items[this.navigatingIndex];
    }

    getNext() {
      if (this.items.length === 0 || this.navigatingIndex === -1) {
        return null;
      }

      if (this.navigatingIndex < this.items.length - 1) {
        this.navigatingIndex++;
        return this.items[this.navigatingIndex];
      } else {
        this.navigatingIndex = -1;
        return '';
      }
    }

    resetNavigation() {
      this.navigatingIndex = -1;
    }

    getItems() {
      return [...this.items];
    }

    clear() {
      this.items = [];
      this.currentIndex = -1;
      this.navigatingIndex = -1;
    }

    size() {
      return this.items.length;
    }
  }

  global.HistoryModule = {
    History
  };
})(window);
