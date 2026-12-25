/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { useAuthStore } from './auth-store'

export function useLibraryOwner() {
  return useAuthStore((state) => String(state.auth.user?.id ?? 'guest'))
}

type Library = { saved: string[]; recent: string[] }
type ModelLibrary = {
  users: Record<string, Library>
  change: (
    owner: string,
    action: 'save' | 'visit' | 'clear',
    name?: string
  ) => void
}

export const emptyLibrary: Library = { saved: [], recent: [] }
export const useModelLibrary = create<ModelLibrary>()(
  persist(
    (set) => ({
      users: {},
      change: (owner, action, name) =>
        set((state) => {
          const current = state.users[owner] ?? emptyLibrary
          const updated = { ...current }
          if (action === 'clear') updated.recent = []
          if (action === 'visit' && name) {
            updated.recent = [
              name,
              ...current.recent.filter((n) => n !== name),
            ].slice(0, 8)
          }
          if (action === 'save' && name) {
            updated.saved = current.saved.includes(name)
              ? current.saved.filter((n) => n !== name)
              : [name, ...current.saved]
          }
          return { users: { ...state.users, [owner]: updated } }
        }),
    }),
    {
      name: 'nebulib-model-library',
      partialize: (state) => ({ users: state.users }),
    }
  )
)
