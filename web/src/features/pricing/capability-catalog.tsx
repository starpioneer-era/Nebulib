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
import { Link } from '@tanstack/react-router'
import { Code2, Image, AudioLines, Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import type { PricingModel } from './types'

const categories = ['text', 'images', 'audio', 'video'] as const
export type Category = (typeof categories)[number]
export function useCapabilityCatalog() {
  const { t } = useTranslation()
  return [
    {
      id: 'text' as const,
      label: t('Text & code'),
      title: t('Text conversations and code generation'),
      description: t(
        'Use models for questions, summaries, translation, and coding assistance.'
      ),
      icon: Code2,
    },
    {
      id: 'images' as const,
      label: t('Images'),
      title: t('Image generation and editing'),
      description: t(
        'Generate images from text descriptions or modify images with models that support editing.'
      ),
      icon: Image,
    },
    {
      id: 'audio' as const,
      label: t('Audio'),
      title: t('Speech recognition and synthesis'),
      description: t('Convert speech to text or generate speech from text.'),
      icon: AudioLines,
    },
    {
      id: 'video' as const,
      label: t('Video'),
      title: t('Video generation'),
      description: t(
        'Submit video generation tasks through the video models configured on this platform.'
      ),
      icon: Video,
    },
  ]
}
export function matchesCategory(model: PricingModel, category: Category) {
  const modality = category === 'images' ? 'image' : category
  if (
    model.output_modalities?.includes(modality) ||
    (category === 'audio' && model.input_modalities?.includes('audio'))
  )
    return true
  const endpoints: Record<Category, string[]> = {
    text: ['openai', 'openai-response', 'anthropic', 'gemini'],
    images: ['image-generation'],
    audio: [
      'audio',
      'audio-speech',
      'audio-transcription',
      'audio-translation',
    ],
    video: ['openai-video'],
  }
  return (
    !model.output_modalities?.length &&
    model.supported_endpoint_types?.some((endpoint) =>
      endpoints[category].includes(endpoint)
    )
  )
}
export function CapabilityStrip() {
  const items = useCapabilityCatalog()
  const { t } = useTranslation()
  return (
    <nav
      id='capabilities'
      aria-label={t('Model capabilities')}
      className='mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-3 px-5 py-5'
    >
      <strong className='text-sm'>{t('Model capabilities')}</strong>
      {items.map((item) => (
        <Link
          key={item.id}
          to='/pricing'
          search={{ category: item.id }}
          className='inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:underline'
        >
          <item.icon className='size-4 text-blue-600' aria-hidden='true' />
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
