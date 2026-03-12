interface PanelProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export default function Panel({ title, children, className = '' }: PanelProps) {
  return (
    <div className={`border border-border rounded overflow-hidden ${className}`}>
      <div className="px-4 py-2.5 bg-accent text-white font-mono text-[10px] font-bold tracking-wider uppercase">
        {title}
      </div>
      <div className="bg-white p-3">{children}</div>
    </div>
  );
}
