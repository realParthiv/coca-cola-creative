class CinematicAnimationController {
  constructor(frameCount = 135, framesPath = './frames/') {
    this.frameCount = frameCount;
    this.framesPath = framesPath;
    this.frames = [];
    this.canvas = document.getElementById('animationCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.currentFrame = 0;
    this.preloadFrames().then(() => this.init());
  }

  async preloadFrames() {
    const promises = Array.from({ length: this.frameCount }, (_, i) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.src = `${this.framesPath}${String(i + 1).padStart(4, '0')}.jpg`;
        img.onload = () => { this.frames[i] = img; resolve(); };
        img.onerror = resolve; // skip missing
      });
    });
    await Promise.all(promises);
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('scroll', () => this.onScroll());
    this.render();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  onScroll() {
    const scrollPos = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = Math.min(scrollPos / docHeight, 1);
    this.currentFrame = Math.floor(progress * (this.frameCount - 1));
  }

  render() {
    const frame = this.frames[this.currentFrame];
    if (frame) {
      // Cover-fit calculation
      const scale = Math.max(this.canvas.width / frame.width, this.canvas.height / frame.height);
      const x = (this.canvas.width - frame.width * scale) / 2;
      const y = (this.canvas.height - frame.height * scale) / 2;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.drawImage(frame, x, y, frame.width * scale, frame.height * scale);
    }
    requestAnimationFrame(() => this.render());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Reduced motion check
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { 
    document.documentElement.style.setProperty('--transition-duration', '0.01s'); 
  }

  // Intersection Observer for animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.variant-card, .section-header, .feature-item').forEach(el => {
    observer.observe(el);
  });

  // Ripple effect on buttons
  document.querySelectorAll('.cta-button').forEach(button => {
    button.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const circle = document.createElement('span');
      circle.classList.add('ripple');
      circle.style.left = `${x}px`;
      circle.style.top = `${y}px`;

      this.appendChild(circle);

      setTimeout(() => circle.remove(), 600);
    });
  });

  // Init Controller
  new CinematicAnimationController(135, './frames/');
});
