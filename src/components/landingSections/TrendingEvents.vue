<template>
    <div class="py-10 px-6">
        <div v-if="loading" class="text-center">
            <p class="text-gray-500">Loading products...</p>
        </div>
        <div v-else-if="error" class="text-center">
            <p class="text-red-500">{{ error }}</p>
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div v-for="event in paginatedEvents" :key="event.id"
                class="shadow-lg p-4 border rounded hover:shadow-xl transition-shadow">
                <img :src="event.image" alt="Event Image" class="w-full h-48 object-cover mb-4" />
                <h3 class="text-lg font-bold text-purple-700">{{ event.title }}</h3>
                <p class="text-sm text-gray-500">{{ event.date }}</p>
                <p class="text-gray-600 mt-2">{{ event.description }}</p>
                <div class="flex justify-between items-center mt-3">
                    <router-link :to="{ name: 'product-details', params: { id: event.id } }"
                        class="text-purple hover:text-purple-500">
                        View Details &rarr;
                    </router-link>
                    <button @click="addToCart(event)"
                        class="flex items-center bg-purple text-white px-4 py-2 rounded hover:bg-purple-800">
                        <span class="material-icons text-white mr-2">add_shopping_cart</span>
                        Add
                    </button>
                </div>
            </div>
        </div>

        <div class="mt-6 flex justify-center">
            <button v-for="page in totalPages" :key="page"
                :class="['px-3 py-2 border rounded', page === currentPage ? 'bg-purple-700 text-white' : 'text-purple-700']"
                @click="setPage(page)">
                {{ page }}
            </button>
        </div>
    </div>
</template>

<script>
import ProductService from "@/services/ProductService";
import { mapActions } from 'vuex';

export default {
    name: "TrendingEvents",
    data() {
        return {
            events: [],
            loading: true,
            error: null,
            currentPage: 1,
            itemsPerPage: 5, // Default items per page
        };
    },
    computed: {
        totalPages() {
            return Math.ceil(this.events.length / this.itemsPerPage);
        },
        paginatedEvents() {
            const start = (this.currentPage - 1) * this.itemsPerPage;
            return this.events.slice(start, start + this.itemsPerPage);
        },
    },
    methods: {
        ...mapActions(['addToCart']), // Map addToCart action from store

        async fetchEvents() {
            const productService = new ProductService();
            try {
                const products = await productService.getProducts();
                this.events = products.map((product) => ({
                    id: product.id,
                    image: product.image,
                    title: product.title,
                    date: "Available Now",
                    description: product.description.length > 100
                        ? product.description.substring(0, 100) + "..."
                        : product.description,
                }));
            } catch (err) {
                console.error("Error fetching events:", err);
                this.error = "Failed to load events.";
            } finally {
                this.loading = false;
            }
        },

        setPage(page) {
            this.currentPage = page;
        },

        updateItemsPerPage() {
            this.currentPage = 1; // Reset to first page when items per page changes
        },
    },
    created() {
        this.fetchEvents();
    },
};
</script>