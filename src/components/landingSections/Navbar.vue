<template>
    <nav class="bg-white shadow py-4 px-[5%]">
        <div class="flex justify-between items-center">
            <!-- Logo -->
            <p class="text-purple text-2xl font-bold">MyLogo</p>

            <div class="hidden md:flex space-x-6">
                <router-link to="/" class="text-purple hover:text-purple-700">Home</router-link>
                <router-link to="/about" class="text-purple hover:text-purple-700">About</router-link>
                <router-link to="/contact" class="text-purple hover:text-purple-700">Contact</router-link>
            </div>

            <div class="flex items-center space-x-4">
                <router-link to="/cart" class="relative">
                    <span class="material-icons text-purple text-2xl cursor-pointer">shopping_cart</span>
                    <span v-if="cartItemCount > 0"
                        class="absolute -top-1 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {{ cartItemCount }}
                    </span>
                </router-link>

                <router-link to="/auth" class="cursor-pointer text-purple">Login</router-link>
                <router-link to="/auth">
                    <button class="bg-purple text-white px-4 py-2 rounded-lg hover:bg-opacity-90">
                        Sign Up
                    </button>
                </router-link>

                <button class="md:hidden text-purple text-2xl focus:outline-none" @click="toggleMobileMenu">
                    <span class="material-icons">menu</span>
                </button>
            </div>
        </div>

        <div v-if="mobileMenuOpen" class="md:hidden mt-4 space-y-4">
            <router-link to="/" class="block text-purple hover:text-purple-700">Home</router-link>
            <router-link to="/about" class="block text-purple hover:text-purple-700">About</router-link>
            <router-link to="/contact" class="block text-purple hover:text-purple-700">Contact</router-link>
        </div>
    </nav>
</template>

<script>
import { mapGetters } from "vuex";

export default {
    name: "Navbar",
    data() {
        return {
            mobileMenuOpen: false,
        };
    },
    computed: {
        ...mapGetters(["cartCount"]),
        cartItemCount() {
            return this.cartCount;
        },
    },
    methods: {
        toggleMobileMenu() {
            this.mobileMenuOpen = !this.mobileMenuOpen;
        },
    },
};
</script>