// Enhanced Vuex Store (src/store/index.js)
import { createStore } from "vuex";
import ProductService from "@/services/ProductService";
import AuthService from "@/services/AuthService";

const store = createStore({
  state: {
    // Products
    products: [],
    currentProduct: null,

    // Cart
    cart: JSON.parse(localStorage.getItem("cart")) || [],

    // Wishlist
    wishlist: JSON.parse(localStorage.getItem("wishlist")) || [],

    // Pagination
    itemsPerPage: 10,
    currentPage: 1,

    // UI States
    error: null,
    loading: false,
    searchQuery: '',
    selectedCategory: '',

    // Auth
    user: JSON.parse(localStorage.getItem("user")) || null,
    token: localStorage.getItem("authToken") || null,
    isAuthenticated: false,
  },

  getters: {
    // Product getters
    filteredProducts: (state) => {
      let filtered = state.products;

      if (state.searchQuery) {
        filtered = filtered.filter(product =>
          product.title.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
          product.description.toLowerCase().includes(state.searchQuery.toLowerCase())
        );
      }

      if (state.selectedCategory) {
        filtered = filtered.filter(product =>
          product.category === state.selectedCategory
        );
      }

      return filtered;
    },

    paginatedProducts: (state, getters) => {
      const start = (state.currentPage - 1) * state.itemsPerPage;
      return getters.filteredProducts.slice(start, start + state.itemsPerPage);
    },

    totalPages: (state, getters) => {
      return Math.ceil(getters.filteredProducts.length / state.itemsPerPage);
    },

    categories: (state) => {
      const categories = [...new Set(state.products.map(p => p.category))];
      return categories;
    },

    // Cart getters
    cartItems: (state) => state.cart,
    cartCount: (state) => state.cart.reduce((total, item) => total + item.quantity, 0),
    cartTotal: (state) => state.cart.reduce((total, item) => total + (item.price * item.quantity), 0),

    // Wishlist getters
    wishlistItems: (state) => state.wishlist,
    wishlistCount: (state) => state.wishlist.length,

    // Auth getters
    isAuthenticated: (state) => !!state.token && !!state.user,
    currentUser: (state) => state.user,
  },

  mutations: {
    // Product mutations
    setProducts(state, products) {
      state.products = products;
    },
    setCurrentProduct(state, product) {
      state.currentProduct = product;
    },
    setSearchQuery(state, query) {
      state.searchQuery = query;
      state.currentPage = 1; // Reset to first page
    },
    setSelectedCategory(state, category) {
      state.selectedCategory = category;
      state.currentPage = 1; // Reset to first page
    },

    // UI mutations
    setError(state, error) {
      state.error = error || null;
    },
    setLoading(state, loading) {
      state.loading = loading;
    },
    setItemsPerPage(state, count) {
      state.itemsPerPage = count;
      state.currentPage = 1;
    },
    setCurrentPage(state, page) {
      state.currentPage = page;
    },

    // Cart mutations
    addToCart(state, product) {
      const existing = state.cart.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.cart.push({ ...product, quantity: 1 });
      }
      localStorage.setItem("cart", JSON.stringify(state.cart));
    },
    removeFromCart(state, productId) {
      state.cart = state.cart.filter((item) => item.id !== productId);
      localStorage.setItem("cart", JSON.stringify(state.cart));
    },
    updateCartQuantity(state, { productId, quantity }) {
      const product = state.cart.find((item) => item.id === productId);
      if (product && quantity > 0) {
        product.quantity = quantity;
        localStorage.setItem("cart", JSON.stringify(state.cart));
      } else if (quantity <= 0) {
        this.commit('removeFromCart', productId);
      }
    },
    clearCart(state) {
      state.cart = [];
      localStorage.removeItem("cart");
    },

    // Wishlist mutations
    addToWishlist(state, product) {
      const exists = state.wishlist.find(item => item.id === product.id);
      if (!exists) {
        state.wishlist.push(product);
        localStorage.setItem("wishlist", JSON.stringify(state.wishlist));
      }
    },
    removeFromWishlist(state, productId) {
      state.wishlist = state.wishlist.filter(item => item.id !== productId);
      localStorage.setItem("wishlist", JSON.stringify(state.wishlist));
    },

    // Auth mutations
    setUser(state, user) {
      state.user = user;
      state.isAuthenticated = !!user;
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      } else {
        localStorage.removeItem("user");
      }
    },
    setToken(state, token) {
      state.token = token;
      if (token) {
        localStorage.setItem("authToken", token);
      } else {
        localStorage.removeItem("authToken");
      }
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem("user");
      localStorage.removeItem("authToken");
    },
  },

  actions: {
    // Product actions
    async fetchProducts({ commit }) {
      commit("setLoading", true);
      commit("setError", null);

      try {
        const productService = new ProductService();
        const products = await productService.getProducts();
        commit("setProducts", products);
      } catch (error) {
        console.error("Error fetching products:", error);
        commit("setError", "Failed to fetch products. Please try again.");
      } finally {
        commit("setLoading", false);
      }
    },

    async fetchProduct({ commit }, productId) {
      commit("setLoading", true);
      commit("setError", null);

      try {
        const productService = new ProductService();
        const product = await productService.getProduct(productId);
        commit("setCurrentProduct", product);
        return product;
      } catch (error) {
        console.error("Error fetching product:", error);
        commit("setError", "Failed to fetch product details.");
        throw error;
      } finally {
        commit("setLoading", false);
      }
    },

    // Cart actions
    addToCart({ commit, state }, product) {
      commit("addToCart", product);

      // Show success message (you can implement toast notifications)
      const item = state.cart.find(item => item.id === product.id);
      console.log(`${product.title} added to cart (Quantity: ${item.quantity})`);
    },

    removeFromCart({ commit }, productId) {
      commit("removeFromCart", productId);
    },

    updateCartQuantity({ commit }, payload) {
      commit("updateCartQuantity", payload);
    },

    // Wishlist actions
    toggleWishlist({ commit, state }, product) {
      const exists = state.wishlist.find(item => item.id === product.id);
      if (exists) {
        commit("removeFromWishlist", product.id);
      } else {
        commit("addToWishlist", product);
      }
    },

    // Auth actions
    async login({ commit }, credentials) {
      commit("setLoading", true);
      commit("setError", null);

      try {
        const authService = new AuthService();
        const response = await authService.login(credentials);

        commit("setUser", response.user);
        commit("setToken", response.token);

        return response;
      } catch (error) {
        commit("setError", error.message || "Login failed");
        throw error;
      } finally {
        commit("setLoading", false);
      }
    },

    async register({ commit }, userData) {
      commit("setLoading", true);
      commit("setError", null);

      try {
        const authService = new AuthService();
        const response = await authService.register(userData);

        commit("setUser", response.user);
        commit("setToken", response.token);

        return response;
      } catch (error) {
        commit("setError", error.message || "Registration failed");
        throw error;
      } finally {
        commit("setLoading", false);
      }
    },

    logout({ commit }) {
      commit("logout");
      commit("clearCart");
    },

    // Search and filter actions
    searchProducts({ commit }, query) {
      commit("setSearchQuery", query);
    },

    filterByCategory({ commit }, category) {
      commit("setSelectedCategory", category);
    },

    clearFilters({ commit }) {
      commit("setSearchQuery", "");
      commit("setSelectedCategory", "");
    },
  },
});

export default store;