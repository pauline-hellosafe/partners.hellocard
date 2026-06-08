import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'HelloCard Partners',
  description: 'Embed card insurance data into your product.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  )
}
