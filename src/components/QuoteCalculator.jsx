import React, { useState, useEffect } from 'react';
import emailjs from 'emailjs-com';
import { useClickIds } from '../hooks/useClickIds';
import { validateForm } from '../utils/validators';
import { formatCurrency, formatNumber } from '../utils/formatters';
import { AGE_OPTIONS, DEBT_TYPES, PLACEMENT_FORM_URLS, EMAILJS_CONFIG } from '../utils/constants';
import { sendClientEmail, sendAdminEmail } from '../services/emailService';
import { submitToBackend } from '../services/googleSheetsService';
import Modal from './Modal';
import QuoteResult from './QuoteResult';
import ContactForm from './ContactForm';

const QuoteCalculator = () => {
  const clickIds = useClickIds();

  const [formData, setFormData] = useState({
    amount: 250000,
    accounts: 1,
    age: '25',
    debtType: 'Business to Business (B2B)',
    name: '',
    company: '',
    email: '',
    phone: '',
    gclid: '',
    msclkid: ''
  });

  const [errors, setErrors] = useState({});
  const [quoteData, setQuoteData] = useState(null);
  const [showQuote, setShowQuote] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Initialize EmailJS
  useEffect(() => {
    emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
  }, []);

  // Update click IDs in formData
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      gclid: clickIds.gclid,
      msclkid: clickIds.msclkid
    }));
  }, [clickIds]);

  const calculateQuote = (amount, age) => {
    const feePercent = parseFloat(age);
    const estimatedFee = (amount * feePercent) / 100;
    const netRecovery = amount - estimatedFee;

    return {
      feePercent,
      estimatedFee,
      netRecovery
    };
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

    // Reset quote display when inputs change
    if (showQuote) {
      setShowQuote(false);
      setQuoteData(null);
    }
  };

  const showModalMessage = (message) => {
    setModalMessage(message);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    const validation = validateForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // Check debt type restrictions
    if (formData.debtType === "Judgment" || formData.debtType === "Landlord/Tenant") {
      showModalMessage("⚠️ Thank you for considering Nexum Group. At this time, we are not accepting new clients within the Judgment or Landlord/Tenant categories.");
      return;
    }

    // Check minimum amount
    if (formData.amount < 1000) {
      showModalMessage("⚠️ Thank you for your interest in Nexum Group. At this time, we are not accepting new clients with total placements under $1,000. Please check back with us once your outstanding balances exceed this threshold.");
      return;
    }

    setIsLoading(true);
    setShowSuccess(false);
    setShowError(false);

    try {
      // Calculate quote
      const calculatedQuote = calculateQuote(formData.amount, formData.age);
      setQuoteData(calculatedQuote);
      setShowQuote(true);

      const ageText = AGE_OPTIONS[formData.age];

      // Execute all three flows in parallel
      const [backendResult, clientEmailResult, adminEmailResult] = await Promise.allSettled([
        submitToBackend(formData, calculatedQuote),
        sendClientEmail(formData, calculatedQuote, ageText),
        sendAdminEmail(formData, calculatedQuote, ageText)
      ]);

      const backendSuccess = backendResult.status === 'fulfilled' && backendResult.value;
      const clientEmailSuccess = clientEmailResult.status === 'fulfilled' && clientEmailResult.value;
      const adminEmailSuccess = adminEmailResult.status === 'fulfilled' && adminEmailResult.value;

      // Prepare data for parent (if embedded)
      const quoteDataForParent = {
        quote_amount: formData.amount,
        quote_fee_percent: calculatedQuote.feePercent,
        quote_estimated_fee: calculatedQuote.estimatedFee,
        quote_net_recovery: calculatedQuote.netRecovery,
        quote_accounts: formData.accounts,
        quote_age: ageText,
        quote_debt_type: formData.debtType,
        gclid: formData.gclid,
        msclkid: formData.msclkid,
        customer_name: formData.name,
        customer_company: formData.company,
        customer_email: formData.email
      };

      // Handle results
      if (backendSuccess && clientEmailSuccess && adminEmailSuccess) {
        setShowSuccess(true);
        showModalMessage("✅ We've sent your instant quote! If it's not in your inbox within few minutes, please check your spam folder we don't want you to miss it.");

        // Push to dataLayer
        if (window.dataLayer) {
          window.dataLayer.push({
            event: 'quote_submitted',
            ...quoteDataForParent
          });
        }

        // Send to parent if in iframe
        if (window.parent !== window) {
          window.parent.postMessage({
            type: 'quote_submitted',
            data: quoteDataForParent
          }, '*');
        }
      } else {
        setShowError(true);
        showModalMessage("❌ We encountered technical issues. Please try again or contact us directly.");
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setShowError(true);
      showModalMessage("❌ An error occurred. Please try again or contact us directly.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl w-full mx-auto px-4 py-8">
      {/* Christmas header */}
      <div className="text-center mb-10 relative overflow-hidden rounded-xl">
        <div className="absolute top-0 left-0 right-0 bottom-0 bg-linear-to-r from-red-500/20 to-green-500/20 -z-10"></div>
        <div className="absolute top-20px right-5 text-4xl transform rotate-15 drop-shadow-lg z-10">
          🎅
        </div>
        <h1 className="text-4xl font-bold text-white mb-4 pt-4">
          Instant Quote Calculator
        </h1>
        <p className="text-slate-300 text-lg max-w-2xl mx-auto pb-4">
          Get an instant estimate for your debt collection needs with our transparent pricing
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Side: Calculator Form */}
        <div className="glass-card rounded-2xl p-6 fade-in">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Amount */}
            <div>
              <label className="block text-white font-semibold mb-3 text-lg">
                <i className="fas fa-dollar-sign mr-2 text-amber-400"></i>
                Amount to be Placed
              </label>
              <input
                type="number"
                id="amount"
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                className="input-field"
                min="0"
              />
              {errors.amount && (
                <p className="text-red-400 text-sm mt-2">
                  <i className="fas fa-exclamation-circle mr-1"></i>
                  {errors.amount}
                </p>
              )}
            </div>

            {/* Number of Accounts */}
            <div>
              <label className="block text-white font-semibold mb-3 text-lg">
                <i className="fas fa-hashtag mr-2 text-amber-400"></i>
                Total Number of Accounts
              </label>
              <input
                type="number"
                id="accounts"
                value={formData.accounts}
                onChange={(e) => handleInputChange('accounts', parseInt(e.target.value) || 1)}
                className="input-field"
                min="1"
              />
            </div>

            {/* Average Age of Debt */}
            <div>
              <label className="block text-white font-semibold mb-3 text-lg">
                <i className="fas fa-clock mr-2 text-amber-400"></i>
                Average Age of Debt
              </label>
              <select
                id="age"
                value={formData.age}
                onChange={(e) => handleInputChange('age', e.target.value)}
                className="input-field"
              >
                {Object.entries(AGE_OPTIONS).map(([value, label]) => (
                  <option key={value} value={value} className="bg-gray-800">{label}</option>
                ))}
              </select>
            </div>

            {/* Type of Debt */}
            <div>
              <label className="block text-white font-semibold mb-3 text-lg">
                <i className="fas fa-chart-bar mr-2 text-amber-400"></i>
                Type of Debt
              </label>
              <select
                id="debtType"
                value={formData.debtType}
                onChange={(e) => handleInputChange('debtType', e.target.value)}
                className="input-field"
              >
                {DEBT_TYPES.map(type => (
                  <option key={type} value={type} className="bg-gray-800">{type}</option>
                ))}
              </select>
            </div>

            {/* Contact Information */}
            <ContactForm
              formData={formData}
              errors={errors}
              onChange={handleInputChange}
            />

            {/* Hidden fields for click IDs */}
            <input type="hidden" name="gclid" value={formData.gclid} />
            <input type="hidden" name="msclkid" value={formData.msclkid} />

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-4 px-4 rounded-xl transition-all duration-200 focus:outline-none disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Processing...
                </>
              ) : (
                <>
                  <i className="fas fa-calculator mr-2"></i>
                  Get My Quote
                </>
              )}
            </button>

            {/* Success/Error Messages */}
            {showSuccess && (
              <div className="success-card rounded-xl p-4 fade-in">
                <p className="text-green-300 font-medium">
                  <i className="fas fa-check-circle mr-2"></i>
                  Quote calculated and email sent successfully!
                </p>
              </div>
            )}

            {showError && (
              <div className="error-card rounded-xl p-4 fade-in">
                <p className="text-red-300 font-medium">
                  <i className="fas fa-exclamation-triangle mr-2"></i>
                  Error sending email. Please try again.
                </p>
              </div>
            )}
          </form>
        </div>

        {/* Right Side: Quote Result */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 text-center">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">
                Your Instant Quote
              </h2>
              <p className="text-slate-300" id="quoteStatus">
                {showQuote ? 'Based on your inputs' : 'Fill out the form to get your quote'}
              </p>
            </div>

            <QuoteResult quoteData={quoteData} isVisible={showQuote} />

            <div className="text-sm text-slate-400 mt-4">
              Final pricing may vary after account review and detailed analysis
            </div>
          </div>

          {/* Additional Info Card */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-semibold text-white mb-4 text-lg">
              <i className="fas fa-lightbulb mr-2 text-amber-400"></i>
              How it works
            </h3>
            <ul className="text-slate-300 space-y-3">
              <li className="flex items-start">
                <span className="text-amber-400 mr-2 mt-1">•</span>
                Older debts typically have higher collection fees
              </li>
              <li className="flex items-start">
                <span className="text-amber-400 mr-2 mt-1">•</span>
                Industry type affects success rates and pricing
              </li>
              <li className="flex items-start">
                <span className="text-amber-400 mr-2 mt-1">•</span>
                Contact us for customized quotes for complex cases
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal
        message={modalMessage}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
};

export default QuoteCalculator;