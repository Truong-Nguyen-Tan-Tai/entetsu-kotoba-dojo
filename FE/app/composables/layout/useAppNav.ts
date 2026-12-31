import type { IconName } from './useAppIcon'

interface NavLink { to: string, label: string, icon: IconName, match: RegExp }

/** The main menu. "Chữ cái" stays highlighted on the hiragana and katakana screens too. */
export function useAppNav() {
  const route = useRoute()
  const links: NavLink[] = [
    { to: '/', label: 'Trang chủ', icon: 'home', match: /^\/$/ },
    { to: '/ja/kana', label: 'Chữ cái', icon: 'kana', match: /^\/ja\/(kana|hiragana|katakana)/ },
    { to: '/ja/vocab', label: 'Từ vựng', icon: 'vocab', match: /^\/ja\/vocab/ },
    { to: '/ja/counting', label: 'Số đếm', icon: 'counting', match: /^\/ja\/counting/ },
    { to: '/settings', label: 'Cài đặt', icon: 'settings', match: /^\/settings/ },
  ]
  const isOn = (l: NavLink) => l.match.test(route.path)
  return { links, isOn }
}
