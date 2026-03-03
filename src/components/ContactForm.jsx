import React from 'react';

const ContactForm = ({ formData, errors, onChange }) => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-white font-semibold mb-2">
            Name *
          </label>
          <input
            type="text"
            id="name"
            value={formData.name || ''}
            onChange={(e) => onChange('name', e.target.value)}
            className="input-field"
            placeholder="Your full name"
          />
          {errors.name && (
            <p className="text-red-400 text-sm mt-2">
              <i className="fas fa-exclamation-circle mr-1"></i>
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label className="block text-white font-semibold mb-2">
            Company *
          </label>
          <input
            type="text"
            id="company"
            value={formData.company || ''}
            onChange={(e) => onChange('company', e.target.value)}
            className="input-field"
            placeholder="Your company"
          />
          {errors.company && (
            <p className="text-red-400 text-sm mt-2">
              <i className="fas fa-exclamation-circle mr-1"></i>
              {errors.company}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-white font-semibold mb-2">
            Email *
          </label>
          <input
            type="email"
            id="email"
            value={formData.email || ''}
            onChange={(e) => onChange('email', e.target.value)}
            className="input-field"
            placeholder="your.email@example.com"
          />
          {errors.email && (
            <p className="text-red-400 text-sm mt-2">
              <i className="fas fa-exclamation-circle mr-1"></i>
              {errors.email}
            </p>
          )}
        </div>
        <div>
          <label className="block text-white font-semibold mb-2">
            Phone *
          </label>
          <input
            type="tel"
            id="phone"
            value={formData.phone || ''}
            onChange={(e) => onChange('phone', e.target.value)}
            className="input-field"
            placeholder="(555) 123-4567"
          />
          {errors.phone && (
            <p className="text-red-400 text-sm mt-2">
              <i className="fas fa-exclamation-circle mr-1"></i>
              {errors.phone}
            </p>
          )}
        </div>
      </div>
    </>
  );
};

export default ContactForm;