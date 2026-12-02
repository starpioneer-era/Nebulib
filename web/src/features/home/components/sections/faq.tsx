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

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export function HomeFAQ() {
  const { t } = useTranslation()
  const items = [
    {
      id: 'subscriptions',
      question: t('Do credits include AI app subscriptions?'),
      answer: t(
        'Credits pay for model requests made through this platform. Subscriptions to other AI apps are purchased separately from their providers.'
      ),
    },
    {
      id: 'gateway',
      question: t('What does New API do?'),
      answer: t(
        'New API brings multiple AI providers behind a unified gateway, with access control and usage management.'
      ),
    },
    {
      id: 'models',
      question: t('Are all models ready to use?'),
      answer: t(
        'Available models depend on the channels configured by the administrator. Check the model catalog for this platform.'
      ),
    },
    {
      id: 'balance',
      question: t('What does my balance pay for?'),
      answer: t(
        'Your balance covers model requests on this platform according to its pricing. Check the wallet for available payment options.'
      ),
    },
    {
      id: 'clients',
      question: t('Can I use my existing AI client?'),
      answer: t(
        'Compatible clients can connect with your gateway address and API key. Check the documentation for the protocol your client supports.'
      ),
    },
  ]
  return (
    <section
      className='landing-section faq-section'
      aria-labelledby='faq-title'
    >
      <div className='landing-shell faq-grid'>
        <div>
          <p className='section-kicker'>FAQ</p>
          <h2 id='faq-title'>{t('Frequently Asked Questions')}</h2>
          <span className='faq-asterisk' aria-hidden='true'>
            ✳
          </span>
        </div>
        <Accordion className='landing-faq'>
          {items.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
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
