import './globals.css'

export const metadata = {
  title: 'Você deseja me fazer um pix?',
  description: 'Uma pergunta rápida sobre Pix.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
