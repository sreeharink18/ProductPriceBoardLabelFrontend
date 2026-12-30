import type { Country } from "../data/countries";
import type { Product } from "../services/productService";
import './productTable.css'
 
export type EditableField = "englishShortName" | "arabicShortName" | "sellingPrice";
 
/** Allows Arabic digits to be typed too, and changes them to 0-9. */
function normalizePrice(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[٫,]/g, ".")
    .trim();
}
 
interface ProductTableProps {
  products: Product[];
  countries: Country[];
  selectedCountries: string[];
  onCountryChange: (index: number, code: string) => void;
  onProductEdit: (index: number, field: EditableField, value: string) => void;
}
 
export default function ProductTable({
  products,
  countries,
  selectedCountries,
  onCountryChange,
  onProductEdit,
}: ProductTableProps) {
  if (products.length === 0) {
    return null;
  }
 
  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Barcode</th>
            <th>English Name</th>
            <th>Arabic Name</th>
            <th>Country</th>
            <th>Price</th>
          </tr>
        </thead>
 
        <tbody>
          {products.map((product, index) => (
            <tr key={`${product.barcode}-${index}`}>
              <td>{product.barcode}</td>
              <td>
                <textarea
                  className="edit-field edit-name"
                  aria-label={`English name, product ${index + 1}`}
                  rows={2}
                  value={product.englishShortName ?? ""}
                  onChange={(event) =>
                    onProductEdit(
                      index,
                      "englishShortName",
                      event.target.value.replace(/\r?\n/g, " ")
                    )
                  }
                />
              </td>
              <td className="arabic">
                <textarea
                  className="edit-field edit-name"
                  aria-label={`Arabic name, product ${index + 1}`}
                  dir="rtl"
                  rows={2}
                  value={product.arabicShortName ?? ""}
                  onChange={(event) =>
                    onProductEdit(
                      index,
                      "arabicShortName",
                      event.target.value.replace(/\r?\n/g, " ")
                    )
                  }
                />
              </td>
              <td>
               <select
                    className="country-select"
                    value={selectedCountries[index] ?? ""}
                    onChange={(event) =>
                        onCountryChange(index, event.target.value)
                    }
                >
                    <option value="">No country</option>
 
                    {countries.map((country) => (
                        <option key={country.code} value={country.code}>
                            {country.english} - {country.arabic}
                        </option>
                    ))}
                </select>
              </td>
              <td>
                <input
                  className="edit-field edit-price"
                  aria-label={`Price, product ${index + 1}`}
                  type="text"
                  inputMode="decimal"
                  value={product.sellingPrice ?? ""}
                  onChange={(event) => {
                    const price = normalizePrice(event.target.value);
                    // Digits with up to 3 decimals
                    if (/^\d*\.?\d{0,3}$/.test(price)) {
                      onProductEdit(index, "sellingPrice", price);
                    }
                  }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}