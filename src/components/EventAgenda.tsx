export const EventAgenda = ({ agendaItems }: { agendaItems: string[] }) => (
  <div className="flex flex-col gap-3">
    <h2 className="text-[17px] font-semibold text-white">Agenda</h2>
    <ul className="flex flex-col gap-[7px]">
      {agendaItems.map((item, index) => (
        <li
          key={index}
          className="flex items-start gap-2 text-[13px] leading-[1.6] text-zinc-400"
        >
          <span className="shrink-0 select-none text-zinc-500 mt-[1px]">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  </div>
);