// How the work is grouped on the art page, top to bottom.
// Captions, alt text and extra views for each photo still live in pieces.js; this file only decides
// which collection a piece belongs to and in what order. Refer to a piece by its first photo number.
//
// Each collection:
//   title   Collection name (required).
//   text    Optional passage shown beside the hero (or under the title if there's no hero). Leave out, or '' for none.
//           Use an array for more than one paragraph: ['First paragraph.', 'Second paragraph.']
//   hero    Optional. Photo number of the lead piece, shown larger in front.
//   photos  The other pieces, in order. To put words between photos, drop in { text: '...' } where you want them.
//
// Add, remove or reorder collections freely. A piece can only show once, and the featured piece in the
// intro (the first entry in pieces.js) shouldn't be listed here.
//
// The groupings and names below are placeholders: rename and reshuffle.

window.COLLECTIONS = [
  {
    title: 'Folded forms',
    text: 'Placeholder passage. A few lines about this collection: where it started, what you were chasing, what the clay kept doing.',
    hero: '1215',
    photos: [
      '1221',
      '1186',
      { text: 'Placeholder. A short note can sit between photos, like this one.' },
      '1634',
      '1635',
      '1212',
    ],
  },
  {
    title: 'Smoke and fire',
    hero: '1226',
    photos: ['1196', '1198'],
  },
  {
    title: 'For the table',
    photos: ['1179', '1224', '1191'],
  },
];
