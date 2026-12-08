/** "- item", "* item" or "• item". */
export const LIST_ITEM = /^[-*•]\s+/;

/** "1. item" or "1) item". */
export const NUMBERED_ITEM = /^\d+[.)]\s+/;

/** The marker of either kind of list item, to strip it from the text. */
export const ITEM_MARKER = /^([-*•]|\d+[.)])\s+/;
