<template>
  <div>
    <Navbar />
    <HeroSection />

    <!-- Search and Filter Section -->
    <div class="py-6 px-6 bg-gray-50">
      <div class="max-w-7xl mx-auto">
        <SearchAndFilter />
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="py-20 text-center">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-700"></div>
      <p class="mt-4 text-gray-600">Loading products...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="py-20 text-center">
      <div class="text-red-500 mb-4">
        <svg class="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <p class="text-red-500 font-semibold">{{ error }}</p>
      <button 
        @click="retryFetch" 
        class="mt-4 bg-purple-700 text-white px-6 py-2 rounded-lg hover:bg-purple-600"
      >
        Try Again
      </button>
    </div>

    <!-- Products Section -->
    <div v-else class="py-10 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="mb-6 flex justify-between items-center">
          <h1 class="text-3xl font-bold">
            Products 
            <span v-if="searchQuery || selectedCategory" class="text-lg font-normal text-gray-500">
              ({{ filteredProducts.length }} results)
            </span>
          </h1>
          <select 
            v-model="itemsPerPage" 
            @change="updateItemsPerPage" 
            class="border rounded p-2"
          >
            <option v-for="count in [6, 12, 24]" :key="count" :value="count">
              Show {{ count }} per page
            </option>
          </select>
        </div>

        <!-- No Results -->
        <div v-if="filteredProducts.length === 0" class="text-center py-20">
          <svg class="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <h3 class="mt-4 text-lg font-medium text-gray-900">No products found</h3>
          <p class="mt-2 text-gray-500">Try adjusting your search or filter criteria.</p>
          <button 
            @click="clearFilters" 
            class="mt-4 bg-purple-700 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
          >
            Clear Filters
          </button>
        </div>

        <!-- Products Grid -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <ProductCard
            v-for="product in paginatedProducts"
            :key="product.id"
            :product="product"
            @add-to-cart="addToCart"
            @toggle-wishlist="toggleWishlist"
            @view-details="goToProductDetails"
          />
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="mt-8 flex justify-center">
          <nav class="flex space-x-2">
            <button
              v-for="page in totalPages"
              :key="page"
              :class="[
                'px-3 py-2 border rounded',
                page === currentPage 
                  ? 'bg-purple-700 text-white border-purple-700' 
                  : 'text-purple-700 border-gray-300 hover:bg-purple-50'
              ]"
              @click="setPage(page)"
            >
              {{ page }}
            </button>
          </nav>
        </div>
      </div>
    </div>

    <EventTypes />
    <Footer />

    <!-- Toast Notifications -->
    <Transition name="slide-up">
      <div 
        v-if="showToast" 
        class="fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50"
      >
        {{ toastMessage }}
      </div>
    </Transition>
  </div>
</template>

<script>
import { mapActions, mapGetters, mapState, mapMutations } from 'vuex';
import Navbar from '@/components/landingSections/Navbar.vue';
import HeroSection from '@/components/landingSections/HeroSection.vue';
import EventTypes from '@/components/landingSections/EventTypes.vue';
import Footer from '@/components/landingSections/Footer.vue';
import SearchAndFilter from '@/components/SearchAndFilter.vue';
import ProductCard from '@/components/ProductCard.vue';

export default {
  name: 'HomeView',
  components: { 
    Navbar, 
    HeroSection, 
    EventTypes, 
    Footer, 
    SearchAndFilter,
    ProductCard 
  },
  data() {
    return {
      showToast: false,
      toastMessage: '',
    };
  },
  computed: {
    ...mapState(['loading', 'error', 'searchQuery', 'selectedCategory']),
    ...mapGetters(['paginatedProducts', 'totalPages', 'filteredProducts']),
    currentPage: {
      get() { return this.$store.state.currentPage; },
      set(value) { this.setCurrentPage(value); }
    },
    itemsPerPage: {
      get() { return this.$store.state.itemsPerPage; },
      set(value) { this.setItemsPerPage(value); }
    }
  },
  methods: {
    ...mapActions(['fetchProducts', 'addToCart', 'toggleWishlist', 'clearFilters']),
    ...mapMutations(['setCurrentPage', 'setItemsPerPage']),
    
    updateItemsPerPage(event) {
      this.itemsPerPage = parseInt(event.target.value, 10);
    },
    
    setPage(page) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    
    goToProductDetails(productId) {
      this.$router.push({ name: 'product-details', params: { id: productId } });
    },
    
    async retryFetch() {
      await this.fetchProducts();
    },
    
    showToastMessage(message) {
      this.toastMessage = message;
      this.showToast = true;
      setTimeout(() => {
        this.showToast = false;
      }, 3000);
    }
  },
  async created() {
    await this.fetchProducts();
  },
  
  // SEO Meta tags
  metaInfo: {
    title: 'Products - Your Store',
    meta: [
      { name: 'description', content: 'Browse our wide selection of quality products at great prices.' }
    ]
  }
};
</script>

<style scoped>
.slide-up-enter-active, .slide-up-leave-active {
  transition: all 0.3s ease;
}
.slide-up-enter-from {
  transform: translateY(100px);
  opacity: 0;
}
.slide-up-leave-to {
  transform: translateY(100px);
  opacity: 0;
}
</style>