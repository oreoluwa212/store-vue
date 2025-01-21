import { createStore } from "vuex";
import ProductService from "@/services/ProductService";

const store = createStore({
  state: {
    products: [],
    cart: JSON.parse(localStorage.getItem("cart")) || [],
    itemsPerPage: 10,
    currentPage: 1,
    error: null,
    loading: false,
  },
  getters: {
    paginatedProducts: (state) => {
      const start = (state.currentPage - 1) * state.itemsPerPage;
      return state.products.slice(start, start + state.itemsPerPage);
    },
    cartCount: (state) => state.cart.length,
    totalProducts: (state) => state.products.length,
    cartItems: (state) => state.cart,
    totalPrice: (state) =>
      state.cart.reduce((total, item) => total + item.price * item.quantity, 0),
  },
  mutations: {
    setProducts(state, products) {
      state.products = products;
    },
    setError(state, error) {
      state.error = error || null;
    },
    setLoading(state, loading) {
      state.loading = loading;
    },
    setItemsPerPage(state, count) {
      state.itemsPerPage = count;
    },
    setCurrentPage(state, page) {
      state.currentPage = page;
    },
    addToCart(state, product) {
      const existing = state.cart.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.cart.push({ ...product, quantity: 1 });
      }
      this.commit("saveCartToLocalStorage");
    },
    removeFromCart(state, productId) {
      state.cart = state.cart.filter((item) => item.id !== productId);
      this.commit("saveCartToLocalStorage");
    },
    updateCartQuantity(state, { productId, quantity }) {
      const product = state.cart.find((item) => item.id === productId);
      if (product && quantity > 0) {
        product.quantity = quantity;
      }
      this.commit("saveCartToLocalStorage");
    },
    saveCartToLocalStorage(state) {
      localStorage.setItem("cart", JSON.stringify(state.cart));
    },
  },
  actions: {
    async fetchProducts({ commit }) {
      commit("setLoading", true);
      const productService = new ProductService();
      try {
        const products = await productService.getProducts();
        commit("setProducts", products);
      } catch (error) {
        commit("setError", "Failed to fetch products.");
      } finally {
        commit("setLoading", false);
      }
    },
    addToCart({ commit }, product) {
      commit("addToCart", product);
    },
    removeFromCart({ commit }, productId) {
      commit("removeFromCart", productId);
    },
    updateCartQuantity({ commit }, payload) {
      commit("updateCartQuantity", payload);
    },
  },
});

export default store;
