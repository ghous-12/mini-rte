import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function IconBase(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="20"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="20"
      {...props}
    />
  );
}

export function BoldIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M7 5h6a4 4 0 0 1 0 8H7z" />
      <path d="M7 13h7a4 4 0 0 1 0 8H7z" />
      <path d="M7 5v16" />
    </IconBase>
  );
}

export function ItalicIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10 5h8" />
      <path d="M6 19h8" />
      <path d="M14 5 10 19" />
    </IconBase>
  );
}

export function UnderlineIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M7 5v6a5 5 0 0 0 10 0V5" />
      <path d="M5 21h14" />
    </IconBase>
  );
}

export function LinkIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L11 4.93" />
      <path d="M14 11a5 5 0 0 0-7.07 0L4.81 13.1a5 5 0 0 0 7.07 7.07L13 19.07" />
    </IconBase>
  );
}

export function BulletListIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9 6h11" />
      <path d="M9 12h11" />
      <path d="M9 18h11" />
      <path d="M4 6h.01" />
      <path d="M4 12h.01" />
      <path d="M4 18h.01" />
    </IconBase>
  );
}

export function NumberedListIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10 6h10" />
      <path d="M10 12h10" />
      <path d="M10 18h10" />
      <path d="M4 6h1v4" />
      <path d="M4 10h2" />
      <path d="M4 14h2l-2 4h2" />
    </IconBase>
  );
}
