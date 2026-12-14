import { contact } from './contact.js'

const contactLinks = document.querySelector('#contact-links')
const channels = [
  ['Email', 'Viết cho Vuyen', 'Write to Vuyen', contact.email && 'mailto:' + contact.email],
  ['Hotline', 'Gọi trực tiếp', 'Call directly', contact.phone && 'tel:+84' + contact.phone.slice(1)],
  ['Vlancer', 'Hồ sơ freelance', 'Freelance profile', contact.vlancer],
  ['Upwork', 'Hợp tác qua Upwork', 'Work together on Upwork', contact.upwork],
]
for (const [label, title, englishTitle, url] of channels) {
  if (!url) continue
  const channel = document.createElement('div')
  channel.className = 'contact-channel'
  const heading = document.createElement('h3')
  heading.textContent = title
  heading.dataset.en = englishTitle
  const link = document.createElement('a')
  link.className = 'contact-link'
  link.textContent = label === 'Email' ? contact.email : label === 'Hotline' ? contact.phone : label
  link.href = url
  channel.append(heading, link)
  contactLinks.append(channel)
}
document.querySelector('#contact-pending').hidden = contactLinks.childElementCount > 0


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
  document.querySelectorAll('main h2, main h3, .contact h2, .contact h3, .tagline').forEach(title => {
    const bounds = title.getBoundingClientRect()
    if (bounds.bottom > 0 && bounds.top < innerHeight) animateHeading(title)
  })
}

for (const button of languageButtons) {
  button.addEventListener('click', () => setLanguage(button.dataset.lang))
}

const menuCluster = document.querySelector('.menu-cluster')
const menuButton = menuCluster.querySelector('.menu-toggle')
const nav = menuCluster.querySelector('#portfolio-nav')
const hasHover = matchMedia('(hover: hover) and (pointer: fine)')
let dismissMenuTimer
let menuPinned = false
const condensedNav = matchMedia('(max-width: 850px)')

