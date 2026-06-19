// Native side compiled with RCT_NEW_ARCH_ENABLED=1 (New Architecture / JSI).
// Force bridgeless mode unconditionally so registerCallableModule.js takes the
// JSI path and never loads BatchedBridge/MessageQueue. Must run before any
// module factories execute — Metro getPolyfills guarantees this ordering.
global.RN$Bridgeless = true;

// React Native 0.81 + Expo Go: the native side doesn't pre-define these globals
// but the JS initialization chain references them. Define stubs early.
(function () {
  if (typeof global.DOMException === 'undefined') {
    function DOMException(message, name) {
      this.message = message || '';
      this.name = name || 'DOMException';
    }
    DOMException.prototype = Object.create(Error.prototype);
    DOMException.prototype.constructor = DOMException;
    global.DOMException = DOMException;
  }

  if (typeof global.AbortController === 'undefined') {
    function AbortController() {
      this.signal = {
        aborted: false,
        addEventListener: function () {},
        removeEventListener: function () {},
      };
    }
    AbortController.prototype.abort = function () {
      this.signal.aborted = true;
    };
    global.AbortController = AbortController;
  }

  // Performance API stubs — React Native 0.81's setUpPerformanceObserver sets
  // these up lazily, but some code paths reference them before that runs.
  if (typeof global.PerformanceEntry === 'undefined') {
    function PerformanceEntry(init) {
      this.name = init ? init.name : '';
      this.entryType = init ? init.entryType : '';
      this.startTime = init ? init.startTime : 0;
      this.duration = init ? init.duration : 0;
    }
    global.PerformanceEntry = PerformanceEntry;
  }

  if (typeof global.PerformanceMark === 'undefined') {
    function PerformanceMark(name, options) {
      this.name = name || '';
      this.entryType = 'mark';
      this.startTime = (options && options.startTime) || 0;
      this.duration = 0;
      this.detail = (options && options.detail) || null;
    }
    PerformanceMark.prototype = Object.create(global.PerformanceEntry.prototype);
    global.PerformanceMark = PerformanceMark;
  }

  if (typeof global.PerformanceMeasure === 'undefined') {
    function PerformanceMeasure(name, options) {
      this.name = name || '';
      this.entryType = 'measure';
      this.startTime = (options && options.startTime) || 0;
      this.duration = (options && options.duration) || 0;
    }
    PerformanceMeasure.prototype = Object.create(global.PerformanceEntry.prototype);
    global.PerformanceMeasure = PerformanceMeasure;
  }

  if (typeof global.PerformanceObserver === 'undefined') {
    function PerformanceObserver(callback) {
      this._callback = callback;
    }
    PerformanceObserver.prototype.observe = function () {};
    PerformanceObserver.prototype.disconnect = function () {};
    PerformanceObserver.supportedEntryTypes = [];
    global.PerformanceObserver = PerformanceObserver;
  }
})();
