import {DurationStatementUtils} from "$core/duration-statement-utils";

describe('DurationStatementUtils', () => {
  describe('#parseText', () => {
    const cases = [
      // Unsupported runtime types
      [12, 0],
      [12.5, 0],
      [-12, 0],
      [Infinity, 0],
      [-Infinity, 0],
      [true, 0],
      [false, 0],
      [{}, 0],
      [[], 0],
      [[12], 0],
      [{match: 123}, 0],
      [new String('12'), 0],

      // Whitespace
      [' ', 0],
      ['\t\n', 0],
      [' 12weeks ', 12],
      ['12weeks ', 12],
      [' 12weeks', 12],

      // Numeric formats
      ['+12weeks', 12],
      ['00012weeks', 12],
      ['.5weeks', 5],
      ['0.5weeks', 0],
      ['1.5weeks', 1],
      ['1,5weeks', 1],
      ['0xFF', 0],
      ['NaN', 0],
      ['+Infinity', 0],

      // Multiple digit sequences
      ['12w30d', 12],
      ['abc123def456', 123],
      ['0w12d', 0],

      // Non-ASCII digits
      ['１２weeks', 0],
      ['١٢weeks', 0],
    ] as const;

    it.each(cases)('should extract %s as %d', (input, expected) => {
      const result = DurationStatementUtils.parseText(input);

      expect(result).toBe(expected);
    });
  });
});
