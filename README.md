# fancy-text

Convert plain text to Unicode fancy text styles. No server call, no font file. Pure character substitution.

Bold text in an Instagram bio looks like a custom font. Cursive text in a Discord name looks like handwriting. Neither one is a font. Both are Unicode characters that happen to look like styled letters. This library does that conversion.

Try it live: [Fancy Text Generator](https://quirkytranslators.com/fancy-text-generator/)

## How it works

Unicode reserves a block called Mathematical Alphanumeric Symbols, from U+1D400 to U+1D7FF. It exists so mathematicians can write bold, italic, script, fraktur, double struck, monospace, and sans serif letters as distinct characters. A fancy text generator is a character substitution map built on top of this block. For each style, every plain letter maps to one styled code point.

The offset method builds most styles. The letters A through Z sit in sequence, so one function builds a complete map from a start code point. Some letters live outside the main block, so an exceptions table overrides them. Styles with no offset pattern, like small caps and circled letters, use hand built tables. Decorations like strikethrough and Zalgo text use combining marks.

## Install

Copy `fancy-text.js` into your project. No dependencies. Works in the browser and in Node.

## Use

```js
const fancyText = require('./fancy-text.js');

// One style
fancyText.convert('Hello', 'bold');
// Returns the bold Unicode version of Hello.

// All styles at once
fancyText.convertAll('Hello');
// Returns an object with all 16 styles.

// Decorations
fancyText.strikethrough('Hello');
fancyText.underline('Hello');
fancyText.zalgo('Hello', 3);
```

## Styles

16 styles: bold, italic, boldItalic, script, boldScript, fraktur, doubleStruck, boldFraktur, sans, sansBold, sansItalic, sansBoldItalic, monospace, smallCaps, circled, superscript.

Digits work in bold, doubleStruck, sans, sansBold, and monospace.

## Where it breaks

Styled text is not a font, so it depends on the device having a glyph for each character. Older devices may show an empty box instead of the letter. A screen reader sees the code points, not the letters, so styled text is invisible or confusing to people who use screen readers. Use it for decoration, not for content that must be understood. Instagram accepts Unicode in a display name and bio, but a username allows only letters, numbers, periods, and underscores.

## Links

- Live tool: [Fancy Text Generator](https://quirkytranslators.com/fancy-text-generator/)
- More tools: [Quirky Translators](https://quirkytranslators.com/)

## License

MIT. Use it anywhere.
