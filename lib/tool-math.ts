export const valid = (arr: number[]) => arr.every(n => Number.isFinite(n) && n >= 0);
export function dataGB(minutes: number[], mbPerHour: number[], days: number) {
  return minutes.reduce((sum, m, i) => sum + m / 60 * mbPerHour[i], 0) * days / 1000;
}
export function classification(tp: number, fp: number, fn: number, tn: number) {
  const div = (n: number, d: number) => d === 0 ? null : n / d;
  return { accuracy: div(tp + tn, tp + fp + fn + tn), precision: div(tp, tp + fp), recall: div(tp, tp + fn), f1: div(2 * tp, 2 * tp + fp + fn) };
}
export function reorderPoint(daily: number, lead: number, buffer: number) { return Math.ceil(daily * lead + buffer); }
export function invoice(quantity: number, price: number, discount: number, charge: number) {
  const subtotal = Math.round(quantity * price * 100) / 100;
  const deducted = Math.round(subtotal * discount) / 100;
  const net = Math.round((subtotal - deducted) * 100) / 100;
  const added = Math.round(net * charge) / 100;
  return { subtotal, deducted, net, added, total: Math.round((net + added) * 100) / 100 };
}
export function studyPlan(total: number, focus: number, pause: number) {
  const count = Math.floor((total + pause) / (focus + pause));
  const breaks = Math.max(0, count - 1) * pause;
  return { count, breaks, focusMinutes: count * focus, remaining: total - count * focus - breaks };
}
