import { create } from 'zustand'

export interface NotificationPrefs {
  emailNotifications: boolean
  smsNotifications: boolean
  marketingEmails: boolean
}

export interface LanguageOption {
  code: string
  name: string
  nativeLabel: string
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', name: 'English', nativeLabel: 'English (EN)' },
  { code: 'pcm', name: 'Nigerian Pidgin', nativeLabel: 'Pidgin' },
  { code: 'yo', name: 'Yoruba', nativeLabel: 'Yorùbá' },
  { code: 'ig', name: 'Igbo', nativeLabel: 'Igbo' },
  { code: 'ha', name: 'Hausa', nativeLabel: 'Hausa' },
  { code: 'fr', name: 'French', nativeLabel: 'Français' },
]

interface PreferencesState extends NotificationPrefs {
  language: string
  setLanguage: (code: string) => void
  setPref: (key: keyof NotificationPrefs, value: boolean) => void
  setAll: (prefs: NotificationPrefs) => void
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  emailNotifications: true,
  smsNotifications: false,
  marketingEmails: true,
  language: 'en',

  setLanguage: (code) => {
    if (SUPPORTED_LANGUAGES.some((l) => l.code === code)) {
      set({ language: code })
    }
  },
  setPref: (key, value) => set({ [key]: value }),
  setAll: (prefs) => set(prefs),
}))
