import { jsPDF } from "jspdf";

/**
 * Generates a professional, text-based PDF report of government schemes matching a user profile.
 * 
 * @param {Object} data - The report data.
 * @param {Object} data.user - User profile fields (name, age, gender, occupation, income, state, category).
 * @param {string} data.generatedAt - Formatting date of generation.
 * @param {Array} data.schemes - List of recommended scheme objects.
 * @param {string} data.disclaimer - Disclaimer text.
 */
export function generateGovernmentSchemeReport(data) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const cleanText = (str) => {
    if (!str) return "";
    return String(str)
      .replace(/\r/g, "")
      .replace(/\t/g, " ")
      .replace(/[\u20b9]/g, "Rs. ")      // Map Rupee Unicode
      .replace(/₹/g, "Rs. ")             // Map Rupee Literal
      .replace(/[\u2018\u2019]/g, "'")   // Map curly single quotes
      .replace(/[\u201C\u201D]/g, '"')   // Map curly double quotes
      .replace(/[\u2013\u2014]/g, "-")    // Map em/en dashes
      .replace(/[ \u00a0]+/g, " ");      // Normalize multiple spaces
  };

  const margins = 20;
  const pageWidth = 210;
  const pageHeight = 297;
  const contentWidth = pageWidth - 2 * margins; // 170mm
  const footerHeight = 35; // reserved bottom space for footer & disclaimer
  const maxContentY = pageHeight - footerHeight; // 262mm

  let currentY = margins;

  // Styling palette
  const colors = {
    primary: [18, 140, 82],     // Forest Green (#128C52)
    textDark: [30, 41, 59],     // Slate 800
    textMuted: [100, 116, 139], // Slate 500
    borderLight: [226, 232, 240], // Slate 200
    bgLight: [248, 250, 252],   // Slate 50
    badgeHigh: [16, 185, 129],  // Emerald 500
    badgeMedium: [245, 158, 11], // Amber 500
    badgeLow: [100, 116, 139],  // Slate 500
  };

  // Helper: Draw header on a page
  const drawPageHeader = (pageNumber) => {
    // Only draw the large banner on page 1, standard headers on subsequent pages
    if (pageNumber === 1) {
      doc.setFillColor(...colors.primary);
      doc.rect(margins, currentY, contentWidth, 18, "F");
      
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      doc.text("GovAI", margins + 6, currentY + 12.5);
      
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(10);
      doc.text("Government Scheme Recommendation Report", margins + contentWidth - 6, currentY + 11.5, { align: "right" });
      
      currentY += 24;
    } else {
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...colors.primary);
      doc.text("GovAI — Scheme Recommendation Report", margins, currentY);
      
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...colors.textMuted);
      doc.text(`Generated on ${data.generatedAt || new Date().toLocaleDateString()}`, margins + contentWidth, currentY, { align: "right" });
      
      doc.setDrawColor(...colors.borderLight);
      doc.line(margins, currentY + 2, margins + contentWidth, currentY + 2);
      
      currentY += 10;
    }
  };

  // Helper: Draw user profile card (Only on Page 1)
  const drawUserProfileBox = () => {
    const boxHeight = 32;
    doc.setDrawColor(...colors.borderLight);
    doc.setFillColor(...colors.bgLight);
    doc.roundedRect(margins, currentY, contentWidth, boxHeight, 2, 2, "FD");

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...colors.primary);
    doc.text("CITIZEN PROFILE", margins + 6, currentY + 6);

    doc.setDrawColor(...colors.borderLight);
    doc.line(margins + 4, currentY + 8, margins + contentWidth - 4, currentY + 8);

    doc.setFontSize(9);
    doc.setTextColor(...colors.textDark);

    // Left Column
    doc.setFont("Helvetica", "bold"); doc.text("Name: ", margins + 6, currentY + 14);
    doc.setFont("Helvetica", "normal"); doc.text(String(data.user.name || "N/A"), margins + 28, currentY + 14);

    doc.setFont("Helvetica", "bold"); doc.text("Occupation: ", margins + 6, currentY + 20);
    doc.setFont("Helvetica", "normal"); doc.text(String(data.user.occupation || "N/A"), margins + 28, currentY + 20);

    doc.setFont("Helvetica", "bold"); doc.text("State: ", margins + 6, currentY + 26);
    doc.setFont("Helvetica", "normal"); doc.text(String(data.user.state || "N/A"), margins + 28, currentY + 26);

    // Middle Column
    doc.setFont("Helvetica", "bold"); doc.text("Age: ", margins + 70, currentY + 14);
    doc.setFont("Helvetica", "normal"); doc.text(String(data.user.age || "N/A"), margins + 82, currentY + 14);

    doc.setFont("Helvetica", "bold"); doc.text("Annual Income: ", margins + 70, currentY + 20);
    doc.setFont("Helvetica", "normal"); doc.text(`Rs. ${Number(data.user.income || 0).toLocaleString("en-IN")}`, margins + 96, currentY + 20);

    doc.setFont("Helvetica", "bold"); doc.text("Category: ", margins + 70, currentY + 26);
    doc.setFont("Helvetica", "normal"); doc.text(String(data.user.category || "N/A"), margins + 88, currentY + 26);

    // Right Column
    doc.setFont("Helvetica", "bold"); doc.text("Gender: ", margins + 125, currentY + 14);
    doc.setFont("Helvetica", "normal"); doc.text(String(data.user.gender || "N/A"), margins + 140, currentY + 14);

    currentY += boxHeight + 10;
  };

  // Estimate the height of a text block
  const getBlockHeight = (label, value, isList = false) => {
    let height = 0;
    if (label) height += 5; // title label height
    if (value) {
      const padWidth = contentWidth - 12;
      if (isList && Array.isArray(value)) {
        value.forEach((item) => {
          const lines = doc.splitTextToSize(`•  ${cleanText(item)}`, padWidth);
          height += lines.length * 4.5;
        });
      } else {
        const lines = doc.splitTextToSize(cleanText(value), padWidth);
        height += lines.length * 4.5;
      }
      height += 2.5; // spacing after body
    }
    return height;
  };

  // Print Header
  drawPageHeader(1);
  drawUserProfileBox();

  // Recommendations header
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...colors.textDark);
  doc.text("ELIGIBLE WELFARE SCHEMES", margins, currentY);
  currentY += 6;

  // Draw schemes
  data.schemes.forEach((scheme, sIndex) => {
    const conf = scheme.confidence || "High";
    const confidenceLabel = `${conf.toUpperCase()} ELIGIBILITY`;

    // 1. Prepare structured blocks
    const blocks = [];
    if (scheme.why_recommended) blocks.push({ label: "Why Recommended", val: scheme.why_recommended });
    if (scheme.eligibility) blocks.push({ label: "Eligibility", val: scheme.eligibility });
    if (scheme.benefits) blocks.push({ label: "Benefits", val: scheme.benefits });
    if (scheme.documents && scheme.documents.length > 0) {
      blocks.push({ label: "Required Documents", val: scheme.documents, isList: true });
    }
    if (scheme.application_process) blocks.push({ label: "How to Apply", val: scheme.application_process });
    if (scheme.official_portal) blocks.push({ label: "Official Portal", val: scheme.official_portal });

    // Calculate total height of the card
    let cardContentHeight = 12; // card padding & title height offset
    blocks.forEach((b) => {
      cardContentHeight += getBlockHeight(b.label, b.val, b.isList);
    });

    const cardPadding = 6;
    const totalCardHeight = cardContentHeight + cardPadding;

    // Check pagination requirement
    const remainingPageHeight = maxContentY - currentY;

    if (totalCardHeight > remainingPageHeight) {
      // If it fits on a clean new page, perform a page break
      if (totalCardHeight <= (maxContentY - margins)) {
        doc.addPage();
        currentY = margins;
        drawPageHeader(doc.internal.getNumberOfPages());
        // Extra padding top
        currentY += 4;
      }
    }

    // Now start drawing the card!
    let cardStartY = currentY;
    
    // Draw top line of card segment
    doc.setDrawColor(...colors.borderLight);
    doc.line(margins, cardStartY, margins + contentWidth, cardStartY);

    // Draw card header (Scheme Title)
    currentY += 6;
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...colors.textDark);
    
    // Check if title wraps
    const titleLines = doc.splitTextToSize(cleanText(scheme.name), contentWidth - 40);
    titleLines.forEach((tLine, i) => {
      doc.text(tLine, margins + 4, currentY + (i * 4.5));
    });

    // Confidence badge
    const badgeColor = colors[`badge${conf}`] || colors.badgeHigh;
    const badgeX = margins + contentWidth - 40;
    
    doc.setFillColor(...badgeColor);
    doc.roundedRect(badgeX, currentY - 3.5, 36, 5, 1, 1, "F");
    
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(255, 255, 255);
    doc.text(confidenceLabel, badgeX + 18, currentY - 0.2, { align: "center" });

    currentY += (titleLines.length * 4.5) + 3;

    // Draw blocks
    blocks.forEach((block) => {
      const blockHeight = getBlockHeight(block.label, block.val, block.isList);
      
      // Page break check within a single large card
      if (currentY + blockHeight > maxContentY) {
        // Draw bottom line and sides for current page segment
        doc.setDrawColor(...colors.borderLight);
        doc.line(margins, currentY + 1, margins + contentWidth, currentY + 1);
        doc.line(margins, cardStartY, margins, currentY + 1);
        doc.line(margins + contentWidth, cardStartY, margins + contentWidth, currentY + 1);

        doc.addPage();
        currentY = margins;
        drawPageHeader(doc.internal.getNumberOfPages());
        currentY += 6;
        cardStartY = currentY;

        // Draw top line for new page card segment
        doc.setDrawColor(...colors.borderLight);
        doc.line(margins, cardStartY, margins + contentWidth, cardStartY);

        // Print header continued label
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...colors.primary);
        doc.text(`${cleanText(scheme.name)} (Continued)`, margins + 4, currentY + 4);
        currentY += 9;
      }

      // Draw block title
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(...colors.primary);
      doc.text(block.label.toUpperCase(), margins + 4, currentY);
      currentY += 4.5;

      // Draw block contents
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...colors.textDark);

      const padWidth = contentWidth - 12;

      if (block.isList && Array.isArray(block.val)) {
        block.val.forEach((item) => {
          const lines = doc.splitTextToSize(`•  ${cleanText(item)}`, padWidth);
          lines.forEach((line) => {
            if (currentY + 4.5 > maxContentY) {
              // Page break during lists
              doc.setDrawColor(...colors.borderLight);
              doc.line(margins, currentY + 1, margins + contentWidth, currentY + 1);
              doc.line(margins, cardStartY, margins, currentY + 1);
              doc.line(margins + contentWidth, cardStartY, margins + contentWidth, currentY + 1);

              doc.addPage();
              currentY = margins;
              drawPageHeader(doc.internal.getNumberOfPages());
              currentY += 6;
              cardStartY = currentY;

              doc.setDrawColor(...colors.borderLight);
              doc.line(margins, cardStartY, margins + contentWidth, cardStartY);

              doc.setFont("Helvetica", "bold");
              doc.setFontSize(10);
              doc.setTextColor(...colors.primary);
              doc.text(`${cleanText(scheme.name)} (Continued)`, margins + 4, currentY + 4);
              currentY += 9;
            }
            doc.setFont("Helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(...colors.textDark);
            doc.text(line, margins + 6, currentY);
            currentY += 4.5;
          });
        });
        currentY += 2;
      } else {
        const lines = doc.splitTextToSize(cleanText(block.val), padWidth);
        lines.forEach((line) => {
          if (currentY + 4.5 > maxContentY) {
            // Page break during text block
            doc.setDrawColor(...colors.borderLight);
            doc.line(margins, currentY + 1, margins + contentWidth, currentY + 1);
            doc.line(margins, cardStartY, margins, currentY + 1);
            doc.line(margins + contentWidth, cardStartY, margins + contentWidth, currentY + 1);

            doc.addPage();
            currentY = margins;
            drawPageHeader(doc.internal.getNumberOfPages());
            currentY += 6;
            cardStartY = currentY;

            doc.setDrawColor(...colors.borderLight);
            doc.line(margins, cardStartY, margins + contentWidth, cardStartY);

            doc.setFont("Helvetica", "bold");
            doc.setFontSize(10);
            doc.setTextColor(...colors.primary);
            doc.text(`${cleanText(scheme.name)} (Continued)`, margins + 4, currentY + 4);
            currentY += 9;
          }
          doc.setFont("Helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor(...colors.textDark);
          doc.text(line, margins + 6, currentY);
          currentY += 4.5;
        });
        currentY += 2;
      }
    });

    // Draw bottom card lines
    doc.setDrawColor(...colors.borderLight);
    doc.line(margins, currentY + 1, margins + contentWidth, currentY + 1);
    doc.line(margins, cardStartY, margins, currentY + 1);
    doc.line(margins + contentWidth, cardStartY, margins + contentWidth, currentY + 1);

    currentY += 10; // Spacing between card slots
  });

  // ----------------------------------------------------
  // Draw footers, page numbers and disclaimers on all pages
  // ----------------------------------------------------
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    const footerStartY = pageHeight - footerHeight + 10;
    
    // Draw top line divider for footer
    doc.setDrawColor(...colors.borderLight);
    doc.line(margins, footerStartY, margins + contentWidth, footerStartY);

    // Disclaimer text wrapping
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...colors.textMuted);
    const disclaimerLines = doc.splitTextToSize(
      data.disclaimer || "This report is AI-generated. Verify eligibility and scheme details from the official government website before applying.",
      contentWidth
    );
    disclaimerLines.forEach((line, index) => {
      doc.text(line, margins, footerStartY + 5 + (index * 3.5));
    });

    // Footnotes & Page numbering
    const bottomY = pageHeight - 10;
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...colors.primary);
    doc.text("GovAI", margins, bottomY);
    
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(...colors.textMuted);
    doc.text(" | AI Powered Government Scheme Assistant", margins + 10, bottomY);

    doc.text(`Page ${i} of ${totalPages}`, margins + contentWidth, bottomY, { align: "right" });
  }

  // Save the PDF
  const formattedName = (data.user.name || "User").trim().replace(/[^a-zA-Z0-9]/g, "-");
  doc.save(`GovAI-Report-${formattedName}.pdf`);
}
