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
import { createFileRoute, redirect } from '@tanstack/react-router'
import z from 'zod'

import { Main } from '@/components/layout'
import { templateIds } from '@/features/examples/prompt-templates'
import { storyExampleIds } from '@/features/examples/story-drafts'
import { Playground } from '@/features/playground'
import { modelSelectionSchema } from '@/lib/model-selection'
import { isSidebarModuleEnabled } from '@/lib/nav-modules'

export const Route = createFileRoute('/_authenticated/playground/')({
  validateSearch: z.object({
    model: modelSelectionSchema,
    template: z.enum(templateIds).optional().catch(undefined),
    story: z.enum(storyExampleIds).optional().catch(undefined),
  }),
  beforeLoad: () => {
    if (!isSidebarModuleEnabled('chat', 'playground')) {
      throw redirect({ to: '/dashboard' })
    }
  },
  component: PlaygroundPage,
})

function PlaygroundPage() {
  const { model, story, template } = Route.useSearch()

  return (
    <Main className='p-0'>
      <Playground
        requestedModel={model}
        requestedStory={story}
        requestedTemplate={template}
      />
    </Main>
  )
}
