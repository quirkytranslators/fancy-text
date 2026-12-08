// index.js
// Unified entry point for the Unicode Text Toolkit.
// Node: const t = require('./index.js');
// Browser: load fancy-text.js and unicode-text.js, then index.js,
// and use window.unicodeTextToolkit.
(function (global) {
  'use strict';
  var fancyText;
  var unicodeText;
  if (typeof module !== 'undefined' && module.exports) {
    fancyText = require('./fancy-text.js');
    unicodeText = require('./unicode-text.js');
  } else {
    fancyText = global.fancyText || {};
    unicodeText = global.unicodeText || {};
  }
  var api = {};
  var key;
  for (key in fancyText) {
    if (Object.prototype.hasOwnProperty.call(fancyText, key)) {
      api[key] = fancyText[key];
    }
  }
  for (key in unicodeText) {
    if (Object.prototype.hasOwnProperty.call(unicodeText, key)) {
      api[key] = unicodeText[key];
    }
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.unicodeTextToolkit = api;
})(typeof window !== 'undefined' ? window : globalThis);
