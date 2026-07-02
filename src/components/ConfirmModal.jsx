import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Ya, Lanjutkan', cancelText = 'Batal', isDanger = false }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
          />

          {}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 10 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative w-full max-w-sm rounded-3xl border border-borderLight bg-white p-6 shadow-2xl text-center z-10"
          >
            <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${isDanger ? 'bg-red-50 text-danger' : 'bg-blue-50 text-primary'}`}>
              <AlertCircle className="h-7 w-7" />
            </div>
            <h3 className="mb-2 text-xl font-black text-secondary">{title}</h3>
            <p className="mb-6 text-sm font-medium leading-relaxed text-slate-500">{message}</p>
            
            <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                onClick={onClose}
                className="w-full sm:w-auto flex-1 rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-200"
              >
                {cancelText}
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={`w-full sm:w-auto flex-1 rounded-xl px-4 py-3 text-sm font-bold text-white transition shadow-md ${isDanger ? 'bg-danger hover:bg-red-600 shadow-red-500/20' : 'bg-primary hover:bg-blue-700 shadow-blue-500/20'}`}
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
