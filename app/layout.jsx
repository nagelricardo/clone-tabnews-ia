import './globals.css'

export const metadata = {
  title: 'TabNews em Construção',
  description: 'Acompanhe a reconstrução do TabNews.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
