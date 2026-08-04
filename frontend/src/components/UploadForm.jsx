import { useState } from 'react';
import { uploadSyllabus } from '../api';

export default function UploadForm({ onExamGenerated, setLoading, setNotification, userId }) {
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState('General');
  const [teacherName, setTeacherName] = useState('Course Instructor');
  const [template, setTemplate] = useState('Standard');
  const [format, setFormat] = useState('Standard Exam');
  const [tags, setTags] = useState('');
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a syllabus PDF first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('subject', subject);
    formData.append('teacherName', teacherName);
    formData.append('template', template);
    formData.append('format', format);
    formData.append('tags', tags);
    if (userId) {
      formData.append('userId', userId);
    }

    setLoading(true);
    setError(null);

    try {
      const data = await uploadSyllabus(formData);
      onExamGenerated(data);
      setNotification('Exam generated successfully.');
      setFile(null);
      setTags('');
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-md max-w-2xl mx-auto my-6 border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <span>📚</span> AI Syllabus Exam Generator
      </h2>
      <form onSubmit={handleSubmit} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            Subject
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            Teacher Name
            <input
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            Template
            <input
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            Format
            <input
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
        </div>

        <label className="space-y-2 text-sm text-gray-700">
          Tags (comma-separated)
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="example: ai, exam, syllabus"
          />
        </label>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
          />
        </div>

        {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 shadow-sm"
        >
          Generate Exam Paper
        </button>
      </form>
    </div>
  );
}
