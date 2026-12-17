import { cn } from '@/lib/utils';

type IconProps = { className?: string };

function Icon({ className, d }: IconProps & { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn('size-5', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}

export const HomeIcon = (p: IconProps) => <Icon {...p} d="M4 11l8-7 8 7v8a2 2 0 0 1-2 2h-4v-6H10v6H6a2 2 0 0 1-2-2z" />;
export const CalendarIcon = (p: IconProps) => <Icon {...p} d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />;
export const RequestsIcon = (p: IconProps) => <Icon {...p} d="M9 4h6v3H9zM7 5H5v16h14V5h-2M9 11h6M9 15h4" />;
export const AssistantIcon = (p: IconProps) => (
  <Icon {...p} d="M11 4l1.7 4.3L17 10l-4.3 1.7L11 16l-1.7-4.3L5 10l4.3-1.7zM17.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1L14.5 18l2.1-.9z" />
);
export const ProfileIcon = (p: IconProps) => <Icon {...p} d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 3.6-6 8-6s8 2 8 6" />;
export const TeamIcon = (p: IconProps) => (
  <Icon
    {...p}
    d="M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.3 2.7-5 6.5-5s6.5 1.7 6.5 5M16 5.6a3 3 0 0 1 0 5.8M17.6 15.2c2.1.5 3.4 1.9 3.4 4.3"
  />
);
export const BellIcon = (p: IconProps) => (
  <Icon {...p} d="M6.5 9.5a5.5 5.5 0 1 1 11 0c0 4.5 1.8 5.5 1.8 5.5H4.7s1.8-1 1.8-5.5zM10 19.5a2 2 0 0 0 4 0" />
);
export const MegaphoneIcon = (p: IconProps) => (
 <Icon
  {...p}
  d="M4 10v4a2 2 0 0 0 2 2h2l9 4V4L8 8H6a2 2 0 0 0-2 2zM8 16v3a1.5 1.5 0 0 0 3 0v-1.7"
 />
);
export const SearchIcon = (p: IconProps) => <Icon {...p} d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" />;
export const WarningIcon = (p: IconProps) => <Icon {...p} d="M12 4l9 16H3zM12 10v4M12 16.5v.6" />;
export const PinIcon = (p: IconProps) => (
  <Icon {...p} d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 8a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
);
export const ChevronLeftIcon = (p: IconProps) => <Icon {...p} d="M14.5 6 9 12l5.5 6" />;
export const ChevronRightIcon = (p: IconProps) => <Icon {...p} d="M9 6l6 6-6 6" />;
export const ChevronDownIcon = (p: IconProps) => <Icon {...p} d="M6 9l6 6 6-6" />;
export const ChevronUpIcon = (p: IconProps) => <Icon {...p} d="M6 15l6-6 6 6" />;
export const CheckIcon = (p: IconProps) => <Icon {...p} d="M5 13l4 4L19 7" />;
export const CloseIcon = (p: IconProps) => <Icon {...p} d="M6.5 6.5l11 11M17.5 6.5l-11 11" />;
export const PaperclipIcon = (p: IconProps) => (
  <Icon
    {...p}
    d="M19.5 11.6l-7.4 7.4a4.4 4.4 0 0 1-6.2-6.2l8-8a3 3 0 0 1 4.2 4.2l-7.9 7.9a1.55 1.55 0 0 1-2.2-2.2l7.2-7.2"
  />
);
export const PlusIcon = (p: IconProps) => <Icon {...p} d="M12 5.5v13M5.5 12h13" />;
export const DownloadIcon = (p: IconProps) => (
  <Icon {...p} d="M12 4v10M8 10.5l4 4 4-4M5 19h14" />
);
export const SignOutIcon = (p: IconProps) => (
  <Icon {...p} d="M13 5H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h6M12 12h8m-3.5-3.5L20 12l-3.5 3.5" />
);
export const SendIcon = (p: IconProps) => (
  <Icon {...p} d="M20 4L10.5 13.5M20 4l-6 16-3.5-6.5L4 10z" />
);
export const BoxIcon = (p: IconProps) => (
  <Icon {...p} d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />
);
export const ClockIcon = (p: IconProps) => (
  <Icon {...p} d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8.5v4h3.5" />
);
