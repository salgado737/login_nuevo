let cart = [];
let selectedColor = ``;

//llamamos a los elementos del DOM
const cartToggle = document.getElementById(`cartToggle`);
const cartSidebar = document.getElementById(`cartSidebar`);
const closeCart = document.getElementById(`closeCart`);
const overlay = document.getElementById(`overlay`)
const cartCount = document.getElementById(`cartCount`)
const cartItems = document.getElementById(`cartItems`);
const emptyCartMessage = document.getElementById(`emptyCartMessage`);
const cartTotal = document.getElementById(`cartTotal`);
const checkoutBtn = document.getElementById(`checkoutBtn`);

//inicializar la apliacion
function init(){
    loadCart();
    setupEventListeners();
    updateCartUI();
}

//Configurar todos los eventos
function setupEventListeners(){
    //cartToggle
    cartToggle.addEventListener(`click`,toggleCart);
    //close cart
    closeCart.addEventListener(`click`, toggleCart);
    //cubrir hacer click en close cart
    overlay.addEventListener(`click`, toggleCart);
    //adiciona una nueva tarjeta
    document.querySelectorAll(`.add-to-cart`).forEach(button =>{
        button.addEventListener(`click`, addToCartHandler);
    });
    //seleccion del color
    document.querySelectorAll(`.color-option`).forEach (button =>{
        button.addEventListener(`click`,selectColor)
    });
    //verificar el boton
    checkoutBtn.addEventListener(`click`,checkout);
}
//visualizar toggle cart 
function toggleCart(){
    cartSidebar.classList.toggle(`open`);
    overlay.classList.toggle(`active`);
    document.body.classList.toggle(`no-scroll`);
}
//manejar la seleccion de color
function selectColor(e){
    const colorButton = e.target;
    //eliminar del formulario
    const colorOptions = colorButton.parentElement.querySelectorAll(`.color-option`);
    colorOptions.forEach(btn => btn.classList.remove(`active`));
    //adicionar
    colorButton.classList.add(`active`);
    //carrito selecciona color
    selectedColor = colorButton.getAttribute(`data-color`);
}



//agregar ala carrito de compras
function addToCartHandler(e){
    const button = e.target;
    const id = button.getAttribute(`data-id`);
    const name = button.getAttribute(`date-name`);
    const price = parseFloat(button.getAttribute(`data-price`));
    
    //obtener el color seleccionado o usar la primera opcion como predeterminado
    const colorOptions = button.parentElement.querySelectorAll(`.color-option`);
    let color = selectedColor;
    
    if(!color && colorOptions.length > 0){
        color = colorOptions[0].getAttribute(`data-color`);
        colorOptions[0].classList.add(`active`);
    }

    addToCart(id, name, price, color);
    
    //mostrar notificación
    showNotification(`${name} agregado al carrito`);    
}

//añadir articulos al carrito
function addToCart(id, name, price, color){
    //comprobar si el articulo ya existe en el carrito
    const existingItemIndex = cart.findIndex(item => item.id === id && item.color === color
    );
    if(existingItemIndex !== -1){
        //cantidad de incremento
        cart[existingItemIndex].quantity += 1;    
    } else{
        //agregar nuevo elemento
        cart.push({
            id, 
            name,
            price,
            color,
            quantity: 1
        })
    }
    //guardar carrito y actualizar la interfaz del usuario
    saveCart();
    updateCartUI();

    //abrir el carrito si esta cerrado 
    if (!cartSidebar.classList.contains(`open`)){
        toggleCart();
    }
}

//Quitar articulo del carrito
function removeFromCart(id, color){
    cart = cart.filter(item => !(item.id === id && item.color === color));
    saveCart();
    updateCartUI();
}
//actualizar cantidad de articulo
function updateQuantity(id, color, newQuantity){
    const itemIndex = cart.findIndex(item =>
        item.id === id && item.color === color
    );

    if (itemIndex !== -1){
        if (newQuantity <=0){
            removeFromCart(id, color);
        } else {
            cart[itemIndex].quantity = newQuantity;
            saveCart();
            updateCartUI();
        }
    }
}

//guardar carrito em locarlStorage
function saveCart(){
    localStorage.setItem(`shoppingCart`,JSON.stringify(cart)); 
}

//cargar carrito desde localstorage
function loadCart(){
    const savedCart = localStorage.getItem(`shoppingCart`);
    if(savedCart){
        cart = JSON.parse(savedCart);
    }
}

