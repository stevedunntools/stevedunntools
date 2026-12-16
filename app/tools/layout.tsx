import LogoMark from "@/components/logo-mark";
import PrintStamp from "@/components/print-stamp";

export default function ToolLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-brand-bg min-h-full pb-16 lg:pb-0 print:pb-0">
      <div className="tool-report max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Print-only header: logo, then when and where the page was produced */}
        <div className="report-brand hidden print:flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-lg font-semibold tracking-tight text-brand-primary">
              Steve Dunn <span className="text-brand-accent font-bold">TOOLS</span>
            </span>
          </div>
          <PrintStamp />
        </div>

        {children}

        {/* Print-only footer, closing the report */}
        <p className="report-foot hidden print:block">Prepared with Steve Dunn Tools · stevedunntools.com</p>
      </div>
    </div>
  );
}
