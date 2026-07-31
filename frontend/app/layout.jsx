import './globals.css'; // 👈 THIS IS THE MAGIC LINE

export const metadata = {
  title: 'AI Exam Generator',
  description: 'Generate exam question banks from syllabus PDFs using AI',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  )
}