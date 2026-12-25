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
import {
  CircleHelp,
  Blocks,
  MessagesSquare,
  Wallet,
  Cable,
  Ticket,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

import { ModelIllustration } from './ModelIllustration'
import { SignalField } from './signal-field'

export function HomeFAQ({ children }: { children?: ReactNode }) {
  const { t } = useTranslation()
  const items = [
    {
      id: 'playground',
      icon: MessagesSquare,
      question: t('Can I try a model without writing code?'),
      answer: t(
        'Open the playground, choose a model and enter a prompt. Check the model price before sending a request.'
      ),
    },
    {
      id: 'subscriptions',
      icon: Ticket,
      question: t('Do credits include AI app subscriptions?'),
      answer: t(
        'Credits pay for model requests made through this platform. Subscriptions to other AI apps are purchased separately from their providers.'
      ),
    },
    {
      id: 'models',
      icon: Blocks,
      question: t('Are all models ready to use?'),
      answer: t(
        'Available models depend on the channels configured by the administrator. Check the model catalog for this platform.'
      ),
    },
    {
      id: 'balance',
      icon: Wallet,
      question: t('What does my balance pay for?'),
      answer: t(
        'Your balance covers model requests on this platform according to its pricing. Check the wallet for available payment options.'
      ),
    },
    {
      id: 'clients',
      icon: Cable,
      question: t('Can I use my existing AI client?'),
      answer: t(
        'Compatible clients can connect with your gateway address and API key. Check the documentation for the protocol your client supports.'
      ),
    },
  ]
  return (
    <section id='faq' className='platform-help' aria-labelledby='faq-title'>
      <div className='platform-help-grid'>
        <div className='help-intro'>
          <p className='platform-label'>
            <CircleHelp aria-hidden='true' />
            FAQ
          </p>
          <h2 id='faq-title'>{t('Frequently Asked Questions')}</h2>
          <div className='model-visual'>
            <SignalField kind='help' />
            <ModelIllustration category='help' />
          </div>
          {children && <div className='help-actions'>{children}</div>}
        </div>
        <Accordion defaultValue={['playground']}>
          {items.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>
                <item.icon aria-hidden='true' />
                {item.question}
              </AccordionTrigger>
              <AccordionContent>
                <p>{item.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
