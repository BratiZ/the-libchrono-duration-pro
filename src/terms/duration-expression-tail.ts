import type { ParsedOptions } from '$core/types/parsed-options';
import type { DurationExpressionTailContext } from '$generated/context/duration-expression-tail-context';
import { DurationTerm } from '$terms/duration-term';
import type { BaseTail } from '$terms/types/base-tail';
import { ExpressionOperator } from '$terms/types/expression-operator';

export class DurationExpressionTail implements BaseTail {
	public static of = (
		context: DurationExpressionTailContext,
	): DurationExpressionTail => {
		const operator =
			context.ADD() === null ? ExpressionOperator.SUB : ExpressionOperator.ADD;
		const term = DurationTerm.of(context.durationTerm());
		return new DurationExpressionTail(operator, term);
	};

	private constructor(
		private readonly operator: ExpressionOperator,
		private readonly term: DurationTerm,
	) {}

	public apply = (timestamp: number, opt: ParsedOptions): number => {
		switch (this.operator) {
			case ExpressionOperator.ADD:
				return timestamp + this.term.solve(opt);

			case ExpressionOperator.SUB:
				return timestamp - this.term.solve(opt);

			default:
				throw new Error('Unsupported');
		}
	};

	public getOperator = (): ExpressionOperator => this.operator;
}
