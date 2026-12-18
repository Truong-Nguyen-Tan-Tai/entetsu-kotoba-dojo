/** View logic of <BeltBadge>: which belt to draw and how to name it. */
export function useBeltBadge(props: { level: string, role?: string }) {
  const belt = computed(() => beltOf(props.level, props.role))
  return {
    belt,
    kind: computed(() => belt.value.kind),
    master: computed(() => belt.value.kind === 'master'),
    /** `Đai trắng (N5)`, or `Đai sư phụ` for the admin. */
    label: computed(() => (belt.value.kind === 'master' ? belt.value.name : `${belt.value.name} (${props.level})`)),
  }
}
