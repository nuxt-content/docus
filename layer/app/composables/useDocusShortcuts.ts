import { useActiveElement } from '@vueuse/core'
import { useDocusColorMode } from './useDocusColorMode'

export function useDocusShortcuts() {
  const appConfig = useAppConfig()
  const { forced: forcedColorMode } = useDocusColorMode()
  const colorMode = useColorMode()
  const activeElement = useActiveElement({ deep: false })
  const toggleColorModeShortcut = computed(() => appConfig.docus?.shortcuts?.toggleColorMode ?? 'd')

  const shortcuts = computed(() => {
    const key = toggleColorModeShortcut.value
    // Nuxt UI prevents the key's default action before calling the handler.
    // Check the Studio host itself, even when focus is inside its shadow root.
    if (!key || forcedColorMode || activeElement.value?.localName === 'nuxt-studio') return {}

    return {
      [key]: {
        handler: () => {
          colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
        },
      },
    }
  })

  defineShortcuts(shortcuts)
}
