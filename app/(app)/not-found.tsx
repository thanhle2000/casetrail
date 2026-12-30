import Link from "next/link";

export default function NotFound() {
  return (
    <div className="m-auto max-w-sm p-6 text-center">
      <h1 className="text-[20px] font-semibold text-[#0f1d3a]">This case isn&apos;t here</h1>
      <p className="mt-2 text-neutral-600">It may have been deleted, or it belongs to another browser.</p>
      <Link href="/" className="mt-4 inline-block font-medium text-[#0b68cb] underline underline-offset-4">Back to all cases</Link>
    </div>
  );
}
