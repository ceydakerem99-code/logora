import type { Exercise } from '@logora/shared/types/database';

export function getExercisePromptText(exercise?: Exercise | null): string | undefined {
  if (!exercise?.content || typeof exercise.content !== 'object') return undefined;

  const content = exercise.content as Record<string, unknown>;
  const firstString = (value: unknown): string | undefined => {
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (Array.isArray(value) && typeof value[0] === 'string' && value[0].trim()) return value[0].trim();
    return undefined;
  };

  return (
    firstString(content.words)
    ?? firstString(content.sentences)
    ?? firstString(content.syllables)
    ?? firstString(content.letters)
    ?? firstString(content.story)
    ?? firstString(content.steps)
    ?? firstString(content.instructions)
  );
}
