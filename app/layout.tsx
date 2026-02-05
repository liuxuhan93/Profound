import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'URL Summarization Workspace',
  description: 'Generate summaries of webpages using AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark h-full">
      <body className="h-full bg-black">{children}</body>
    </html>
  )
}
