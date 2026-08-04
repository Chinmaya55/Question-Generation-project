export default function ExamDashboard({ examText, selectedExam, onReset, onEdit }) {
  const handlePrint = () => {
    window.print();
  };

  const renderFormattedText = (text) => {
    if (!text) return null;

    return text.split('\n').map((line, lineIndex) => {
      if (line.trim().startsWith('###')) {
        const cleanHeader = line.replace(/###/g, '').trim();
        return (
          <h3
            key={lineIndex}
            className="text-xl font-bold text-blue-900 mt-8 mb-4 border-b-2 border-blue-100 pb-2 uppercase tracking-wide"
          >
            {cleanHeader}
          </h3>
        );
      }

      if (line.trim() === '') {
        return <div key={lineIndex} className="h-2"></div>;
      }

      const parts = line.split(/(\*\*.*?\*\*)/g);

      return (
        <p key={lineIndex} className="text-gray-700 leading-relaxed mb-3 pl-2">
          {parts.map((part, partIndex) => {
            const cleanText = part.replace(/\*\*/g, '');
            return <span key={partIndex}>{cleanText}</span>;
          })}
        </p>
      );
    });
  };

  return (
    <div className="max-w-4xl mx-auto my-8 p-10 bg-white rounded-xl shadow-lg border border-gray-100 print:shadow-none print:border-none print:p-0">
      <div className="flex flex-col gap-4 mb-8 rounded-3xl border border-gray-100 bg-slate-50 p-6 print:hidden sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            onClick={onReset}
            className="text-sm bg-white hover:bg-gray-100 text-gray-600 font-medium py-2 px-5 rounded-lg transition-colors border border-gray-200"
          >
            ⬅️ Upload Another
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {selectedExam?.template && (
            <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              {selectedExam.template}
            </span>
          )}
          {selectedExam?.subject && (
            <span className="rounded-full bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
              {selectedExam.subject}
            </span>
          )}
          {selectedExam?.tags?.length > 0 && (
            <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
              {selectedExam.tags.join(', ')}
            </span>
          )}
        </div>
      </div>
      {selectedExam && (
        <div className="mb-6 grid gap-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm print:hidden sm:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Subject</p>
            <p className="mt-2 text-sm font-semibold text-slate-900">{selectedExam.subject}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Teacher</p>
            <p className="mt-2 text-sm font-semibold text-slate-900">{selectedExam.teacherName}</p>
          </div>
          <div className="flex items-center justify-end">
            <button
              onClick={onEdit}
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Edit Exam
            </button>
          </div>
        </div>
      )}

      <div className="hidden print:block text-center mb-8 border-b-2 border-gray-800 pb-4">
        <h1 className="text-2xl font-bold uppercase tracking-widest text-black">Examination Paper</h1>
        <h2 className="text-lg font-semibold mt-1 text-gray-700">Course Assessment</h2>
      </div>

      <div className="font-sans">{renderFormattedText(examText)}</div>
    </div>
  );
}
