
const tokenize = (text = "") => {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(word => word.length > 2)
  );
};

const jaccard = (a, b) => {
  const intersection = [...a].filter(word => b.has(word)).length;
  const union = new Set([...a, ...b]).size;

  return union === 0 ? 0 : intersection / union;
};

const findSimilarity = (source, target) => {
  const sourceKeywords = tokenize(
    `${source.title} ${source.errorMessage} ${source.rootCause}`
  );

  const targetKeywords = tokenize(
    `${target.title} ${target.errorMessage} ${target.rootCause}`
  );

  const keywordScore = jaccard(sourceKeywords, targetKeywords);
  const tagScore = jaccard(
    new Set(source.tags || []),
    new Set(target.tags || [])
  );

  const languageScore =
    source.language?.toLowerCase() === target.language?.toLowerCase()
      ? 1
      : 0;

  return (
    keywordScore * 0.65 +
    tagScore * 0.25 +
    languageScore * 0.10
  );
};

export default findSimilarity;
