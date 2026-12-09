/** An answer option the model botched while streaming: a broken character, a gendered "(а)" or "/а" ending, or a
 *  note to itself ("— убрал", "см. ниже"). Such options are dropped; the person can always type their own answer. */
export const BROKEN_OPTION = /�|\([аa]\)|\/[аa](\s|$)|убрал|см\. ниже|fixed:/i;
