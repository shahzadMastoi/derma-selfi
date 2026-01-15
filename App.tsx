
import React from 'react';
import SelfieCapture from './components/SelfieCapture.tsx';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-2">
          Selfie Pro
        </h1>
        <p className="text-slate-400">Capture and store high-quality selfies instantly.</p>
      </header>
      
      <main className="w-full max-w-2xl">
        <SelfieCapture />
      </main>

      <footer className="mt-12 text-slate-500 text-sm">
        <p>Built with React & Tailwind CSS</p>
      </footer>
    </div>
  );
};

export default App;
