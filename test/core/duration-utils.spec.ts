import { DurationParseError } from '$core/duration-parse-error';
import { DurationUtils } from '$core/duration-utils';
import type { Options } from '$core/types/options';

describe('DurationUtils', () => {
	describe('#parse', () => {
		test('applies addition and subtraction left to right within each group', () => {
			const hours = (input: string) => DurationUtils.parse(input).toHours();
			expect(hours('10h - 2h - 3h')).toBe(5);
			expect(hours('5h - 2h + 1h')).toBe(4);
			expect(hours('10h - (2h - 3h)')).toBe(11);
			expect(hours('10h - 2h * 3 + 1h')).toBe(5);
		});

		test('keeps fractional units when computing the timestamp', () => {
			const result = DurationUtils.parse('1.5h');
			expect(result.timestamp).toBe(5400000);
			expect(result.toStringLiteral()).toBe('1h 30m');
			expect(DurationUtils.parse('1.5m 0.25s').timestamp).toBe(90250);
		});

		test('keeps negative results consistent across parsing and subtraction', () => {
			expect(DurationUtils.parse('2h - 3h').timestamp).toBe(-3600000);
			const result = DurationUtils.parse('1h').sub(DurationUtils.parse('2h'));
			expect(result.toHours()).toBe(-1);
			expect(result.toStringLiteral()).toBe('-1h');
			expect(result.toPlainDuration()).toEqual({
				weeks: 0,
				days: 0,
				hours: -1,
				minutes: 0,
				seconds: 0,
				millis: 0,
			});
		});

		test('decomposes negative durations using the configured day and week', () => {
			const options = {
				daytime: { from: '08:00', to: '16:00' },
				daysInWeek: 5,
			};
			const result = DurationUtils.parse('1h - 50.5h', options);
			expect(result.timestamp).toBe(-49.5 * 3600000);
			expect(result.toPlainDuration()).toEqual({
				weeks: -1,
				days: -1,
				hours: -1,
				minutes: -30,
				seconds: 0,
				millis: 0,
			});
		});

		test('should parse string literal if literal is valid', () => {
			const inputLiteral = '1w 2d';
			const result = DurationUtils.parse(inputLiteral).toPlainDuration();
			expect(result.weeks).toEqual(1);
			expect(result.days).toEqual(2);
		});

		test('should parse string and produce valid plain duration', () => {
			const inputLiteral = '1w 1d 1h 1m 1s 1ms';
			const result = DurationUtils.parse(inputLiteral).toPlainDuration();
			expect(result.weeks).toEqual(1);
			expect(result.days).toEqual(1);
			expect(result.hours).toEqual(1);
			expect(result.minutes).toEqual(1);
			expect(result.seconds).toEqual(1);
			expect(result.millis).toEqual(1);
		});

		test('should throw error when duration literal is invalid', () => {
			const inputLiteral = '1d 2w';
			const exampleCall = () => DurationUtils.parse(inputLiteral);
			expect(exampleCall).toThrow(DurationParseError);
		});

		test('should return result of arithmetic operation in literal for simple example', () => {
			const duration1 = DurationUtils.parse('1w + 10d');
			expect(duration1.toStringLiteral()).toEqual('2w 3d');
		});

		test('should return result of arithmetic operation in literal for advanced example', () => {
			const duration1 = DurationUtils.parse('1w * 3 + 10d / 2');
			expect(duration1.toStringLiteral()).toEqual('3w 5d');
		});

		test('should return result of arithmetic operation in literal with nested expression', () => {
			const duration1 = DurationUtils.parse('(1w 2h + 5h + 30m) * 2');
			expect(duration1.toStringLiteral()).toEqual('2w 15h');
		});

		it('should parse correctly the duration literal with custom options', () => {
			const options: Options = {
				daytime: {
					from: '08:00',
					to: '16:00',
				},
				daysInWeek: 5,
			};

			const duration1 = DurationUtils.parse('1w 5d', options);
			expect(duration1.toStringLiteral()).toEqual('2w');
		});

		it('should parse correctly the duration literal with custom options and expression', () => {
			const options: Options = {
				daytime: {
					from: '08:00',
					to: '16:00',
				},
				daysInWeek: 5,
			};

			const duration1 = DurationUtils.parse('1w 5d + 3d', options);
			expect(duration1.toStringLiteral()).toEqual('2w 3d');
		});

		it('should parse correctly the duration literal with custom options and term', () => {
			const options: Options = {
				daytime: {
					from: '08:00',
					to: '16:00',
				},
				daysInWeek: 5,
			};

			const duration1 = DurationUtils.parse('1w 5d * 4', options);
			expect(duration1.toStringLiteral()).toEqual('8w');
		});

		it('should parse correctly the duration literal with custom options and term and expression in correct order', () => {
			const options: Options = {
				daytime: {
					from: '08:00',
					to: '16:00',
				},
				daysInWeek: 5,
			};

			const duration1 = DurationUtils.parse('1w + 5d * 4', options);
			expect(duration1.toStringLiteral()).toEqual('5w');
		});
	});

	describe('#validate', () => {
		test('should return false when duration literal is invalid', () => {
			const inputLiteral = '1d 2w';
			const result = DurationUtils.validate(inputLiteral);
			expect(result.isValid).not.toBeTruthy();
		});

		test('should return true when duration literal is invalid', () => {
			const inputLiteral = '1w 2d';
			const result = DurationUtils.validate(inputLiteral);
			expect(result.isValid).toBeTruthy();
		});
	});
});
