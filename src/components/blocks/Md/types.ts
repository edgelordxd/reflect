export type MdProps = {
  /** The model's text: paragraphs, "- " or "1." lists, **bold** and *italic*. */
  text: string;
};

/** A run of lines drawn as one paragraph or one list. */
export type LineGroup = { list: boolean; lines: string[] };
