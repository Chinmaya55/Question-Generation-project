import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { SignedIn, SignedOut, SignOutButton, useUser } from '@clerk/clerk-react';
import UploadForm from './components/UploadForm';
import LoadingState from './components/LoadingState';
import ExamDashboard from './components/ExamDashboard';
import HistoryPanel from './components/HistoryPanel';
import ExamEditor from './components/ExamEditor';
import ExportButtons from './components/ExportButtons';
import SignInPage from './components/SignInPage';
import SignUpPage from './components/SignUpPage';
import { fetchAnalytics, fetchHistory, updateExam } from './api';

function Dashboard({
  view,
  setView,
  examText,
  selectedExam,
  history,
  analytics,
  editingExam,
  setEditingExam,
  handleExamGenerated,
  loadHistory,
  openExam,
  handleSaveExam,
  setNotification,
  notification,
  loading,
  setLoading,
  setSelectedExam,
  setExamText,
  userId,
}) {
  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">AI Exam Generator</h1>
            <p className="mt-2 text-sm text-slate-600">Upload syllabus PDFs, generate exam papers, and manage saved history.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => { setView('upload'); setSelectedExam(null); setExamText(null); }}
              className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Upload
            </button>
            <button
              type="button"
              onClick={loadHistory}
              className="rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              History
            </button>
            {selectedExam && (
              <button
                type="button"
                onClick={() => setView('exam')}
                className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Current Exam
              </button>
            )}
            <SignOutButton>
              <button className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
                Sign out
              </button>
            </SignOutButton>
          </div>
        </div>

        {notification && (
          <div className="mb-6 rounded-3xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900">
            {notification}
          </div>
        )}

        {loading && <LoadingState />}

        {!loading && view === 'upload' && (
          <UploadForm
            onExamGenerated={handleExamGenerated}
            setLoading={setLoading}
            setNotification={setNotification}
            userId={userId}
          />
        )}

        {!loading && view === 'history' && (
          <HistoryPanel history={history} onOpenExam={openExam} analytics={analytics} />
        )}

        {!loading && view === 'exam' && examText && (
          <>
            <ExamDashboard examText={examText} selectedExam={selectedExam} onReset={() => { setView('upload'); setSelectedExam(null); setExamText(null); }} onEdit={() => setEditingExam(selectedExam)} />
            <div className="mx-auto mb-10 max-w-4xl">
              <ExportButtons examText={examText} />
            </div>
          </>
        )}

        {editingExam && (
          <ExamEditor exam={editingExam} onSave={handleSaveExam} onClose={() => setEditingExam(null)} />
        )}
      </div>
    </main>
  );
}

export default function App() {
  const [view, setView] = useState('upload');
  const [examText, setExamText] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [editingExam, setEditingExam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState('');
  const { user } = useUser();
  const userId = user?.id;

  const loadHistory = async () => {
    if (!userId) {
      setNotification('Please sign in to view your history.');
      return;
    }

    setLoading(true);
    try {
      const [historyData, analyticsData] = await Promise.all([fetchHistory(userId), fetchAnalytics(userId)]);
      setHistory(historyData);
      setAnalytics(analyticsData);
      setView('history');
    } catch (error) {
      setNotification(error.message || 'Failed to load history.');
    } finally {
      setLoading(false);
    }
  };

  const handleExamGenerated = (data) => {
    setSelectedExam({
      _id: data.examId,
      subject: data.subject,
      teacherName: data.teacherName,
      template: data.template,
      format: data.format,
      tags: data.tags,
      generatedExam: data.examPaper,
      finalExam: data.examPaper,
    });
    setExamText(data.examPaper);
    setView('exam');
  };

  const openExam = (exam) => {
    setSelectedExam(exam);
    setExamText(exam.finalExam || exam.generatedExam);
    setView('exam');
  };

  const handleSaveExam = async (updatedExam) => {
    setLoading(true);
    try {
      const response = await updateExam(updatedExam._id, {
        examText: updatedExam.finalExam,
        subject: updatedExam.subject,
        teacherName: updatedExam.teacherName,
        template: updatedExam.template,
        tags: updatedExam.tags,
        format: updatedExam.format,
      }, userId);
      setSelectedExam(response.exam);
      setExamText(response.exam.finalExam);
      setEditingExam(null);
      setNotification('Saved updated exam successfully.');
      await loadHistory();
      setView('exam');
    } catch (error) {
      setNotification(error.message || 'Failed to save exam.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(''), 4200);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <>
            <SignedIn>
              <Navigate to="/dashboard" replace />
            </SignedIn>
            <SignedOut>
              <SignInPage />
            </SignedOut>
          </>
        }
      />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/sign-up" element={<SignUpPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard
              view={view}
              setView={setView}
              examText={examText}
              selectedExam={selectedExam}
              history={history}
              analytics={analytics}
              editingExam={editingExam}
              setEditingExam={setEditingExam}
              handleExamGenerated={handleExamGenerated}
              loadHistory={loadHistory}
              openExam={openExam}
              handleSaveExam={handleSaveExam}
              setNotification={setNotification}
              notification={notification}
              loading={loading}
              setLoading={setLoading}
              setSelectedExam={setSelectedExam}
              setExamText={setExamText}
              userId={userId}
            />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function ProtectedRoute({ children }) {
  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut>
        <Navigate to="/" replace />
      </SignedOut>
    </>
  );
}
