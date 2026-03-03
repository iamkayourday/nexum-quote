import emailjs from 'emailjs-com';
import { EMAILJS_CONFIG } from '../utils/constants';
import { formatNumber } from '../utils/formatters';

export const sendClientEmail = async (formData, quoteData, ageText) => {
  const templateParams = {
    first_name: formData.name,
    email: formData.email,
    company: formData.company,
    phone: formData.phone,
    contingency_fee_range: quoteData.feePercent + "%",
    amount_to_be_placed: formatNumber(formData.amount),
    number_of_accounts: formData.accounts.toString(),
    average_age_of_debt: ageText,
    estimated_fee: formatNumber(quoteData.estimatedFee),
    net_recovery: formatNumber(quoteData.netRecovery),
    to_email: formData.email,
    subject: `Your Instant Quote - ${quoteData.feePercent}% Collection Fee`,
    reply_to: formData.email
  };

  try {
    await emailjs.send(
      EMAILJS_CONFIG.SERVICE_ID,
      EMAILJS_CONFIG.CLIENT_TEMPLATE,
      templateParams,
      EMAILJS_CONFIG.PUBLIC_KEY
    );
    return true;
  } catch (error) {
    console.error("Client email error:", error);
    return false;
  }
};

export const sendAdminEmail = async (formData, quoteData, ageText) => {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const templateParams = {
    client_name: formData.name,
    client_email: formData.email,
    client_company: formData.company,
    client_phone: formData.phone,
    date: currentDate,
    amount_to_be_placed: formatNumber(formData.amount),
    number_of_accounts: formData.accounts.toString(),
    average_age_of_debt: ageText,
    debt_type: formData.debtType,
    contingency_fee: quoteData.feePercent + "%",
    estimated_fee: formatNumber(quoteData.estimatedFee),
    net_recovery: formatNumber(quoteData.netRecovery),
    to_email: "corporate@nexumgroupinc.com",
    subject: `New Quote Request - ${formData.name} from ${formData.company}`,
    reply_to: formData.email
  };

  try {
    await emailjs.send(
      EMAILJS_CONFIG.SERVICE_ID,
      EMAILJS_CONFIG.ADMIN_TEMPLATE,
      templateParams,
      EMAILJS_CONFIG.PUBLIC_KEY
    );
    return true;
  } catch (error) {
    console.error("Admin email error:", error);
    return false;
  }
};