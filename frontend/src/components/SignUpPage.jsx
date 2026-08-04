import { Link } from 'react-router-dom';
import { SignUp } from '@clerk/clerk-react';

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-slate-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/90 shadow-2xl shadow-slate-950/40 lg:flex-row">
        <div className="hidden flex-1 flex-col justify-center gap-6 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.16),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.14),_transparent_35%)] p-10 text-white lg:flex">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Fast account creation with Clerk
            </div>
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-white">Create your account</h1>
              <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">
                Register once and start generating exam papers, saving drafts, and accessing your history from anywhere.
              </p>
            </div>
            <div className="space-y-3 text-sm text-slate-300">
              <p>• Secure onboarding with email or password.</p>
              <p>• Instant access to syllabus upload and exam generation.</p>
              <p>• Save and export exams with a single account.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-300">Create account</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Join the AI exam builder</h2>
              <p className="mt-3 text-sm text-slate-400">
                Create your account to start generating and managing exam content in minutes.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-8 shadow-lg shadow-slate-950/25">
              <SignUp path="/sign-up" routing="path" />
            </div>

            <p className="mt-6 text-center text-sm text-slate-400">
              Already have an account?{' '}
              <Link to="/sign-in" className="font-semibold text-emerald-300 hover:text-emerald-200">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}