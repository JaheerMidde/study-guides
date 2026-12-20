// The one definition of a full-depth guide. build-manifest.js and validate.js both use it.
const FLOOR = { words: 12, steps: 6, myths: 5, questions: 5 };

// What a guide still needs. An empty list means it is full depth.
const missingDepth = g => {
  const size = list => list?.length || 0;
  const need = (n, min, what) => n < min ? [`${n} of ${min} ${what}`] : [];
  return [
    ...(size(g.sources) ? [] : ['no sources']),
    ...need(size(g.words), FLOOR.words, 'words'),
    ...need(size(g.steps), FLOOR.steps, 'steps'),
    ...need(size(g.myths), FLOOR.myths, 'myths'),
    ...need(size(g.check) + size(g.quiz), FLOOR.questions, 'check questions')
  ];
};

module.exports = { FLOOR, missingDepth };
