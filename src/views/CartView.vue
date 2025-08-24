<template>
  <div>
    <Navbar />
    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Shopping Cart</h1>
        <p class="text-gray-600 mt-1">{{ cartCount }} items in your cart</p>
      </div>
      
      <!-- Empty Cart State -->
      <div v-if="cartItems.length === 0" class="text-center py-16">
        <div class="mx-auto h-24 w-24 text-gray-400 mb-4">
          <ShoppingCartIcon class="h-full w-full" />
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
        <p class="text-gray-500 mb-6">Looks like you haven't added anything to your cart yet.</p>
        <router-link 
          to="/" 
          class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700"
        >
          Continue Shopping
        </router-link>
      </div>

      <!-- Cart Items -->
      <div v-else class="lg:grid lg:grid-cols-12 lg:gap-8">
        <!-- Cart Items List -->
        <div class="lg:col-span-8">
          <div class="bg-white rounded-lg shadow">
            <div class="px-6 py-4 border-b border-gray-200">
              <h2 class="text-lg font-medium text-gray-900">Cart Items</h2>
            </div>
            
            <div class="divide-y divide-gray-200">
              <div
                v-for="(item, index) in cartItems"
                :key="item.id"
                class="p-6 hover:bg-gray-50 transition-colors"
              >
                <div class="flex items-center">
                  <!-- Product Image -->
                  <div class="flex-shrink-0 w-24 h-24 bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      :src="item.image"
                      :alt="item.title"
                      class="w-full h-full object-contain"
                    />
                  </div>

                  <!-- Product Details -->
                  <div class="flex-1 ml-6">
                    <div class="flex items-start justify-between">
                      <div class="flex-1">
                        <h3 class="text-lg font-medium text-gray-900 mb-1">
                          <router-link 
                            :to="{ name: 'product-details', params: { id: item.id } }"
                            class="hover:text-purple-600"
                          >
                            {{ item.title }}
                          </router-link>
                        </h3>
                        <p class="text-sm text-gray-500 mb-2">{{ item.category }}</p>
                        <p class="text-lg font-bold text-gray-900">${{ item.price }}</p>
                      </div>

                      <!-- Remove Button -->
                      <button
                        @click="confirmRemove(item.id, item.title)"
                        class="ml-4 text-red-600 hover:text-red-800 transition-colors"
                      >
                        <TrashIcon class="h-5 w-5" />
                      </button>
                    </div>

                    <!-- Quantity Controls -->
                    <div class="flex items-center mt-4 space-x-3">
                      <label class="text-sm font-medium text-gray-700">Quantity:</label>
                      <div class="flex items-center border border-gray-300 rounded-md">
                        <button
                          @click="updateQuantity(item.id, item.quantity - 1)"
                          :disabled="item.quantity <= 1"
                          class="px-3 py-1 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <MinusIcon class="h-4 w-4" />
                        </button>
                        <input
                          type="number"
                          :value="item.quantity"
                          @change="handleQuantityInput($event, item.id)"
                          min="1"
                          max="10"
                          class="w-16 px-2 py-1 text-center border-0 focus:outline-none focus:ring-0"
                        />
                        <button
                          @click="updateQuantity(item.id, item.quantity + 1)"
                          :disabled="item.quantity >= 10"
                          class="px-3 py-1 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <PlusIcon class="h-4 w-4" />
                        </button>
                      </div>
                      <span class="text-sm text-gray-500">
                        Subtotal: ${{ (item.price * item.quantity).toFixed(2) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Suggested Products -->
          <div class="mt-8">
            <h2 class="text-xl font-bold text-gray-900 mb-4">You might also like</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <!-- Add suggested products component here -->
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="lg:col-span-4 mt-8 lg:mt-0">
          <div class="bg-white rounded-lg shadow sticky top-4">
            <div class="px-6 py-4 border-b border-gray-200">
              <h2 class="text-lg font-medium text-gray-900">Order Summary</h2>
            </div>
            
            <div class="px-6 py-4 space-y-4">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Subtotal ({{ cartCount }} items)</span>
                <span class="font-medium">${{ cartTotal.toFixed(2) }}</span>
              </div>
              
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Shipping</span>
                <span class="font-medium">
                  {{ cartTotal >= 50 ? 'Free' : '$9.99' }}
                </span>
              </div>
              
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Tax</span>
                <span class="font-medium">${{ (cartTotal * 0.08).toFixed(2) }}</span>
              </div>
              
              <div class="border-t border-gray-200 pt-4">
                <div class="flex justify-between text-base font-medium">
                  <span>Total</span>
                  <span>${{ finalTotal.toFixed(2) }}</span>
                </div>
              </div>
              
              <!-- Free Shipping Notice -->
              <div v-if="cartTotal < 50" class="text-xs text-gray-500 bg-yellow-50 p-3 rounded-lg">
                Add ${{ (50 - cartTotal).toFixed(2) }} more for free shipping!
              </div>
            </div>
            
            <div class="px-6 py-4 border-t border-gray-200">
              <button
                @click="proceedToCheckout"
                :disabled="isProcessing"
                class="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <span v-if="isProcessing">Processing...</span>
                <span v-else>Proceed to Checkout</span>
              </button>
              
              <router-link
                to="/"
                class="block w-full text-center mt-3 py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Continue Shopping
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div v-if="showConfirmModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="closeConfirmModal">
      <div class="bg-white rounded-lg p-6 max-w-sm mx-4" @click.stop>
        <h3 class="text-lg font-medium text-gray-900 mb-4">Remove Item</h3>
        <p class="text-gray-600 mb-6">Are you sure you want to remove "{{ itemToRemove.title }}" from your cart?</p>
        <div class="flex gap-3">
          <button
            @click="executeRemove"
            class="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Remove
          </button>
          <button
            @click="closeConfirmModal"
            class="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex';
import Navbar from '@/components/landingSections/Navbar.vue';

export default {
  name: 'CartView',
  components: {
    Navbar
  },
  data() {
    return {
      isProcessing: false,
      showConfirmModal: false,
      itemToRemove: null
    };
  },
  computed: {
    ...mapGetters(['cartItems', 'cartCount', 'cartTotal']),
    finalTotal() {
      const shipping = this.cartTotal >= 50 ? 0 : 9.99;
      const tax = this.cartTotal * 0.08;
      return this.cartTotal + shipping + tax;
    }
  },
  methods: {
    ...mapActions(['removeFromCart', 'updateCartQuantity']),
    
    updateQuantity(productId, quantity) {
      if (quantity < 1) return;
      this.updateCartQuantity({ productId, quantity });
    },
    
    handleQuantityInput(event, productId) {
      const quantity = parseInt(event.target.value);
      if (quantity >= 1 && quantity <= 10) {
        this.updateQuantity(productId, quantity);
      }
    },
    
    confirmRemove(productId, title) {
      this.itemToRemove = { id: productId, title };
      this.showConfirmModal = true;
    },
    
    executeRemove() {
      if (this.itemToRemove) {
        this.removeFromCart(this.itemToRemove.id);
        this.closeConfirmModal();
      }
    },
    
    closeConfirmModal() {
      this.showConfirmModal = false;
      this.itemToRemove = null;
    },
    
    async proceedToCheckout() {
      this.isProcessing = true;
      try {
        // Simulate checkout process
        await new Promise(resolve => setTimeout(resolve, 2000));
        // Redirect to checkout page
        this.$router.push('/checkout');
      } catch (error) {
        console.error('Checkout error:', error);
      } finally {
        this.isProcessing = false;
      }
    }
  },
  
  metaInfo: {
    title: 'Shopping Cart - Your Store',
    meta: [
      { name: 'description', content: 'Review your selected items and proceed to checkout.' }
    ]
  }
};
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>