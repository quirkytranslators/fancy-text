// unicode-text.js
// Real Unicode text tools for JavaScript.
// Solves the problems developers actually hit when working with text:
// splitting strings without breaking emoji, counting real characters,
// reversing and truncating safely, normalizing accents, and building slugs.
// No dependencies. Works in Node and the browser.

(function (global) {
  'use strict';

  // Grapheme segmentation.
  // Intl.Segmenter splits by user-perceived characters, so emoji with
  // skin tones, flags and ZWJ sequences stay together. Falls back to
  // Array.from, which splits by code point and keeps surrogate pairs
  // intact, but can split a grapheme cluster.
  var segmenter = null;
  try {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
    }
  } catch (e) {
    segmenter = null;
  }

  function graphemes(text) {
    var s = String(text);
    if (segmenter) {
      var out = [];
      var it = segmenter.segment(s);
      var seg;
      for (seg of it) {
        out.push(seg.segment);
      }
      return out;
    }
    return Array.from(s);
  }

  // How many user-perceived characters are in the text.
  // 'family 👨‍👩‍👧‍👦' is 1 grapheme, 7 code points, 11 UTF-16 units.
  function graphemeLength(text) {
    return graphemes(text).length;
  }

  // How many code points are in the text.
  function codePointLength(text) {
    return Array.from(String(text)).length;
  }

  // How many UTF-16 code units are in the text. This is String.length.
  function utf16Length(text) {
    return String(text).length;
  }

  // Reverse the text by grapheme cluster, so emoji stay whole.
  function reverse(text) {
    return graphemes(text).reverse().join('');
  }

  // Truncate to maxLength grapheme clusters. Adds a suffix, default '…'.
  // The suffix counts toward the limit, so the result never exceeds it.
  function truncate(text, maxLength, suffix) {
    var g = graphemes(text);
    if (g.length <= maxLength) {
      return text;
    }
    var suf = suffix === undefined ? '…' : String(suffix);
    var cut = Math.max(0, maxLength - graphemeLength(suf));
    return g.slice(0, cut).join('') + suf;
  }

  // Slice by grapheme cluster index, like String.slice but safe for emoji.
  function slice(text, start, end) {
    var g = graphemes(text);
    return g.slice(start, end).join('');
  }

  // First n grapheme clusters.
  function take(text, n) {
    return graphemes(text).slice(0, n).join('');
  }

  // Last n grapheme clusters.
  function takeLast(text, n) {
    return graphemes(text).slice(-n).join('');
  }

  // Pad the end to targetLength grapheme clusters.
  function padEnd(text, targetLength, padString) {
    var g = graphemes(text);
    var pad = padString === undefined ? ' ' : String(padString);
    var padG = graphemes(pad);
    if (padG.length === 0) {
      return text;
    }
    var out = g.slice();
    var i = 0;
    while (out.length < targetLength) {
      out.push(padG[i % padG.length]);
      i++;
    }
    return out.join('');
  }

  // Pad the start to targetLength grapheme clusters.
  function padStart(text, targetLength, padString) {
    var g = graphemes(text);
    var pad = padString === undefined ? ' ' : String(padString);
    var padG = graphemes(pad);
    if (padG.length === 0) {
      return text;
    }
    var out = [];
    var i = 0;
    while (out.length + g.length < targetLength) {
      out.push(padG[i % padG.length]);
      i++;
    }
    return out.join('') + g.join('');
  }

  // Normalize to NFC, NFD, NFKC or NFKD. Default NFC.
  function normalize(text, form) {
    var f = form || 'NFC';
    return String(text).normalize(f);
  }

  // Remove accents and diacritics. 'café' becomes 'cafe'.
  function stripDiacritics(text) {
    return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  // Remove all combining marks, including Zalgo and accents, then recompose.
  function stripCombining(text) {
    return String(text).normalize('NFD')
      .replace(/[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]/g, '')
      .normalize('NFC');
  }

  // Emoji detection. Uses the Unicode Extended_Pictographic property when
  // the engine supports it, and falls back to common emoji ranges.
  var EMOJI_RE = null;
  try {
    EMOJI_RE = new RegExp('\\p{Extended_Pictographic}', 'u');
  } catch (e) {
    EMOJI_RE = null;
  }

  function hasEmoji(text) {
    var s = String(text);
    if (EMOJI_RE) {
      return EMOJI_RE.test(s);
    }
    return Array.from(s).some(function (ch) {
      var cp = ch.codePointAt(0);
      return (cp >= 0x1F300 && cp <= 0x1FAFF) ||
        (cp >= 0x2600 && cp <= 0x27BF) ||
        cp === 0x200D || cp === 0xFE0F;
    });
  }

  // Count emoji by grapheme cluster, so a family emoji counts as one.
  function countEmoji(text) {
    return graphemes(text).filter(function (g) {
      return hasEmoji(g);
    }).length;
  }

  // Does the text contain any combining marks?
  function hasCombining(text) {
    return /[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]/u.test(String(text));
  }

  // Build a URL safe slug. Lowercases, strips diacritics, keeps letters
  // and numbers, joins the rest with hyphens.
  var SLUG_RE = null;
  try {
    SLUG_RE = new RegExp('[^\\p{L}\\p{N}]+', 'gu');
  } catch (e) {
    SLUG_RE = /[^a-z0-9]+/gi;
  }

  function slugify(text) {
    var s = stripDiacritics(String(text)).toLowerCase();
    s = s.replace(SLUG_RE, '-');
    s = s.replace(/^-+|-+$/g, '');
    return s;
  }

  // Count words, splitting on any whitespace.
  function wordCount(text) {
    var s = String(text).trim();
    if (!s) {
      return 0;
    }
    return s.split(/\s+/u).length;
  }

  // Capitalize the first grapheme cluster.
  function capitalize(text) {
    var g = graphemes(text);
    if (g.length === 0) {
      return text;
    }
    return g[0].toUpperCase() + g.slice(1).join('');
  }

  // Public API.
  var unicodeText = {
    graphemes: graphemes,
    graphemeLength: graphemeLength,
    codePointLength: codePointLength,
    utf16Length: utf16Length,
    reverse: reverse,
    truncate: truncate,
    slice: slice,
    take: take,
    takeLast: takeLast,
    padEnd: padEnd,
    padStart: padStart,
    normalize: normalize,
    stripDiacritics: stripDiacritics,
    stripCombining: stripCombining,
    hasEmoji: hasEmoji,
    countEmoji: countEmoji,
    hasCombining: hasCombining,
    slugify: slugify,
    wordCount: wordCount,
    capitalize: capitalize
  };

  // Export for Node and the browser.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = unicodeText;
  }
  global.unicodeText = unicodeText;
})(typeof window !== 'undefined' ? window : globalThis);
