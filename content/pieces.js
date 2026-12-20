// The work on the art page.
// One entry per piece. The first entry is the featured piece in the intro.
// Where the rest appear, and in what order, is set in collections.js. A piece not listed there doesn't show.
// shots: photo numbers (IMG_xxxx). The first shot is the grid image; any others are extra views in the viewer.
// video: true for a piece shown as a silent looping video. Its shot is the file name: img/<name>.mp4, with img/<name>.jpg as the still.
// Caption fields come from the "Art page captions" sheet: title, year, clay, glaze, dims (e.g. '14 × 6 × 6 in').
// Leave a field empty ('') if it isn't known yet; the viewer skips empty fields.

window.SHOW_PHOTO_REF = false; // true shows IMG numbers in the viewer (handy when matching captions)

window.PIECES = [
  { shots: ['1182'], alt: 'Tall raku-fired sculptural vessel with a metallic copper surface and folded, pinched walls',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1215', '1225', '1107'], alt: 'Black double vessel joined by a looped bridge, holding dried lavender',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1221'], alt: 'Cream stoneware vessel built from two offset, stacked forms',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1226', '1228'], alt: 'Round raku vessel with smoke markings in rust and black over a ribbed white surface',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1186', '1117'], alt: 'Speckled white vessel with a split, folded rim holding dried lavender',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1196'], alt: 'Tall smoke-fired vessel with a split neck holding dried lavender',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1212'], alt: 'Black lidded form with a carved, banded base',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1198'], alt: 'Small smoke-fired cup with a single red mark',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1179'], alt: 'Cream lidded jar with a ribbed body', functional: true,
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1224'], alt: 'Rust-brown banded teapot', functional: true,
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1191'], alt: 'Banded brown bowl with a white glazed interior', functional: true,
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1130'], alt: 'Round white textured form with a narrow slit opening between two hollows',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1110'], alt: 'Small round crackle-glazed raku form with a folded opening',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['blackbird'], video: true, alt: 'Black pitcher-like form with a looped handle and a studded, textured side, turning slowly',
    title: 'Blackbird', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['sudanese-vase'], video: true, alt: 'Cream vessel with a full round body and a split, folded neck, turning slowly',
    title: 'Sudanese vase', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['2146'], alt: 'Footed white form with a red rim holding dried lavender',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['2122'], alt: 'Footed cream form with a small folded opening',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['2144'], alt: 'Footed white form with a red-lined, pinched opening and dark feet',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['2131'], alt: 'A group of footed forms in cream, white and red with a black double vessel',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1122'], alt: 'Round banded vessel in olive and brown holding an artichoke flower',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1106'], alt: 'Footed raku planter with carved vertical cuts holding a succulent',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1631'], alt: 'Red vessel with a grid of pierced holes beside a dark textured bottle',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['striped-hug'], video: true, alt: 'Figurative sculpture of two heads embracing above a body striped in red, yellow and blue, turning slowly',
    title: 'Striped hug', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1652'], alt: 'Figurative ceramic head with a blue band across the eyes, set among garden plants',
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1099'], alt: 'Banded dark mug with an angular handle, held in hand', functional: true,
    title: '', year: '', clay: '', glaze: '', dims: '' },
  { shots: ['1126'], alt: 'Cream crackle-glazed mug with a ribbed body', functional: true,
    title: '', year: '', clay: '', glaze: '', dims: '' },
];
