import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generatePartnerId(companyName: string): string {
  const slug = companyName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 20)
  const rand = Math.random().toString(36).slice(2, 6)
  return `${slug}-${rand}`
}

export function generateWidgetId(): string {
  return `wgt_${Math.random().toString(36).slice(2, 10)}`
}
