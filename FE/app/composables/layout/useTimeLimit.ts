/** The per-question time limit chosen in the settings, in seconds (0 = none). */
export function useTimeLimit() {
  const { data } = useProgress()
  const options = [0, 3, 5, 10, 15, 20].map(s => ({ value: s, label: s ? `${s} giây` : 'Không giới hạn' }))
  const seconds = computed({
    get: () => data.tlim || 0,
    set: v => { data.tlim = v },
  })
  return { options, seconds }
}
