import { contact } from './contact.js'

const translations = [...document.querySelectorAll('[data-en]')].map(element => ({
  element,
  vi: element.textContent,
  en: element.dataset.en,
}))
const image = document.querySelector('[data-alt-en]')
const vietnameseAlt = image.alt
const languageButtons = [...document.querySelectorAll('[data-lang]')]

function setLanguage(language) {
  if (document.documentElement.lang === language) return
  document.documentElement.lang = language
  for (const { element, vi, en } of translations) {
    element.textContent = language === 'en' ? en : vi
  }
  image.alt = language === 'en' ? image.dataset.altEn : vietnameseAlt
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === language))
  }
  document.querySelectorAll('main h2, main h3, .tagline').forEach(title => {
    const bounds = title.getBoundingClientRect()
    if (bounds.bottom > 0 && bounds.top < innerHeight) animateHeading(title)
  })
}

for (const button of languageButtons) {
  button.addEventListener('click', () => setLanguage(button.dataset.lang))
}

const contactLinks = document.querySelector('#contact-links')
const channels = [
  ['Email', contact.email && 'mailto:' + contact.email],
  ['Hotline', contact.phone && 'tel:+84' + contact.phone.slice(1)],
  ['Vlancer', contact.vlancer],
  ['Upwork', contact.upwork],
]
for (const [label, url] of channels) {
  if (!url) continue
  const link = document.createElement('a')
  link.className = 'button primary'
  link.textContent = (label === 'Hotline' ? contact.phone : label) + ' ↗'
  link.href = url
  contactLinks.append(link)
}
document.querySelector('#contact-pending').hidden = contactLinks.childElementCount > 0


const menuButton = document.querySelector('.menu-toggle')
const nav = document.querySelector('#portfolio-nav')
const compactMenu = matchMedia('(max-width: 850px)')

function syncMenu(open = false) {
  menuButton.hidden = !compactMenu.matches
  menuButton.setAttribute('aria-expanded', String(open))
  nav.hidden = compactMenu.matches && !open
}
menuButton.addEventListener('click', () => syncMenu(menuButton.getAttribute('aria-expanded') !== 'true'))
compactMenu.addEventListener('change', () => syncMenu())
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    syncMenu()
    menuButton.focus()
  }
})
syncMenu()

const navLinks = [...nav.querySelectorAll('a')]
function updateCurrentSection() {
  const available = document.documentElement.scrollHeight - innerHeight
  const atEnd = available > 0 && scrollY >= available - 3
  const current = atEnd ? navLinks.at(-1) : navLinks.filter(link => document.querySelector(link.hash).getBoundingClientRect().top <= 160).at(-1)
  document.querySelector('.scroll-track span').style.transform = 'scaleX(' + (available > 0 ? Math.max(0, Math.min(1, scrollY / available)) : 0) + ')'
  document.querySelector('.site-header').classList.toggle('is-scrolled', scrollY > 20)
  for (const link of navLinks) {
    if (link === current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', updateCurrentSection, { passive: true })
window.addEventListener('resize', updateCurrentSection)
updateCurrentSection()

const filters = document.querySelector('.project-filters')
const filterButtons = [...filters.querySelectorAll('button')]
const projects = [...document.querySelectorAll('[data-category]')]
filters.hidden = false
for (const button of filterButtons) {
  button.addEventListener('click', () => {
    for (const choice of filterButtons) {
      choice.setAttribute('aria-pressed', String(choice === button))
    }
    for (const project of projects) {
      project.hidden = button.dataset.filter !== 'all' && project.dataset.category !== button.dataset.filter
    }
  })
}

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('revealed')
      reveal.unobserve(entry.target)
    }
  })
  document.querySelectorAll('.reveal:not(#services)').forEach(section => reveal.observe(section))
}

const fineMotion = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
const motionPreference = matchMedia('(prefers-reduced-motion: no-preference)')
const clamp01 = value => Math.max(0, Math.min(1, value))

