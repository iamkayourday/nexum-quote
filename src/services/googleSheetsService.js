import { GOOGLE_SCRIPT_URL } from '../utils/constants';

export const submitToBackend = async (formData, quoteData) => {
  try {
    // Age options mapping (if you need to convert age value to text)
    const ageOptions = {
      '25': '30-90 days',
      '30': '91 days - 2 years',
      '40': '2-4 years',
      '50': '4-5 years'
    };

    // Use FormData instead of URLSearchParams
    const formDataToSend = new FormData();

    // Append all form data with proper field names (match your Google Sheet columns)
    formDataToSend.append("Name", formData.name || '');
    formDataToSend.append("Company", formData.company || '');
    formDataToSend.append("Email", formData.email || '');
    formDataToSend.append("Phone", formData.phone || '');
    formDataToSend.append("Amount", formData.amount?.toString() || '0');
    formDataToSend.append("Accounts", formData.accounts?.toString() || '1');
    formDataToSend.append("AgeOfDebt", ageOptions[formData.age] || formData.age || '');
    formDataToSend.append("DebtType", formData.debtType || '');
    
    // Add quote data
    formDataToSend.append("FeePercent", quoteData.feePercent?.toString() || '0');
    formDataToSend.append("EstimatedFee", quoteData.estimatedFee?.toString() || '0');
    formDataToSend.append("NetRecovery", quoteData.netRecovery?.toString() || '0');
    
    // Add tracking IDs (critical for your needs)
    formDataToSend.append("GCLID", formData.gclid || '');
    formDataToSend.append("MSCLKID", formData.msclkid || '');
    
    // Add metadata
    formDataToSend.append("Source", "Website Quote Calculator");
    formDataToSend.append("Status", "New Lead");
    formDataToSend.append("Timestamp", new Date().toISOString());

    // Log what we're sending (for debugging)
    console.log("📤 Sending to Google Sheets:", {
      Name: formData.name,
      Email: formData.email,
      GCLID: formData.gclid || 'EMPTY',
      MSCLKID: formData.msclkid || 'EMPTY',
      Amount: formData.amount
    });

    // Use no-cors mode for Google Apps Script
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      body: formDataToSend,
      mode: 'no-cors' // This is KEY for Google Apps Script
    });

    // With no-cors, we can't read the response
    // But the request should still go through
    console.log("✅ Request sent to Google Sheets (check your sheet for data)");
    
    // Since we can't read the response with no-cors, assume success
    // The data should appear in your sheet
    return true;

  } catch (error) {
    console.error("❌ Backend submission error:", error);
    return false;
  }
};