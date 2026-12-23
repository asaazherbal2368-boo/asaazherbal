"use client";
import { useState } from "react";
import Icon from "./Icon";

/** Password field with a button to show or hide what was typed. */
export default function PasswordInput({ show = "Show password", hide = "Hide password", className = "", ...rest }) {
  const [seen, setSeen] = useState(false);
  return (
    <span className="relative block" dir="ltr">
      <input {...rest} type={seen ? "text" : "password"} className={`input !pr-12 ${className}`} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      <button
        type="button"
        aria-label={seen ? hide : show}
        title={seen ? hide : show}
        aria-pressed={seen}
        onClick={() => setSeen(!seen)}
        className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink/60 hover:text-leaf-700"
      >
        <Icon name={seen ? "eyeOff" : "eye"} className="h-5 w-5" />
      </button>
    </span>
  );
}
