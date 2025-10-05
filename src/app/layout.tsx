import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { UserProvider } from '@/contexts/UserContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'HMS Pro - Veterinary Management System',
  description: 'Professional veterinary hospital management system for modern veterinary practices',
  keywords: ['veterinary', 'hospital', 'management', 'pets', 'healthcare'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <UserProvider>
          <div id="root">
            {children}
          </div>
        </UserProvider>
      </body>
    </html>
  )
}