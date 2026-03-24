import { type ReactNode } from "react";

export function OrganizerPrimaryButton({
  onClick,
  children,
  className = "",
  fullWidth = true,
}: Readonly<{
  onClick: () => void;
  children: ReactNode;
  className?: string;
  fullWidth?: boolean;
}>) {
  const widthClass = fullWidth ? "w-full" : "";

  return (
    <button
      onClick={onClick}
      className={`${widthClass} rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white transition-all hover:shadow-lg ${className}`.trim()}
    >
      {children}
    </button>
  );
}
