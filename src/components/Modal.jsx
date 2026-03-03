import React, { useEffect } from 'react';

const Modal = ({ message, isOpen, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(onClose, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-white/10 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="modal-content bg-white/10 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-2xl max-w-md w-full mx-auto text-center fade-in">
        <p className="text-black font-medium mb-4">{message}</p>
        <button
          onClick={onClose}
          className="btn-primary px-6 py-3 rounded-xl font-semibold"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default Modal;