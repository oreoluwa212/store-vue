import { createRouter, createWebHistory } from "vue-router";
import store from "../store";

// Route components
import HomeView from "../views/HomeView.vue";
import AuthPage from "../views/AuthPage.vue";
import ProductDetails from "../views/ProductDetails.vue";
import CartView from "../views/CartView.vue";
import WishlistView from "../views/WishlistView.vue";
import ProfileView from "../views/ProfileView.vue";
import CheckoutView from "../views/CheckoutView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
      meta: { title: "Home - Your Store" }
    },
    {
      path: "/auth",
      name: "auth",
      component: AuthPage,
      meta: {
        title: "Sign In - Your Store",
        requiresGuest: true // Redirect if already logged in
      }
    },
    {
      path: "/product/:id",
      name: "product-details",
      component: ProductDetails,
      meta: { title: "Product Details - Your Store" },
      beforeEnter: (to) => {
        // Validate product ID
        const id = parseInt(to.params.id);
        if (isNaN(id) || id <= 0) {
          return { name: 'home' };
        }
      }
    },
    {
      path: "/cart",
      name: "cart",
      component: CartView,
      meta: { title: "Shopping Cart - Your Store" }
    },
    {
      path: "/wishlist",
      name: "wishlist",
      component: WishlistView,
      meta: {
        title: "Wishlist - Your Store",
        requiresAuth: true
      }
    },
    {
      path: "/profile",
      name: "profile",
      component: ProfileView,
      meta: {
        title: "Profile - Your Store",
        requiresAuth: true
      }
    },
    {
      path: "/checkout",
      name: "checkout",
      component: CheckoutView,
      meta: {
        title: "Checkout - Your Store",
        requiresAuth: true
      },
      beforeEnter: (to) => {
        // Redirect if cart is empty
        if (store.getters.cartCount === 0) {
          return { name: 'cart' };
        }
      }
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("../views/NotFoundView.vue"),
      meta: { title: "Page Not Found - Your Store" }
    }
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0, behavior: 'smooth' };
    }
  }
});

// Navigation guards
router.beforeEach((to, from, next) => {
  // Set page title
  if (to.meta.title) {
    document.title = to.meta.title;
  }

  const isAuthenticated = store.getters.isAuthenticated;

  // Check if route requires authentication
  if (to.meta.requiresAuth && !isAuthenticated) {
    next({
      name: 'auth',
      query: { redirect: to.fullPath }
    });
    return;
  }

  // Check if route requires guest (redirect if authenticated)
  if (to.meta.requiresGuest && isAuthenticated) {
    next({ name: 'home' });
    return;
  }

  next();
});

export default router;