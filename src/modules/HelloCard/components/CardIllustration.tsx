'use client'

import React, { useId } from 'react'

interface CardIllustrationProps {
  bankName: string
  cardName: string
  network?: string | null
  bankImageUrl?: string | null
}

const CardIllustration = ({ bankName, cardName, network, bankImageUrl }: CardIllustrationProps) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')

  // Split card name across 2 lines: first half white, second half blue
  const cardWords = cardName.trim().split(/\s+/)
  const mid = Math.ceil(cardWords.length / 2)
  const nameLine1 = cardWords.slice(0, mid).join(' ').toUpperCase()
  const nameLine2 = cardWords.slice(mid).join(' ').toUpperCase()

  // Split network: first word large italic, rest small gold
  const networkWords = network ? network.trim().split(/\s+/) : []
  const netWord1 = networkWords[0]?.toUpperCase() ?? ''
  const netWord2 = networkWords.slice(1).join(' ').toUpperCase()

  return (
    <div
      style={{
        position: 'relative',
        transform: 'rotate(-6deg)',
        filter: 'drop-shadow(rgba(0,0,0,0.45) 0px 18px 28px)',
      }}
    >
      <svg
        viewBox="0 0 380 240"
        width="300"
        height="189"
        style={{
          display: 'block',
          borderRadius: '14px',
          boxShadow:
            'rgba(20,11,122,0.45) 0px 18px 40px -10px, rgba(20,11,122,0.18) 0px 2px 4px',
        }}
      >
        <defs>
          <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1a1a2e" />
            <stop offset="55%" stopColor="#0f1729" />
            <stop offset="100%" stopColor="#000814" />
          </linearGradient>
          <radialGradient id={`${uid}shine`} cx="0.2" cy="0.1" r="0.9">
            <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
            <stop offset="60%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
          <linearGradient id={`${uid}chip`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d4af37" />
            <stop offset="50%" stopColor="#f4e58a" />
            <stop offset="100%" stopColor="#a07816" />
          </linearGradient>
        </defs>

        {/* Background */}
        <rect width="380" height="240" rx="14" fill={`url(#${uid}bg)`} />
        <rect width="380" height="240" rx="14" fill={`url(#${uid}shine)`} />

        {/* Decorative wave lines */}
        <g opacity="0.18" fill="none" stroke="#5e7ce2" strokeWidth="0.6">
          <path d="M0 180 Q 100 130 200 180 T 380 170" />
          <path d="M0 200 Q 100 150 200 200 T 380 195" />
          <path d="M0 220 Q 100 175 200 220 T 380 220" />
        </g>

        {/* Chip body */}
        <rect x="30" y="78" width="44" height="34" rx="5" fill={`url(#${uid}chip)`} />
        <g stroke="#8a6a13" strokeWidth="0.6" opacity="0.6">
          <line x1="30" y1="89" x2="74" y2="89" />
          <line x1="30" y1="101" x2="74" y2="101" />
          <line x1="52" y1="78" x2="52" y2="112" />
        </g>

        {/* Contactless symbol */}
        <g
          transform="translate(86, 80)"
          stroke="#d4af37"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        >
          <path d="M2 14 A 10 10 0 0 1 2 6" />
          <path d="M7 17 A 16 16 0 0 1 7 3" />
          <path d="M12 20 A 22 22 0 0 1 12 0" />
        </g>

        {/* Bank name + accent bar */}
        <text
          x="30"
          y="42"
          fill="#fff"
          fontSize="13"
          fontWeight="700"
          letterSpacing="3"
          fontFamily="Inter"
        >
          {bankName.toUpperCase()}
        </text>
        <rect x="30" y="48" width="34" height="2" fill="#5e7ce2" />

        {/* Bank logo — top right */}
        {bankImageUrl && (
          <image
            href={bankImageUrl}
            x="296"
            y="16"
            width="60"
            height="36"
            preserveAspectRatio="xMaxYMid meet"
          />
        )}

        {/* Card name: line 1 (white) + line 2 (blue) */}
        <text
          x="350"
          y={nameLine2 ? '160' : '168'}
          fill="#fff"
          fontSize="11"
          fontWeight="700"
          letterSpacing="2.5"
          fontFamily="Inter"
          textAnchor="end"
        >
          {nameLine1}
        </text>
        {nameLine2 && (
          <text
            x="350"
            y="176"
            fill="#5e9eff"
            fontSize="11"
            fontWeight="700"
            letterSpacing="2.5"
            fontFamily="Inter"
            textAnchor="end"
          >
            {nameLine2}
          </text>
        )}

        {/* Card number (decorative) */}
        <text
          x="30"
          y="148"
          fill="#cfd8e6"
          fontSize="14"
          fontWeight="500"
          letterSpacing="2"
          fontFamily="ui-monospace, Menlo"
        >
          {'4147  ••••  ••••  3729'}
        </text>

        {/* Valid thru */}
        <text
          x="30"
          y="200"
          fill="#8a96ab"
          fontSize="8"
          fontWeight="600"
          letterSpacing="1.5"
          fontFamily="Inter"
        >
          VALID THRU
        </text>
        <text x="30" y="214" fill="#fff" fontSize="11" fontWeight="600" fontFamily="Inter">
          ••/••
        </text>

        {/* Network (bottom right) */}
        {netWord1 && (
          <g>
            <text
              x="350"
              y="202"
              fill="#fff"
              fontSize="20"
              fontWeight="800"
              fontStyle="italic"
              fontFamily="Inter"
              letterSpacing="-0.5"
              textAnchor="end"
            >
              {netWord1}
            </text>
            {netWord2 && (
              <text
                x="350"
                y="214"
                fill="#fbb600"
                fontSize="6"
                fontWeight="700"
                letterSpacing="1.5"
                fontFamily="Inter"
                textAnchor="end"
              >
                {netWord2}
              </text>
            )}
          </g>
        )}
      </svg>
    </div>
  )
}

export default CardIllustration
