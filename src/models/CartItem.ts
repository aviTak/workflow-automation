export class CartItem {
  constructor(
    readonly name: string,
    readonly qty: number,
  ) {
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error(`Qty for ${name} must be a whole number above 0, got ${qty}`);
    }
  }
}
