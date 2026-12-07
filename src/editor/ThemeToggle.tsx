import {
  Moon,
  Sun,
} from 'lucide-react'

import {
  Button,
} from '@/components/ui/button'

export default function ThemeToggle() {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative size-8"
      onClick={() => {
        window.darkmode.real = !window.darkmode.real
        window.darkmode.apply()
      }}
      aria-label="切换浅色 / 深色界面"
      title="切换浅色 / 深色界面"
    >
      <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </Button>
  )
}
