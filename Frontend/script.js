const stripe = Stripe("pk_live_51T4LxPLMIWegun1GlxSrcDEMryrr3gU5bPzUWLkaq9hmQwXW7Bla7vcutBueC39NOEB01AGJMDr9BV8Yn8znJu8y00SOJsfa4c");
let elements;

// catálogo
const mangas = [
  { id:1, nombre:"Naruto Vol.1", precio:2, img:"assets/naruto.jpg", liked:false },
  { id:2, nombre:"One Piece Vol.1", precio:2, img:"assets/onepiece.jpg", liked:false },
  { id:3, nombre:"Attack on Titan", precio:2, img:"assets/Attack on Titan.jpg", liked:false },
  { id:4, nombre:"Dragon Ball Vol.1", precio:2, img:"assets/DragonBall.jpg", liked:false },
  { id:5, nombre:"Demon Slayer Vol.1", precio:2, img:"assets/DS.jpg", liked:false },
  { id:6, nombre:"Jujutsu Kaisen Vol.1", precio:2, img:"assets/JJK.jpg", liked:false },
  { id:7, nombre:"Tokyo Revengers Vol.1", precio:2, img:"assets/Tokyo.jpg", liked:false },
  { id:8, nombre:"Chainsaw Man Vol.1", precio:2, img:"assets/chainsaw.jpg", liked:false },
  { id:9, nombre:"Monster", precio:2, img:"assets/Monster.jpg", liked:false },
  { id:10, nombre:"Tokyo Ghoul Vol.11", precio:2, img:"assets/tokyoghoul.jpg", liked:false },
  { id:11, nombre:"My Hero Academia", precio:2, img:"assets/mha.jpg", liked:false }
];

let carrito = [];

const cont = document.getElementById("mangas");

// render mangas
function renderMangas(){
  cont.innerHTML = "";

  mangas.forEach(m => {
    cont.innerHTML += `
      <div class="card">

        <span class="like" onclick="toggleLike(${m.id})">
          ${m.liked ? "❤️" : "🖤"}
        </span>

        <img src="${m.img}">
        <p>${m.nombre}</p>
        <p>$${m.precio}</p>

        <button onclick="agregar(${m.id})">Agregar</button>
      </div>
    `;
  });
}

renderMangas();

//  laiki
window.toggleLike = (id) => {
  const manga = mangas.find(m => m.id === id);
  manga.liked = !manga.liked;
  renderMangas();
};

// ➕ agregar
window.agregar = (id) => {
  const manga = mangas.find(m => m.id === id);
  carrito.push(manga);
  actualizarCarrito();
};

// eliminar
window.eliminar = (index) => {
  carrito.splice(index,1);
  actualizarCarrito();
};

// actualizar carrito
function actualizarCarrito(){
  const items = document.getElementById("cart-items");
  const totalEl = document.getElementById("total");
  const count = document.getElementById("cart-count");

  items.innerHTML = "";
  let total = 0;

  carrito.forEach((m, index) => {
    total += m.precio;

    items.innerHTML += `
      <div>
        ${m.nombre} - $${m.precio}
        <button onclick="eliminar(${index})">x</button>
      </div>
    `;
  });

  totalEl.textContent = total;
  count.textContent = carrito.length;
}

// abrir carrito
window.toggleCart = () => {
  const cart = document.getElementById("cart");
  cart.style.display = cart.style.display === "block" ? "none" : "block";
};

// pagar
window.pagar = async () => {
  if(carrito.length === 0){
    alert("Carrito vacío");
    return;
  }

  // abre modal primero
  document.getElementById("modal").style.display="flex";

  try {
    const total = carrito.reduce((sum,m)=>sum+m.precio,0);

    // limpiar antes de montar
    document.getElementById("payment-element").innerHTML = "";

    const res = await fetch(`${BACKEND_URL}/create-payment-intent`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ amount: total })
    });

    const data = await res.json();

    if(!data.clientSecret){
      throw new Error("No llegó clientSecret");
    }

    elements = stripe.elements({
      clientSecret: data.clientSecret
    });

    const paymentElement = elements.create("payment");
    paymentElement.mount("#payment-element");

  } catch (error) {
    console.error("ERROR:", error);
    alert("Error al conectar con el servidor");
  }
};

//  cerrar modal
window.cerrarPago = () => {
  document.getElementById("modal").style.display="none";
};

// confirmar pago
document.getElementById("payment-form").addEventListener("submit", async (e)=>{
  e.preventDefault();

  const { error, paymentIntent } = await stripe.confirmPayment({
    elements,
    redirect:"if_required"
  });

  if(error){
    document.getElementById("error-message").textContent = error.message;
    return;
  }

  if(paymentIntent && paymentIntent.status==="succeeded"){
    alert("Compra exitosa");

    carrito = [];
    actualizarCarrito();
    cerrarPago();
  }
});

// la PWA (FUERA DE TODO)
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/service-worker.js")
    .then(() => console.log("PWA lista"))
    .catch(err => console.log("Error SW:", err));
}