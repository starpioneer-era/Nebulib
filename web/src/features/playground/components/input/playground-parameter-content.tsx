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
import { useId } from 'react'
import { useTranslation } from 'react-i18next'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

import {
  getParameterControlValueText,
  normalizeParameterNumberValue,
  PLAYGROUND_PARAMETER_CONTROLS,
  PLAYGROUND_PARAMETER_PANEL_SCROLL_CLASS,
  type PlaygroundParameterControl,
  type PlaygroundParameterKey,
} from '../../lib/parameters/playground-parameters'
import type { ParameterEnabled, PlaygroundConfig } from '../../types'

export type PlaygroundParameterPanelProps = {
  config: PlaygroundConfig
  disabled?: boolean
  onConfigChange: <K extends keyof PlaygroundConfig>(
    key: K,
    value: PlaygroundConfig[K]
  ) => void
  onParameterEnabledChange: (
    key: PlaygroundParameterKey,
    value: boolean
  ) => void
  parameterEnabled: ParameterEnabled
}

type PlaygroundParameterContentProps = PlaygroundParameterPanelProps & {
  compact?: boolean
}

const COMMON_CONTROLS = PLAYGROUND_PARAMETER_CONTROLS.filter(
  (control) => control.key === 'temperature' || control.key === 'max_tokens'
)
const ADVANCED_CONTROLS = PLAYGROUND_PARAMETER_CONTROLS.filter(
  (control) => control.key !== 'temperature' && control.key !== 'max_tokens'
)

function ParameterField(
  props: PlaygroundParameterPanelProps & { control: PlaygroundParameterControl }
) {
  const { t } = useTranslation()
  const controlId = useId()
  const labelId = `${controlId}-label`
  const enabled = props.parameterEnabled[props.control.key]
  const value = props.config[props.control.key]

  const updateValue = (nextValue: string | number) => {
    const normalized = normalizeParameterNumberValue(
      props.control.key,
      nextValue
    )
    if (props.control.key === 'seed') {
      props.onConfigChange('seed', normalized)
      return
    }
    props.onConfigChange(props.control.key, normalized ?? 0)
  }

  return (
    <div
      className={cn(
        'playground-parameter-field border-border/70 bg-background/60 grid min-w-0 gap-3 rounded-lg border p-3 transition-opacity',
        (!enabled || props.disabled) && 'opacity-55'
      )}
    >
      <div className='flex min-w-0 items-start justify-between gap-3'>
        <div className='min-w-0 space-y-1.5'>
          <div className='flex min-w-0 flex-wrap items-center gap-2'>
            <label
              className='min-w-0 text-sm leading-5 font-medium break-words'
              htmlFor={controlId}
              id={labelId}
            >
              {t(props.control.labelKey)}
            </label>
            <Badge
              className='h-5 max-w-full px-1.5 font-mono text-[11px]'
              variant='outline'
            >
              {t(getParameterControlValueText(props.control.key, value))}
            </Badge>
          </div>
          <p className='text-muted-foreground text-xs leading-relaxed break-words'>
            {t(props.control.descriptionKey)}
          </p>
        </div>
        <Switch
          aria-label={t('Enable {{parameter}}', {
            parameter: t(props.control.labelKey),
          })}
          checked={enabled}
          disabled={props.disabled}
          onCheckedChange={(checked) =>
            props.onParameterEnabledChange(props.control.key, checked)
          }
          size='sm'
        />
      </div>
      {props.control.valueType === 'slider' ? (
        <Slider
          aria-labelledby={labelId}
          className='py-1.5'
          disabled={props.disabled || !enabled}
          id={controlId}
          max={props.control.max}
          min={props.control.min}
          onValueChange={(nextValue) =>
            updateValue(Array.isArray(nextValue) ? nextValue[0] : nextValue)
          }
          step={props.control.step}
          value={[Number(value)]}
        />
      ) : (
        <Input
          disabled={props.disabled || !enabled}
          id={controlId}
          inputMode='numeric'
          max={props.control.max}
          min={props.control.min}
          onChange={(event) => updateValue(event.target.value)}
          step={props.control.step}
          type='number'
          value={value ?? ''}
        />
      )}
    </div>
  )
}

export function PlaygroundParameterContent(
  props: PlaygroundParameterContentProps
) {
  const { t } = useTranslation()
  const commonHeadingId = useId()

  return (
    <div
      className={cn(
        'playground-parameter-content grid min-h-0 min-w-0 content-start gap-4',
        props.compact
          ? [PLAYGROUND_PARAMETER_PANEL_SCROLL_CLASS, 'px-4 pb-4']
          : 'overflow-y-auto p-1'
      )}
    >
      <section aria-labelledby={commonHeadingId} className='grid min-w-0 gap-3'>
        <h3
          id={commonHeadingId}
          className='text-muted-foreground text-xs font-medium'
        >
          {t('Common parameters')}
        </h3>
        {COMMON_CONTROLS.map((control) => (
          <ParameterField key={control.key} {...props} control={control} />
        ))}
      </section>
      <Accordion className='border-border/70 min-w-0 border-t pt-1'>
        <AccordionItem value='advanced'>
          <AccordionTrigger className='gap-3 text-xs'>
            {t('Advanced parameters')}
          </AccordionTrigger>
          <AccordionContent>
            <div className='grid min-w-0 gap-3 pt-1'>
              {ADVANCED_CONTROLS.map((control) => (
                <ParameterField
                  key={control.key}
                  {...props}
                  control={control}
                />
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
