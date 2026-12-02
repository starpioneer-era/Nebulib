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
export function getGatewayBaseUrl(
  configured: unknown,
  fallbackOrigin: string
): string {
  let address: URL
  try {
    address = new URL(typeof configured === 'string' ? configured.trim() : '')
  } catch {
    address = new URL(fallbackOrigin)
  }
  if (
    !['http:', 'https:'].includes(address.protocol) ||
    address.username ||
    address.password
  ) {
    address = new URL(fallbackOrigin)
  }
  address.search = ''
  address.hash = ''
  const path = address.pathname.replace(/\/+$/, '')
  address.pathname = path.endsWith('/v1') ? path : `${path}/v1`
  return address.href.replace(/\/$/, '')
}
