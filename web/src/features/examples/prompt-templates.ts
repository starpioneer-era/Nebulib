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

export const exampleTabs = ['poster', 'music', 'fiction', 'prompts'] as const
export const templateIds = ['launch', 'meeting', 'review', 'video'] as const
export type TemplateId = (typeof templateIds)[number]

export function usePromptTemplates(): Record<
  TemplateId,
  { title: string; prompt: string }
> {
  const { t } = useTranslation()
  return {
    launch: {
      title: t('Product copy'),
      prompt: t(
        'Write three headlines for [product] aimed at [audience]. Focus on [benefit]. Add a one-sentence description and a call to action for each.'
      ),
    },
    meeting: {
      title: t('Meeting notes'),
      prompt: t(
        'Summarize [meeting transcript]. List decisions, open questions and next steps. For each task, include the owner and deadline only if stated.'
      ),
    },
    review: {
      title: t('Code review'),
      prompt: t(
        'Review [code] for bugs and edge cases. For each issue, show a failing input, a minimal fix and a test that verifies it.'
      ),
    },
    video: {
      title: t('Video script'),
      prompt: t(
        'Write a 30-second video script about [topic] for [audience]. Break it into shots with timing, visuals and voiceover. End with [call to action].'
      ),
    },
  }
}
