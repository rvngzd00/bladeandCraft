export async function activateMotion() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  try {
    const { gsap } = await import('gsap')
    const { ScrollTrigger } = await import('gsap/ScrollTrigger')
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      gsap.to('.chair-art', {
        y: 45,
        rotation: -4,
        scale: 0.94,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
      gsap.utils
        .toArray('.reveal-line')
        .forEach((el) =>
          gsap.fromTo(
            el,
            { scaleX: 0.15 },
            {
              scaleX: 1,
              duration: 0.85,
              transformOrigin: 'left',
              scrollTrigger: { trigger: el, start: 'top 92%', once: true },
            },
          ),
        )
    })
    return () => ctx.revert()
  } catch (e) {
    return () => {}
  }
}
