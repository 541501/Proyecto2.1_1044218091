import React from 'react';
import classNames from 'classnames';

interface CardProps {
  hoverable?: boolean;
  children: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ hoverable = false, children }) => {
  const classes = classNames(
    'bg-[#111111] border border-[#2a2a2a] rounded-lg p-4 transition-all duration-200',
    {
      'hover:border-[#3a3a3a] hover:shadow-[0_0_15px_rgba(0,212,255,0.08)]': hoverable,
    }
  );

  return <div className={classes}>{children}</div>;
};

export default Card;