const headingAnimations = new WeakMap()
function animateHeading(title) {
  if (!motionPreference.matches || !title) return
  headingAnimations.get(title)?.cancel()
  headingAnimations.set(title, title.animate([
    { opacity: .35, transform: 'perspective(650px) translateY(13px) rotateX(-15deg)', filter: 'blur(3px)' },
    { opacity: 1, transform: 'perspective(650px) translateY(0) rotateX(0)', filter: 'blur(0)' },
  ], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' }))
}

let menuArrivalAnimations = []
let menuOwnsMotion = false
let menuLandedAt = null
let activeMenuFlip

function cancelMenuArrival() {
  if (activeMenuFlip) {
    activeMenuFlip.skipTransition()
    activeMenuFlip = undefined
    document.documentElement.removeAttribute('data-menu-flip')
  }
  for (const animation of menuArrivalAnimations) animation.cancel()
  menuArrivalAnimations = []
  menuOwnsMotion = false
  menuLandedAt = null
}

function playMenuSlide(section, direction) {
  if (!motionPreference.matches) return
  const rect = section.getBoundingClientRect()
  const visibleCenter = Math.max(0, Math.min(rect.height, (innerHeight / 2) - rect.top))
  menuArrivalAnimations = [section.animate([
    { transform: 'perspective(1500px) rotateY(' + direction * 87 + 'deg)', opacity: 1, transformOrigin: '50% ' + visibleCenter + 'px' },
    { transform: 'perspective(1300px) translate3d(0, 0, 0) rotateY(0)', opacity: 1, transformOrigin: '50% ' + visibleCenter + 'px' },
  ], {
    duration: 345,
    easing: 'cubic-bezier(.35,.05,.4,1)',
  })]
  revealMenuLines(section)
}

function revealMenuLines(section, delay = 0) {
  const lines = section.querySelectorAll('.kicker, h1, h2, .tagline, .intro, .body-copy, #contact-pending:not([hidden])')
  for (const [index, line] of [...lines].entries()) {
    if (line.getBoundingClientRect().height === 0) continue
    const lineHeight = parseFloat(getComputedStyle(line).lineHeight)
    const count = Number.isFinite(lineHeight) ? Math.max(1, Math.min(8, Math.round(line.offsetHeight / lineHeight))) : 1
    const clipTo = row => 'inset(0 0 ' + (100 - 100 * row / count) + '% 0)'
    const frames = [
      { clipPath: clipTo(0), offset: 0 },
    ]
    for (let row = 1; row <= count; row++) {
      frames.push(
        { clipPath: clipTo(row - 1), offset: (row - 0.76) / count },
        { clipPath: clipTo(row), offset: row / count },
      )
    }
    menuArrivalAnimations.push(line.animate(frames, {
      duration: 330 + 95 * (count - 1),
      delay: delay + 65 + index * 85,
      easing: 'ease-out',
      fill: 'backwards',
    }))
  }
}

function jumpToMenuSection(section, hash) {
  if (location.hash !== hash) history.pushState(null, '', hash)
  section.tabIndex = -1
  section.scrollIntoView({ block: 'start', behavior: 'instant' })
  section.focus({ preventScroll: true })
  updateCurrentSection()
  renderScrollLayers()
}

async function flipMenuSection(section, hash, outgoing, direction) {
  cancelMenuArrival()
  menuOwnsMotion = true
  if (motionPreference.matches && outgoing && outgoing !== section && document.startViewTransition) {
    document.documentElement.dataset.menuFlip = direction < 0 ? 'backward' : 'forward'
    const slide = document.startViewTransition(() => {
      if (activeMenuFlip !== slide) return
      jumpToMenuSection(section, hash)
      menuLandedAt = scrollY
      // Prepare the reveal before the browser captures the new face.
      revealMenuLines(section, 260)
    })
    activeMenuFlip = slide
    const [ready] = await Promise.allSettled([slide.ready, slide.finished])
    if (activeMenuFlip === slide) {
      activeMenuFlip = undefined
      document.documentElement.removeAttribute('data-menu-flip')
      if (ready.status === 'rejected') cancelMenuArrival()
    }
    return
  }
  if (motionPreference.matches && outgoing && outgoing !== section) {
    const bounds = outgoing.getBoundingClientRect()
    const center = Math.max(0, Math.min(bounds.height, innerHeight / 2 - bounds.top))
    const origin = '50% ' + center + 'px'
    const exit = outgoing.animate([
      { transform: 'perspective(1300px) translate3d(0, 0, 0) rotateY(0)', opacity: 1, transformOrigin: origin },
      { transform: 'perspective(1500px) rotateY(' + direction * -87 + 'deg)', opacity: 1, transformOrigin: origin },
    ], { duration: 345, easing: 'cubic-bezier(.6,0,.65,.95)', fill: 'forwards' })
    menuArrivalAnimations = [exit]
    try {
      await exit.finished
    } catch {
      return
    }
    if (!menuArrivalAnimations.includes(exit)) return
    exit.cancel()
  }
  jumpToMenuSection(section, hash)
  menuLandedAt = scrollY
  playMenuSlide(section, direction)
}

for (const [index, link] of navLinks.entries()) {
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const section = document.getElementById(link.hash.slice(1))
    if (!section) return
    event.preventDefault()
    const current = navLinks.findIndex(item => item.getAttribute('aria-current') === 'location')
    const outgoing = document.getElementById(navLinks[Math.max(0, current)].hash.slice(1))
    if (compactMenu.matches) syncMenu()
    void flipMenuSection(section, link.hash, outgoing, index < current ? -1 : 1)
  })
}
window.addEventListener('popstate', cancelMenuArrival)
for (const eventName of ['wheel', 'touchstart']) {
  window.addEventListener(eventName, () => {
    if (menuOwnsMotion) cancelMenuArrival()
  }, { passive: true })
}
window.addEventListener('scroll', () => {
  if (menuLandedAt !== null && Math.abs(scrollY - menuLandedAt) > 6) cancelMenuArrival()
}, { passive: true })
window.addEventListener('keydown', event => {
  if (menuOwnsMotion && ['PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(event.key)) cancelMenuArrival()
})
motionPreference.addEventListener('change', cancelMenuArrival)

const tiltCards = document.querySelectorAll('.services .panel, .project:not(.featured)')
for (const card of tiltCards) {
  const clearTilt = () => card.removeAttribute('data-tilting')
  card.addEventListener('pointermove', event => {
    if (!fineMotion.matches || event.pointerType !== 'mouse') return
    const bounds = card.getBoundingClientRect()
    const x = clamp01((event.clientX - bounds.left) / bounds.width) - 0.5
    const y = clamp01((event.clientY - bounds.top) / bounds.height) - 0.5
    card.style.setProperty('--tilt-x', -y * 13 + 'deg')
    card.style.setProperty('--tilt-y', x * 15 + 'deg')
    card.style.setProperty('--light-x', 50 + x * 100 + '%')
    card.style.setProperty('--light-y', 50 + y * 100 + '%')
    card.setAttribute('data-tilting', '')
  })
  card.addEventListener('pointerleave', clearTilt)
  card.addEventListener('pointercancel', clearTilt)
  fineMotion.addEventListener('change', clearTilt)
}

const slides = [...document.querySelectorAll('#station-slides figure')]
const toolbar = document.querySelector('.slide-toolbar')
const counter = toolbar.querySelector('.slide-counter')
const gallery = document.querySelector('.project-gallery')
let activeSlide = 0
let slideAnimation
function showSlide(index, direction = 0) {
  slideAnimation?.cancel()
  activeSlide = (index + slides.length) % slides.length
  for (const [position, slide] of slides.entries()) slide.hidden = position !== activeSlide
  counter.value = (activeSlide + 1) + ' / ' + slides.length
  if (direction && motionPreference.matches) {
    slideAnimation = slides[activeSlide].animate([
      { opacity: .25, transform: 'perspective(900px) translateX(' + direction * 28 + 'px) rotateY(' + direction * 14 + 'deg)' },
      { opacity: 1, transform: 'perspective(900px) translateX(0) rotateY(0)' },
    ], { duration: 420, easing: 'cubic-bezier(.2,.75,.2,1)' })
  }
}
if (slides.length > 1) {
  toolbar.hidden = false
  gallery.classList.add('is-carousel')
  function moveSlide(direction) {
    showSlide(activeSlide + direction, direction)
  }
  toolbar.querySelector('.slide-prev').addEventListener('click', () => moveSlide(-1))
  toolbar.querySelector('.slide-next').addEventListener('click', () => moveSlide(1))
  gallery.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      moveSlide(event.key === 'ArrowLeft' ? -1 : 1)
    }
  })
  showSlide(0)
}

