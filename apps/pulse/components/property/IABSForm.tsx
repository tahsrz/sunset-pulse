import React from 'react';
import disclosure from '@/config/brokerage-disclosure.json';

const contacts = [
  ['Sponsoring broker', disclosure.brokerage],
  ['Designated broker', disclosure.designatedBroker],
  ['Licensed supervisor', disclosure.supervisor],
  ['Sales agent', disclosure.agent],
] as const;

export default function IABSForm() {
  return (
    <section aria-labelledby="iabs-heading" className="mx-auto max-w-4xl space-y-6 rounded-xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xl sm:p-8">
      <div className="space-y-3">
        <h2 id="iabs-heading" className="text-2xl font-semibold !not-italic !normal-case">Information About Brokerage Services</h2>
        <p className="text-base leading-7 text-slate-700">Review the completed Texas Real Estate Commission disclosure for {disclosure.agent.name} at {disclosure.brokerage.name}.</p>
        <div className="flex flex-wrap gap-3">
          <a href={disclosure.pdfPath} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg bg-[#275e60] px-4 py-2 font-semibold text-white hover:bg-[#1b4749]">Open printable IABS PDF</a>
          <a href={disclosure.pdfPath} download className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100">Download IABS PDF</a>
        </div>
        <p className="text-sm text-slate-600">{disclosure.formId} · Effective January 1, 2026</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2" aria-label="License holder contact information">
        {contacts.map(([role, contact]) => (
          <section key={role} aria-label={role} className="min-w-0 space-y-1 rounded-lg border border-slate-200 p-4">
            <h3 className="text-base font-semibold !not-italic !normal-case">{role}</h3>
            <p className="font-semibold">{contact.name}</p>
            <p className="text-sm text-slate-600">License: {contact.license}</p>
            <p><a href={`mailto:${contact.email}`} className="break-all text-[#275e60] underline">{contact.email}</a></p>
            <p><a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className="text-[#275e60] underline">{contact.phone}</a></p>
          </section>
        ))}
      </div>

      <div className="hidden sm:block">
        <iframe title="Completed Information About Brokerage Services disclosure" src={disclosure.pdfPath} className="h-[1100px] w-full rounded-lg border border-slate-200" loading="lazy" />
      </div>
      <p className="text-sm leading-6 text-slate-600">The PDF contains the full disclosure. This notice is provided for information purposes and does not create an obligation to use the broker’s services.</p>
    </section>
  );
}
