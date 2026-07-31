'use client';

import { useState } from 'react';
import UploadForm from './components/UploadForm';
import LoadingState from './components/LoadingState';
import ExamDashboard from './components/ExamDashboard';

export default function Home() {
  const [examText, setExamText] = useState(null);
  const [loading, setLoading] = useState(false);

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-center text-gray-900 mb-8">
          Enterprise AI Exam Generator Dashboard
        </h1>

        {!loading && !examText && (
          <UploadForm onExamGenerated={setExamText} setLoading={setLoading} />
        )}

        {loading && <LoadingState />}

        {!loading && examText && (
          <ExamDashboard examText={examText} onReset={() => setExamText(null)} />
        )}
      </div>
    </main>
  );
}