const intro = document.querySelector('.intro-sequence')
const introScenes = [...intro.querySelectorAll('.intro-scene')]
const introControls = intro.querySelector('.intro-controls')
const introPlay = introControls.querySelector('.intro-play')
const introIcon = introPlay.querySelector('.intro-play-icon')
let introIndex = 0
let introTimer
let introPaused = !motionPreference.matches
let introVisible = false
let introHovered = false

function scheduleIntro() {
  clearTimeout(introTimer)
  if (!introPaused && !introHovered && introVisible && !document.hidden && !intro.contains(document.activeElement)) {
    introTimer = setTimeout(advanceIntro, 4800)
  }
}
function advanceIntro() {
  const leaving = introScenes[introIndex]
  introIndex = (introIndex + 1) % introScenes.length
  for (const scene of introScenes) {
    const active = scene === introScenes[introIndex]
    scene.classList.toggle('is-leaving', scene === leaving)
    scene.classList.toggle('is-current', active)
    if (active) scene.removeAttribute('aria-hidden')
    else scene.setAttribute('aria-hidden', 'true')
  }
  scheduleIntro()
}
function updateIntroPlayback() {
  introPlay.setAttribute('aria-pressed', String(introPaused))
  introIcon.textContent = introPaused ? '▶' : 'Ⅱ'
  scheduleIntro()
}

