import { Printer, Download, X } from "lucide-react";
import type { Product } from "../services/productService";
import "./PrintPreview.css";
import { createPortal } from "react-dom";
import { HorizontalSheet, MultiPageSheets } from "./PrintLayouts";

export type Orientation = "vertical" | "horizontal";
export type VerticalMode = "single" | "multi";

// Page size for the two new layouts. The vertical single page uses PrintPreview.css as before.
const HORIZONTAL_PRINT_CSS = `
@page { size: A4 landscape; margin: 0; }
@media print { html, body { width: 297mm !important; height: 210mm !important; } }`;

const MULTI_PAGE_PRINT_CSS = `
@media print { html, body { height: auto !important; overflow: visible !important; } }`;

interface PrintPreviewProps {
  products: Product[];
  orientation: Orientation;
  verticalMode: VerticalMode;
  onClose: () => void;
}

export default function PrintPreview({products,orientation,verticalMode,onClose,}: PrintPreviewProps) {
  const isHorizontal = orientation === "horizontal";
  const isMultiPage = !isHorizontal && verticalMode === "multi";

  async function handlePrint() {
    await document.fonts.ready;
    window.print();
  }

  return createPortal(
    <div className="preview-overlay">
      {isHorizontal && <style>{HORIZONTAL_PRINT_CSS}</style>}
      {isMultiPage && <style>{MULTI_PAGE_PRINT_CSS}</style>}

      <div className="preview-toolbar no-print">
        <div>
          <h2>Print Preview</h2>
          <p>
            A4 {isHorizontal ? "landscape" : "portrait"}
            {isMultiPage && " · multipage"} · {products.length} labels
          </p>
        </div>

        <div className="preview-actions">
          <button
            className="preview-button secondary"
            onClick={onClose}
          >
            <X size={17} />
            Close
          </button>

          <button
            className="preview-button secondary"
            onClick={handlePrint}
          >
            <Download size={17} />
            Save as PDF
          </button>

          <button
            className="preview-button primary"
            onClick={handlePrint}
          >
            <Printer size={17} />
            Print
          </button>
        </div>
      </div>

      <div className="paper-container">
            {isHorizontal && <HorizontalSheet products={products} />}
            {isMultiPage && <MultiPageSheets products={products} />}
            {!isHorizontal && !isMultiPage && (
            <div className={`a4-paper labels-${products.length}`}>
                {products.map((product, index) => (
                    <div
                        className="product-label"
                        key={`${product.barcode}-${index}`}
                    >
                        <div className="label-arabic-price">
                            {product.arabicPrice}
                        </div>

                        <div className="currency-row">
                            <span>KD:</span>
                            <span className="currency-line"></span>
                            <span dir="rtl">د.ك</span>
                        </div>

                        <div className="label-price">
                            {Number(product.sellingPrice).toFixed(3)}
                        </div>

                            {/* <div className="label-arabic" dir="rtl">
                            {product.arabicShortName}
                        </div>

                        <div className="label-english">
                            {product.englishShortName}
                        </div> */}
                        <div className="label-arabic" dir="rtl">
                            {product.arabicShortName}
                            {product.countryArabic && (
                                <>
                                    {" "}
                                    <span className="country-name">({product.countryArabic})</span>
                                </>
                            )}
                        </div>

                        <div className="label-english">
                            {product.englishShortName}
                            {product.countryEnglish && (
                                <>
                                    {" "}
                                    <span className="country-name">({product.countryEnglish})</span>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            )}
      </div>
    </div>,
     document.body
  );
}