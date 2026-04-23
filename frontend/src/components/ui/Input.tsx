import React from 'react';

interface InputProps {
  label?: string;
  error?: string;
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Input: React.FC<InputProps> = ({ label, error, type = 'text', placeholder, value, onChange }) => {
  return (
    <div className="flex flex-col gap-2">
      {label && <label className="text-white font-medium">{label}</label>}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="bg-[#1a1a1a] border border-[#2a2a2a] text-white placeholder-[#555] rounded px-4 py-2 focus:outline-none focus:border-[#00d4ff] focus:shadow-[0_0_0_3px_rgba(0,212,255,0.15)] transition-all duration-200"
      />
      {error && <span className="text-[#ef4444] text-sm">{error}</span>}
    </div>
  );
};

export default Input;