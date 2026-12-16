let coffeeProducts = [];

function calculateCoffee(personas, tazas, metodo = "filtro") {
  if (!Number.isInteger(personas) || personas <= 0 || !Number.isInteger(tazas) || tazas <= 0) {
    throw new Error("Personas y tazas deben ser enteros positivos.");
  }
  const gramosPorTaza = metodo === "espresso" ? 8 : 12;
  const gramosMes = personas * tazas * 30 * gramosPorTaza;
  const bolsas = Math.ceil(gramosMes / 250);
  const molienda = metodo === "prensa" ? "Gruesa" : metodo === "espresso" ? "Fina" : "Media";
  return { gramosMes, bolsas, molienda };
}

function createProductCard(product) {
  const article = document.createElement("article");
  article.className = "product-card";
  const icon = document.createElement("div");
  icon.className = "product-icon";
  icon.setAttribute("role", "img");
  icon.setAttribute("aria-label", `Fotografía de ${product.nombre}`);
  const image = document.createElement("img");
  image.src = product.imagen || "img/empaque.svg";
  image.alt = `Fotografía de ${product.nombre}`;
  image.loading = "lazy";
  image.width = 360;
  image.height = 150;
  icon.replaceChildren(image);
  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = product.categoria;
  const title = document.createElement("h3");
  title.textContent = product.nombre;
  const desc = document.createElement("p");
  desc.textContent = product.descripcion;
  const foot = document.createElement("div");
  foot.className = "product-foot";
  const price = document.createElement("strong");
  price.textContent = `S/ ${Number(product.precio).toFixed(2)}`;
  const grind = document.createElement("span");
  grind.textContent = product.molienda;
  foot.append(price, grind);
  article.append(icon, category, title, desc, foot);
  return article;
}

async function loadProducts() {
  try {
    const response = await fetch("data/productos.json");
    if (!response.ok) throw new Error("No se pudo cargar el catálogo.");
    coffeeProducts = await response.json();
    renderProducts(coffeeProducts);
  } catch (error) {
    document.querySelectorAll("#product-grid, #featured-products").forEach((grid) => {
      grid.textContent = "El catálogo no está disponible.";
    });
  }
}

function renderProducts(items) {
  const grid = document.getElementById("product-grid");
  if (grid) {
    grid.replaceChildren(...items.map(createProductCard));
  }
  const featured = document.getElementById("featured-products");
  if (featured) {
    featured.replaceChildren(...items.slice(0, 3).map(createProductCard));
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  const filter = document.getElementById("category-filter");
  if (filter) {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("categoria");
    if (requested && [...filter.options].some((option) => option.value === requested)) filter.value = requested;
    filter.addEventListener("change", () => {
      const items = filter.value === "Todas" ? coffeeProducts : coffeeProducts.filter((item) => item.categoria === filter.value);
      renderProducts(items);
    });
  }

  const calculator = document.getElementById("coffee-calculator");
  if (calculator) {
    calculator.addEventListener("submit", (event) => {
      event.preventDefault();
      const people = Number(document.getElementById("people").value);
      const cups = Number(document.getElementById("cups").value);
      const method = document.getElementById("method").value;
      const result = document.getElementById("calculator-result");
      try {
        if (!calculator.reportValidity()) return;
        const amount = calculateCoffee(people, cups, method);
        result.textContent = `Necesitas aproximadamente ${amount.gramosMes.toLocaleString("es-PE")} g al mes (${amount.bolsas} bolsa${amount.bolsas === 1 ? "" : "s"} de 250 g). Recomendamos molienda ${amount.molienda.toLowerCase()}.`;
      } catch (error) {
        result.textContent = error.message;
      }
    });
  }

  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const button = item.querySelector(".faq-question");
    const panel = item.querySelector(".faq-answer");
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });
  });

  const slides = [...document.querySelectorAll(".testimonial-slide")];
  if (slides.length) {
    let current = 0;
    const show = (index) => {
      slides.forEach((slide, i) => slide.hidden = i !== index);
      current = index;
    };
    show(0);
    document.getElementById("prev-testimonial")?.addEventListener("click", () => show((current - 1 + slides.length) % slides.length));
    document.getElementById("next-testimonial")?.addEventListener("click", () => show((current + 1) % slides.length));
  }

  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => openLightbox(item));
  });
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;
      const phone = document.getElementById("phone").value;
      if (!/^9\d{8}$/.test(phone)) {
        document.getElementById("phone-error").textContent = "Ingresa un celular peruano de 9 dígitos.";
        return;
      }
      document.getElementById("form-status").textContent = "Gracias. Tu consulta fue registrada de forma simulada.";
      contactForm.reset();
    });
  }
});

function openLightbox(item) {
  const dialog = document.getElementById("lightbox");
  if (!dialog) return;
  const image = dialog.querySelector("#lightbox-image");
  const source = item.querySelector(".gallery-art img");
  if (image && source) {
    image.src = source.src;
    image.alt = source.alt || "Fotografía ampliada";
  }
  dialog.showModal();
}
