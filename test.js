// test.js
// Run: node test.js
// Exits non-zero on the first failure.
var t = require('./index.js');

var failures = 0;
function check(name, actual, expected) {
  var a = JSON.stringify(actual);
  var e = JSON.stringify(expected);
  if (a === e) {
    console.log('PASS ' + name);
  } else {
    failures++;
    console.log('FAIL ' + name + ' expected ' + e + ' got ' + a);
  }
}

// Grapheme segmentation: family emoji is one grapheme.
check('graphemes family', t.graphemes('a👨‍👩‍👧‍👦b'), ['a', '👨‍👩‍👧‍👦', 'b']);
check('graphemeLength family', t.graphemeLength('a👨‍👩‍👧‍👦b'), 3);
check('codePointLength family', t.codePointLength('a👨‍👩‍👧‍👦b'), 9);
check('utf16Length family', t.utf16Length('a👨‍👩‍👧‍👦b'), 13);
check('graphemeLength plain', t.graphemeLength('hello'), 5);

// Safe reverse keeps emoji whole.
check('reverse emoji', t.reverse('ab👋c'), 'c👋ba');
check('reverse plain', t.reverse('abc'), 'cba');

// Truncate counts graphemes and keeps the suffix inside the limit.
check('truncate plain', t.truncate('hello world', 8), 'hello w…');
check('truncate emoji', t.truncate('ab👋cd', 3), 'ab…');
check('truncate short', t.truncate('hi', 5), 'hi');

// Slice, take, takeLast by grapheme.
check('slice', t.slice('a👋bc', 1, 3), '👋b');
check('take', t.take('a👋bc', 2), 'a👋');
check('takeLast', t.takeLast('a👋bc', 2), 'bc');

// Pad by grapheme length.
check('padEnd', t.padEnd('ab', 5, '-'), 'ab---');
check('padStart', t.padStart('ab', 5, '-'), '---ab');

// Normalization and diacritics.
check('stripDiacritics', t.stripDiacritics('café naïve'), 'cafe naive');
check('normalize NFC', t.normalize('é', 'NFC'), 'é');
check('stripCombining zalgo', t.stripCombining('h̶e̶l̶l̶o̶'), 'hello');
check('hasCombining true', t.hasCombining('h̶'), true);
check('hasCombining false', t.hasCombining('hello'), false);

// Emoji.
check('hasEmoji true', t.hasEmoji('hi 👋'), true);
check('hasEmoji false', t.hasEmoji('hello'), false);
check('countEmoji', t.countEmoji('👋🌍!'), 2);

// Slug.
check('slugify', t.slugify('Café au Lait! Best Coffee 2026'), 'cafe-au-lait-best-coffee-2026');
check('slugify trim', t.slugify('  Hello World  '), 'hello-world');

// Word count and capitalize.
check('wordCount', t.wordCount('  hello   world  '), 2);
check('wordCount empty', t.wordCount('   '), 0);
check('capitalize', t.capitalize('hello'), 'Hello');

// Fancy text still works.
check('convert bold', t.convert('Hi 1', 'bold'), '𝐇𝐢 𝟏');
check('convert script B', t.convert('B', 'script'), 'ℬ');
check('convertAll count', Object.keys(t.convertAll('Hi')).length, 16);

// Style detection and reversal.
check('isStyled bold', t.isStyled('𝐇𝐢'), true);
check('isStyled plain', t.isStyled('Hi'), false);
check('stripStyle bold', t.stripStyle('𝐇𝐢 𝟏'), 'Hi 1');
check('stripStyle script', t.stripStyle('ℬ'), 'B');
check('detectStyle bold', t.detectStyle('𝐇𝐢'), ['bold']);
check('convert then strip round trip', t.stripStyle(t.convert('Hello 123', 'bold')), 'Hello 123');

if (failures > 0) {
  console.log(failures + ' failure(s)');
  process.exit(1);
}
console.log('All tests passed.');
