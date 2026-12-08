import { BlockSchema, type Block } from './schema';

/**
 * Turns a stream of text chunks from the model into validated blocks.
 * The model is asked for one JSON object per line; anything else on a line
 * (code fences, prose, a half-broken object) is skipped instead of failing the whole guide.
 */
export function createBlockParser(onBlock: (block: Block) => void, onSkip?: (line: string, why: string) => void) {
  let buffer = '';

  function handleLine(raw: string) {
    const line = raw.trim().replace(/,$/, '');
    if (!line || line.startsWith('```')) return;
    if (!line.startsWith('{')) return onSkip?.(line, 'not json');
    let json: unknown;
    try {
      json = JSON.parse(line);
    } catch {
      return onSkip?.(line, 'invalid json');
    }
    const parsed = BlockSchema.safeParse(json);
    if (parsed.success) onBlock(parsed.data);
    else onSkip?.(line, parsed.error.issues[0]?.message ?? 'schema');
  }

  return {
    push(chunk: string) {
      buffer += chunk;
      // Every complete line is handled; a half line waits in the buffer for the next chunk.
      let newlineAt: number;
      while ((newlineAt = buffer.indexOf('\n')) !== -1) {
        handleLine(buffer.slice(0, newlineAt));
        buffer = buffer.slice(newlineAt + 1);
      }
    },
    end() {
      handleLine(buffer);
      buffer = '';
    },
  };
}
