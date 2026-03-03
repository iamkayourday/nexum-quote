import React from 'react';
import { formatCurrency } from '../utils/formatters';

const QuoteResult = ({ quoteData, isVisible }) => {
  if (!isVisible || !quoteData) {
    return (
      <div id="quotePlaceholder">
        <div className="py-12">
          <div className="text-6xl mb-4 text-slate-500">
            <i className="fas fa-chart-bar"></i>
          </div>
          <p className="text-slate-400 text-lg">
            Your quote will appear here after you click "Get My Quote"
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="mb-6">
        <div className="text-5xl font-bold text-amber-400 mb-2">
          {quoteData.feePercent}%
        </div>
        <p className="text-slate-300 font-medium">Collection Fee</p>
      </div>

      <div className="highlight-card rounded-xl p-6 mb-4">
        <div className="text-white font-semibold mb-2">
          Estimated Collection Fee
        </div>
        <div className="text-3xl font-bold text-amber-400">
          {formatCurrency(quoteData.estimatedFee)}
        </div>
      </div>

      <div className="success-card rounded-xl p-6 mb-4">
        <div className="text-green-300 font-semibold mb-2">
          Net Recovery (What You Keep)
        </div>
        <div className="text-3xl font-bold text-green-300">
          {formatCurrency(quoteData.netRecovery)}
        </div>
      </div>
    </div>
  );
};

export default QuoteResult;