const pdfmake = require("pdfmake");
const path = require("path");

// Configure standard Helvetica fonts (built-in, no physical TTF files needed)
const fonts = {
  Helvetica: {
    normal: "Helvetica",
    bold: "Helvetica-Bold",
    italics: "Helvetica-Oblique",
    bolditalics: "Helvetica-BoldOblique",
  },
};

pdfmake.setFonts(fonts);

// Path to logo file for PDF background watermark & header logo
const logoPath = path.join(__dirname, "..", "assets", "logo.jpg");
const companyName = "DD COOL BREEZE";
const companyDisplayName = "DD Cool Breeze";
const instagramHandle = "ddcoolbreeze";

// SVG Paths for vector sharp icons (white stroke)
const phoneSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
const pinSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
const mailSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;
const instaSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`;

exports.generateEstimationPdf = (docData) => {
  const { type, client_name, phone_number, address, requirement, total_cost, items, id, created_at } = docData;

  const dateStr = new Date(created_at).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const formattedType = type.charAt(0).toUpperCase() + type.slice(1);

  // Table items mapping
  const tableBody = [
    [
      { text: "S.No", style: "tableHeader", alignment: "center" },
      { text: "Part Name / Description", style: "tableHeader" },
      { text: "Price (INR)", style: "tableHeader", alignment: "right" },
      { text: "Qty", style: "tableHeader", alignment: "center" },
      { text: "Cost (INR)", style: "tableHeader", alignment: "right" },
    ],
  ];

  items.forEach((item, index) => {
    tableBody.push([
      { text: (index + 1).toString(), alignment: "center" },
      { text: item.part_name },
      { text: parseFloat(item.price).toFixed(2), alignment: "right" },
      { text: `${item.quantity} ${item.unit || "Nos"}`, alignment: "center" },
      { text: parseFloat(item.cost).toFixed(2), alignment: "right" },
    ]);
  });

  // Total row
  tableBody.push([
    { text: "Total Amount", colSpan: 4, style: "tableTotalHeader", alignment: "right" },
    {},
    {},
    {},
    { text: `₹ ${parseFloat(total_cost).toFixed(2)}`, style: "tableTotalValue", alignment: "right" },
  ]);

  const docDefinition = {
    pageMargins: [40, 50, 40, 50], // Perfect margins for letterhead layout
    
    // 1. Top Letterhead Banner
    header: function (currentPage, pageCount) {
      return {
        table: {
          widths: [595.28], // Span edge-to-edge
          body: [
            [
              {
                fillColor: "#1a9ad6", // Sky-blue banner top line
                border: [false, false, false, false],
                text: "",
                margin: [0, 8, 0, 0],
              },
            ],
          ],
        },
        layout: "noBorders",
        margin: [0, 0, 0, 0],
      };
    },

    // 2. Logo Watermark Background
    background: function (currentPage, pageSize) {
      return {
        image: logoPath,
        width: 380,
        opacity: 0.10,
        absolutePosition: {
          x: (pageSize.width - 380) / 2,
          y: (pageSize.height - 238) / 2,
        },
      };
    },

    // 3. Custom Bottom Colored Band Footer (Using high-res sharp vector SVG Icons next to white text)
    footer: function (currentPage, pageCount) {
      return {
        table: {
          widths: [595.28], // Spans page edge to edge
          body: [
            [
              {
                fillColor: "#1a9ad6",
                border: [false, false, false, false],
                margin: [40, 10, 40, 10], // inner padding
                columns: [
                  // Phone
                  {
                    columns: [
                      { svg: phoneSvg, width: 10, height: 10, margin: [0, 1.5, 0, 0] },
                      { text: "+91 88669 98327", style: "footerText", margin: [4, 1.8, 0, 0] }
                    ],
                    width: "25%"
                  },
                  // Address
                  {
                    columns: [
                      { svg: pinSvg, width: 10, height: 10, margin: [0, 1.5, 0, 0] },
                      { text: "Nikol, Ahmedabad.", style: "footerText", margin: [4, 1.8, 0, 0] }
                    ],
                    width: "29%"
                  },
                  // Email
                  {
                    columns: [
                      { svg: mailSvg, width: 11, height: 9, margin: [0, 2, 0, 0] },
                      { text: "jhirpara88@gmail.com", style: "footerText", margin: [4, 1.8, 0, 0] }
                    ],
                    width: "29%"
                  },
                  // Instagram
                  {
                    columns: [
                      { svg: instaSvg, width: 10, height: 10, margin: [0, 1.5, 0, 0] },
                      { text: instagramHandle, style: "footerText", margin: [4, 1.8, 0, 0] }
                    ],
                    width: "17%"
                  }
                ],
              },
            ],
          ],
        },
        layout: "noBorders",
        margin: [0, 0, 0, 0],
      };
    },

    content: [
      // 4. Letterhead Logo Header
      {
        columns: [
          {
            image: logoPath,
            width: 155,
            margin: [0, 10, 0, 10],
          },
          {
            stack: [
              { text: companyName, style: "brandSubtitle", alignment: "right" },
              { text: "AIR CONDITIONING SERVICE & INSTALLATION", style: "brandTagline", alignment: "right" },
            ],
            margin: [0, 18, 0, 0],
          },
        ],
      },
      
      // Horizontal separator line matching letterhead style
      {
        canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5, strokeColor: "#1a9ad6" }],
        margin: [0, 5, 0, 20],
      },

      // 5. Letterhead Customer Block and Invoice Details
      {
        columns: [
          // Left: Beautiful client box with blue left border
          {
            width: "55%",
            table: {
              widths: ["*"],
              body: [
                [
                  {
                    fillColor: "#f8fafc",
                    border: [true, false, false, false],
                    margin: [12, 10, 12, 10],
                    stack: [
                      { text: "PREPARED FOR", style: "infoTitle" },
                      { text: client_name.toUpperCase(), style: "clientName", margin: [0, 3, 0, 5] },
                      { text: `Phone:  ${phone_number}`, style: "infoText" },
                      { text: `Address:  ${address}`, style: "infoText" },
                    ],
                  },
                ],
              ],
            },
            layout: {
              hLineWidth: () => 0,
              vLineWidth: (i) => (i === 0 ? 3.5 : 0),
              vLineColor: () => "#1a9ad6",
            },
          },
          // Right: Invoice Details
          {
            width: "45%",
            margin: [20, 10, 0, 0],
            stack: [
              { text: `${formattedType.toUpperCase()} DETAILS`, style: "infoTitle", alignment: "right" },
              { text: `No:  #EST-${id}`, style: "infoTextBold", alignment: "right", margin: [0, 4, 0, 2] },
              { text: `Date:  ${dateStr}`, style: "infoText", alignment: "right" },
            ],
          },
        ],
      },

      // Requirement block
      requirement
        ? {
            margin: [0, 20, 0, 15],
            table: {
              widths: ["*"],
              body: [
                [
                  {
                    fillColor: "#f1f5f9",
                    border: [false, false, false, false],
                    margin: [10, 6, 10, 6],
                    text: [
                      { text: "Requirement / Scope of Work:  ", style: "infoTitle" },
                      { text: requirement, style: "infoText" },
                    ],
                  },
                ],
              ],
            },
            layout: "noBorders",
          }
        : { text: "", margin: [0, 20, 0, 0] },

      // 6. Styled Parts and Pricing Table
      {
        style: "tableExample",
        table: {
          headerRows: 1,
          widths: ["8%", "47%", "15%", "10%", "20%"],
          body: tableBody,
        },
        layout: {
          fillColor: function (rowIndex) {
            if (rowIndex === 0) return "#1a9ad6"; // Sky blue header
            if (rowIndex === tableBody.length - 1) return "#f8fafc"; // Soft total summary background
            return rowIndex % 2 === 0 ? "#fcfdfe" : null;
          },
          hLineWidth: function (i, node) {
            return i === 0 || i === 1 || i === node.table.body.length - 1 || i === node.table.body.length ? 1 : 0.5;
          },
          vLineWidth: function (i) {
            return 0;
          },
          hLineColor: function (i, node) {
            if (i === 0 || i === node.table.body.length) return "#1a9ad6";
            if (i === 1 || i === node.table.body.length - 1) return "#cbd5e1";
            return "#f1f5f9";
          },
        },
      },

      // 7. Corporate Footer Note
      {
        margin: [0, 30, 0, 0],
        text: `Thank you for choosing ${companyDisplayName}! We guarantee quality craftsmanship and premium service.`,
        style: "footerNote",
        alignment: "center",
      },
    ],
    defaultStyle: {
      font: "Helvetica",
      fontSize: 10,
      color: "#334155",
    },
    styles: {
      brandSubtitle: {
        fontSize: 12,
        bold: true,
        color: "#1e293b",
        letterSpacing: 1.2,
      },
      brandTagline: {
        fontSize: 7,
        bold: true,
        color: "#64748b",
        margin: [0, 2, 0, 0],
      },
      docType: {
        fontSize: 24,
        bold: true,
        color: "#cbd5e1",
      },
      infoSection: {
        margin: [0, 0, 0, 20],
      },
      infoTitle: {
        bold: true,
        color: "#64748b",
        fontSize: 8,
        letterSpacing: 1.1,
      },
      clientName: {
        fontSize: 12,
        bold: true,
        color: "#0f172a",
      },
      infoText: {
        fontSize: 9.5,
        color: "#475569",
        lineHeight: 1.35,
      },
      infoTextBold: {
        fontSize: 11,
        bold: true,
        color: "#1a9ad6",
      },
      tableHeader: {
        bold: true,
        fontSize: 9.5,
        color: "#ffffff",
        margin: [0, 4, 0, 4],
      },
      tableTotalHeader: {
        bold: true,
        fontSize: 10,
        color: "#334155",
        margin: [0, 4, 0, 4],
      },
      tableTotalValue: {
        bold: true,
        fontSize: 11,
        color: "#1a9ad6", // sky blue total
        margin: [0, 4, 0, 4],
      },
      footerNote: {
        fontSize: 8.5,
        italics: true,
        color: "#94a3b8",
      },
      footerText: {
        fontSize: 8.5,
        color: "#ffffff", // white text on blue band
        bold: true,
      },
    },
  };

  return pdfmake.createPdf(docDefinition);
};