//actualizar la interfaz del usuario del carrito
function updateCartUI(){
    //actualizar el recuento de carritos
    const totalItems = cart.reduce((total,item)=>total+item.quantity,0);
    cartCount.textContent = totalItems;
    //actualizar articulos el carrito
    if(cart.length === 0){
        emptyCartMessage.style.display = `block`;
        cartItems.innerHTML = `<p class="empty-cart-message">Tu carrito esta vacio</p>`;
    }
    else{
        emptyCartMessage.style.display = `none`;
        renderCartItems();
    }
    //actualizar total
    updateCartTotal();
}

//Renderizar articulos del carrito
function renderCartItems(){
    cartItems.innerHTML = ``;

    cart.forEach(item => {
        const cartItemElement = document.createElement(`div`);
        cartItemElement.className = `cart-item`;
        cartItemElement.innerHTML = `
        <div class = "cart-item-image">
            <img src="https://placeholder-image-service.onrender.com/image/60x60?prompt-Fashion%20product%20thumbnail&id-thumb-${item.id}" alt="Miniatura de ${item.name}">
        </div>
        <div class="cart-item-details">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-color">Color:${item.color}</div>
            <div class="cart-item-price">$${item.price.toFixed(2)}</div>
            <div class="cart-item-controls">
                <div class="quantity-control">
                    <button class="quantity-btn decrease" data-id="${item.id}" data-color="${item.color}"> - </button>
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-id="${item.id}" data-color="${item.color}">
                    <button class="quantity-btn increase" data-id="${item.id}" data-color="${item.color}"> + </button>
                </div>
                <button class="remove-item" data-id="${item.id}" data-color="${item.color}">Eliminar</button>
            </div>
        </div>
        `;
        cartItems.appendChild(cartItemElement);
    });

    //Agregar detectores de eventos a los controles de cantidad
    document.querySelectorAll(`.quantity-btn.decrease`).forEach(button =>{
        button.addEventListener(`click`, function(){
            const id = this.getAttribute(`data-id`);
            const color = this.getAttribute(`data-color`);
            const item = cart.find(item => item.id === id && item.color === color);
            if (item){
                updateQuantity(id, color, item.quantity - 1);
            }
        });
    });
    document.querySelectorAll(`.quantity-btn.increase`).forEach(button =>{
        button.addEventListener(`click`, function(){
            const id = this.getAttribute(`data-id`);
            const color = this.getAttribute(`data-color`);
            const item = cart.find(item => item.id === id && item.color === color);
            if (item){
                updateQuantity(id, color, item.quantity + 1);
            }
        })
    });
    document.querySelectorAll(`.quantity-input`).forEach(input =>{
        input.addEventListener(`change`,function(){
            const id = this.getAttribute(`data-id`);
            const color = this.getAttribute(`data-color`);
            const newQuantity = parseInt(this.value) || 1;
            updateQuantity(id, color, newQuantity);
        });
    });
    document.querySelectorAll(`.remove-item`).forEach(button =>{
        button.addEventListener(`click`,function(){
            const id = this.getAttribute(`data-id`);
            const color = this.getAttribute(`data-color`);
            removeFromCart(id, color);
        });
    });
}

//Actualizar el total del carrito
function updateCartTotal(){
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `${total.toFixed(2)}`;
}


//proces de pago
function checkout(){
    if (cart.length === 0){
        alert (`Tu carrito esta vacio. Agregue algunos productos antes de finalizar la compra`);
        return;
    }
    const confirmed = confirm(`¿Estas seguro de que quieres finalizar tu compra por un total de ${cartTotal.textContent}?`);
    
    if (confirmed){
        //en una aplicacion real, esto redirigirìa a una pagina de pago.
        //o proceso el pago. Para esta demostracion, solo mostraremos un mensaje.
        alert (`¡Compra realizada con éxito! Gracias por tu compra.`);
       
        //limpiar Carrito
        cart = [];
        saveCart();
        updateCartUI();
        toggleCart();
    }
}

//Mostrar notificacion
function showNotification(message){
    //Crear elemento de notificacion
    const notification = document.createElement(`div`);
    notification.className = `notification`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background; #27ae60;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        z-index: 1000;
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.3s, transform 0.3s;
    `;

    document.body.appendChild(notification);

    //animar en 
    setTimeout(() =>{
        notification.style.opacity = `1`;
        notification.style.transform = `translateY(0)`;
    }, 10);

    //Animar y eliminar despues de 3 segundos
    setTimeout(() => {
        notification.style.opacity = `0`;
        notification.style.transform = `translateY(20px)`;

        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

//Inicializar la aplicacion cuando se carga el DOM
document.addEventListener(`DOMContentLoaded`,init);




