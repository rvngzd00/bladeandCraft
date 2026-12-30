import React from 'react'
import { business as B, services, styles } from './data/business.js'
import { translator, langs } from './i18n/copy.js'
import { recommend } from './advisor/recommend.js'
const h = React.createElement,
  asset = (path) => '/assets/' + path,
  today = () =>
    new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Riga' })
const link = (text, href, cls = 'button secondary', extra = {}) =>
  h('a', { href, className: cls, ...extra }, text)
const btn = (text, onClick, cls = 'button', extra = {}) =>
  h('button', { type: 'button', onClick, className: cls, ...extra }, text)
const image = (path, alt, props = {}) =>
  h('img', { src: asset(path), alt, loading: 'lazy', ...props })
const eyebrow = (n, t) =>
  h(
    'div',
    { className: 'eyebrow' },
    h('span', null, n),
    h('span', { className: 'reveal-line' }),
    t,
  )
const option = (v, t) => h('option', { key: v, value: v }, t(v))
function Section({ id, num, label, title, desc, children, cls = '' }) {
  return h(
    'section',
    { id, className: 'section ' + cls },
    h(
      'div',
      { className: 'section-head' },
      eyebrow(num, label),
      h('h2', null, title),
      desc && h('p', null, desc),
    ),
    children,
  )
}
export default class App extends React.Component {
  constructor(p) {
    super(p)
    let lang = 'lv'
    try {
      const stored = localStorage.getItem('bc-lang')
      if (langs.includes(stored)) lang = stored
    } catch {}
    this.state = {
      lang,
      menu: false,
      angle: 0,
      filter: 'all',
      selected: 'crop',
      compare: 50,
      profile: {
        face: 'oval',
        texture: 'straight',
        length: 'short',
        effort: 'low',
        look: 'natural',
      },
      recommended: null,
      craft: 0,
      booking: null,
    }
    this.bookRef = { current: null }
    this.prevFocus = null
    this.onKey = this.onKey.bind(this)
  }
  componentDidMount() {
    this.setLanguage(this.state.lang)
    document.addEventListener('keydown', this.onKey)
  }
  componentWillUnmount() {
    document.removeEventListener('keydown', this.onKey)
    document.body.style.overflow = ''
  }
  setLanguage(lang) {
    try {
      localStorage.setItem('bc-lang', lang)
    } catch {}
    document.documentElement.lang = lang
    document.title = 'Blade & Craft Barbershop — Rīga'
    document
      .querySelector('meta[name=description]')
      ?.setAttribute('content', translator(lang)('heroDesc'))
    this.setState({ lang })
  }
  openBook(service = 'any', style = null) {
    this.prevFocus = document.activeElement
    this.setState(
      {
        booking: {
          step: 0,
          service,
          barber: 'anyBarber',
          date: '',
          time: '',
          style,
        },
        menu: false,
      },
      () => {
        document.body.style.overflow = 'hidden'
        this.bookRef.current?.focus()
      },
    )
  }
  closeBook() {
    this.setState({ booking: null }, () => {
      document.body.style.overflow = ''
      this.prevFocus?.focus()
    })
  }
  onKey(e) {
    if (e.key === 'Escape') {
      if (this.state.booking) this.closeBook()
      else this.setState({ menu: false })
    }
    if (e.key === 'Tab' && this.state.booking) {
      const a = [
        ...this.bookRef.current.querySelectorAll(
          'button:not([disabled]),a[href],input,select',
        ),
      ]
      const first = a[0],
        last = a[a.length - 1]
      if (
        e.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === this.bookRef.current)
      ) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
  }
  patchBook(p) {
    this.setState((s) => ({ booking: { ...s.booking, ...p } }))
  }
  renderBooking(t) {
    const b = this.state.booking
    if (!b) return null
    return h(
      'div',
      {
        className: 'modal-backdrop',
        onClick: (e) => {
          if (e.target === e.currentTarget) this.closeBook()
        },
      },
      h(
        'aside',
        {
          className: 'booking-drawer',
          role: 'dialog',
          'aria-modal': true,
          'aria-labelledby': 'booking-heading',
          tabIndex: -1,
          ref: (el) => {
            this.bookRef.current = el
          },
        },
        h(
          'div',
          { className: 'drawer-top' },
          h('span', { className: 'kicker' }, 'Blade & Craft'),
          btn('×', () => this.closeBook(), 'icon-button', {
            'aria-label': t('close'),
          }),
        ),
        h('h2', { id: 'booking-heading' }, t('bookingTitle')),
        h(
          'div',
          { className: 'progress', 'aria-label': `${b.step + 1}/4` },
          [0, 1, 2, 3].map((i) =>
            h('span', { key: i, className: i <= b.step ? 'active' : '' }),
          ),
        ),
        h('p', { className: 'note' }, t('bookingNote')),
        b.step === 0
          ? h(
              'div',
              { className: 'booking-content' },
              h('h3', null, t('chooseService')),
              ['any', ...services].map((s) =>
                btn(
                  t(s),
                  () => this.patchBook({ service: s }),
                  'choice ' + (b.service === s ? 'chosen' : ''),
                  { key: s, 'aria-pressed': b.service === s },
                ),
              ),
              b.style && h('p', null, `${t('match')}: ${b.style}`),
              h('small', null, t('price')),
            )
          : b.step === 1
            ? h(
                'div',
                { className: 'booking-content' },
                h('h3', null, t('chooseBarber')),
                ['anyBarber', 'providerBarber'].map((s) =>
                  btn(
                    t(s),
                    () => this.patchBook({ barber: s }),
                    'choice ' + (b.barber === s ? 'chosen' : ''),
                    { key: s, 'aria-pressed': b.barber === s },
                  ),
                ),
                h('p', null, t('teamDesc')),
              )
            : b.step === 2
              ? h(
                  'div',
                  { className: 'booking-content' },
                  h(
                    'label',
                    null,
                    t('date'),
                    h('input', {
                      type: 'date',
                      min: today(),
                      value: b.date,
                      onChange: (e) => this.patchBook({ date: e.target.value }),
                    }),
                  ),
                  h(
                    'label',
                    null,
                    t('time'),
                    h('input', {
                      type: 'time',
                      value: b.time,
                      onChange: (e) => this.patchBook({ time: e.target.value }),
                    }),
                  ),
                  h('p', null, t('bookingNote')),
                )
              : h(
                  'div',
                  { className: 'booking-content' },
                  h('h3', null, t('summary')),
                  h(
                    'dl',
                    null,
                    [
                      [t('chooseService'), t(b.service)],
                      [t('chooseBarber'), t(b.barber)],
                      [t('date'), b.date || t('unselected')],
                      [t('time'), b.time || t('unselected')],
                    ].map(([k, v]) =>
                      h('div', { key: k }, h('dt', null, k), h('dd', null, v)),
                    ),
                  ),
                  h('p', null, t('noTransfer')),
                ),
        h(
          'div',
          { className: 'drawer-actions' },
          b.step > 0 &&
            btn(
              t('back'),
              () => this.patchBook({ step: b.step - 1 }),
              'button secondary',
            ),
          b.step < 3
            ? btn(
                t('continue'),
                () => this.patchBook({ step: b.step + 1 }),
                'button primary',
                { disabled: b.step === 2 && !!b.date && b.date < today() },
              )
            : link(t('provider') + ' ↗', B.booking, 'button primary', {
                target: '_blank',
                rel: 'noopener noreferrer',
              }),
        ),
        link(t('call'), `tel:${B.tel}`, 'text-link'),
      ),
    )
  }
  render() {
    const s = this.state,
      t = translator(s.lang),
      selected = styles.find((x) => x.id === s.selected),
      nav = [
        ['services', 'navServices'],
        ['styles', 'navStyles'],
        ['advisor', 'navAdvisor'],
        ['visit', 'navVisit'],
      ]
    return h(
      'div',
      { className: 'app-shell' },
      h('a', { href: '#main', className: 'skip' }, t('skip')),
      h(
        'header',
        { className: 'header' },
        h(
          'a',
          { className: 'brand', href: '#top', 'aria-label': 'Blade & Craft' },
          h('img', {
            src: asset('branding/mark.svg'),
            alt: '',
            width: 36,
            height: 36,
          }),
          h(
            'span',
            null,
            'BLADE',
            h('i', null, '&'),
            'CRAFT',
            h('small', null, 'BARBERSHOP / RĪGA'),
          ),
        ),
        h(
          'nav',
          { className: s.menu ? 'nav open' : 'nav', 'aria-label': t('menu') },
          nav.map(([id, label]) =>
            link(t(label), '#' + id, 'nav-link', {
              key: id,
              onClick: () => this.setState({ menu: false }),
            }),
          ),
        ),
        h(
          'div',
          { className: 'header-actions' },
          h(
            'div',
            { className: 'languages', 'aria-label': 'Language' },
            langs.map((l) =>
              btn(
                l.toUpperCase(),
                () => this.setLanguage(l),
                'lang ' + (l === s.lang ? 'active' : ''),
                { key: l, 'aria-pressed': l === s.lang },
              ),
            ),
          ),
          btn(t('book'), () => this.openBook(), 'button header-book'),
          btn(
            s.menu ? '×' : '☰',
            () => this.setState({ menu: !s.menu }),
            'menu-button',
            { 'aria-label': t('menu'), 'aria-expanded': s.menu },
          ),
        ),
      ),
      h(
        'main',
        { id: 'main' },
        h(
          'section',
          { id: 'top', className: 'hero' },
          h(
            'div',
            { className: 'hero-inner' },
            h(
              'div',
              { className: 'hero-copy' },
              eyebrow('01', t('heroTag')),
              h(
                'h1',
                null,
                t('hero1'),
                h('br'),
                t('hero2'),
                h('br'),
                h('em', null, t('hero3')),
              ),
              h('p', null, t('heroDesc')),
              h(
                'div',
                { className: 'hero-actions' },
                btn(t('book') + ' ↗', () => this.openBook(), 'button primary'),
                link(t('explore'), '#styles', 'button secondary'),
              ),
            ),
            h(
              'div',
              { className: 'hero-visual' },
              h('div', { className: 'art-grid' }),
              h('span', { className: 'art-number', 'aria-hidden': true }, '01'),
              h(
                'div',
                {
                  className: 'chair-tilt',
                  style: {
                    transform: `perspective(1000px) rotateY(${s.angle}deg)`,
                  },
                },
                image('hero/chair.svg', t('chairNote'), {
                  className: 'chair-art',
                  loading: 'eager',
                  fetchPriority: 'high',
                  width: 860,
                  height: 800,
                }),
              ),
              h(
                'div',
                { className: 'chair-controls' },
                h(
                  'div',
                  null,
                  h('label', { htmlFor: 'angle' }, t('rotate')),
                  h('input', {
                    id: 'angle',
                    type: 'range',
                    min: -20,
                    max: 20,
                    value: s.angle,
                    onChange: (e) =>
                      this.setState({ angle: Number(e.target.value) }),
                  }),
                ),
                h('span', null, `${s.angle}° / ${t('angle')}`),
              ),
            ),
          ),
          h(
            'div',
            { className: 'trust-band' },
            h(
              'div',
              null,
              h('span', { className: 'kicker' }, t('rating')),
              h(
                'strong',
                null,
                '4.9 ',
                h('span', { className: 'stars' }, '★★★★★'),
              ),
              h(
                'small',
                null,
                `136 ${t('reviews')} · `,
                link(t('source'), B.source, 'inline-link', {
                  target: '_blank',
                  rel: 'noopener noreferrer',
                }),
              ),
            ),
            h(
              'div',
              null,
              h('span', { className: 'kicker' }, t('addressLabel')),
              h('strong', null, 'Dzirnavu 119'),
              h('small', null, 'Rīga, Latvija'),
            ),
            h(
              'div',
              null,
              h('span', { className: 'kicker' }, t('appointment')),
              h('strong', null, 'Altegio'),
              link(B.phone, `tel:${B.tel}`, 'inline-link'),
            ),
          ),
        ),
        h(
          Section,
          {
            id: 'services',
            num: '02',
            label: t('navServices'),
            title: t('servicesTitle'),
            desc: t('servicesDesc'),
            cls: 'services-section',
          },
          h(
            'div',
            { className: 'service-list' },
            services.map((id, i) =>
              h(
                'article',
                { className: 'service-row', key: id },
                h('span', { className: 'service-number' }, `0${i + 1}`),
                image('services/' + id + '.svg', t('inspiration')),
                h(
                  'div',
                  { className: 'service-text' },
                  h('h3', null, t(id)),
                  h('p', null, t(id + 'Desc')),
                  h('small', null, t('price')),
                ),
                btn(
                  t('book') + ' ↗',
                  () => this.openBook(id),
                  'button secondary',
                ),
              ),
            ),
          ),
        ),
        h(
          Section,
          {
            id: 'styles',
            num: '03',
            label: t('navStyles'),
            title: t('styleTitle'),
            desc: t('styleDesc'),
            cls: 'styles-section',
          },
          h(
            'div',
            { className: 'filters' },
            ['all', 'short', 'medium'].map((f) =>
              btn(
                t(f),
                () =>
                  this.setState({
                    filter: f,
                    selected: (
                      styles.find((x) => f === 'all' || x.length === f) ||
                      styles[0]
                    ).id,
                  }),
                'filter ' + (s.filter === f ? 'active' : ''),
                { key: f, 'aria-pressed': s.filter === f },
              ),
            ),
          ),
          h(
            'div',
            { className: 'style-layout' },
            h(
              'div',
              { className: 'style-grid' },
              styles
                .filter((x) => s.filter === 'all' || x.length === s.filter)
                .map((x) =>
                  h(
                    'button',
                    {
                      type: 'button',
                      key: x.id,
                      className:
                        'style-card ' + (s.selected === x.id ? 'selected' : ''),
                      'aria-pressed': s.selected === x.id,
                      onClick: () => this.setState({ selected: x.id }),
                    },
                    image(`hairstyles/${x.id}.svg`, x.name),
                    h('span', null, x.name),
                  ),
                ),
            ),
            h(
              'aside',
              { className: 'style-detail' },
              h('span', { className: 'kicker' }, t('details')),
              h('h3', null, selected.name),
              h(
                'dl',
                null,
                [
                  [t('length'), t(selected.length)],
                  [t('texture'), selected.texture.map(t).join(' / ')],
                  [t('effort'), t(selected.effort)],
                ].map(([k, v]) =>
                  h('div', { key: k }, h('dt', null, k), h('dd', null, v)),
                ),
              ),
              btn(
                t('book') + ' ↗',
                () => this.openBook('cut', selected.name),
                'button primary',
              ),
            ),
          ),
        ),
        h(
          'section',
          { className: 'compare-section section', id: 'comparison' },
          h(
            'div',
            { className: 'compare-text' },
            eyebrow('04', t('comparison')),
            h('h2', null, t('compareTitle')),
            h('p', null, t('compareDesc')),
            btn(t('book'), () => this.openBook('cut'), 'button secondary'),
          ),
          h(
            'div',
            { className: 'compare-wrap' },
            h(
              'div',
              { className: 'compare-image' },
              image('hairstyles/before.svg', t('before')),
              h(
                'div',
                {
                  className: 'after-layer',
                  style: { clipPath: `inset(0 ${100 - s.compare}% 0 0)` },
                },
                image('hairstyles/fade.svg', t('after')),
              ),
              h(
                'div',
                {
                  className: 'compare-handle',
                  style: { left: s.compare + '%' },
                  'aria-hidden': true,
                },
                h('span', null, '↔'),
              ),
              h('span', { className: 'before-label' }, t('after')),
              h('span', { className: 'after-label' }, t('before')),
              h('input', {
                type: 'range',
                min: 0,
                max: 100,
                value: s.compare,
                onChange: (e) =>
                  this.setState({ compare: Number(e.target.value) }),
                'aria-label': t('comparison'),
              }),
            ),
          ),
        ),
        h(
          Section,
          {
            id: 'advisor',
            num: '05',
            label: t('navAdvisor'),
            title: t('advisorTitle'),
            desc: t('advisorDesc'),
            cls: 'advisor-section',
          },
          h(
            'div',
            { className: 'advisor-layout' },
            h(
              'form',
              {
                className: 'advisor-form',
                onSubmit: (e) => {
                  e.preventDefault()
                  this.setState({ recommended: recommend(s.profile) })
                },
              },
              [
                ['face', ['oval', 'square', 'round', 'heart']],
                ['texture', ['straight', 'wavy', 'curly']],
                ['length', ['short', 'medium']],
                ['effort', ['low', 'medium', 'high']],
                ['look', ['natural', 'classic', 'bold']],
              ].map(([k, vals]) =>
                h(
                  'label',
                  { key: k },
                  t(k),
                  h(
                    'select',
                    {
                      value: s.profile[k],
                      onChange: (e) =>
                        this.setState({
                          profile: { ...s.profile, [k]: e.target.value },
                          recommended: null,
                        }),
                    },
                    vals.map((v) => option(v, t)),
                  ),
                ),
              ),
              h(
                'button',
                { className: 'button primary', type: 'submit' },
                t('results') + ' ↗',
              ),
              h('small', null, t('rules')),
            ),
            h(
              'div',
              { className: 'advisor-results', 'aria-live': 'polite' },
              s.recommended
                ? s.recommended.map((x) =>
                    h(
                      'article',
                      { className: 'recommendation', key: x.id },
                      image(`hairstyles/${x.id}.svg`, x.name),
                      h(
                        'div',
                        null,
                        h('span', { className: 'kicker' }, t('match')),
                        h('h3', null, x.name),
                        h('p', null, `${t(x.length)} · ${t(x.effort)}`),
                        btn(
                          t('book'),
                          () => this.openBook('cut', x.name),
                          'text-link',
                        ),
                      ),
                    ),
                  )
                : h(
                    'div',
                    { className: 'advisor-art' },
                    image('hairstyles/quiff.svg', t('inspiration')),
                    h('p', null, t('rules')),
                  ),
            ),
          ),
        ),
        h(
          Section,
          {
            id: 'craft',
            num: '06',
            label: 'B / C',
            title: t('craftTitle'),
            desc: t('craftDesc'),
            cls: 'craft-section',
          },
          h(
            'div',
            { className: 'craft-layout' },
            h(
              'div',
              { className: 'craft-tabs' },
              [0, 1, 2, 3, 4].map((i) =>
                btn(
                  `0${i + 1} / ${t('step' + (i + 1))}`,
                  () => this.setState({ craft: i }),
                  'craft-tab ' + (s.craft === i ? 'active' : ''),
                  { key: i, 'aria-pressed': s.craft === i },
                ),
              ),
            ),
            h(
              'div',
              { className: 'craft-scene', key: s.craft },
              image(
                'services/' +
                  ['care', 'cut', 'beard', 'care', 'shave'][s.craft] +
                  '.svg',
                t('inspiration'),
              ),
              h(
                'div',
                null,
                h('span', { className: 'kicker' }, `0${s.craft + 1} / 05`),
                h('h3', null, t('step' + (s.craft + 1))),
                h('p', null, t('step' + (s.craft + 1) + 'd')),
              ),
            ),
          ),
        ),
        h(
          'section',
          { className: 'team-band section', id: 'barbers' },
          h(
            'div',
            null,
            eyebrow('07', 'B / C'),
            h('h2', null, t('teamTitle')),
            h('p', null, t('teamDesc')),
          ),
          btn(t('book') + ' ↗', () => this.openBook(), 'button primary'),
        ),
        h(
          Section,
          {
            id: 'visit',
            num: '08',
            label: t('navVisit'),
            title: t('visitTitle'),
            desc: t('visitDesc'),
            cls: 'visit-section',
          },
          h(
            'div',
            { className: 'visit-layout' },
            h(
              'div',
              { className: 'address-art' },
              h('span', null, 'RĪGA / LV'),
              h('strong', null, '119'),
              h('span', null, 'DZIRNAVU IELA'),
              h('div', { className: 'address-lines', 'aria-hidden': true }),
            ),
            h(
              'div',
              { className: 'visit-info' },
              h('h3', null, B.address),
              h('a', { href: `tel:${B.tel}` }, B.phone),
              link(t('directions') + ' ↗', B.maps, 'button secondary', {
                target: '_blank',
                rel: 'noopener noreferrer',
              }),
              btn(t('book') + ' ↗', () => this.openBook(), 'button primary'),
            ),
          ),
        ),
      ),
      h(
        'footer',
        null,
        h(
          'div',
          null,
          h('strong', null, 'BLADE & CRAFT'),
          h(
            'div',
            null,
            h('strong', { className: 'site-signature' }, h('a', { className: 'creator-link', href: 'https://rvngzd.com/', target: '_blank', rel: 'noopener noreferrer' }, 'CRAFTED BY RVNGZD ©')),
          ),
        ),
        h(
          'div',
          null,
          link(B.phone, `tel:${B.tel}`, 'inline-link'),
          link(t('source'), B.source, 'inline-link', {
            target: '_blank',
            rel: 'noopener noreferrer',
          }),
        ),
      ),
      h(
        'div',
        { className: 'mobile-book' },
        btn(t('book') + ' ↗', () => this.openBook(), 'button primary'),
        link('☎', `tel:${B.tel}`, 'button secondary', {
          'aria-label': t('call'),
        }),
      ),
      this.renderBooking(t),
    )
  }
}
