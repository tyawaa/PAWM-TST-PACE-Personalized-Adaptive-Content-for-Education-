/** Older PACE assessments store question marks as %s in these three lessons.
 * @param {string} conceptId @param {string} text @returns {string}
 */
export function lessonText(conceptId, text) {
  if (['greetings', 'daily-vocabulary', 'daily-reading'].includes(conceptId)) {
    return text.replace(/%s/g, '?');
  }
  return text;
}

/** @type {ReadonlyMap<string, RegExp>} */
const MATERIAL_PHRASES = new Map([
  [
    'greetings',
    /(\b(?:hello|good morning|nice to meet you)\b|\bmy name is\b(?: (?:\.{3}|…))?|\bwhat is your name\b\??)/i,
  ],
  [
    'daily-vocabulary',
    /(\b(?:wake up|eat breakfast|go to school|read a book|sleep|in the morning)\b)/i,
  ],
  [
    'daily-reading',
    /(\b(?:wakes up|at six|eats breakfast|at home|goes to school|at seven|reads a book|in class|after school|plays with her friends)\b)/i,
  ],
  [
    'travel-vocabulary',
    /(\b(?:destination|itinerary|station|ticket|entrance|exit|map|guide|museum(?= berarti)|the museum|opening hours|souvenir)\b)/i,
  ],
  [
    'food-vocabulary',
    /(\b(?:food catalog|fried rice|sweet iced tea|one serving|two servings|per serving|one plate|one glass|sugar|salt|fat|caffeine|alcohol|estimated|daily limit|consumed|remaining)\b|\bhow much is left today\b\??)/i,
  ],
  [
    'museum-history-vocabulary',
    /(\b(?:exhibit|collection|artifact|portrait|label|monument|inscription|century|preserves?|secret message)\b)/i,
  ],
  [
    'crafts-traditions-vocabulary',
    /(\b(?:artisan|fabric|pattern|dye|weave|handmade(?: headpiece)?|workshop|headpiece|tradition|festival(?= adalah))\b)/i,
  ],
  [
    'beach-river-vocabulary',
    /(\b(?:shore|wave|sand|sunrise|low tide|riverbank|current|bridge|life jacket|litter)\b)/i,
  ],
]);

/** Split the original material into plain text and teaching phrases, preserving punctuation and line breaks.
 * @param {string} conceptId @param {string} content @returns {{ text: string, highlighted: boolean }[]}
 */
export function materialTextSegments(conceptId, content) {
  const text = lessonText(conceptId, content);
  const phrases = MATERIAL_PHRASES.get(conceptId);
  if (!phrases) return [{ text, highlighted: false }];

  return text.split(phrases).map((part, index) => ({ text: part, highlighted: index % 2 === 1 }));
}

const SKILL_LABELS = /** @type {Readonly<Partial<Record<string, string>>>} */ ({
  vocabulary: 'Kosakata',
  reading: 'Membaca',
  grammar: 'Tata Bahasa',
  writing: 'Menulis',
  listening: 'Menyimak',
  speaking: 'Berbicara',
});

/** @param {string} skill @returns {string} */
export function skillLabel(skill) {
  return SKILL_LABELS[skill] ?? skill;
}
