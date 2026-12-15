import Image from 'next/image'

import { interTight } from '@/app/(frontend)/fonts'

import type { BlockProps } from '../types'
import { HeroPointer } from './HeroPointer'
import styles from './hero.module.css'

const HERO_ID = 'hero'

/** The two photo layers share one positioning rule so the cutout stays aligned. */
export function HomeHero({ ctx }: BlockProps<'homeHero'>) {
  const Title = ctx.headingAs === 'h1' ? 'h1' : 'h2'
  return (
    <div className={`${styles.shell} ${interTight.variable}`} data-block="homeHero">
      <section id={HERO_ID} className={styles.hero} aria-labelledby="hero-title">
        <HeroPointer target={HERO_ID} />
        <div
          className={`${styles.layer} ${styles.photoLayer} ${styles.enterPhoto}`}
          aria-hidden="true"
        >
          <div className={styles.figure}>
            <Image
              src="/images/hero/hero-bg.jpg"
              alt=""
              width={1672}
              height={941}
              sizes="100vw"
              priority
            />
          </div>
        </div>

        <div className={styles.grid} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className={`${styles.layer} ${styles.typeLayer}`} aria-hidden="true">
          <span className={`${styles.word} ${styles.london} ${styles.enterType}`}>LONDON</span>
          <span className={`${styles.word} ${styles.ink} ${styles.enterType}`}>INK</span>
        </div>

        <div className={`${styles.layer} ${styles.photoLayer} ${styles.enterPhoto}`}>
          <div className={styles.figure}>
            <Image
              src="/images/hero/hero-subject.webp"
              alt="Black and grey realism sleeve tattoo on the arm and shoulder"
              width={1672}
              height={941}
              sizes="100vw"
              priority
            />
          </div>
        </div>

        <div className={`${styles.layer} ${styles.outlineLayer}`} aria-hidden="true">
          <span className={`${styles.outline} ${styles.enterType}`}>TATTOO</span>
        </div>

        <div className={styles.copy}>
          <span className={`${styles.eyebrow} ${styles.enterCopy}`}>
            <i aria-hidden="true" />
            LondonInk Tattoo / Albania
          </span>
          <Title id="hero-title" className={`${styles.title} ${styles.enterCopy}`}>
            Tattoos in Albania.
            <br />
            <span>
              Portrait, sleeve
              <br />
              and black &amp; grey work.
            </span>
          </Title>
          <div className={`${styles.actions} ${styles.enterCopyLater}`}>
            <a className={styles.button} href="#tattoo-enquiry">
              Send your tattoo idea ↗︎
            </a>
            <a className={`${styles.workLink} ${styles.desktopWorkLink}`} href="#work">
              Explore the work ↓︎
            </a>
          </div>
        </div>

        <svg className={styles.grain} aria-hidden="true" width="100%" height="100%">
          <filter id="hero-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#hero-grain)" />
        </svg>
      </section>

      <div className={`${styles.description} ${styles.enterCopyLater}`}>
        <p>
          Tisi is a tattoo artist in Fier, Albania, with 18 years of experience in realistic
          portrait tattoos, full sleeves, and large-scale black and grey work. He works with clients
          across Albania and with visitors travelling from Italy, Germany, the UK and across Europe.
          Send your idea and your travel dates. The design process starts before you book.
        </p>
        <a className={`${styles.workLink} ${styles.mobileWorkLink}`} href="#work">
          Explore the work ↓︎
        </a>
      </div>
    </div>
  )
}
