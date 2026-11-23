const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')
        entry.target.querySelectorAll('[data-count]').forEach(countUp)
        if (entry.target.dataset && entry.target.dataset.count) countUp(entry.target)
        observer.unobserve(entry.target)
      }
    })
  },
  { threshold: 0.15 }
)

function countUp(el) {
  if (el.dataset.done) return
  el.dataset.done = '1'
  const target = parseFloat(el.dataset.count)
  const decimals = String(el.dataset.count).includes('.') ? 1 : 0
  const steps = 60
  let i = 0
  const timer = setInterval(() => {
    i++
    const value = (target * i) / steps
    el.textContent = decimals ? value.toFixed(1) : Math.round(value).toLocaleString('en-US')
    if (i >= steps) clearInterval(timer)
  }, 25)
}

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
