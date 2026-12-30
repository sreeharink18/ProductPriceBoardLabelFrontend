export interface Product {
  barcode: string;
  englishShortName: string;
  arabicShortName: string;
  sellingPrice: string;
  arabicPrice : string;
  countryEnglish?: string;
countryArabic?: string;
}
const API_URL = "http://172.16.4.253:5000/api/Product/checkprice";
function formatArabicPrice(value: string): string {
  return value.replace(/[?ʔ]/g, "٠");
}
//const API_URL = "/api/Product/checkprice";
 
/** A price that can be printed: a number with up to 3 decimals. */
export function isValidPrice(price: string): boolean {
  return String(price).trim() !== "" && Number.isFinite(Number(price));
}
 
/**
 * Arabic price for an edited price, with 3 decimals like the printed English price.
 * Keeps the decimal separator that the API used in the current Arabic price.
 */
export function toArabicPrice(price: string, currentArabicPrice: string): string {
  if (!isValidPrice(price)) return currentArabicPrice;
 
  const separator = currentArabicPrice.match(/.*[٠-٩]([^٠-٩])[٠-٩]/)?.[1] ?? ".";
 
  return Number(price)
    .toFixed(3)
    .replace(".", separator)
    .replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}
 
export async function getProduct(
  barcode: string,
  location: string
): Promise<Product> {
  const query = new URLSearchParams({
    barcode,
    location,
  });
 
  const response = await fetch(`${API_URL}?${query}`);
 
 
 
  if (!response.ok) {
    throw new Error(`Product not found: ${barcode}`);
  }
 
  const data = await response.json();
 
  return {
    barcode: data.barcode,
    englishShortName: data.englishShortName,
    arabicShortName: data.arabicShortName,
    sellingPrice: data.sellingPrice,
    arabicPrice: formatArabicPrice(data.arabicPrice ?? "")
  };
}