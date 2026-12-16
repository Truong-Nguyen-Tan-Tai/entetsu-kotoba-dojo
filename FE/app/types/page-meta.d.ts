declare module '#app' {
  interface PageMeta {
    /** Which section's stats the header shows: hiragana, katakana or vocabulary. */
    section?: 'hira' | 'kata' | 'vocab'
  }
}

export {}
