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
import { QUOTA_TYPE_VALUES } from '../constants'
import type { PricingModel } from '../types'
import { getDisplayGroupRatio } from './model-helpers'
import { calculateTokenPrice } from './price'

export const defaultUsage = { requests: '1000', input: '500', output: '800' }
export type Usage = typeof defaultUsage

export function validCount(value: string) {
  return /^\d+$/.test(value) && Number(value) <= 999999999
}

function validRate(value: number | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

// Display only. Keep the catalog's group selection and round only after summing.
export function estimateCost(
  model: PricingModel,
  usage: Usage,
  group?: string
) {
  if (
    model.billing_expr?.trim() ||
    model.billing_plugin_variants?.length ||
    model.billing_usage_schema ||
    (model.billing_mode && model.billing_mode !== 'ratio')
  ) {
    return { error: 'variable' } as const
  }
  const ratio = getDisplayGroupRatio(model, group)
  if (!validRate(ratio)) return { error: 'missing' } as const
  if (!validCount(usage.requests)) return { error: 'invalid' } as const
  let perRequest: number
  if (model.quota_type === QUOTA_TYPE_VALUES.REQUEST) {
    if (!validRate(model.model_price)) return { error: 'missing' } as const
    perRequest = model.model_price * ratio
  } else if (model.quota_type === QUOTA_TYPE_VALUES.TOKEN) {
    if (!validRate(model.model_ratio) || !validRate(model.completion_ratio)) {
      return { error: 'missing' } as const
    }
    if (!validCount(usage.input) || !validCount(usage.output)) {
      return { error: 'invalid' } as const
    }
    const input = Number(usage.input)
    const output = Number(usage.output)
    if (
      (model.max_output_tokens &&
        model.max_output_tokens > 0 &&
        output > model.max_output_tokens) ||
      (model.context_length &&
        model.context_length > 0 &&
        input + output > model.context_length)
    ) {
      return { error: 'limit' } as const
    }
    perRequest =
      (input * calculateTokenPrice(model, 'input', ratio) +
        output * calculateTokenPrice(model, 'output', ratio)) /
      1_000_000
  } else {
    return { error: 'missing' } as const
  }
  const daily = perRequest * Number(usage.requests)
  const monthly = daily * 30
  if (!validRate(monthly)) return { error: 'missing' } as const
  return { daily, monthly } as const
}