function syncMenu(open = false) {
  clearTimeout(dismissMenuTimer)
  if (!open) menuPinned = false
  menuButton.setAttribute('aria-expanded', String(open))
  menuButton.hidden = !condensedNav.matches
  nav.hidden = condensedNav.matches && !open
}
menuCluster.classList.add('is-enhanced')
menuButton.addEventListener('click', () => {
  menuPinned = !menuPinned
  syncMenu(menuPinned)
})
menuCluster.addEventListener('pointerenter', event => {
  if (condensedNav.matches && hasHover.matches && event.pointerType === 'mouse') syncMenu(true)
})
menuCluster.addEventListener('pointerleave', () => {
  if (!menuPinned && !nav.contains(document.activeElement)) dismissMenuTimer = setTimeout(syncMenu, 180)
})
menuCluster.addEventListener('focusout', event => {
  if (!menuCluster.contains(event.relatedTarget) && !menuCluster.matches(':hover')) syncMenu()
})
document.addEventListener('pointerdown', event => {
  if (!menuCluster.contains(event.target) && !nav.hidden) syncMenu()
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && condensedNav.matches && !nav.hidden) {
    syncMenu()
    menuButton.focus()
  }
})
condensedNav.addEventListener('change', () => syncMenu())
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
function cancelMenuArrival() {
  for (const animation of menuArrivalAnimations) animation.cancel()
  menuArrivalAnimations = []
  menuOwnsMotion = false
  menuLandedAt = null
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

async function transitionMenuSection(section, hash, outgoing) {
  cancelMenuArrival()
  if (!motionPreference.matches || outgoing === section) {
    jumpToMenuSection(section, hash)
    return
  }

  menuOwnsMotion = true
  if (outgoing) {
    const exit = outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 190,
      easing: 'ease-in',
      fill: 'forwards',
    })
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
  const arrival = section.animate([
    { opacity: 0, transform: 'translateY(64px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ], { duration: 480, easing: 'cubic-bezier(.18,.75,.24,1)' })
  menuArrivalAnimations = [arrival]
  revealMenuLines(section, 85)
}

for (const link of navLinks) {
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const section = document.getElementById(link.hash.slice(1))
    if (!section) return
    event.preventDefault()
    const current = navLinks.findIndex(item => item.getAttribute('aria-current') === 'location')
    const outgoing = document.getElementById(navLinks[Math.max(0, current)].hash.slice(1))
    syncMenu()
    void transitionMenuSection(section, link.hash, outgoing)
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

function setupCarousel(region, controls, scenes, select, { delay, hoverArea = region, suspended = () => false }) {
  const toggle = controls.querySelector('.scene-play')
  const icon = toggle.querySelector('.scene-play-icon')
  const dots = [...controls.querySelectorAll('.scene-dot')]
  let index = 0
  let timer
  let visible = false
  let hovered = false
  let paused = !motionPreference.matches

  function schedule() {
    clearTimeout(timer)
    if (paused || !visible || hovered || suspended() || document.hidden || region.contains(document.activeElement)) return
    timer = setTimeout(() => show(index + 1), delay)
  }
  function show(next) {
    const previous = index
    index = (next + scenes.length) % scenes.length
    select(index, previous)
    for (const [position, dot] of dots.entries()) {
      if (position === index) dot.setAttribute('aria-current', 'true')
      else dot.removeAttribute('aria-current')
    }
    schedule()
  }
  function syncPlayback() {
    toggle.setAttribute('aria-pressed', String(paused))
    icon.textContent = paused ? '▶' : 'Ⅱ'
    schedule()
  }

  toggle.addEventListener('click', () => {
    paused = !paused
    syncPlayback()
  })
  for (const [position, dot] of dots.entries()) dot.addEventListener('click', () => show(position))
  region.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    show(index + (event.key === 'ArrowLeft' ? -1 : 1))
  })
  hoverArea?.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return
    hovered = true
    schedule()
  })
  hoverArea?.addEventListener('pointerleave', () => {
    hovered = false
    schedule()
  })
  const focusArea = hoverArea ?? region
  focusArea.addEventListener('focusin', schedule)
  focusArea.addEventListener('focusout', () => queueMicrotask(schedule))
  document.addEventListener('visibilitychange', schedule)
  motionPreference.addEventListener('change', () => {
    paused = !motionPreference.matches
    syncPlayback()
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .18
    schedule()
  }, { threshold: .18 }).observe(region)

  controls.hidden = false
  syncPlayback()
  show(0)
  return { show, schedule }
}

const gallery = document.querySelector('.project-gallery')
const slides = [...gallery.querySelectorAll('#station-slides figure')]
let slideAnimation
gallery.classList.add('is-carousel')
const projectPlayback = setupCarousel(gallery, gallery.querySelector('.slide-toolbar'), slides, (index, previous) => {
  slideAnimation?.cancel()
  for (const [position, slide] of slides.entries()) slide.hidden = position !== index
  if (index === previous || !motionPreference.matches) return
  const direction = index > previous ? 1 : -1
  slideAnimation = slides[index].animate([
    { opacity: .28, transform: 'perspective(900px) translateX(' + direction * 42 + 'px) rotateY(' + direction * 22 + 'deg)' },
    { opacity: 1, transform: 'perspective(900px) translateX(0) rotateY(0)' },
  ], { duration: 560, easing: 'cubic-bezier(.2,.75,.2,1)' })
}, { delay: 3200, suspended: () => document.querySelector('.project-viewer').open })

const projectViewer = document.querySelector('.project-viewer')
const openGallery = gallery.querySelector('.gallery-open')
const largeImage = projectViewer.querySelector('.viewer-image')
const largeCaption = projectViewer.querySelector('.viewer-caption')
const imageCount = projectViewer.querySelector('.viewer-count')
let viewedSlide = 0

