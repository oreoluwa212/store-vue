<template>
  <div class="bg-white rounded-lg shadow p-6">
    <div class="flex flex-col md:flex-row gap-4 items-center">
      <!-- Search Input -->
      <div class="flex-1 relative">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input 
          type="text" 
          v-model="searchQuery"
          @input="handleSearch"
          placeholder="Search products..." 
          class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
        />
        <button 
          v-if="searchQuery"
          @click="clearSearch"
          class="absolute inset-y-0 right-0 pr-3 flex items-center"
        >
          <svg class="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Category Filter -->
      <div class="relative">
        <select 
          v-model="selectedCategory"
          @change="handleCategoryChange"
          class="block w-full md:w-48 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
        >
          <option value="">All Categories</option>
          <option v-for="category in categories" :key="category" :value="category">
            {{ formatCategory(category) }}
          </option>
        </select>
      </div>

      <!-- Clear Filters Button -->
      <button 
        v-if="hasActiveFilters"
        @click="clearAllFilters"
        class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
      >
        Clear Filters
      </button>

      <!-- Results Count -->
      <div v-if="hasActiveFilters" class="text-sm text-gray-500">
        {{ filteredCount }} results
      </div>
    </div>

    <!-- Active Filters Display -->
    <div v-if="hasActiveFilters" class="mt-4 flex flex-wrap gap-2">
      <span v-if="searchQuery" class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
        Search: "{{ searchQuery }}"
        <button @click="clearSearch" class="ml-2 text-purple-600 hover:text-purple-800">
          <svg class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </span>
      <span v-if="selectedCategory" class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
        Category: {{ formatCategory(selectedCategory) }}
        <button @click="clearCategory" class="ml-2 text-purple-600 hover:text-purple-800">
          <svg class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </span>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions, mapMutations } from 'vuex';

export default {
  name: 'SearchAndFilter',
  data() {
    return {
      searchTimeout: null,
    };
  },
  computed: {
    ...mapGetters(['categories', 'filteredProducts']),
    searchQuery: {
      get() { return this.$store.state.searchQuery; },
      set(value) { this.$store.commit('setSearchQuery', value); }
    },
    selectedCategory: {
      get() { return this.$store.state.selectedCategory; },
      set(value) { this.$store.commit('setSelectedCategory', value); }
    },
    hasActiveFilters() {
      return this.searchQuery || this.selectedCategory;
    },
    filteredCount() {
      return this.filteredProducts.length;
    }
  },
  methods: {
    ...mapActions(['searchProducts', 'filterByCategory', 'clearFilters']),
    
    handleSearch() {
      // Debounce search to avoid too many API calls
      clearTimeout(this.searchTimeout);
      this.searchTimeout = setTimeout(() => {
        this.searchProducts(this.searchQuery);
      }, 300);
    },
    
    handleCategoryChange() {
      this.filterByCategory(this.selectedCategory);
    },
    
    clearSearch() {
      this.searchQuery = '';
    },
    
    clearCategory() {
      this.selectedCategory = '';
    },
    
    clearAllFilters() {
      this.clearFilters();
    },
    
    formatCategory(category) {
      return category.charAt(0).toUpperCase() + category.slice(1).replace(/'/g, "'");
    }
  }
};
</script>