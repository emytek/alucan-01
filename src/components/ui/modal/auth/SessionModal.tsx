import React from 'react';

interface SessionTimeoutModalProps {
  message: string;
  isOpen: boolean;
  onClose: () => void;
}

const SessionTimeoutModal: React.FC<SessionTimeoutModalProps> = ({ message, isOpen, onClose }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-[1000] p-4">
      <div
        className="
          bg-white p-8 rounded-xl shadow-2xl text-center max-w-md w-full
          transform scale-95 opacity-0 /* Keep initial transform/opacity for animation start */
          custom-fade-in-scale /* Apply your custom CSS class here */
          transition-all duration-300 ease-out /* Keep Tailwind transitions for other properties */
          sm:p-10
        "
      >
        <h2 className="text-3xl font-extrabold text-red-600 mb-4 sm:text-4xl">
          Session Alert!
        </h2>
        <p className="text-lg text-gray-800 mb-6 leading-relaxed sm:text-xl">
          {message}
        </p>
        <button
          className="
            bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg
            hover:bg-blue-700 transition-colors duration-200 ease-in-out
            focus:outline-none focus:ring-4 focus:ring-blue-300 focus:ring-opacity-75
            text-lg sm:py-4 sm:px-10
          "
          onClick={onClose}
        >
          Login Again
        </button>
      </div>
    </div>
  );
};

export default SessionTimeoutModal;