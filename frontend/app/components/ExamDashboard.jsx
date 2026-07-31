'use client';

export default function ExamDashboard({ examText, onReset }) {
  const handlePrint = () => {
    window.print();
  };

  // Custom function to clean up symbols and apply professional styling
  const renderFormattedText = (text) => {
    if (!text) return null;

    return text.split('\n').map((line, lineIndex) => {
      // 1. Format Headers: Remove ### and apply professional header styling
      if (line.trim().startsWith('###')) {
        const cleanHeader = line.replace(/###/g, '').trim();
        return (
          <h3 key={lineIndex} className="text-xl font-bold text-blue-900 mt-8 mb-4 border-b-2 border-blue-100 pb-2 uppercase tracking-wide">
            {cleanHeader}
          </h3>
        );
      }

      // 2. Format Spacing: Keep empty lines spaced properly
      if (line.trim() === '') {
        return <div key={lineIndex} className="h-2"></div>;
      }

      // 3. Format Bold Text: Remove ** and wrap the text in <strong> tags
      const parts = line.split(/(\*\*.*?\*\*)/g);

      return (
        <p key={lineIndex} className="text-gray-700 leading-relaxed mb-3 pl-2">
          {parts.map((part, partIndex) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              const cleanBold = part.replace(/\*\*/g, '');
              return <strong key={partIndex} className="font-semibold text-gray-900">{cleanBold}</strong>;
            }
            return <span key={partIndex}>{part}</span>;
          })}
        </p>
      );
    });
  };

  return (
    <div className="max-w-4xl mx-auto my-8 p-10 bg-white rounded-xl shadow-lg border border-gray-100 print:shadow-none print:border-none print:p-0">
      
      {/* Action Buttons */}
      <div className="flex justify-between items-center mb-8 pb-6 border-b border-gray-100 print:hidden">
        <button
          onClick={onReset}
          className="text-sm bg-gray-50 hover:bg-gray-100 text-gray-600 font-medium py-2 px-5 rounded-lg transition-colors border border-gray-200"
        >
          ⬅️ Upload Another
        </button>
        <button
          onClick={handlePrint}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-5 rounded-lg transition-colors shadow-sm"
        >
          🖨️ Print / Download PDF
        </button>
      </div>

      {/* Professional Print Header (Only visible when printing) */}
      <div className="hidden print:block text-center mb-8 border-b-2 border-gray-800 pb-4">
        <h1 className="text-2xl font-bold uppercase tracking-widest text-black">Examination Paper</h1>
        <h2 className="text-lg font-semibold mt-1 text-gray-700">Course Assessment</h2>
      </div>

      {/* Render the clean, formatted text */}
      <div className="font-sans">
        {renderFormattedText(examText)}
      </div>
      
    </div>
  );
}