import React from 'react';
import classNames from 'classnames';

interface ButtonProps {
  variant?: 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  onClick,
  children,
}) => {
  const classes = classNames(
    'rounded font-bold transition-all duration-200 flex items-center justify-center',
    {
      'bg-gradient-to-r from-[#00d4ff] to-[#0066ff] text-white hover:shadow-[0_0_25px_rgba(0,212,255,0.4)]': variant === 'primary',
      'bg-transparent border border-[#2a2a2a] hover:bg-[#1a1a1a]': variant === 'ghost',
      'bg-[rgba(239,68,68,0.15)] border border-[#ef4444] text-[#ef4444]': variant === 'danger',
      'opacity-50 cursor-not-allowed': disabled || loading,
      'px-4 py-2 text-sm': size === 'sm',
      'px-5 py-3 text-md': size === 'md',
      'px-6 py-4 text-lg': size === 'lg',
    }
  );

  return (
    <button
      className={classes}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? <span className="loader" /> : children}
    </button>
  );
};

export default Button;