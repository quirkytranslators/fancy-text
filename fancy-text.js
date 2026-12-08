// fancy-text.js
// Convert plain text to Unicode fancy text styles.
// No server call, no font file. Pure character substitution.
// Based on the Mathematical Alphanumeric Symbols block (U+1D400 to U+1D7FF).
// Free to use. See README for the live tool.

(function (global) {
  'use strict';

  // Build a style map from offsets.
  // upperStart: code point for capital A in this style.
  // lowerStart: code point for lowercase a in this style.
  function buildStyleMap(upperStart, lowerStart) {
    var map = {};
    var i;
    for (i = 0; i < 26; i++) {
      map[String.fromCharCode(65 + i)] = String.fromCodePoint(upperStart + i);
      map[String.fromCharCode(97 + i)] = String.fromCodePoint(lowerStart + i);
    }
    return map;
  }

  // Build a digit map from a start code point.
  function buildDigitMap(start) {
    var map = {};
    var i;
    for (i = 0; i < 10; i++) {
      map[String.fromCharCode(48 + i)] = String.fromCodePoint(start + i);
    }
    return map;
  }

  // Merge two maps. Keys in the second map win.
  function merge(base, extra) {
    var out = {};
    var key;
    for (key in base) {
      if (Object.prototype.hasOwnProperty.call(base, key)) {
        out[key] = base[key];
      }
    }
    for (key in extra) {
      if (Object.prototype.hasOwnProperty.call(extra, key)) {
        out[key] = extra[key];
      }
    }
    return out;
  }

  // Exception letters that live outside the main block.
  // These were assigned before the Mathematical Alphanumeric Symbols
  // block was defined, so the offset alone gets them wrong.
  var EXCEPTIONS = {
    script: {
      'B': 'ℬ', // U+212C
      'E': 'ℰ', // U+2130
      'F': 'ℱ', // U+2131
      'H': 'ℋ', // U+210B
      'I': 'ℐ', // U+2110
      'L': 'ℒ', // U+2112
      'M': 'ℳ', // U+2113
      'R': 'ℛ', // U+211B
      'e': 'ℯ', // U+212F
      'g': 'ℊ', // U+210A
      'o': 'ℴ'  // U+2134
    },
    italic: {
      'h': 'ℎ' // U+1D489
    },
    fraktur: {
      'C': 'ℭ', // U+212D
      'H': 'ℌ', // U+210C
      'I': 'ℑ', // U+2111
      'R': 'ℜ', // U+211C
      'Z': 'ℨ'  // U+2128
    },
    boldFraktur: {
      'C': 'ℭ', // U+212D
      'H': 'ℌ', // U+210C
      'I': 'ℑ', // U+2111
      'R': 'ℜ', // U+211C
      'Z': 'ℨ'  // U+2128
    },
    doubleStruck: {
      'C': 'ℂ', // U+2102
      'H': 'ℍ', // U+210D
      'N': 'ℕ', // U+2115
      'P': 'ℙ', // U+2119
      'Q': 'ℚ', // U+211A
      'R': 'ℝ', // U+211D
      'Z': 'ℤ'  // U+2124
    }
  };

  // Offset styles. Each entry is [upperStart, lowerStart].
  var OFFSET_STYLES = {
    bold: [0x1D400, 0x1D41A],
    italic: [0x1D434, 0x1D44E],
    boldItalic: [0x1D468, 0x1D482],
    script: [0x1D49C, 0x1D4B6],
    boldScript: [0x1D4D0, 0x1D4EA],
    fraktur: [0x1D504, 0x1D51E],
    doubleStruck: [0x1D538, 0x1D552],
    boldFraktur: [0x1D56C, 0x1D586],
    sans: [0x1D5A0, 0x1D5BA],
    sansBold: [0x1D5D4, 0x1D5EE],
    sansItalic: [0x1D608, 0x1D622],
    sansBoldItalic: [0x1D63C, 0x1D656],
    monospace: [0x1D670, 0x1D68A]
  };

  // Digit styles. Each entry is the start code point for 0.
  var DIGIT_STYLES = {
    bold: 0x1D7CE,
    doubleStruck: 0x1D7D8,
    sans: 0x1D7E2,
    sansBold: 0x1D7EC,
    monospace: 0x1D7F6
  };

  // Hand built tables for styles with no offset pattern.
  // Small caps use small capital letters from several blocks.
  var SMALL_CAPS = {
    'a': 'ᴀ', 'b': 'ʙ', 'c': 'ᴄ', 'd': 'ᴅ', 'e': 'ᴇ',
    'f': 'ꜰ', 'g': 'ɢ', 'h': 'ʜ', 'i': 'ɪ', 'j': 'ᴊ',
    'k': 'ᴋ', 'l': 'ʟ', 'm': 'ᴍ', 'n': 'ɴ', 'o': 'ᴏ',
    'p': 'ᴘ', 'q': 'ꞯ', 'r': 'ʀ', 's': 'ꜱ', 't': 'ᴛ',
    'u': 'ᴜ', 'v': 'ᴠ', 'w': 'ᴡ', 'x': 'ꭓ', 'y': 'ʏ', 'z': 'ᴢ',
    'A': 'ᴀ', 'B': 'ʙ', 'C': 'ᴄ', 'D': 'ᴅ', 'E': 'ᴇ',
    'F': 'ꜰ', 'G': 'ɢ', 'H': 'ʜ', 'I': 'ɪ', 'J': 'ᴊ',
    'K': 'ᴋ', 'L': 'ʟ', 'M': 'ᴍ', 'N': 'ɴ', 'O': 'ᴏ',
    'P': 'ᴘ', 'Q': 'ꞯ', 'R': 'ʀ', 'S': 'ꜱ', 'T': 'ᴛ',
    'U': 'ᴜ', 'V': 'ᴠ', 'W': 'ᴡ', 'X': 'ꭓ', 'Y': 'ʏ', 'Z': 'ᴢ'
  };

  // Circled letters and digits.
  var CIRCLED = {};
  (function () {
    var i;
    for (i = 0; i < 26; i++) {
      CIRCLED[String.fromCharCode(65 + i)] = String.fromCodePoint(0x24B6 + i);
      CIRCLED[String.fromCharCode(97 + i)] = String.fromCodePoint(0x24D0 + i);
    }
    CIRCLED['0'] = '⓪';
    for (i = 1; i <= 9; i++) {
      CIRCLED[String.fromCharCode(48 + i)] = String.fromCodePoint(0x245F + i);
    }
    CIRCLED['10'] = '⑩';
  })();

  // Superscript letters and digits.
  var SUPERSCRIPT = {
    'a': 'ᵃ', 'b': 'ᵇ', 'c': 'ᶜ', 'd': 'ᵈ', 'e': 'ᵉ',
    'f': 'ᶠ', 'g': 'ᵍ', 'h': 'ʰ', 'i': 'ⁱ', 'j': 'ʲ',
    'k': 'ᵏ', 'l': 'ˡ', 'm': 'ᵐ', 'n': 'ⁿ', 'o': 'ᵒ',
    'p': 'ᵖ', 'r': 'ʳ', 's': 'ˢ', 't': 'ᵗ',
    'u': 'ᵘ', 'v': 'ᵛ', 'w': 'ʷ', 'x': 'ˣ', 'y': 'ʸ', 'z': 'ᶻ',
    'A': 'ᴬ', 'B': 'ᴮ', 'C': 'ᶜ', 'D': 'ᴰ', 'E': 'ᴱ',
    'F': 'ᶠ', 'G': 'ᴳ', 'H': 'ᴴ', 'I': 'ᴵ', 'J': 'ᴶ',
    'K': 'ᴷ', 'L': 'ᴸ', 'M': 'ᴹ', 'N': 'ᴺ', 'O': 'ᴼ',
    'P': 'ᴾ', 'R': 'ᴿ', 'S': 'ˢ', 'T': 'ᵀ',
    'U': 'ᵁ', 'V': 'ⱽ', 'W': 'ᵂ', 'X': 'ˣ', 'Y': 'ʸ', 'Z': 'ᶻ',
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹'
  };

  // Combining marks for decorations.
  var COMBINING = {
    strikethrough: '̶', // U+0336
    underline: '̲',     // U+0332
    doubleUnderline: '̳', // U+0333
    overline: '̅'       // U+0305
  };

  // Zalgo combining marks, split by position.
  var ZALGO_UP = ['̍', '̎', '̄', '̅', '̿', '̑', '̆', '̐', '͒', '͗', '͑', '̇', '̈', '̊', '͂', '̓', '̈', '͊', '͋', '͌', '̃', '̂', '̌', '͐', '̀', '́', '̂', '̔', '̽', '̉', 'ͣ', 'ͤ', 'ͥ', 'ͦ', 'ͧ', 'ͨ', 'ͩ', 'ͪ', 'ͫ', 'ͬ', 'ͭ', 'ͮ', 'ͯ'];
  var ZALGO_MID = ['̕', '̛', '̀', '́', '͘', '̡', '̢', '̧', '̨', '̴', '̵', '̶', '͜', '͝', '͞', '͟', '͠', '͢', '̸', '̷', '͡', '̶'];
  var ZALGO_DOWN = ['̖', '̗', '̘', '̙', '̜', '̝', '̞', '̟', '̠', '̤', '̥', '̦', '̩', '̪', '̫', '̬', '̭', '̮', '̯', '̰', '̱', '̲', '̳', '̹', '̺', '̻', '̼', 'ͅ', '͇', '͈', '͉', '͍', '͎', '͓', '͔', '͕', '͖', '͙', '͚', '̣'];

  // Build the full style table.
  var styles = {};
  var name;
  for (name in OFFSET_STYLES) {
    if (Object.prototype.hasOwnProperty.call(OFFSET_STYLES, name)) {
      styles[name] = buildStyleMap(OFFSET_STYLES[name][0], OFFSET_STYLES[name][1]);
      if (EXCEPTIONS[name]) {
        styles[name] = merge(styles[name], EXCEPTIONS[name]);
      }
      if (DIGIT_STYLES[name]) {
        styles[name] = merge(styles[name], buildDigitMap(DIGIT_STYLES[name]));
      }
    }
  }
  styles.smallCaps = SMALL_CAPS;
  styles.circled = CIRCLED;
  styles.superscript = SUPERSCRIPT;

  // Convert text with a style map.
  // Uses Array.from so surrogate pairs stay intact.
  function convertWithMap(text, map) {
    return Array.from(text).map(function (ch) {
      return map[ch] || ch;
    }).join('');
  }

  // Add a combining mark after each character.
  function decorate(text, mark) {
    return Array.from(text).map(function (ch) {
      if (ch === ' ') {
        return ch;
      }
      return ch + mark;
    }).join('');
  }

  // Zalgo text. level is the number of marks per character.
  function zalgo(text, level) {
    var n = level || 3;
    return Array.from(text).map(function (ch) {
      if (ch === ' ') {
        return ch;
      }
      var out = ch;
      var i;
      for (i = 0; i < n; i++) {
        out += ZALGO_UP[Math.floor(Math.random() * ZALGO_UP.length)];
        out += ZALGO_MID[Math.floor(Math.random() * ZALGO_MID.length)];
        out += ZALGO_DOWN[Math.floor(Math.random() * ZALGO_DOWN.length)];
      }
      return out;
    }).join('');
  }

  // Build reverse maps: styled character back to plain letter.
  // Used by stripStyle and detectStyle.
  var reverseMaps = {};
  (function () {
    var sn;
    for (sn in styles) {
      if (Object.prototype.hasOwnProperty.call(styles, sn)) {
        var rev = {};
        var map = styles[sn];
        var k;
        for (k in map) {
          if (Object.prototype.hasOwnProperty.call(map, k)) {
            rev[map[k]] = k;
          }
        }
        reverseMaps[sn] = rev;
      }
    }
  })();

  // Combined reverse map. First style wins for a styled character.
  var combinedReverse = {};
  (function () {
    var sn;
    for (sn in reverseMaps) {
      if (Object.prototype.hasOwnProperty.call(reverseMaps, sn)) {
        var rm = reverseMaps[sn];
        var ch;
        for (ch in rm) {
          if (Object.prototype.hasOwnProperty.call(rm, ch) && !combinedReverse[ch]) {
            combinedReverse[ch] = rm[ch];
          }
        }
      }
    }
    combinedReverse['⑩'] = '10';
  })();

  // Does the text contain styled Unicode letters?
  // Checks the Mathematical Alphanumeric Symbols block and the related
  // Letterlike, Enclosed Alphanumeric, superscript and modifier ranges.
  function isStyled(text) {
    return Array.from(text).some(function (ch) {
      var cp = ch.codePointAt(0);
      return (cp >= 0x1D400 && cp <= 0x1D7FF) ||
        (cp >= 0x2100 && cp <= 0x214F) ||
        (cp >= 0x2460 && cp <= 0x24FF) ||
        (cp >= 0x2070 && cp <= 0x209F) ||
        cp === 0x00B2 || cp === 0x00B3 || cp === 0x00B9 ||
        (cp >= 0x1D2C && cp <= 0x1D6A);
    });
  }

  // Which style names appear in the text? Returns an array of style names.
  function detectStyle(text) {
    var found = [];
    var sn;
    for (sn in reverseMaps) {
      if (Object.prototype.hasOwnProperty.call(reverseMaps, sn)) {
        var rm = reverseMaps[sn];
        var hit = Array.from(text).some(function (ch) {
          return rm[ch] !== undefined;
        });
        if (hit) {
          found.push(sn);
        }
      }
    }
    return found;
  }

  // Convert styled Unicode letters back to plain letters and digits.
  function stripStyle(text) {
    return Array.from(text).map(function (ch) {
      return combinedReverse[ch] || ch;
    }).join('');
  }

  // Public API.
  var fancyText = {
    styles: Object.keys(styles),
    convert: function (text, styleName) {
      var map = styles[styleName];
      if (!map) {
        return text;
      }
      return convertWithMap(text, map);
    },
    convertAll: function (text) {
      var out = {};
      var key;
      for (key in styles) {
        if (Object.prototype.hasOwnProperty.call(styles, key)) {
          out[key] = convertWithMap(text, styles[key]);
        }
      }
      return out;
    },
    strikethrough: function (text) {
      return decorate(text, COMBINING.strikethrough);
    },
    underline: function (text) {
      return decorate(text, COMBINING.underline);
    },
    zalgo: zalgo,
    isStyled: isStyled,
    detectStyle: detectStyle,
    stripStyle: stripStyle
  };

  // Export for Node and the browser.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = fancyText;
  }
  global.fancyText = fancyText;
})(typeof window !== 'undefined' ? window : globalThis);
