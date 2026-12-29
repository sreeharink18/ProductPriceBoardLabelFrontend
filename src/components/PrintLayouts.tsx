import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import type { Product } from "../services/productService";
import "./PrintLayouts.css";

/** Labels on one A4 sheet in the vertical multipage layout. */
const LABELS_PER_SHEET = 4;

/** A box of fixed size. Its text starts at the CSS font size and only shrinks if it does not fit. */
function FitBox({ className, rtl, children }: { className: string; rtl?: boolean; children: ReactNode }) {
  return (
    <div className={`fit-box ${className}`}>
      <div className="fit-text" dir={rtl ? "rtl" : undefined}>
        {children}
      </div>
    </div>
  );
}

function fitText(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>(".fit-text").forEach((text) => {
    const box = text.parentElement!;
    const fits = () =>
      text.offsetHeight <= box.clientHeight && text.scrollWidth <= text.clientWidth;

    text.style.fontSize = "";
    if (fits()) return;

    // Find the largest size, in percent of the CSS size, that fits
    let low = 10;
    let high = 100;
    while (high - low > 1) {
      const middle = (low + high) / 2;
      text.style.fontSize = `${middle}%`;
      if (fits()) low = middle;
      else high = middle;
    }
    text.style.fontSize = `${low}%`;
  });
}

function useFitText(products: Product[]) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    let active = true;
    const run = () => {
      if (active && ref.current) fitText(ref.current);
    };

    run();
    // Montserrat may still be loading the first time, so measure again after it
    document.fonts.ready.then(run);

    return () => {
      active = false;
    };
  }, [products]);

  return ref;
}

function LabelContent({ product }: { product: Product }) {
  return (
    <>
      <FitBox className="fit-arabic-price">{product.arabicPrice}</FitBox>

      <div className="fit-currency">
        <span>KD:</span>
        <span className="fit-currency-line"></span>
        <span dir="rtl">د.ك</span>
      </div>

      <FitBox className="fit-price">{Number(product.sellingPrice).toFixed(3)}</FitBox>

      <FitBox className="fit-arabic" rtl>
        {product.arabicShortName}
        {product.countryArabic && (
          <>
            {" "}
            <span className="country-name">({product.countryArabic})</span>
          </>
        )}
      </FitBox>

      <FitBox className="fit-english">
        {product.englishShortName}
        {product.countryEnglish && (
          <>
            {" "}
            <span className="country-name">({product.countryEnglish})</span>
          </>
        )}
      </FitBox>
    </>
  );
}

/** A4 landscape, 1 to 5 products on one sheet. */
export function HorizontalSheet({ products }: { products: Product[] }) {
  const ref = useFitText(products);

  return (
    <div className="sheet-stack" ref={ref}>
      <div className={`h-sheet h-count-${products.length}`}>
        {products.map((product, index) => (
          <div className="h-label" key={`${product.barcode}-${index}`}>
            <LabelContent product={product} />
          </div>
        ))}
        {products.length >= 4 && <div className="h-divider"></div>}
      </div>
    </div>
  );
}

/** A4 portrait, 4 tear-off labels per sheet, one product on each. */
export function MultiPageSheets({ products }: { products: Product[] }) {
  const ref = useFitText(products);
  const sheets: Product[][] = [];

  for (let start = 0; start < products.length; start += LABELS_PER_SHEET) {
    sheets.push(products.slice(start, start + LABELS_PER_SHEET));
  }

  return (
    <div className="sheet-stack" ref={ref}>
      {sheets.map((sheet, sheetIndex) => (
        <div className="m-sheet" key={sheetIndex}>
          {sheet.map((product, index) => (
            <div className="m-label" key={`${product.barcode}-${index}`}>
              <LabelContent product={product} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}