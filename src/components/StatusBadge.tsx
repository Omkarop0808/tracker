import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn(
      "px-2.5 py-1 rounded-full text-xs font-medium border",
      status === 'Applied' && "bg-blue-50 text-blue-700 border-blue-200",
      status === 'Interview Scheduled' && "bg-yellow-50 text-yellow-700 border-yellow-200",
      status === 'Rejected' && "bg-red-50 text-red-700 border-red-200",
      status === 'Offer Received' && "bg-green-50 text-green-700 border-green-200"
    )}>
      {status}
    </span>
  );
}
