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
import { useTranslation } from 'react-i18next'

export const storyExampleIds = ['return-ticket', 'low-water'] as const
export type StoryExampleId = (typeof storyExampleIds)[number]

export function useStoryDrafts(): Record<StoryExampleId, string> {
  const { t } = useTranslation()
  return {
    'return-ticket': t(
      'Set a homecoming story in a secondhand bookshop on a rainy evening. Use two voice messages and one object left by the door to show who is coming home. Write four short paragraphs.'
    ),
    'low-water': t(
      'Tell a seaside story through a child’s eyes. Swap the yellow spade for a lost camera. Let a detail in its last photo lead the child to its owner. Write four short paragraphs.'
    ),
  }
}
