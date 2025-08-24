<template>
  <div class="group relative bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden">
    <!-- Product Image -->
    <div class="aspect-square overflow-hidden bg-gray-100 relative">
      <img 
        :src="product.image" 
        :alt="product.title"
        class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        @error="handleImageError"
      />
      
      <!-- Wishlist Button -->
      <button
        @click.stop="$emit('toggle-wishlist', product)"
        :class="[
          'absolute top-3 right-3 p-2 rounded-full transition-all duration-200',
          isInWishlist ? 'bg-red-500 text-white' : 'bg-white/80 text-gray-600 hover:bg-red-500 hover:text-white'
        ]"
      >
        <HeartIcon :class="['h-5 w-5', isInWishlist ? 'fill-current' : '']" />
      </button>

      <!-- Quick View Button -->
      <button
        @click.stop="$emit('view-details', product.id)"
        class="absolute top-3 left-3 p-2 rounded-full bg-white/80 text-gray-600 hover:bg-purple-500 hover:text-white transition-all duration-200 opacity-0 group-hover:opacity-100"
      >
        <EyeIcon class="h-5 w-5" />
      </button>

      <!-- Sale Badge -->
      <div v-if="product.rating?.rate >= 4.5" class="absolute top-3 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
        Top Rated
      </div>
    </div>

    <!-- Product Info -->
    <div class="p-4">
      <!-- Category -->
      <div class="text-xs text-gray-500 uppercase tracking-wide mb-1">
        {{ product.category }}
      </div>
      
      <!-- Title -->
      <h3 class="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors cursor-pointer" 
          @click="$emit('view-details', product.id)">
        {{ product.title }}
      </h3>
      
      <!-- Rating -->
      <div v-if="product.rating" class="flex items-center mb-2">
        <div class="flex items-center">
          <StarIcon 
            v-for="star in 5" 
            :key="star" 
            :class="[
              'h-4 w-4',
              star <= Math.round(product.rating.rate) ? 'text-yellow-400 fill-current' : 'text-gray-300'
            ]" 
          />
        </div>
        <span class="ml-2 text-sm text-gray-600">
          {{ product.rating.rate }} ({{ product.rating.count }})
        </span>
      </div>
      
      <!-- Price -->
      <div class="flex items-center justify-between mb-3">
        <span class="text-xl font-bold text-gray-900">${{ product.price }}</span>
        <span v-if="product.originalPrice" class="text-sm text-gray-500 line-through">
          ${{ product.originalPrice }}
        </span>
      </div>
      
      <!-- Description Preview -->
      <p class="text-sm text-gray-600 mb-4 line-clamp-2">
        {{ product.description }}
      </p>
      
      <!-- Action Buttons -->
      <div class="flex gap-2">
        <button
          @click.stop="$emit('add-to-cart', product)"
          :disabled="isAddingToCart"
          class="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          <ShoppingCartIcon class="h-4 w-4 mr-2" />
          {{ isAddingToCart ? 'Adding...' : 'Add to Cart' }}
        </button>
        
        <button
          @click.stop="$emit('view-details', product.id)"
          class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          View
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'ProductCard',
  props: {
    product: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      isAddingToCart: false,
      imageError: false
    };
  },
  computed: {
    ...mapGetters(['wishlistItems']),
    isInWishlist() {
      return this.wishlistItems.some(item => item.id === this.product.id);
    }
  },
  methods: {
    async handleAddToCart() {
      this.isAddingToCart = true;
      try {
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
        this.$emit('add-to-cart', this.product);
      } finally {
        this.isAddingToCart = false;
      }
    },
    
    handleImageError() {
      this.imageError = true;
      // You could set a fallback image here
    }
  }
};
</script>