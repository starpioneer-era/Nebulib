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
import { LOG_TYPE_ENUM } from '../constants'
import type { UsageLog } from '../data/schema'

export type UsageEntry = Pick<
  UsageLog,
  | 'id'
  | 'type'
  | 'created_at'
  | 'model_name'
  | 'quota'
  | 'prompt_tokens'
  | 'completion_tokens'
>

export function summarizeUsage(rows: readonly UsageEntry[]) {
  const costs = new Map<string, number>()
  const requests = rows
    .filter((row) => row.type === LOG_TYPE_ENUM.CONSUME)
    .sort((a, b) => a.created_at - b.created_at || a.id - b.id)
  const samples = requests.map((row) => {
    if (row.quota > 0) {
      costs.set(row.model_name, (costs.get(row.model_name) ?? 0) + row.quota)
    }
    return {
      id: row.id,
      time: row.created_at,
      tokens: (row.prompt_tokens || 0) + (row.completion_tokens || 0),
    }
  })
  return {
    samples,
    peak: Math.max(1, ...samples.map((item) => item.tokens)),
    total: samples.reduce((sum, item) => sum + item.tokens, 0),
    models: [...costs].sort(([, a], [, b]) => b - a).slice(0, 3),
  }
}
