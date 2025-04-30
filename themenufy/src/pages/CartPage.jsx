import React, { useState } from "react";

const CartPage = () => {
  const [cart, setCart] = useState([
    {
      id: 3,
      name: "Pizza Margherita",
      description: "Tomates, mozzarella, basilic frais.",
      price: 15,
      category: "🍕 Pizzas",
      image: "/kits/pizza.jpg",
    },
    {
      id: 4,
      name: "Tiramisu Classique",
      description: "Un dessert italien incontournable.",
      price: 7,
      category: "🍰 Desserts",
      image: "/kits/tiramisu.jpg",
    },
  ]);

  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [deliveryMethod, setDeliveryMethod] = useState("pickup");

  const [userInfo, setUserInfo] = useState({
    name: "",
    address: "",
    phone: "",
  });

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const handleOrder = () => {
    alert("Commande validée !");
    // Rediriger ou appeler une API pour valider la commande
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserInfo({
      ...userInfo,
      [name]: value,
    });
  };

  return (
    <div className="min-h-screen py-20 px-8 bg-gradient-to-br from-[#ebb6a9] via-white to-[#ebb6a9]">
      <div className="max-w-3xl mx-auto bg-white/40 backdrop-blur-md p-8 rounded-2xl shadow-2xl">
        <h2 className="text-3xl font-bold text-black mb-6">🛒 Mon Panier</h2>

        {/* Liste des articles */}
        {cart.length === 0 ? (
          <p className="text-gray-700">Votre panier est vide.</p>
        ) : (
          <div className="space-y-4 mb-8">
            {cart.map((item, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center bg-white/60 p-4 rounded-xl shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-semibold">{item.name}</h4>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                </div>
                <span className="text-lg font-bold text-[#FA8072]">{item.price}€</span>
              </div>
            ))}
          </div>
        )}

        {/* Total */}
        <div className="text-right text-xl font-bold mb-6">
          Total : {total.toFixed(2)} €
        </div>

        {/* Informations utilisateur */}
        <div className="mb-6">
          <h3 className="font-semibold text-black mb-2">Informations de livraison</h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-black">
                Nom
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={userInfo.name}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-white/60 border-2 border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FA8072] text-black"
              />
            </div>
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-black">
                Adresse
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={userInfo.address}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-white/60 border-2 border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FA8072] text-black"
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-black">
                Téléphone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={userInfo.phone}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-white/60 border-2 border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FA8072] text-black"
              />
            </div>
          </div>
        </div>

        {/* Paiement */}
        <div className="mb-6">
          <h3 className="font-semibold text-black mb-2">Méthode de paiement</h3>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="payment"
                value="cash"
                checked={paymentMethod === "cash"}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              Espèces
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="payment"
                value="card"
                checked={paymentMethod === "card"}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              Carte bancaire
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="payment"
                value="mastercard"
                checked={paymentMethod === "mastercard"}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <img
                src="/mastercard.png"
                alt="MasterCard"
                className="w-8 h-8 object-contain"
              />
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="payment"
                value="visa"
                checked={paymentMethod === "visa"}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <img
                src="/visa.jpg"
                alt="Visa"
                className="w-8 h-8 object-contain"
              />
            </label>
          </div>
        </div>

        {/* Livraison */}
        <div className="mb-6">
          <h3 className="font-semibold text-black mb-2">Mode de livraison</h3>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="delivery"
                value="pickup"
                checked={deliveryMethod === "pickup"}
                onChange={(e) => setDeliveryMethod(e.target.value)}
              />
              Retrait sur place
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="delivery"
                value="delivery"
                checked={deliveryMethod === "delivery"}
                onChange={(e) => setDeliveryMethod(e.target.value)}
              />
              Livraison à domicile
            </label>
          </div>
        </div>

        {/* Bouton de validation */}
        <button
          onClick={handleOrder}
          disabled={cart.length === 0 || !userInfo.name || !userInfo.address || !userInfo.phone}
          className="w-full py-3 bg-[#FA8072] text-white text-lg font-bold rounded-full hover:bg-[#e96c60] transition"
        >
          Valider ma commande
        </button>
      </div>
    </div>
  );
};

export default CartPage;
