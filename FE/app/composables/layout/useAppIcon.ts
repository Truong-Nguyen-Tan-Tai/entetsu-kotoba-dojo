export type IconName = 'home' | 'kana' | 'vocab' | 'counting' | 'settings' | 'back' | 'user' | 'logout' | 'down' | 'edit' | 'trash' | 'search' | 'close'

/** Line icons on a 24×24 grid, drawn with the current text colour. */
const PATHS: Record<IconName, string[]> = {
  home: ['M3 11l9-7 9 7', 'M5 10v10h5v-6h4v6h5V10'],
  kana: ['M4 4h16v16H4z', 'M4 12h16', 'M12 4v16'],
  vocab: ['M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z', 'M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z'],
  counting: ['M9 4L7 20', 'M17 4l-2 16', 'M4 9h16', 'M4 15h16'],
  settings: ['M4 6h9', 'M17 6h3', 'M4 12h3', 'M11 12h9', 'M4 18h11', 'M19 18h1', 'M17 6a2 2 0 1 1-4 0a2 2 0 1 1 4 0', 'M11 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0', 'M19 18a2 2 0 1 1-4 0a2 2 0 1 1 4 0'],
  back: ['M15 5l-7 7 7 7'],
  user: ['M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z', 'M4 20a8 8 0 0 1 16 0'],
  logout: ['M9 4H5v16h4', 'M14 8l4 4-4 4', 'M18 12H9'],
  down: ['M6 9l6 6 6-6'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v6', 'M14 11v6'],
  search: ['M11 18a7 7 0 1 0 0-14a7 7 0 0 0 0 14z', 'M16 16l5 5'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
}

export function useAppIcon(props: { name: IconName }) {
  return { paths: computed(() => PATHS[props.name]) }
}
