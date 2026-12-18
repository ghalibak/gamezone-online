"use client";
export default function Print() {
  return <button className="btn print:hidden" onClick={() => window.print()}>Print receipt</button>;
}
