/** Above this a listing is checked more closely, by the seller first and then by the reviewer. */
export const HIGH_PRICE = 10_000_000;
export const isHighPrice = (amount: string | number | null | undefined) => Number(String(amount ?? '').replace(/\D/g, '') || 0) > HIGH_PRICE;
