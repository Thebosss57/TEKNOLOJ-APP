export const currencyFormatter = (value, currency = "₺") =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(value).replace("₺", currency);

export const formatRating = (rating) => rating.toFixed(1).replace(".", ",");

export const formatReviewCount = (count) =>
  Intl.NumberFormat("tr-TR").format(count);

