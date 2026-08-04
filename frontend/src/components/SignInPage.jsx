import { Link, useNavigate } from 'react-router-dom';
import { SignIn, SignedIn, SignedOut } from '@clerk/clerk-react';

export default function SignInPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/90 shadow-2xl shadow-slate-950/40 lg:flex-row">
        <div className="hidden flex-1 flex-col justify-center gap-6 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.16),_transparent_35%)] p-10 text-white lg:flex">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/10 px-4 py-2 text-sm font-semibold text-sky-200">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
              Secure sign in powered by Clerk
            </div>
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-white">Welcome back</h1>
              <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">
                Sign in to continue generating exam papers, saving your history, and exporting answers with a polished AI workflow.
              </p>
            </div>
            <div className="space-y-3 text-sm text-slate-300">
              <p>• Upload your syllabus PDFs and generate exams fast.</p>
              <p>• Manage saved exams and review your history anytime.</p>
              <p>• Enjoy a secure session and easy account access.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Sign in</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Access your AI exam generator</h2>
              <p className="mt-3 text-sm text-slate-400">
                Enter your account details to continue creating, editing, and exporting exam content.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-8 shadow-lg shadow-slate-950/25">
              <SignIn path="/" routing="path" />
            </div>

            <SignedIn>
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
                >
                  Go to dashboard
                </button>
              </div>
            </SignedIn>

            <p className="mt-6 text-center text-sm text-slate-400">
              New here?{' '}
              <Link to="/sign-up" className="font-semibold text-sky-300 hover:text-sky-200">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
