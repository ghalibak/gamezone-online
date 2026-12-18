"use client";
export default function Print() {
  return <button className="btn w-full print:hidden sm:w-auto" onClick={() => window.print()}>Print / Save as PDF</button>;
}
