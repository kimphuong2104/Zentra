export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

export const accentBtn =
  "bg-accent text-on-accent hover:bg-accent-container hover:text-on-accent-container transition-colors duration-state-change cursor-pointer";
export const primaryBtn =
  "bg-primary text-on-primary hover:bg-secondary transition-colors duration-state-change cursor-pointer";
