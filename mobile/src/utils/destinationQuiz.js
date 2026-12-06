/** @typedef {{ category: string; conceptId: string; title: string }} ThemedQuiz */

/** @type {ReadonlyArray<ThemedQuiz>} */
const THEMED_QUIZZES = [
  { category: 'sejarah', conceptId: 'museum-history-vocabulary', title: 'Museum dan Sejarah' },
  { category: 'alam', conceptId: 'beach-river-vocabulary', title: 'Pantai dan Sungai' },
  { category: 'budaya', conceptId: 'crafts-traditions-vocabulary', title: 'Kerajinan dan Tradisi' },
];

/** @param {readonly string[]} categories @returns {ThemedQuiz | undefined} */
export function getDestinationQuiz(categories) {
  return THEMED_QUIZZES.find(({ category }) => categories.includes(category));
}
