import { useMemo, useState } from 'react';

export default function HistoryPanel({ history, onOpenExam, analytics }) {
  const [search, setSearch] = useState('');
  const [templateFilter, setTemplateFilter] = useState('All');
  const [tagFilter, setTagFilter] = useState('All');

  const templates = useMemo(() => {
    const set = new Set(history.map((exam) => exam.template || 'Standard'));
    return ['All', ...Array.from(set)];
  }, [history]);

  const tags = useMemo(() => {
    const set = new Set(history.flatMap((exam) => exam.tags || []));
    return ['All', ...Array.from(set)];
  }, [history]);

  const filteredHistory = useMemo(() => {
    return history.filter((exam) => {
      const matchesSearch = [exam.filename, exam.subject, exam.teacherName, exam.template]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesTemplate = templateFilter === 'All' || exam.template === templateFilter;
      const matchesTag = tagFilter === 'All' || (exam.tags || []).includes(tagFilter);

      return matchesSearch && matchesTemplate && matchesTag;
    });
  }, [history, search, templateFilter, tagFilter]);

  return (
    <section className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 max-w-6xl mx-auto">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Saved Exam History</h2>
          <p className="mt-2 text-sm text-slate-600 max-w-xl">
            Review generated exams, search by subject or teacher, and filter by templates or tags.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exams..."
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
          <select
            value={templateFilter}
            onChange={(e) => setTemplateFilter(e.target.value)}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {templates.map((template) => (
              <option key={template} value={template}>
                {template}
              </option>
            ))}
          </select>
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {tags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Total exams generated</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{analytics.totalExams ?? history.length}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Top template</p>
          <p className="mt-3 text-xl font-semibold text-slate-900">{analytics.topTemplate || 'Standard'}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Top tag</p>
          <p className="mt-3 text-xl font-semibold text-slate-900">{analytics.topTag || 'None'}</p>
        </div>
      </div>

      <div className="space-y-4">
        {filteredHistory.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
            No exams match your filters. Try changing the search or filter options.
          </div>
        ) : (
          filteredHistory.map((exam) => (
            <article key={exam._id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-blue-600">{exam.template || 'Standard'} Template</p>
                  <h3 className="mt-2 text-xl font-semibold text-slate-900">{exam.filename}</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Subject: {exam.subject || 'General'} • Teacher: {exam.teacherName || 'Unknown'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {(exam.tags || []).map((tag) => (
                    <span key={tag} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {tag}
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={() => onOpenExam(exam)}
                    className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                  >
                    View Exam
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
