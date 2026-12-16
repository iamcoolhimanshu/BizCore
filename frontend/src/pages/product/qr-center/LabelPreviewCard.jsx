import React, { useMemo } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QRCodeSVG } from "qrcode.react";
import { encodeCode128B } from "./code128";

/**
 * Generates an SVG Barcode element for Code-128
 */
export function BarcodeSvg({ text, height = 30, barColor = "#0F172A", style = {} }) {
  const modules = useMemo(() => encodeCode128B(text), [text]);
  const totalWidth = modules.length;

  const bars = useMemo(() => {
    const list = [];
    let start = null;
    modules.forEach((val, idx) => {
      if (val === 1 && start === null) {
        start = idx;
      } else if (val === 0 && start !== null) {
        list.push({ x: start, w: idx - start });
        start = null;
      }
    });
    if (start !== null) list.push({ x: start, w: modules.length - start });
    return list;
  }, [modules]);

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      style={{ display: "block", ...style }}
    >
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={height} fill={barColor} />
      ))}
    </svg>
  );
}

/**
 * Live Label Preview Card Component
 * Optimized for crystal-clear readability, proper top-corner logo placement, and thermal printer precision.
 */
export default function LabelPreviewCard({
  template,
  product = {},
  scale = 1,
  id = "label-preview-card"
}) {
  if (!template) return null;

  const {
    widthMm = 50,
    heightMm = 25,
    companyName = "BIZCORE",
    subHeader = "PRODUCT IDENTIFIER",
    logoUrl,
    showLogo = true,
    logoPosition = "top-left", // "top-left" | "top-right" | "top-center"
    showBrandHeader = true,
    showQrCode = true,
    qrSize = 80,
    showBarcode = true,
    barcodeHeight = 28,
    showProductName = true,
    showSku = true,
    showCategory = true,
    showBrand = true,
    showPrice = true,
    priceCurrency = "₹",
    showBatch = false,
    showMfgDate = false,
    showExpDate = false,
    tagline = "",
    borderStyle = "dashed",
    borderColor = "#475569",
    borderWidth = 1.5,
    borderRadius = 8,
    textAlign = "center",
    primaryColor = "#0F172A",
    accentColor = "#059669",
  } = template;

  // Real product attributes
  const prodName = product.productName || "Product Name";
  const sku = product.sku || product.productCode || (product.id ? `SKU-${product.id}` : "SKU-0001");
  const barcodeValue = product.barcode || product.productCode || sku || (product.id ? `PRD-${product.id}` : "890123456789");
  const brand = product.brandName || product.brand || "";
  const category = product.categoryName || product.category || "Catalog Item";
  const rawPrice = product.price || product.mrp || 0;
  const formattedPrice = Number(rawPrice).toLocaleString("en-IN");
  const batchNo = product.batchNo || (product.id ? `B${product.id}-26A` : "B01-26");
  const mfgDate = product.mfgDate || "2026-03";
  const expDate = product.expDate || "2028-03";

  // Public QR verification URL encoded in the QR code
  const verificationUrl = `${window.location.origin}/#/verify-product?id=${product.id || 0}&sku=${encodeURIComponent(sku)}&code=${encodeURIComponent(product.productCode || "")}`;

  // Pixel scaling: standard 96 DPI screen (1mm ≈ 3.78px)
  const baseWidthPx = Math.round(widthMm * 3.78);
  const baseHeightPx = Math.round(heightMm * 3.78);
  const isCompact = widthMm <= 55 && heightMm <= 35;
  const isLandscape = widthMm > heightMm * 1.35;

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        transformOrigin: "center center",
        transition: "transform 0.15s ease",
        display: "inline-block",
        margin: "auto",
      }}
    >
      <div
        id={id}
        style={{
          width: `${baseWidthPx}px`,
          minHeight: `${baseHeightPx}px`,
          boxSizing: "border-box",
          background: "#FFFFFF",
          border: borderStyle === "none" ? "none" : `${borderWidth}px ${borderStyle} ${borderColor}`,
          borderRadius: `${borderRadius}px`,
          padding: isCompact ? "10px 12px" : "14px 16px",
          color: primaryColor,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.1)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
          position: "relative",
          userSelect: "none"
        }}
      >
        {/* ── 1. Top Header with Proper Corner Logo Placement ── */}
        {showBrandHeader && (
          <div
            style={{
              borderBottom: "1.5px solid #E2E8F0",
              paddingBottom: 6,
              marginBottom: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              width: "100%",
            }}
          >
            {/* Top-Left Corner: Prominent Logo */}
            {showLogo && (
              <div style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Logo"
                    style={{
                      height: isCompact ? 24 : 30,
                      maxWidth: 80,
                      objectFit: "contain",
                      display: "block",
                      borderRadius: 3,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      background: "#0F172A",
                      color: "#FFFFFF",
                      fontSize: 10,
                      fontWeight: 900,
                      padding: "2px 7px",
                      borderRadius: 4,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    {companyName ? companyName.slice(0, 4).toUpperCase() : "SURE"}
                  </div>
                )}
              </div>
            )}

            {/* Top-Right Header Info */}
            <div style={{ textAlign: showLogo ? "right" : textAlign, flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: isCompact ? 11 : 12.5,
                  fontWeight: 900,
                  letterSpacing: "0.06em",
                  color: primaryColor,
                  textTransform: "uppercase",
                  lineHeight: 1.15,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {companyName || "BIZCORE"}
              </div>
              {subHeader && (
                <div
                  style={{
                    fontSize: 8,
                    color: "#64748B",
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    marginTop: 1,
                  }}
                >
                  {subHeader}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── 2. Prominent Product Name & Categorization Banner ── */}
        {showProductName && (
          <div style={{ marginBottom: 6, textAlign: textAlign }}>
            <div
              style={{
                fontSize: isCompact ? 13 : 15,
                fontWeight: 900,
                color: "#0F172A",
                lineHeight: 1.25,
                marginBottom: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              {prodName}
            </div>

            {(showCategory || showBrand) && (
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 600,
                  color: "#64748B",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: textAlign === "center" ? "center" : "flex-start",
                  gap: 4,
                  flexWrap: "wrap",
                }}
              >
                {showBrand && brand && (
                  <span
                    style={{
                      background: "#F1F5F9",
                      padding: "1px 5px",
                      borderRadius: 3,
                      fontWeight: 800,
                      color: "#334155",
                      textTransform: "uppercase",
                    }}
                  >
                    {brand}
                  </span>
                )}
                {showBrand && brand && showCategory && category && <span>•</span>}
                {showCategory && category && (
                  <span>{category}</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── 3. Visual Barcodes & Details Area ── */}
        <div
          style={{
            display: isLandscape && !isCompact ? "grid" : "flex",
            gridTemplateColumns: isLandscape && !isCompact ? "auto 1fr" : undefined,
            flexDirection: "column",
            gap: 8,
            alignItems: isLandscape && !isCompact ? "center" : "stretch",
            marginBottom: 6,
          }}
        >
          {/* QR Code Container */}
          {showQrCode && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  background: "#FFFFFF",
                  padding: 6,
                  borderRadius: 8,
                  border: "1.5px solid #0F172A",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
                }}
              >
                <QRCodeSVG
                  value={verificationUrl}
                  size={Math.round(qrSize * (isCompact ? 0.8 : 1))}
                  level="M"
                  includeMargin={false}
                />
              </div>
              <div
                style={{
                  fontSize: 7.5,
                  fontWeight: 800,
                  color: "#475569",
                  marginTop: 3,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Scan to Verify
              </div>
            </div>
          )}

          {/* Barcode Strip */}
          {showBarcode && (
            <div
              style={{
                background: "#F8FAFC",
                border: "1px solid #CBD5E1",
                borderRadius: 6,
                padding: "5px 8px",
                width: "100%",
                boxSizing: "border-box",
                textAlign: "center",
              }}
            >
              <BarcodeSvg
                text={barcodeValue}
                height={isCompact ? 22 : barcodeHeight}
                barColor={primaryColor}
              />
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: isCompact ? 9.5 : 11,
                  fontWeight: 900,
                  letterSpacing: "0.1em",
                  color: primaryColor,
                  marginTop: 2,
                }}
              >
                {barcodeValue}
              </div>
            </div>
          )}
        </div>

        {/* ── 4. High-Contrast Bottom Attribute Badges: SKU & Price ── */}
        {(showSku || showPrice) && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: showSku && showPrice ? "1fr 1fr" : "1fr",
              gap: 6,
              marginBottom: 4,
            }}
          >
            {showSku && (
              <div
                style={{
                  background: "#F1F5F9",
                  borderRadius: 5,
                  padding: "4px 6px",
                  textAlign: "left",
                  border: "1px solid #E2E8F0",
                }}
              >
                <div style={{ fontSize: 7.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  SKU
                </div>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: isCompact ? 9.5 : 11,
                    fontWeight: 900,
                    color: primaryColor,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {sku}
                </div>
              </div>
            )}

            {showPrice && (
              <div
                style={{
                  background: "#ECFDF5",
                  borderRadius: 5,
                  padding: "4px 6px",
                  textAlign: "left",
                  border: "1px solid #A7F3D0",
                }}
              >
                <div style={{ fontSize: 7.5, fontWeight: 800, color: "#047857", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  Price / MRP
                </div>
                <div
                  style={{
                    fontSize: isCompact ? 11 : 12.5,
                    fontWeight: 900,
                    color: "#059669",
                  }}
                >
                  {priceCurrency}{formattedPrice}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── 5. Optional Batch & Manufacturing Dates ── */}
        {(showBatch || showMfgDate || showExpDate) && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 7.5,
              color: "#64748B",
              fontWeight: 700,
              borderTop: "1px dashed #CBD5E1",
              paddingTop: 3,
              marginTop: 2,
            }}
          >
            {showBatch && <span>LOT: {batchNo}</span>}
            {showMfgDate && <span>MFG: {mfgDate}</span>}
            {showExpDate && <span>EXP: {expDate}</span>}
          </div>
        )}

        {/* ── 6. Bottom Tagline / Disclaimer ── */}
        {tagline && (
          <div
            style={{
              fontSize: 7.5,
              fontWeight: 800,
              color: "#64748B",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              borderTop: "1px solid #F1F5F9",
              paddingTop: 3,
              marginTop: 4,
              textAlign: "center",
            }}
          >
            {tagline}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Universal Thermal Printer Label Spooler
 * Prints single or multiple items with identical top-corner logo and high-clarity layout
 */
export function printCustomLabel(items, template, notify) {
  const itemList = Array.isArray(items) ? items : [items];
  if (itemList.length === 0 || !template) {
    if (notify) notify("No items to print", "warning");
    return;
  }

  const {
    widthMm = 50,
    heightMm = 25,
    companyName = "BIZCORE",
    subHeader = "PRODUCT IDENTIFIER",
    logoUrl,
    showLogo = true,
    showBrandHeader = true,
    showQrCode = true,
    qrSize = 80,
    showBarcode = true,
    barcodeHeight = 28,
    showProductName = true,
    showSku = true,
    showCategory = true,
    showBrand = true,
    showPrice = true,
    priceCurrency = "₹",
    showBatch = false,
    showMfgDate = false,
    showExpDate = false,
    tagline = "",
    borderStyle = "dashed",
    borderColor = "#475569",
    borderWidth = 1.5,
    borderRadius = 8,
    textAlign = "center",
    primaryColor = "#0F172A",
    accentColor = "#059669",
  } = template;

  const win = window.open("", "_blank", "width=600,height=750");
  if (!win) {
    if (notify) notify("Please allow popups to print thermal labels", "warning");
    return;
  }

  // Generate HTML for each label
  const labelsHtml = itemList.map((p) => {
    const prodName = p.productName || "Product Name";
    const sku = p.sku || p.productCode || (p.id ? `SKU-${p.id}` : "SKU-0001");
    const barcodeValue = p.barcode || p.productCode || sku || (p.id ? `PRD-${p.id}` : "890123456789");
    const brand = p.brandName || p.brand || "";
    const category = p.categoryName || p.category || "Catalog Item";
    const formattedPrice = Number(p.price || p.mrp || 0).toLocaleString("en-IN");
    const batchNo = p.batchNo || (p.id ? `B${p.id}-26A` : "B01-26");
    const mfgDate = p.mfgDate || "2026-03";
    const expDate = p.expDate || "2028-03";

    // Encode verification URL for QR
    const verifyUrl = `${window.location.origin}/#/verify-product?id=${p.id || 0}&sku=${encodeURIComponent(sku)}&code=${encodeURIComponent(p.productCode || "")}`;
    let qrSvgHtml = "";
    if (showQrCode) {
      try {
        qrSvgHtml = renderToStaticMarkup(
          React.createElement(QRCodeSVG, {
            value: verifyUrl,
            size: qrSize,
            level: "M",
            includeMargin: false,
            style: { display: "block" },
          })
        );
      } catch (err) {
        console.error("QR SVG render error:", err);
      }
    }

    // Generate Code 128 SVG string
    const modules = encodeCode128B(barcodeValue);
    const bars = [];
    let start = null;
    modules.forEach((val, i) => {
      if (val === 1 && start === null) start = i;
      else if (val === 0 && start !== null) {
        bars.push({ x: start, w: i - start });
        start = null;
      }
    });
    if (start !== null) bars.push({ x: start, w: modules.length - start });
    const rects = bars.map(b => `<rect x="${b.x}" y="0" width="${b.w}" height="${barcodeHeight}" fill="${primaryColor}" />`).join("");
    const barcodeSvgHtml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${modules.length} ${barcodeHeight}" width="100%" height="${barcodeHeight}" preserveAspectRatio="none">${rects}</svg>`;

    return `
      <div class="thermal-label-page">
        <div class="label-wrapper" style="
          width: ${widthMm}mm;
          max-width: 100%;
          box-sizing: border-box;
          border: ${borderStyle === "none" ? "none" : `${borderWidth}px ${borderStyle} ${borderColor}`};
          border-radius: ${borderRadius}px;
          padding: 8px 10px;
          background: #FFFFFF;
          color: ${primaryColor};
          text-align: ${textAlign};
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          margin: 0 auto;
        ">
          ${showBrandHeader ? `
            <div style="border-bottom: 1.5px solid #E2E8F0; padding-bottom: 5px; margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
              ${showLogo ? (logoUrl ? `<img src="${logoUrl}" style="height: 24px; max-width: 75px; object-fit: contain;" />` : `<div style="background: #0F172A; color: #fff; font-size: 10px; font-weight: 900; padding: 2px 6px; border-radius: 3px;">${companyName.slice(0, 4).toUpperCase()}</div>`) : ""}
              <div style="text-align: ${showLogo ? "right" : textAlign}; flex: 1;">
                <div style="font-size: 11px; font-weight: 900; letter-spacing: 0.06em; text-transform: uppercase;">${companyName}</div>
                ${subHeader ? `<div style="font-size: 8px; color: #64748B; font-weight: 700;">${subHeader}</div>` : ""}
              </div>
            </div>
          ` : ""}

          ${showProductName ? `
            <div style="margin-bottom: 4px; text-align: ${textAlign};">
              <div style="font-size: 13px; font-weight: 900; line-height: 1.25; margin-bottom: 2px;">${prodName}</div>
              ${(showCategory || showBrand) ? `<div style="font-size: 8.5px; color: #64748B; font-weight: 600;">${showBrand && brand ? `<strong>${brand}</strong> ` : ""}${showCategory && category ? `• ${category}` : ""}</div>` : ""}
            </div>
          ` : ""}

          <div>
            ${showQrCode ? `
              <div style="text-align: center; margin-bottom: 5px;">
                <div style="display: inline-flex; align-items: center; justify-content: center; background: #FFFFFF; border: 1.5px solid #0F172A; border-radius: 6px; padding: 3px;">
                  ${qrSvgHtml}
                </div>
                <div style="font-size: 7.5px; font-weight: 800; color: #64748B; text-transform: uppercase; margin-top: 2px; letter-spacing: 0.05em;">Scan to Verify</div>
              </div>
            ` : ""}

            ${showBarcode ? `
              <div style="background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 4px; padding: 4px 6px; margin-bottom: 5px;">
                ${barcodeSvgHtml}
                <div style="font-family: monospace; font-size: 10px; font-weight: 900; letter-spacing: 0.1em; margin-top: 2px; text-align: center;">${barcodeValue}</div>
              </div>
            ` : ""}

            <div style="display: grid; grid-template-columns: ${showSku && showPrice ? "1fr 1fr" : "1fr"}; gap: 5px;">
              ${showSku ? `
                <div style="background: #F1F5F9; border-radius: 4px; padding: 3px 5px; text-align: left;">
                  <div style="font-size: 7px; font-weight: 800; color: #64748B; text-transform: uppercase;">SKU</div>
                  <div style="font-family: monospace; font-size: 9.5px; font-weight: 900;">${sku}</div>
                </div>
              ` : ""}
              ${showPrice ? `
                <div style="background: #ECFDF5; border-radius: 4px; padding: 3px 5px; text-align: left; border: 1px solid #A7F3D0;">
                  <div style="font-size: 7px; font-weight: 800; color: #047857; text-transform: uppercase;">Price / MRP</div>
                  <div style="font-size: 11px; font-weight: 900; color: #059669;">${priceCurrency}${formattedPrice}</div>
                </div>
              ` : ""}
            </div>

            ${(showBatch || showMfgDate || showExpDate) ? `
              <div style="display: flex; justify-content: space-between; font-size: 7.5px; color: #64748B; margin-top: 3px; border-top: 1px dashed #CBD5E1; padding-top: 2px;">
                ${showBatch ? `<span>LOT: ${batchNo}</span>` : ""}
                ${showMfgDate ? `<span>MFG: ${mfgDate}</span>` : ""}
                ${showExpDate ? `<span>EXP: ${expDate}</span>` : ""}
              </div>
            ` : ""}
          </div>

          ${tagline ? `<div style="font-size: 7.5px; font-weight: 800; color: #64748B; text-transform: uppercase; border-top: 1px solid #F1F5F9; padding-top: 3px; margin-top: 3px; text-align: center;">${tagline}</div>` : ""}
        </div>
      </div>
    `;
  }).join("\n");

  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Print Labels (${itemList.length}) - ${template.name}</title>
  <style>
    @page {
      size: auto;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #FFFFFF;
      margin: 0;
      padding: 0;
      height: 100%;
      min-height: 100%;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .thermal-label-page {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      box-sizing: border-box;
      width: 100%;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
      page-break-after: always !important;
      break-after: page !important;
    }
    .thermal-label-page:last-child {
      page-break-after: auto !important;
      break-after: auto !important;
    }
    .label-wrapper {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
      margin: auto;
    }
    @media screen {
      html, body {
        background: #F1F5F9;
        min-height: 100vh;
      }
      .thermal-label-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 40px 0;
      }
      .label-wrapper {
        box-shadow: 0 8px 24px rgba(0,0,0,0.12);
      }
    }
  </style>
</head>
<body>
  ${labelsHtml}
</body>
</html>`);

  win.document.close();
  win.focus();
  setTimeout(() => {
    try {
      win.focus();
      win.print();
    } catch (e) {
      console.error(e);
    }
  }, 350);
}
