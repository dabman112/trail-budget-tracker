/*
  STATEMENT OF ACCOUNT (PDF)
  Builds a PDF summary + itemized table of transactions for whichever
  time range (Daily/Weekly/Monthly/Yearly) is currently selected on the
  dashboard. Uses jsPDF + the autotable plugin, both loaded via CDN.

  Note: the Naira symbol (₦) doesn't render in jsPDF's built-in fonts,
  so the PDF uses "NGN" as the currency label instead — the on-screen
  dashboard still shows ₦ as normal.
*/

const downloadBtn = document.getElementById("downloadStatementBtn");

if (downloadBtn) {
  downloadBtn.addEventListener("click", () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const rangeLabel = activeRange.charAt(0).toUpperCase() + activeRange.slice(1);
    const list = filteredTransactions().slice().sort((a, b) => new Date(a.date) - new Date(b.date));

    const income = list.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
    const outcome = list.filter(t => t.type === "outcome").reduce((a, t) => a + t.amount, 0);
    const investment = list.filter(t => t.type === "investment").reduce((a, t) => a + t.amount, 0);
    const net = income - outcome - investment;

    const userEmailEl = document.getElementById("userEmail");
    const accountHolder = userEmailEl ? userEmailEl.textContent : "—";

    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Trail — Statement of Account", 14, 20);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(90, 90, 90);
    doc.text(`Account holder: ${accountHolder}`, 14, 28);
    doc.text(`Period: ${rangeLabel}`, 14, 34);
    doc.text(`Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 40);

    // Summary block
    doc.setDrawColor(220, 220, 220);
    doc.line(14, 46, 196, 46);

    doc.setTextColor(20, 20, 20);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Summary", 14, 55);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Total income:      NGN ${income.toLocaleString()}`, 14, 63);
    doc.text(`Total outcome:     NGN ${outcome.toLocaleString()}`, 14, 69);
    doc.text(`Total investment:  NGN ${investment.toLocaleString()}`, 14, 75);
    doc.setFont("helvetica", "bold");
    doc.text(`Net for period:    NGN ${net.toLocaleString()}`, 14, 83);

    // Itemized transactions table
    if (list.length > 0) {
      doc.autoTable({
        startY: 92,
        head: [["Date", "Type", "Category", "Amount (NGN)"]],
        body: list.map(t => [
          t.date,
          t.type.charAt(0).toUpperCase() + t.type.slice(1),
          t.category,
          (t.type === "income" ? "+" : "-") + t.amount.toLocaleString()
        ]),
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [22, 35, 61], textColor: 255 },
        alternateRowStyles: { fillColor: [247, 246, 242] }
      });
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("No transactions recorded for this period.", 14, 95);
    }

    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("This is a student capstone prototype — not an official financial document.", 14, 287);

    doc.save(`trail-statement-${activeRange}-${todayKey()}.pdf`);
  });
}
