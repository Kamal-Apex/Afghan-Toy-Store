"use strict";

// ==============================
// متغیرها و المان‌های DOM
// ==============================

let filteredProducts = [...products];

const searchInput = document.querySelector('input[name="search-input"]');
const nameInput = document.querySelector('input[name="name"]');
const priceInput = document.querySelector('input[name="price"]');
const categoryInput = document.querySelector('input[name="category"]');
const quantityInput = document.querySelector('input[name="quantity"]');
const imageInput = document.querySelector('input[name="image"]');
const descriptionInput = document.querySelector('textarea[name="description"]');

const productContainer = document.querySelector(".products");
const itemsCartContainer = document.querySelector("#cart-body");
const addProductButton = document.querySelector("#add-product");

// ==============================
// جستجوی محصولات
// ==============================

searchInput.addEventListener("keyup", (event) => {
  const searchValue = event.target.value.toLowerCase().trim();

  filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchValue)
  );

  productsRenderer();
});

// ==============================
// افزودن محصول جدید
// ==============================

const addNewProduct = () => {
  // بررسی اعتبار ورودی‌ها
  if (
    nameInput.value.trim() === "" ||
    priceInput.value === "" ||
    categoryInput.value.trim() === "" ||
    quantityInput.value === ""
  ) {
    alert("Please fill all required fields");
    return;
  }

  // ساخت شیء محصول جدید
  const newProduct = {
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    category: categoryInput.value.trim(),
    quantity: Number(quantityInput.value),
    description: descriptionInput.value.trim(),
    image: "",
    isAdded: false,
  };

  // دریافت تصویر (از فایل یا آدرس متنی)
  if (imageInput.files && imageInput.files.length > 0) {
    newProduct.image = URL.createObjectURL(imageInput.files[0]);
  } else {
    newProduct.image = imageInput.value.trim();
  }

  products.push(newProduct);
  filteredProducts = [...products];

  productsRenderer();
  resetInputs();
  scrollToTop();
};

// ==============================
// رندر محصولات
// ==============================

const productsRenderer = () => {
  const productItems = filteredProducts.map((product) => {
    const realIndex = products.indexOf(product);
    return productItem(product, realIndex);
  });

  productContainer.innerHTML = productItems.join("");
  attachAddToCartHandlers();
};

// ==============================
// کارت محصول
// ==============================

const productItem = (product, index) => `
  <div class="product-card">
    <img src="${product.image}" alt="${product.name}" />
    <h3>${product.name}</h3>
    <p>${toUpperString(product.category)}</p>
    <div class="price">${product.price} AFN</div>
    <button data-index="${index}" class="product-add-cart">
      ${product.isAdded ? "Added!" : "Add to Cart"}
    </button>
  </div>
`;

// ==============================
// مدیریت دکمه‌های Add to Cart
// ==============================

const attachAddToCartHandlers = () => {
  const buttons = document.querySelectorAll(".product-add-cart");

  buttons.forEach((button) => {
    const productIndex = Number(button.getAttribute("data-index"));
    const product = products[productIndex];

    // تنظیم ظاهر اولیه دکمه
    if (product.isAdded) {
      button.style.backgroundColor = "gray";
      button.innerHTML = "Added!";
    } else {
      button.style.backgroundColor = "lightblue";
      button.innerHTML = "Add to Cart";
    }

    // رویداد کلیک
    button.addEventListener("click", () => {
      const mainProduct = products[productIndex];

      if (mainProduct.isAdded) {
        alert("The Product has already been added");
        return;
      }

      const userQuantity = Number(prompt(`Enter quantity for ${mainProduct.name}`));

      if (isNaN(userQuantity) || userQuantity <= 0) {
        alert("Invalid quantity!");
        return;
      }

      if (userQuantity > mainProduct.quantity) {
        alert(`Only ${mainProduct.quantity} items available`);
        return;
      }

      // ساخت آیتم سبد خرید
      const cartItem = {
        name: mainProduct.name,
        price: mainProduct.price,
        category: mainProduct.category,
        quantity: userQuantity,
        total: mainProduct.price * userQuantity,
        product_id: productIndex,
      };

      cartitems.push(cartItem);
      mainProduct.isAdded = true;

      itemsCartRenderer();
      productsRenderer();
    });
  });
};

// ==============================
// رندر سبد خرید
// ==============================

const itemsCartRenderer = () => {
  const itemRows = cartitems.map((item, index) => `
    <tr>
      <td>${item.name}</td>
      <td>${toUpperString(item.category)}</td>
      <td>${item.quantity}</td>
      <td>${item.price} AFN</td>
      <td>${item.total} AFN</td>
      <td>
        <button class="item-cart-delete" data-index="${index}">Delete</button>
      </td>
    </tr>
  `);

  // محاسبه جمع‌ها
  const totalQuantity = cartitems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartitems.reduce((sum, item) => sum + item.price, 0);
  const totalAmount = cartitems.reduce((sum, item) => sum + item.total, 0);

  // ردیف جمع‌بندی
  const summaryRow = `
    <tr>
      <td>Total</td>
      <td></td>
      <td>${totalQuantity}</td>
      <td>${totalPrice} AFN</td>
      <td>${totalAmount} AFN</td>
      <td></td>
    </tr>
  `;

  itemRows.push(summaryRow);
  itemsCartContainer.innerHTML = itemRows.join("");

  // اتصال رویداد حذف
  document.querySelectorAll(".item-cart-delete").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.getAttribute("data-index"));
      const productId = cartitems[index].product_id;

      products[productId].isAdded = false;
      cartitems.splice(index, 1);

      productsRenderer();
      itemsCartRenderer();
    });
  });
};

// ==============================
// ابزارهای کمکی
// ==============================

const resetInputs = () => {
  nameInput.value = "";
  priceInput.value = "";
  categoryInput.value = "";
  quantityInput.value = "";
  imageInput.value = "";
  descriptionInput.value = "";
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const toUpperString = (text) => {
  if (!text) return "";
  return text[0].toUpperCase() + text.slice(1);
};

// ==============================
// رویداد افزودن محصول
// ==============================

addProductButton.addEventListener("click", (event) => {
  event.preventDefault();
  addNewProduct();
});

// ==============================
// رندر اولیه
// ==============================

productsRenderer();
itemsCartRenderer();