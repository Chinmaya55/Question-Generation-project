import { useState } from 'react';

export default function ExamEditor({ exam, onSave, onClose }) {
  const [editedText, setEditedText] = useState(exam.finalExam || exam.generatedExam);
  const [subject, setSubject] = useState(exam.subject || 'General');
  const [teacherName, setTeacherName] = useState(exam.teacherName || 'Instructor');
  const [template, setTemplate] = useState(exam.template || 'Standard');
  const [format, setFormat] = useState(exam.format || 'Standard Exam');
  const [tags, setTags] = useState((exam.tags || []).join(', '));

  const handleSave = () => {
    onSave({
      ...exam,
      finalExam: editedText,
      subject,
      teacherName,
      template,
      format,
      tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-slate-900/50 p-4">
      <div className="mx-auto max-w-4xl rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Edit Saved Exam</h2>
          <button onClick={onClose} className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-200">
            Close
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 mb-6">
          <label className="space-y-2 text-sm text-slate-700">
            Subject
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="space-y-2 text-sm text-slate-700">
            Teacher Name
            <input
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="space-y-2 text-sm text-slate-700">
            Template
            <input
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="space-y-2 text-sm text-slate-700">
            Tags (comma-separated)
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="space-y-2 text-sm text-slate-700 md:col-span-2">
            Format
            <input
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
        </div>

        <label className="space-y-2 text-sm text-slate-700">
          Exam Content
          <textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            rows={12}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={handleSave}
            className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Save Changes
          </button>
          <button
            onClick={onClose}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