function viewProjectSlide(index) {
  viewedSlide = (index + slides.length) % slides.length
  const source = slides[viewedSlide].querySelector('img')
  largeImage.src = source.currentSrc || source.src
  largeCaption.textContent = slides[viewedSlide].querySelector('figcaption').textContent
  imageCount.textContent = (viewedSlide + 1) + ' / ' + slides.length
}
openGallery.addEventListener('click', () => {
  viewProjectSlide(slides.findIndex(slide => !slide.hidden))
  projectViewer.showModal()
  projectPlayback.schedule()
})
for (const button of projectViewer.querySelectorAll('[data-step]')) {
  button.addEventListener('click', () => viewProjectSlide(viewedSlide + Number(button.dataset.step)))
}
projectViewer.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  viewProjectSlide(viewedSlide + (event.key === 'ArrowLeft' ? -1 : 1))
})
projectViewer.addEventListener('close', () => {
  openGallery.focus({ preventScroll: true })
  projectPlayback.show(viewedSlide)
})

const intro = document.querySelector('.intro-sequence')
const introScenes = [...intro.querySelectorAll('.intro-scene')]
const introControls = intro.querySelector('.intro-controls')
const chapters = [...document.querySelectorAll('.hero-chapter')]
const chapterCount = introControls.querySelector('.chapter-count')
setupCarousel(intro, introControls, introScenes, index => {
  intro.dataset.scene = String(index)
  for (const [position, chapter] of chapters.entries()) chapter.hidden = position !== index
  chapterCount.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(chapters.length).padStart(2, '0')
  for (const [position, scene] of introScenes.entries()) {
    const active = position === index
    scene.hidden = !active
    scene.classList.toggle('is-current', active)
    if (active && index > 0) scene.removeAttribute('aria-hidden')
    else scene.setAttribute('aria-hidden', 'true')
  }
}, { delay: 4600, hoverArea: null })
intro.addEventListener('click', event => {
  if (!introControls.contains(event.target) && !hasHover.matches) intro.classList.toggle('show-controls')
})

