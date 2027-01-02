/** Khung cảnh báo của lớp chắn AI: nói rõ chỗ nào cần đọc lại, không chặn thao tác nào. */
export function Warning({ title, items, note }: { title: string; items: string[]; note?: string }) {
  return (
    <div role="status" className="my-3 rounded-lg border border-[#f0d9b0] bg-[#fff8ec] px-4 py-3 text-[13px] text-[#8a4b00]">
      <p className="font-semibold">{title}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-4 break-words">{items.map((x) => <li key={x}>{x}</li>)}</ul>
      {note && <p className="mt-1">{note}</p>}
    </div>
  );
}
