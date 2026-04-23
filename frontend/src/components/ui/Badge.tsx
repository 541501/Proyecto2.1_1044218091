import React from 'react';
import classNames from 'classnames';

interface BadgeProps {
  variant: 'success' | 'danger' | 'school';
  color?: string; // Only for 'school' variant
  children: React.ReactNode;
}

const Badge: React.FC<BadgeProps> = ({ variant, color, children }) => {
  const classes = classNames(
    'inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium',
    {
      'bg-[rgba(34,197,94,0.15)] text-[#22c55e]': variant === 'success',
      'bg-[rgba(239,68,68,0.15)] text-[#ef4444]': variant === 'danger',
      'bg-[rgba(0,0,0,0.15)]': variant === 'school',
    }
  );

  const dotStyle = {
    backgroundColor: variant === 'school' && color ? color : 'currentColor',
  };

  return (
    <span className={classes}>
      <span className="w-2 h-2 rounded-full" style={dotStyle}></span>
      {children}
    </span>
  );
};

export default Badge;