import React from 'react';
import { ShieldAlert, RotateCcw, Home } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected application error occurred.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && parsed.error) {
        readable = parsed.error;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ROYAL THREADS ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fffaf0] dark:bg-[#0B0406] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white dark:bg-[#19090D] border border-red-200 dark:border-red-900/40 rounded-3xl p-8 text-center shadow-2xl space-y-5">
            <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-[#220B10] text-[#7A091A] dark:text-[#FF8C9E] flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h1 className="font-serif text-3xl text-[#1A0508] dark:text-[#F8EDE3]">
              Royal Atelier Interrupted
            </h1>
            <p className="text-sm text-[#4A252C] dark:text-[#C4A6A9] leading-relaxed">
              We encountered a technical issue while loading this section: {this.state.message}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 rounded-xl bg-[#7A091A] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#5E0613] transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reload Atelier
              </button>
              <button
                onClick={() => {
                  window.location.href = '/';
                }}
                className="px-6 py-3 rounded-xl border border-red-200 dark:border-red-900/40 text-[#7A091A] dark:text-[#E5C17A] font-semibold flex items-center justify-center gap-2 hover:bg-red-50 dark:hover:bg-[#220B10] transition cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
