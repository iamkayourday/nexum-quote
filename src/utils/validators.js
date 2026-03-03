export const validateEmail = (email) => {
  return /\S+@\S+\.\S+/.test(email);
};

export const validateForm = (formData) => {
  const errors = {};

  if (!formData.name?.trim()) errors.name = 'Name is required';
  if (!formData.company?.trim()) errors.company = 'Company is required';
  
  if (!formData.email?.trim()) {
    errors.email = 'Email is required';
  } else if (!validateEmail(formData.email)) {
    errors.email = 'Email is invalid';
  }
  
  if (!formData.phone?.trim()) errors.phone = 'Phone is required';
  
  if (!formData.amount || formData.amount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};