introControls.hidden = false
introPlay.addEventListener('click', () => {
  introPaused = !introPaused
  updateIntroPlayback()
})
introControls.querySelector('.intro-next').addEventListener('click', advanceIntro)
intro.addEventListener('click', event => {
  if (!introControls.contains(event.target) && matchMedia('(hover: none)').matches) {
    intro.classList.toggle('show-controls')
  }
})
intro.addEventListener('focusin', scheduleIntro)
intro.addEventListener('focusout', () => queueMicrotask(scheduleIntro))
document.addEventListener('visibilitychange', scheduleIntro)
motionPreference.addEventListener('change', () => {
  introPaused = !motionPreference.matches
  updateIntroPlayback()
})
new IntersectionObserver(([entry]) => {
  introVisible = entry.isIntersecting
  scheduleIntro()
}, { threshold: .25 }).observe(intro)
intro.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return
  introHovered = true
  scheduleIntro()
})
function resetIntroPointer() {
  introHovered = false
  intro.style.removeProperty('--intro-yaw')
  intro.style.removeProperty('--intro-pitch')
  intro.style.removeProperty('--intro-light-x')
  intro.style.removeProperty('--intro-light-y')
  scheduleIntro()
}
intro.addEventListener('pointerleave', resetIntroPointer)
intro.addEventListener('pointercancel', resetIntroPointer)
fineMotion.addEventListener('change', resetIntroPointer)
intro.addEventListener('pointermove', event => {
  if (!fineMotion.matches || event.pointerType !== 'mouse') return
  const bounds = intro.getBoundingClientRect()
  const x = clamp01((event.clientX - bounds.left) / bounds.width)
  const y = clamp01((event.clientY - bounds.top) / bounds.height)
  intro.style.setProperty('--intro-yaw', (x - .5) * 14 + 'deg')
  intro.style.setProperty('--intro-pitch', (.5 - y) * 12 + 'deg')
  intro.style.setProperty('--intro-light-x', x * 100 + '%')
  intro.style.setProperty('--intro-light-y', y * 100 + '%')
})
updateIntroPlayback()

const previewPointer = matchMedia('(hover: hover) and (pointer: fine)')
const motionCards = document.querySelectorAll('.motion-card')
for (const card of motionCards) {
  const trigger = card.querySelector('.card-disclosure')
  const detail = card.querySelector('.card-detail')
  let pinned = false
  let hovering = false
  let dismissed = false

  function syncDisclosure() {
    const expanded = pinned || (hovering && !dismissed)
    card.classList.toggle('is-expanded', expanded)
    trigger.setAttribute('aria-expanded', String(expanded))
    detail.setAttribute('aria-hidden', String(!expanded))
  }
  card.addEventListener('pointerenter', event => {
    if (!previewPointer.matches || event.pointerType !== 'mouse') return
    hovering = true
    syncDisclosure()
  })
  card.addEventListener('pointerleave', () => {
    hovering = false
    dismissed = false
    syncDisclosure()
  })
  trigger.addEventListener('click', () => {
    pinned = !pinned
    dismissed = !pinned
    syncDisclosure()
  })
  card.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || trigger.getAttribute('aria-expanded') !== 'true') return
    pinned = false
    dismissed = true
    syncDisclosure()
  })
  trigger.hidden = false
  card.classList.add('has-disclosure')
  syncDisclosure()
}

