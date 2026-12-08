# Unicode Text Toolkit

A Unicode text toolkit for JavaScript. Grapheme-safe length, reverse, truncate and slice. Emoji detection. Diacritic stripping. Slug building. Plus 16 fancy text styles. No dependencies. Works in Node and the browser.

The problem it solves is simple and easy to miss. JavaScript strings are UTF-16, so `split('')` breaks emoji and `length` counts code units, not characters. `'family 👨‍👩‍👧‍👦'` is 1 user-perceived character, 7 code points, and 11 UTF-16 units. This toolkit counts and cuts text the way a person sees it.

Try the fancy text styles live: [Fancy Text Generator](https://quirkytranslators.com/fancy-text-generator/)

## Install

Copy the files into your project, or clone the repo. No dependencies.

```js
const t = require('./index.js');
```

In the browser, load `fancy-text.js` and `unicode-text.js`, then `index.js`, and use `window.unicodeTextToolkit`.

## Grapheme clusters

```js
t.graphemes('a👨‍👩‍👧‍👦b');        // ['a', '👨‍👩‍👧‍👦', 'b']
t.graphemeLength('a👨‍👩‍👧‍👦b');   // 3
t.codePointLength('a👨‍👩‍👧‍👦b');  // 9
t.utf16Length('a👨‍👩‍👧‍👦b');      // 11
```

`graphemes` uses `Intl.Segmenter` when the engine has it, and falls back to `Array.from`. The fallback keeps surrogate pairs intact but can split a grapheme cluster, so `Intl.Segmenter` is the correct path where available.

## Safe operations

Every operation below works on grapheme clusters, so emoji stay whole.

```js
t.reverse('ab👋c');                 // 'c👋ba'
t.truncate('hello world', 8);       // 'hello w…'
t.truncate('ab👋cd', 3);            // 'ab…'
t.slice('a👋bc', 1, 3);             // '👋b'
t.take('a👋bc', 2);                 // 'a👋'
t.takeLast('a👋bc', 2);             // 'bc'
t.padEnd('ab', 5, '-');             // 'ab---'
t.padStart('ab', 5, '-');           // '---ab'
```

`truncate` counts the suffix toward the limit, so the result never exceeds `maxLength`. The default suffix is `…`. Pass a custom suffix as the third argument.

## Normalization and cleaning

```js
t.normalize('é', 'NFC');           // 'é'
t.stripDiacritics('café naïve');    // 'cafe naive'
t.stripCombining('h̶e̶l̶l̶o̶');     // 'hello'
t.hasCombining('h̶');               // true
```

`stripDiacritics` removes accents. `stripCombining` removes every combining mark, including Zalgo marks, then recomposes the text.

## Emoji

```js
t.hasEmoji('hi 👋');                // true
t.countEmoji('👋🌍!');              // 2
```

`countEmoji` counts by grapheme cluster, so a family emoji counts as one, not seven.

## Slugs, words, capitalization

```js
t.slugify('Café au Lait! Best Coffee 2026'); // 'cafe-au-lait-best-coffee-2026'
t.wordCount('  hello   world  ');            // 2
t.capitalize('hello');                        // 'Hello'
```

`slugify` lowercases, strips diacritics, keeps letters and numbers, and joins the rest with hyphens.

## Fancy text styles

Convert plain text to Unicode fancy text styles. No server call, no font file. Pure character substitution.

```js
t.convert('Hello', 'bold');         // bold Unicode version of Hello
t.convertAll('Hello');              // object with all 16 styles
t.strikethrough('Hello');
t.underline('Hello');
t.zalgo('Hello', 3);
```

16 styles: bold, italic, boldItalic, script, boldScript, fraktur, doubleStruck, boldFraktur, sans, sansBold, sansItalic, sansBoldItalic, monospace, smallCaps, circled, superscript.

Digits work in bold, doubleStruck, sans, sansBold, and monospace.

### How it works

Unicode reserves a block called Mathematical Alphanumeric Symbols, from U+1D400 to U+1D7FF. It exists so mathematicians can write bold, italic, script, fraktur, double struck, monospace, and sans serif letters as distinct characters. A fancy text generator is a character substitution map built on top of this block. For each style, every plain letter maps to one styled code point.

The offset method builds most styles. The letters A through Z sit in sequence, so one function builds a complete map from a start code point. Some letters live outside the main block, so an exceptions table overrides them. Styles with no offset pattern, like small caps and circled letters, use hand built tables. Decorations like strikethrough and Zalgo text use combining marks.

### Detect and reverse styles

```js
t.isStyled('𝐇𝐢');                  // true
t.isStyled('Hi');                   // false
t.detectStyle('𝐇𝐢');               // ['bold']
t.stripStyle('𝐇𝐢 𝟏');              // 'Hi 1'
t.stripStyle(t.convert('Hello 123', 'bold')); // 'Hello 123'
```

`isStyled` checks the Mathematical Alphanumeric Symbols block and the related Letterlike, Enclosed Alphanumeric, superscript and modifier ranges. `stripStyle` converts styled letters and digits back to plain text.

## Where styled text breaks

Styled text is not a font, so it depends on the device having a glyph for each character. Older devices may show an empty box instead of the letter. A screen reader sees the code points, not the letters, so styled text is invisible or confusing to people who use screen readers. Use it for decoration, not for content that must be understood. Instagram accepts Unicode in a display name and bio, but a username allows only letters, numbers, periods, and underscores.

## Files

- `fancy-text.js` — 16 fancy text styles, decorations, style detection and reversal.
- `unicode-text.js` — grapheme clusters, safe operations, normalization, emoji, slugs.
- `index.js` — unified entry point. `require('./index.js')` gives the full API.
- `test.js` — run `node test.js` to verify every function.

## Links

- Live tool: [Fancy Text Generator](https://quirkytranslators.com/fancy-text-generator/)
- More tools: [Quirky Translators](https://quirkytranslators.com/)

## License

MIT. Use it anywhere.
