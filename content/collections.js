// How the work is grouped on the art page, top to bottom.
// Captions, alt text and extra views for each photo still live in pieces.js; this file only decides
// which collection a piece belongs to and in what order. Refer to a piece by its first photo number (or video name).
//
// Each collection:
//   title   Collection name (required).
//   text    Optional passage shown beside the hero (or under the title if there's no hero). Leave out, or '' for none.
//           Use an array for more than one paragraph: ['First paragraph.', 'Second paragraph.']
//   hero    Optional. Photo number of the lead piece, shown larger in front.
//   photos  The other pieces, in order. To put words between photos, drop in { text: '...' } where you want them,
//           e.g. photos: ['1221', { text: 'A short note.' }, '1186']
//
// Add, remove or reorder collections freely. A piece can only show once, and the image at the top
// (the first entry in pieces.js) shouldn't be listed here.
//
// Matches the collection folders in photos/ceramics. "Standing forms" and "Pattern and line" are working names.

window.COLLECTIONS = [
  {
    title: 'Biofilia',
    text: 'Exploring the tendency to seek connections with nature and other living things',
    hero: '2131',
    photos: ['blackbird', '1215', '1182', 'sudanese-vase', '2122', '2144', '2146'],
  },
  {
    title: 'Standing forms',
    hero: '1196',
    photos: ['1221', '1186', '1130', '1110'],
  },
  {
    title: 'Pattern and line',
    hero: '1631',
    photos: ['1226', '1212', '1122', '1106'],
  },
  {
    title: 'Figurative',
    hero: 'striped-hug',
    photos: ['1652'],
  },
  {
    title: 'More Pottery',
    photos: ['1179', '1224', '1191', '1099', '1126', '1198'],
  },
];