const featuredAnchor = document.querySelector('.project.featured')
const serviceAnchor = document.querySelector('.grid.services')
const serviceStops = [.99, .82, .65, .44]
const scrollLayers = [
  ...[...document.querySelectorAll('#projects > .kicker, #projects > h2, #services > .kicker, #services > h2')]
    .map(element => ({ element, start: .99, end: .78, x: -32, y: 34, angle: -14, scale: .97 })),
  {
    element: document.querySelector('.featured-copy'), anchor: featuredAnchor,
    start: .99, end: .77, x: -55, y: 38, angle: -18, scale: .94,
  },
  {
    element: document.querySelector('.project-cover'), anchor: featuredAnchor,
    start: .74, end: .42, x: 90, y: 66, angle: 42, scale: .78, initialOpacity: .09,
  },
  ...[...document.querySelectorAll('.projects > .motion-card')].map((element, index) => ({
    element, start: .98 - index * .05, end: .62 - index * .05,
    x: index % 2 ? 44 : -44, y: 58, angle: index % 2 ? 22 : -22, scale: .88,
  })),
  ...[...document.querySelectorAll('.services > .motion-card')].map((element, index) => ({
    element, anchor: serviceAnchor, start: serviceStops[index], end: serviceStops[index + 1],
    x: 0, y: 88, angle: -23, axis: '1 0.18 0', scale: .89, initialOpacity: .14,
  })),
].filter(layer => layer.element)

let scrollLayerFrame = 0
const compactLayers = matchMedia('(max-width: 690px)')

function documentTop(element) {
  let offset = 0
  for (let parent = element; parent; parent = parent.offsetParent) offset += parent.offsetTop
  return offset
}

function renderScrollLayers() {
  scrollLayerFrame = 0
  const height = document.documentElement.clientHeight
  const y = scrollY
  const canAnimate = motionPreference.matches && !menuOwnsMotion
  const narrow = compactLayers.matches
  const positions = scrollLayers.map(layer => {
    if (!canAnimate || layer.element.offsetWidth === 0) return 1
    const anchor = narrow ? layer.element : layer.anchor ?? layer.element
    const startLine = narrow ? .99 : layer.start
    const endLine = narrow ? .60 : layer.end
    const top = (documentTop(anchor) - y) / height
    return clamp01((startLine - top) / (startLine - endLine))
  })

  for (const [index, layer] of scrollLayers.entries()) {
    const progress = positions[index]
    if (progress === 1) {
      if (layer.animation) {
        layer.animation.cancel()
        layer.animation = undefined
      }
      continue
    }
    if (!layer.animation) {
      const axis = layer.axis ?? '0.22 1 0'
      // Individual transforms compose with the independent pointer tilt.
      layer.animation = layer.element.animate([
        {
          opacity: layer.initialOpacity ?? .22,
          translate: layer.x * (narrow ? .45 : 1) + 'px ' + layer.y * (narrow ? .7 : 1) + 'px',
          rotate: axis + ' ' + layer.angle + 'deg',
          scale: layer.scale,
        },
        { opacity: 1, translate: '0 0', rotate: axis + ' 0deg', scale: 1 },
      ], { duration: 1000, fill: 'both' })
      layer.animation.pause()
    }
    const eased = 1 - (1 - progress) ** 2
    layer.animation.currentTime = eased * 1000
  }
}

function requestScrollLayers() {
  if (!scrollLayerFrame) scrollLayerFrame = requestAnimationFrame(renderScrollLayers)
}

window.addEventListener('scroll', requestScrollLayers, { passive: true })
window.addEventListener('resize', requestScrollLayers)
motionPreference.addEventListener('change', requestScrollLayers)
compactLayers.addEventListener('change', () => {
  for (const layer of scrollLayers) {
    layer.animation?.cancel()
    layer.animation = undefined
  }
  requestScrollLayers()
})
const scrollLayerLayout = new ResizeObserver(requestScrollLayers)
scrollLayerLayout.observe(document.querySelector('main'))
requestScrollLayers()
