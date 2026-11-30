"use client";

import { FileCheck2, Printer, ShieldCheck, X } from "lucide-react";
import type { EightDReportResponse } from "./types";

interface EightDPdfDrawerProps {
  open: boolean;
  onClose: () => void;
  report: EightDReportResponse | null;
}

export function EightDPdfDrawer({
  open,
  onClose,
  report,
}: EightDPdfDrawerProps) {
  if (!open || !report) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/40 backdrop-blur-sm print:bg-white print:static"
      role="dialog"
      aria-modal="true"
      aria-label="IATF 16949 8D Audit Dossier"
    >
      {/* Backdrop click to close */}
      <div className="flex-1 print:hidden" onClick={onClose} />

      {/* Slide-over A4 Drawer */}
      <div className="w-full max-w-[820px] h-full bg-[#F4F6FA] shadow-2xl flex flex-col overflow-hidden print:max-w-none print:shadow-none print:bg-white">
        {/* Drawer Toolbar (hidden on print) */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[12px] bg-[#D1FAE5] text-[#065F46] flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-[#0F172A]">
                IATF 16949:2016 8D Audit Dossier
              </h2>
              <p className="font-mono text-[14px] text-[#475569]">
                Incident {report.incident_id} • Provider: {report.llm_provider}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white text-[15px] font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save A4 PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close 8D Drawer"
              className="w-10 h-10 rounded-full bg-[#EFF3FF] hover:bg-[#DFE9FC] text-[#0F172A] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-6 lg:p-8 print:p-0 print:overflow-visible">
          <article className="bg-white rounded-[24px] border border-slate-200/80 shadow-sm p-8 lg:p-10 max-w-[760px] mx-auto print:border-0 print:shadow-none print:rounded-none">
            {/* A4 Document Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b-2 border-[#0F172A]">
              <div>
                <div className="font-mono text-[14px] font-bold text-[#065F46] uppercase tracking-wider">
                  {report.standard}
                </div>
                <h1 className="text-[26px] font-bold text-[#0F172A] mt-1">
                  8D Corrective Action &amp; Containment Report
                </h1>
                <p className="text-[17px] text-[#475569] mt-1">
                  Pithampur Precision Unit-02 • Target Asset:{" "}
                  <strong className="font-mono text-[#0F172A]">
                    {report.machine_id}
                  </strong>
                </p>
              </div>

              <div className="bg-[#EFF3FF] rounded-[16px] p-3.5 font-mono text-[14px] text-right">
                <div className="font-bold text-[#0F172A]">
                  ID: {report.incident_id}
                </div>
                <div className="text-[#475569] mt-0.5">
                  {new Date(report.generated_at).toLocaleString()}
                </div>
              </div>
            </div>

            {/* OEM Impact Banner */}
            <div className="my-6 bg-[#D1FAE5]/60 border border-[#10B981]/30 rounded-[18px] p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-[#065F46] shrink-0" />
                <div>
                  <div className="font-mono text-[14px] font-bold text-[#065F46] uppercase">
                    OEM SLA Impact Prevented
                  </div>
                  <div className="text-[17px] font-semibold text-[#0F172A]">
                    {report.oem_impact_prevented}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[14px] font-bold bg-white text-[#065F46] px-3 py-1 rounded-full shrink-0">
                SHA-256 Verified
              </span>
            </div>

            {/* D1 - D8 Sections */}
            <div className="flex flex-col gap-5">
              {report.sections.map((sec) => (
                <section
                  key={sec.code}
                  className="bg-[#F8F9FF] rounded-[18px] p-5 border border-slate-200/70 break-inside-avoid"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[14px] font-bold bg-[#0F172A] text-white px-2.5 py-0.5 rounded-md">
                        {sec.code}
                      </span>
                      <h3 className="text-[18px] font-bold text-[#0F172A]">
                        {sec.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-[17px] leading-[1.6] text-[#475569]">
                    {sec.content}
                  </p>

                  {sec.evidence_tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {sec.evidence_tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[14px] bg-white border border-slate-200 text-[#475569] px-2.5 py-0.5 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
