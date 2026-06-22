export const EventTags = ({ tags }: { tags: string[] }) => (
  <div className="flex flex-row gap-1.5 flex-wrap">
    {tags.map((tag, index) => (
      <span
        key={index}
        className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium text-zinc-400 bg-transparent border border-zinc-700/70 rounded-sm capitalize cursor-default select-none"
      >
        {tag}
      </span>
    ))}
  </div>
);