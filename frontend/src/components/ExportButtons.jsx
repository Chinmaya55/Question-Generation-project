import { jsPDF } from 'jspdf';

export default function ExportButtons({ examText }) {
  const handleCopy = async () => {
    await navigator.clipboard.writeText(examText);
    alert('Exam text copied to clipboard.');
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([examText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'exam-paper.md';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 40;
    let cursorY = 50;

    const addPageIfNeeded = (height) => {
      if (cursorY + height > pageHeight - margin) {
        doc.addPage();
        cursorY = margin;
      }
    };

    const printLine = (text, options = {}) => {
      const { size = 11 } = options;
      doc.setFont('Times', 'normal');
      doc.setFontSize(size);
      const wrapped = doc.splitTextToSize(text, pageWidth - margin * 2);
      const lineHeight = size * 1.4;
      addPageIfNeeded(wrapped.length * lineHeight);
      doc.text(wrapped, margin, cursorY);
      cursorY += wrapped.length * lineHeight;
    };

    examText.split('\n').forEach((line) => {
      const cleaned = line.replace(/\*\*/g, '').trim();
      if (!cleaned) {
        cursorY += 14;
        return;
      }

      printLine(cleaned, { size: 11 });
    });

    doc.save('exam-paper.pdf');
  };

  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={handleCopy}
        className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
      >
        Copy Text
      </button>
      <button
        type="button"
        onClick={handleDownloadMarkdown}
        className="rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        Download Markdown
      </button>
      <button
        type="button"
        onClick={handleDownloadPdf}
        className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
      >
        Download PDF
      </button>
    </div>
  );
}
