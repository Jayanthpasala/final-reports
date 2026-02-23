import React, { useState } from "react";
import { Sparkles, Send, Bot, AlertCircle } from "lucide-react";

export const AIInsights: React.FC = () => {
  const [query, setQuery] = useState("");

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
          <Sparkles className="text-emerald-500" />
          AI Financial Insights
        </h1>
        <p className="text-sm text-zinc-500">Leverage Google Gemini to analyze your financial data and trends</p>
      </div>

      <div className="space-y-6">
        {/* Coming Soon Banner */}
        <div className="rounded-2xl bg-emerald-50 p-6 border border-emerald-100">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Bot size={20} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-emerald-900">Coming Soon: Intelligent Analysis</h3>
              <p className="mt-1 text-sm text-emerald-700 leading-relaxed">
                We are currently integrating Gemini 1.5 Pro to provide automated anomaly detection, 
                cash flow forecasting, and automated tax preparation assistance.
              </p>
            </div>
          </div>
        </div>

        {/* Placeholder Chat Interface */}
        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-zinc-100 overflow-hidden">
          <div className="h-[400px] flex flex-col items-center justify-center p-8 text-center bg-zinc-50/50">
            <div className="h-16 w-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-zinc-300 mb-4">
              <Sparkles size={32} />
            </div>
            <h4 className="text-lg font-medium text-zinc-900">Ask Financial AI</h4>
            <p className="mt-2 text-sm text-zinc-500 max-w-sm">
              "What was the total ad spend for Downtown outlet in Q4?"
              <br />
              "Compare sales between USA and UK for February."
            </p>
          </div>

          <div className="p-4 border-t border-zinc-100 bg-white">
            <div className="relative">
              <input 
                type="text" 
                disabled
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="AI Insights is currently in development..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-3 pl-4 pr-12 text-sm outline-none cursor-not-allowed"
              />
              <button 
                disabled
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-zinc-300"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg bg-zinc-100 p-4 text-xs text-zinc-500">
          <AlertCircle size={14} />
          AI-generated insights should be verified by a qualified accountant before making financial decisions.
        </div>
      </div>
    </div>
  );
};