const portraitMotion = ['--portrait-x', '--portrait-y', '--intro-yaw', '--intro-pitch', '--intro-light-x', '--intro-light-y']
function resetPortrait() {
  for (const property of portraitMotion) intro.style.removeProperty(property)
}
intro.addEventListener('pointerleave', resetPortrait)
intro.addEventListener('pointercancel', resetPortrait)
fineMotion.addEventListener('change', resetPortrait)
intro.addEventListener('pointermove', event => {
  if (!fineMotion.matches || event.pointerType !== 'mouse') return
  const bounds = intro.getBoundingClientRect()
  const x = clamp01((event.clientX - bounds.left) / bounds.width)
  const y = clamp01((event.clientY - bounds.top) / bounds.height)
  intro.style.setProperty('--portrait-x', (x - .5) * 38 + 'px')
  intro.style.setProperty('--portrait-y', (y - .5) * 29 + 'px')
  intro.style.setProperty('--intro-yaw', (x - .5) * 22 + 'deg')
  intro.style.setProperty('--intro-pitch', (.5 - y) * 16 + 'deg')
  intro.style.setProperty('--intro-light-x', x * 100 + '%')
  intro.style.setProperty('--intro-light-y', y * 100 + '%')
})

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
const aboutAnchor = document.querySelector('#about')
const serviceStops = [.99, .82, .65, .44]
const scrollLayers = [
  { element: document.querySelector('.about-surface'), anchor: aboutAnchor, start: .99, end: .80, x: 0, y: 62, angle: -23, axis: '1 0 0', scale: .9, initialOpacity: .12, sharedOnNarrow: true },
  ...[...aboutAnchor.querySelectorAll('.kicker, h2, .body-copy, .focus-list')].map((element, index) => ({
    element, anchor: aboutAnchor, start: .80 - index * .06, end: .60 - index * .06,
    x: 0, y: 34, angle: -14, axis: '1 0 0', scale: .96, initialOpacity: .1, sharedOnNarrow: true,
  })),
  ...[...document.querySelectorAll('#projects > .kicker, #projects > h2, #services > .kicker, #services > h2')]
    .map(element => ({ element, start: .99, end: .61, x: -32, y: 44, angle: -14, scale: .97 })),
  {
    element: document.querySelector('.featured-copy'), anchor: featuredAnchor,
    start: .99, end: .64, x: -78, y: 88, angle: -17, scale: .92,
  },
  {
    element: document.querySelector('.project-gallery'), anchor: featuredAnchor,
    start: .82, end: .36, x: 95, y: 100, angle: 38, scale: .82, initialOpacity: .13,
  },
  ...[...document.querySelectorAll('.projects > .motion-card')].map((element, index) => ({
    element, start: .98 - index * .075, end: .56 - index * .075,
    x: index % 2 ? 100 : -100, y: 76, angle: index % 2 ? 28 : -28, scale: .84, initialOpacity: .17,
  })),
  ...[...document.querySelectorAll('.services > .motion-card')].map((element, index) => ({
    element, anchor: serviceAnchor, start: serviceStops[index], end: serviceStops[index + 1],
    x: (index - 1) * 92, y: index === 1 ? 108 : 72, angle: -27, axis: '1 ' + (index - 1) * .52 + ' 0', scale: .86, initialOpacity: .12,
  })),
  ...[...document.querySelectorAll('.motion-service, .process-list > li, .concept-art, .concept-section > div')].map(element => {
    const index = [...element.parentElement.children].indexOf(element)
    const direction = index % 3 - 1
    return {
      element, start: .99 - index % 3 * .045, end: .59 - index % 3 * .045,
      x: direction * 74, y: 66, angle: direction ? direction * 26 : -24,
      axis: direction ? '0.24 1 0' : '1 0 0', scale: .91, initialOpacity: .26,
    }
  }),
  ...[...document.querySelectorAll('.contact-channel')].map((element, index) => ({
    element, start: .99 - index * .045, end: .72 - index * .045,
    x: 0, y: 30, angle: -12, axis: '1 0 0', scale: .98, initialOpacity: .45,
  })),
].filter(layer => layer.element)

let scrollLayerFrame = 0
const compactLayers = matchMedia('(max-width: 690px)')

function documentTop(element) {
  let offset = 0
  for (let parent = element; parent; parent = parent.offsetParent) offset += parent.offsetTop
  return offset
}

let lastScrollLayerFrame = 0

function renderScrollLayers(now = performance.now()) {
  scrollLayerFrame = 0
  const height = document.documentElement.clientHeight
  const y = scrollY
  const canAnimate = motionPreference.matches && !menuOwnsMotion
  const narrow = compactLayers.matches
  const blend = 1 - Math.exp(-Math.min(48, Math.max(4, now - lastScrollLayerFrame)) / 120)
  lastScrollLayerFrame = now
  let stillMoving = false
  const positions = scrollLayers.map(layer => {
    if (!canAnimate || layer.element.offsetWidth === 0) return 1
    const useLocalRange = narrow && !layer.sharedOnNarrow
    const anchor = useLocalRange ? layer.element : layer.anchor ?? layer.element
    const startLine = useLocalRange ? .99 : layer.start
    const endLine = useLocalRange ? .53 : layer.end
    const top = (documentTop(anchor) - y) / height
    return clamp01((startLine - top) / (startLine - endLine))
  })

  for (const [index, layer] of scrollLayers.entries()) {
    const target = positions[index]
    const previous = layer.progress ?? target
    const progress = !canAnimate || Math.abs(previous - target) < .007
      ? target : previous + (target - previous) * blend
    layer.progress = progress
    stillMoving ||= progress !== target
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
    const eased = progress * progress * (3 - 2 * progress)
    layer.animation.currentTime = eased * 1000
  }
  if (stillMoving) requestScrollLayers()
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
