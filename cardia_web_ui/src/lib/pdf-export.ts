import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface CarePlan {
  id: number;
  week: string;
  status: string;
  riskLevel: string;
  summary: string;
  changes: Array<{
    type: string;
    text: string;
    reasoning: string;
  }>;
  guidelines: Array<{
    name: string;
    note: string;
  }>;
}

export function exportCarePlanToPDF(carePlans: CarePlan[]) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(99, 102, 241);
  doc.rect(0, 0, pageWidth, 35, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("CARDIA", 14, 20);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Cardiac & Chronic Disease Intelligent Assistant", 14, 28);

  // Report Info
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.text("Care Plan History Report", 14, 50);
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated: ${new Date().toLocaleDateString("en-US", { 
    year: "numeric", 
    month: "long", 
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  })}`, 14, 58);

  let yPos = 70;

  carePlans.forEach((plan, index) => {
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }

    // Week header
    doc.setFillColor(248, 250, 252);
    doc.rect(14, yPos - 5, pageWidth - 28, 12, "F");
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text(plan.week, 18, yPos + 3);

    // Risk badge
    const riskColors: Record<string, [number, number, number]> = {
      LOW: [34, 197, 94],
      MEDIUM: [245, 158, 11],
      HIGH: [239, 68, 68],
    };
    const riskColor = riskColors[plan.riskLevel] || [100, 100, 100];
    doc.setTextColor(...riskColor);
    doc.setFontSize(9);
    doc.text(`${plan.riskLevel} RISK`, pageWidth - 40, yPos + 3);

    yPos += 15;

    // Summary
    doc.setTextColor(75, 85, 99);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(plan.summary, 18, yPos);
    yPos += 10;

    // Changes table
    if (plan.changes.length > 0) {
      autoTable(doc, {
        startY: yPos,
        head: [["Type", "Change", "Reasoning"]],
        body: plan.changes.map((change) => [
          change.type.charAt(0).toUpperCase() + change.type.slice(1),
          change.text,
          change.reasoning,
        ]),
        theme: "grid",
        headStyles: { 
          fillColor: [99, 102, 241],
          fontSize: 8,
        },
        bodyStyles: { 
          fontSize: 8,
          cellPadding: 3,
        },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 70 },
          2: { cellWidth: 70 },
        },
        margin: { left: 18, right: 18 },
      });

      yPos = (doc as any).lastAutoTable.finalY + 8;
    }

    // Guidelines
    if (plan.guidelines.length > 0) {
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(99, 102, 241);
      doc.text("Guidelines Referenced:", 18, yPos);
      yPos += 6;

      doc.setFont("helvetica", "normal");
      doc.setTextColor(75, 85, 99);
      plan.guidelines.forEach((guide) => {
        doc.text(`• ${guide.name}: ${guide.note}`, 22, yPos);
        yPos += 5;
      });
    }

    yPos += 15;
  });

  // Footer disclaimer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text(
      "DISCLAIMER: This report is for informational purposes only and should not replace professional medical advice.",
      14,
      doc.internal.pageSize.getHeight() - 10
    );
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth - 30,
      doc.internal.pageSize.getHeight() - 10
    );
  }

  doc.save("cardia-care-plan-report.pdf");
}
