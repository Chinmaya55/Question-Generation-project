export default function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl shadow-md max-w-2xl mx-auto my-6 border border-gray-100">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
      <p className="text-lg font-medium text-gray-700">Analyzing syllabus and formulating question bank...</p>
      <p className="text-sm text-gray-400 mt-1">This may take a few seconds.</p>
    </div>
  );
}
