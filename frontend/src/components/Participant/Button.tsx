// Bouton avec deux variantes gradient et outline 
import { Loader2 } from 'lucide-react';

interface ButtonProps {
  label: string;
  onClick?: () => void;
  variant?: 'gradient' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  type?: 'button' | 'submit';
}

export default function Button({
  label,
  onClick,
  variant = 'gradient',
  disabled = false,
  loading = false,
  fullWidth = true,
  type = 'button',
}: ButtonProps) {
  const base = `${fullWidth ? 'w-full' : ''} py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]`;

  const styles = {
    gradient: {
      style: disabled || loading ? {} : { background: 'linear-gradient(to right, #00B8DB, #2B7FFF)' },
      className: `${base} text-white shadow-md hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed ${disabled || loading ? 'bg-gray-300' : ''}`,
    },
    outline: {
      style: {},
      className: `${base} border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 hover:border-blue-300 hover:text-blue-600`,
    },
  };

  const { style, className } = styles[variant];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={style}
      className={className}
    >
      {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Envoi en cours...</> : label}
    </button>
  );
}