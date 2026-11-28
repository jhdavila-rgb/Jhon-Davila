const root = document.documentElement;
const header = document.querySelector('.header');
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const themeToggle = document.querySelector('#theme-toggle');
const backToTop = document.querySelector('#back-to-top');

const savedTheme = localStorage.getItem('jd-theme');
if (savedTheme) root.dataset.theme = savedTheme;

themeToggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem('jd-theme', next);
  themeToggle.setAttribute('aria-label', next === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
});

navToggle.addEventListener('click', () => {
  const open = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!open));
  navMenu.classList.toggle('open', !open);
});
navMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navToggle.setAttribute('aria-expanded', 'false');
  navMenu.classList.remove('open');
}));

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
  backToTop.classList.toggle('visible', window.scrollY > 700);
}, {passive:true});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav-menu a')];
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  });
}, {rootMargin:'-35% 0px -55% 0px'});
sections.forEach(section => sectionObserver.observe(section));

document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    document.querySelectorAll('.project-card').forEach(card => {
      card.classList.toggle('hidden', filter !== 'todos' && !card.dataset.category.includes(filter));
    });
  });
});

const projectData = {
  1:{title:'Planeación estratégica de mercadeo automotor',category:'Marketing · Sector automotor · Negocios',description:'Participación en la construcción de propuestas de planeación estratégica de marketing para marcas del sector automotor, incluyendo calendarios de actividades, presupuestos, indicadores y proyecciones.',tools:'Estrategia, marketing, análisis de mercado, planeación y seguimiento ejecutivo.'},
  2:{title:'Eventos y experiencias de marca',category:'Marketing experiencial · Eventos · Comunicación',description:'Apoyo en iniciativas comerciales y eventos orientados al posicionamiento de marcas automotrices, generación de oportunidades y fortalecimiento de la experiencia del cliente.',tools:'Gestión de eventos, comunicación comercial, coordinación y activación de marca.'},
  3:{title:'Gestión de landing pages',category:'Marketing digital · UX/UI · Generación de leads',description:'Participación en procesos de actualización, optimización y gestión de requerimientos para páginas de aterrizaje, formularios comerciales y generación de leads.',tools:'Shopify, herramientas web, Google Forms, gestión de formularios y optimización digital.'},
  4:{title:'Análisis de indicadores de marketing',category:'KPI · Inteligencia de negocios · Analítica',description:'Seguimiento de resultados comerciales, campañas digitales, inversiones publicitarias e indicadores relacionados con el desempeño de marketing.',tools:'Excel, Power BI, Looker Studio, Salesforce y visualización de datos.'},
  5:{title:'Diseño gráfico y branding',category:'Branding · Creatividad · Comunicación visual',description:'Desarrollo de propuestas de identidad visual, piezas publicitarias, contenido digital y conceptos gráficos para marcas y emprendimientos.',tools:'Canva, herramientas de diseño gráfico y plataformas de generación de imágenes con IA.'},
  6:{title:'Inteligencia artificial aplicada a procesos creativos',category:'IA · Innovación · Automatización',description:'Exploración de herramientas de inteligencia artificial para la generación de contenido, conceptualización de campañas, diseño visual y optimización de tareas.',tools:'ChatGPT, Open WebUI, modelos Qwen y herramientas de generación de imagen y video.'}
};
const modal = document.querySelector('#project-modal');
document.querySelectorAll('.project-open').forEach(button => {
  button.addEventListener('click', () => {
    const data = projectData[button.closest('.project-card').dataset.project];
    document.querySelector('#modal-category').textContent = data.category;
    document.querySelector('#modal-title').textContent = data.title;
    document.querySelector('#modal-description').textContent = data.description;
    document.querySelector('#modal-tools').textContent = data.tools;
    modal.showModal();
    document.body.classList.add('modal-open');
  });
});
document.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('close', () => document.body.classList.remove('modal-open'));
modal.addEventListener('click', event => {
  if (event.target === modal) modal.close();
});

const form = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.checkValidity()) {
    formStatus.textContent = 'Completa los campos requeridos y acepta la autorización.';
    form.reportValidity();
    return;
  }
  const endpoint = document.body.dataset.contactEndpoint;
  if (!endpoint) {
    formStatus.textContent = 'El servicio de envío aún no está configurado. Utiliza el correo o WhatsApp disponibles.';
    return;
  }
  const submit = form.querySelector('.form-submit');
  submit.disabled = true;
  formStatus.textContent = 'Enviando…';
  try {
    const response = await fetch(endpoint, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form).entries()))});
    if (!response.ok) throw new Error('Request failed');
    form.reset();
    formStatus.textContent = 'Mensaje enviado correctamente.';
  } catch {
    formStatus.textContent = 'No fue posible enviar el mensaje. Intenta nuevamente o usa el correo profesional.';
  } finally {
    submit.disabled = false;
  }
});

