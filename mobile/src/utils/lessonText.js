/** Older PACE assessments store question marks as %s in these three lessons.
 * @param {string} conceptId @param {string} text @returns {string}
 */
export function lessonText(conceptId, text) {
  if (['greetings', 'daily-vocabulary', 'daily-reading'].includes(conceptId)) {
    return text.replace(/%s/g, '?');
  }
  return text;
}
