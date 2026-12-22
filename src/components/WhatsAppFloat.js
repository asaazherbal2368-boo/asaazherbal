import Icon from "./Icon";

export default function WhatsAppFloat({ number, label }) {
  if (!number) return null;
  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="fixed bottom-5 end-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition-colors hover:bg-[#1fb959] print:hidden"
    >
      <Icon name="whatsapp" className="h-7 w-7" />
    </a>
  );
}
