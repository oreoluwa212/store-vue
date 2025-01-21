<template>
  <div>
    <Navbar />
    <HeroSection />

    <div class="py-10 px-6">
      <div class="mb-6 flex justify-between items-center">
        <h1 class="text-3xl font-bold">Products</h1>
        <select v-model="itemsPerPage" @change="updateItemsPerPage" class="border rounded p-2">
          <option v-for="count in [5, 10, 15]" :key="count" :value="count">
            Show {{ count }} per page
          </option>
        </select>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div v-for="product in paginatedProducts" :key="product.id" class="shadow-lg p-4 border rounded cursor-pointer"
          @click="goToProductDetails(product.id)">
          <img :src="product.image" alt="Product Image" class="w-full h-48 object-cover mb-4" />
          <h2 class="font-bold text-lg">{{ product.title }}</h2>
          <p class="text-gray-600">{{ product.price }}</p>
          <!-- Truncated description with max lines of 2 -->
          <p class="text-gray-600 mt-2 line-clamp-2">{{ product.description }}</p>
          <button @click.stop="addToCart(product)" class="bg-purple text-white px-4 py-2 mt-2 rounded">
            Add to Cart
          </button>
        </div>
      </div>

      <div class="mt-6 flex justify-center">
        <button v-for="page in totalPages" :key="page"
          :class="['px-3 py-2 border rounded', page === currentPage ? 'bg-blue-600 text-white' : '']"
          @click="setPage(page)">
          {{ page }}
        </button>
      </div>
    </div>

    <EventTypes />
    <Footer />
  </div>
</template>

<script>
import { mapActions, mapGetters, mapState } from 'vuex';
import Navbar from '@/components/landingSections/Navbar.vue';
import HeroSection from '@/components/landingSections/HeroSection.vue';
import TrendingEvents from '@/components/landingSections/TrendingEvents.vue';
import EventTypes from '@/components/landingSections/EventTypes.vue';
import Footer from '@/components/landingSections/Footer.vue';

export default {
  components: { Navbar, HeroSection, TrendingEvents, EventTypes, Footer },
  computed: {
    ...mapState(['currentPage', 'itemsPerPage']),
    ...mapGetters(['paginatedProducts', 'totalProducts']),
    totalPages() {
      return Math.ceil(this.totalProducts / this.itemsPerPage);
    },
  },
  methods: {
    ...mapActions(['fetchProducts', 'addToCart']),
    updateItemsPerPage(event) {
      this.$store.commit('setItemsPerPage', parseInt(event.target.value, 10));
    },
    setPage(page) {
      this.$store.commit('setCurrentPage', page);
    },
    goToProductDetails(productId) {
      this.$router.push({ name: 'product-details', params: { id: productId } });
    },
  },
  created() {
    this.fetchProducts();
  },
};
</script>

<style scoped>
/* Truncate text to 2 lines */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
