import SubmitButton from "@/components/SubmitButton";

export default function ConfirmButton({ message, children, className }) {
  return <SubmitButton className={className} confirmMessage={message}>{children}</SubmitButton>;
}
