import type { ReactNode } from "react";

export default function IconButton({
  label,
  onClick,
  children,
  disabled,
  className = "",
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button type="button" className={"icon-button " + className} onClick={onClick} disabled={disabled} title={label} aria-label={label}>
      {children}
    </button>
  );
}
