'use client';

import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  FileCode, 
  Check, 
  AlertCircle, 
  RefreshCw,
  Copy,
  Info
} from 'lucide-react';
import { DashboardData } from '@/types/crm';

interface JsonUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyJson: (data: DashboardData) => void;
  onResetDefault: () => void;
  defaultData: DashboardData;
}

export const JsonUploadModal: React.FC<JsonUploadModalProps> = ({
  isOpen,
  onClose,
  onApplyJson,
  onResetDefault,
  defaultData,
}) => {
  const [jsonText, setJsonText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        setJsonText(content);
        setErrorMessage(null);
      } catch (err: any) {
        setErrorMessage(`Failed to read file: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  const handleApply = () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!jsonText.trim()) {
      setErrorMessage('Please paste JSON content or select a JSON file.');
      return;
    }

    try {
      const parsed = JSON.parse(jsonText);
      // Basic structure validation
      if (!parsed.kpis || !parsed.funnel || !parsed.topCustomers || !parsed.topOpportunities) {
        throw new Error('Missing required root keys: kpis, funnel, topCustomers, or topOpportunities.');
      }

      onApplyJson(parsed);
      setSuccessMessage('Dashboard successfully updated with your uploaded JSON dataset!');
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMessage(`Invalid JSON syntax or schema: ${err.message}`);
    }
  };

  const handleLoadSample = () => {
    setJsonText(JSON.stringify(defaultData, null, 2));
    setErrorMessage(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white border border-slate-200 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EBF8F2] border border-[#A3E3C4] flex items-center justify-center text-[#008244]">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                Upload or Import Custom CRM JSON
              </h2>
              <p className="text-xs text-slate-500">
                Instantly power the ITA CRM Dashboard with your own custom JSON dataset
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-700">
          {/* File input drop area */}
          <div className="border-2 border-dashed border-slate-300 hover:border-[#008244] rounded-xl p-5 text-center bg-slate-50 transition-colors">
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
              id="json-file-input"
            />
            <label
              htmlFor="json-file-input"
              className="cursor-pointer flex flex-col items-center justify-center gap-2"
            >
              <FileCode className="w-8 h-8 text-[#008244]" />
              <span className="font-bold text-slate-900">
                {fileName ? `Selected: ${fileName}` : 'Choose a JSON file or drag here'}
              </span>
              <span className="text-[11px] text-slate-500">
                Supports .json files containing kpis, funnel, monthlyRevenue, topCustomers, and opportunities
              </span>
            </label>
          </div>

          {/* Or Paste Raw JSON */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">
                Or Paste JSON String Directly:
              </label>
              <button
                type="button"
                onClick={handleLoadSample}
                className="text-[11px] text-[#008244] font-semibold hover:underline flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                Fill with current dataset template
              </button>
            </div>

            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder="Paste complete JSON content here..."
              rows={10}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-mono text-xs text-slate-800 focus:outline-none focus:border-[#008244] focus:ring-1 focus:ring-[#008244] transition-colors resize-y"
            />
          </div>

          {/* Feedback messages */}
          {errorMessage && (
            <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-2 bg-[#EBF8F2] border border-[#A3E3C4] text-[#008244] p-3 rounded-xl text-xs font-semibold">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Schema hints */}
          <div className="bg-[#EBF8F2] p-3.5 rounded-xl border border-[#A3E3C4] flex items-start gap-2.5 text-[11px] text-emerald-950">
            <Info className="w-4 h-4 text-[#008244] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-900 font-bold">Required Schema: </strong>
              The JSON should conform to the ITA CRM standard format with 
              <code className="text-[#008244] font-bold ml-1">kpis</code>, 
              <code className="text-[#008244] font-bold ml-1">funnel</code>, 
              <code className="text-[#008244] font-bold ml-1">monthlyRevenue</code>, 
              <code className="text-[#008244] font-bold ml-1">revenueByStream</code>, 
              <code className="text-[#008244] font-bold ml-1">revenueBySector</code>, 
              <code className="text-[#008244] font-bold ml-1">topCustomers</code>, and 
              <code className="text-[#008244] font-bold ml-1">allOpportunities</code>.
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onResetDefault();
              setJsonText('');
              setFileName(null);
              setSuccessMessage('Reset back to official ITA default data.');
              setTimeout(() => {
                onClose();
              }, 1000);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-amber-800 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors border border-amber-200 font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset to Default</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-[#008244] hover:bg-[#006836] rounded-lg shadow-xs transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Apply & Render Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
