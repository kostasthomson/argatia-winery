/** Line icons for the admin panel (24×24, inherit colour). */
const PATHS = {
  home: "M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-6h4v6",
  news: "M5 4h11v16H7a2 2 0 0 1-2-2V4ZM16 9h3v9a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3",
  wine: "M8 3h8l.5 6a4.5 4.5 0 0 1-9 0L8 3ZM12 13.5V21M8.5 21h7M7.6 8.5h8.8",
  vineyard: "M3 19c4-3 14-3 18 0M12 17V8M12 8c0-3 2-4.5 5-4.5C17 6.500 15 8 12 8ZM12 12c0-2.500-1.800-4-4.500-4 0 2.700 1.700 4 4.500 4Z",
  visit: "M5 6h14v14H5V6ZM5 10h14M9 3.500V7M15 3.500V7M9.500 15l1.800 1.800L15 13",
  team: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM3 20c0-3.300 2.700-6 6-6s6 2.700 6 6M16 4.500a3.500 3.500 0 0 1 0 6.200M17.500 14.300c2.100.8 3.500 2.900 3.500 5.700",
  photo: "M4 5h16v14H4V5ZM4 16l5-5 4 4 2-2 5 4M15.500 9.500h.01",
  external: "M14 4h6v6M20 4l-9 9M18 14v5H5V6h5",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  back: "M14 6l-6 6 6 6",
  up: "M6 14l6-6 6 6",
  down: "M6 10l6 6 6-6",
  trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5",
  plus: "M12 5v14M5 12h14",
  star: "M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9 12 4Z",
  out: "M14 5h5v14h-5M10 8l-4 4 4 4M6 12h9",
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 20, fill = false }: { name: IconName; size?: number; fill?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="flex-none"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
