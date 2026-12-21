/**
 * Compare annual costs after cancelling the base 144 million chips.
 * Six units per million dollars keeps the $11/6 variable cost exact.
 * A positive difference means reserving capacity costs less.
 */
export function compareOrders({
  priceCents,
  salesMillions,
  readinessMillions,
  mode,
}) {
  if (
    ![250, 390, 550].includes(priceCents) ||
    ![0, 60, 100, 585].includes(salesMillions) ||
    ![0, 41, 900].includes(readinessMillions) ||
    !["match", "full"].includes(mode)
  )
    throw new RangeError("Unknown fab order scenario");

  const producedMillions = mode === "full" ? 585 : salesMillions;
  const revenue = (salesMillions * priceCents * 6) / 100;
  const variable = producedMillions * 11;
  const ceiling = 1250 * 6 + variable - revenue;
  return {
    revenue,
    variable,
    ceiling,
    difference: ceiling - readinessMillions * 6,
  };
}

export function millions(value) {
  return (
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }).format(value / 6) + "m"
  );
}

export function annualSaving(difference) {
  if (difference === 0) return "The two options cost the same this year.";
  const choice =
    difference > 0 ? "Keeping the reserve" : "Running the larger line";
  return choice + " saves " + millions(Math.abs(difference)) + " a year.";
}
