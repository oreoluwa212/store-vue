<template>
  <div class="bg-white shadow-lg p-8 flex flex-col gap-6 min-w-[580px]">
    <div class="mb-4">
      <h2 class="text-2xl font-semibold text-gray-900 mb-2">Welcome back</h2>
      <p class="text-gray-600">Sign in to your account</p>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="bg-red-50 border border-red-200 rounded-md p-4">
      <div class="flex">
        <div class="text-red-400">
          <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm text-red-800">{{ error }}</p>
        </div>
      </div>
    </div>

    <form @submit.prevent="handleLogin">
      <div class="space-y-4">
        <!-- Email Field -->
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-700">Email</label>
          <div class="border-b border-gray-300 flex items-center focus-within:border-purple-500">
            <input 
              type="email" 
              v-model="loginForm.email"
              placeholder="your@email.com"
              required
              class="w-full appearance-none bg-transparent border-none focus:outline-none text-[16px] leading-[24px] py-2"
              :class="{ 'border-red-500': fieldErrors.email }"
            />
            <AtIcon class="h-5 w-5 ml-2 text-gray-400" />
          </div>
          <span v-if="fieldErrors.email" class="text-red-500 text-xs">{{ fieldErrors.email }}</span>
        </div>

        <!-- Password Field -->
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-700">Password</label>
          <div class="border-b border-gray-300 flex items-center focus-within:border-purple-500">
            <input 
              :type="showPassword ? 'text' : 'password'"
              v-model="loginForm.password"
              placeholder="Enter your password"
              required
              class="w-full appearance-none bg-transparent border-none focus:outline-none text-[16px] leading-[24px] py-2"
              :class="{ 'border-red-500': fieldErrors.password }"
            />
            <button 
              type="button" 
              @click="showPassword = !showPassword"
              class="ml-2 text-gray-400 hover:text-gray-600"
            >
              <EyeIcon v-if="!showPassword" class="h-5 w-5" />
              <EyeOffIcon v-else class="h-5 w-5" />
            </button>
          </div>
          <span v-if="fieldErrors.password" class="text-red-500 text-xs">{{ fieldErrors.password }}</span>
        </div>
      </div>

      <!-- Remember Me & Forgot Password -->
      <div class="flex items-center justify-between mt-6 mb-6">
        <label class="flex items-center">
          <input 
            type="checkbox" 
            v-model="loginForm.rememberMe"
            class="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
          />
          <span class="ml-2 text-sm text-gray-600">Remember me</span>
        </label>
        <button 
          type="button" 
          class="text-sm text-purple-600 hover:text-purple-500"
          @click="handleForgotPassword"
        >
          Forgot your password?
        </button>
      </div>

      <!-- Submit Button -->
      <div class="flex justify-end items-center gap-4">
        <button
          type="button"
          @click="$emit('switch-to-register')"
          class="text-purple-600 hover:text-purple-500 font-medium"
        >
          Create account
        </button>
        
        <button
          type="submit"
          :disabled="loading || !isFormValid"
          class="bg-purple-600 text-white px-8 py-2 text-[18px] leading-[22px] rounded-[3px] hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ loading ? 'Signing in...' : 'Sign in' }}
        </button>
      </div>
    </form>

    <!-- Social Login Options -->
    <div class="mt-8">
      <div class="relative">
        <div class="absolute inset-0 flex items-center">
          <div class="w-full border-t border-gray-300" />
        </div>
        <div class="relative flex justify-center text-sm">
          <span class="px-2 bg-white text-gray-500">Or continue with</span>
        </div>
      </div>

      <div class="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          @click="loginWithGoogle"
          class="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
        >
          <GoogleIcon class="h-5 w-5" />
          <span class="ml-2">Google</span>
        </button>
        
        <button
          type="button"
          @click="loginWithFacebook"
          class="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
        >
          <FacebookIcon class="h-5 w-5" />
          <span class="ml-2">Facebook</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'LoginForm',
  data() {
    return {
      loginForm: {
        email: '',
        password: '',
        rememberMe: false
      },
      showPassword: false,
      fieldErrors: {}
    };
  },
  computed: {
    ...mapState(['loading', 'error']),
    isFormValid() {
      return this.loginForm.email && 
             this.loginForm.password && 
             this.isValidEmail(this.loginForm.email);
    }
  },
  methods: {
    ...mapActions(['login']),
    
    async handleLogin() {
      this.fieldErrors = {};
      
      // Client-side validation
      if (!this.validateForm()) {
        return;
      }
      
      try {
        await this.login({
          email: this.loginForm.email,
          password: this.loginForm.password,
          rememberMe: this.loginForm.rememberMe
        });
        
        // Redirect to intended page or home
        const redirect = this.$route.query.redirect || '/';
        this.$router.push(redirect);
        
      } catch (error) {
        console.error('Login failed:', error);
        // Error is handled by the store
      }
    },
    
    validateForm() {
      let isValid = true;
      
      if (!this.loginForm.email) {
        this.fieldErrors.email = 'Email is required';
        isValid = false;
      } else if (!this.isValidEmail(this.loginForm.email)) {
        this.fieldErrors.email = 'Please enter a valid email';
        isValid = false;
      }
      
      if (!this.loginForm.password) {
        this.fieldErrors.password = 'Password is required';
        isValid = false;
      }
      
      return isValid;
    },
    
    isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    },
    
    handleForgotPassword() {
      // Implement forgot password functionality
      console.log('Forgot password clicked');
      // You could show a modal or redirect to forgot password page
    },
    
    async loginWithGoogle() {
      try {
        // Implement Google OAuth login
        console.log('Google login clicked');
        // This would typically involve calling a Google OAuth service
      } catch (error) {
        console.error('Google login failed:', error);
      }
    },
    
    async loginWithFacebook() {
      try {
        // Implement Facebook OAuth login
        console.log('Facebook login clicked');
        // This would typically involve calling a Facebook OAuth service
      } catch (error) {
        console.error('Facebook login failed:', error);
      }
    }
  },
  
  watch: {
    // Clear field errors when user starts typing
    'loginForm.email'() {
      if (this.fieldErrors.email) {
        this.fieldErrors.email = '';
      }
    },
    'loginForm.password'() {
      if (this.fieldErrors.password) {
        this.fieldErrors.password = '';
      }
    }
  }
};
</script>