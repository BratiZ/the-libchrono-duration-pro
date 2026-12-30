const digitRegExp = /\d+/;

/**
 * Utility class for parsing duration statement values.
 */
export class DurationStatementUtils {
  /**
   * Extracts the first consecutive sequence of digits from a string
   * and converts it to a number.
   *
   * @param text - The input value to parse.
   * @returns The extracted number, or 0 if the input is not a string
   * or contains no digits.
   */
  public static parseText(text: unknown): number {
    if (typeof text !== 'string') {
      return 0;
    }

    const values = text.match(digitRegExp);

    return !values
      ? 0
      : values
        .map(value => parseFloat(value))
        .reduce((acc, value) => acc + value, 0);
  }
}
