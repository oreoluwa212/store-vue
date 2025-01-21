<template>
    <div class="max-w-4xl mx-auto p-4">
      <h1 class="text-3xl font-bold mb-6">Your Cart</h1>
      
      <!-- Empty Cart Message -->
      <div v-if="cartItems.length === 0" class="text-center text-lg text-gray-500">
        Cart is empty
      </div>
  
      <!-- Cart Items -->
      <div v-else>
        <div
          v-for="item in cartItems"
          :key="item.id"
          class="border-b border-gray-200 py-4 mb-4 flex items-center justify-between"
        >
          <div class="flex items-center space-x-4">
            <img
              :src="item.image" 
              alt="product image"
              class="w-20 h-20 object-cover rounded-md"
            />
            <div>
              <h2 class="text-xl font-semibold">{{ item.title }}</h2>
              <p class="text-gray-600">Price: ${{ item.price }}</p>
            </div>
          </div>
  
          <div class="flex items-center space-x-4">
            <!-- Quantity Input -->
            <input
              type="number"
              v-model.number="item.quantity"
              min="1"
              class="w-16 p-2 border border-gray-300 rounded-md text-center"
              @change="updateQuantity(item.id, item.quantity)"
            />
  
            <!-- Remove Button -->
            <button
              @click="removeFromCart(item.id)"
              class="text-red-500 hover:text-red-700"
            >
              Remove
            </button>
          </div>
        </div>
  
        <!-- Total Price -->
        <div class="mt-4 text-right text-lg font-semibold">
          Total Price: ${{ totalPrice }}
        </div>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    computed: {
      cartItems() {
        return this.$store.getters.cartItems;
      },
      totalPrice() {
        // Calculate total price by iterating through cart items
        return this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
      },
    },
    methods: {
      removeFromCart(productId) {
        this.$store.dispatch("removeFromCart", productId);
      },
      updateQuantity(productId, quantity) {
        if (quantity < 1) {
          return; // Prevent quantity from going below 1
        }
        this.$store.dispatch("updateCartQuantity", { productId, quantity });
      },
    },
  };
  </script>
  
  <style scoped>
  /* You can add custom styles here if needed */
  </style>
  