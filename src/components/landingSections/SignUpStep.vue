<template>
  <div class="bg-white shadow-lg p-8 flex flex-col gap-8 min-w-[580px]">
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

    <form @submit.prevent="handleSubmit">
      <!-- First Row: First Name & Last Name -->
      <div class="flex gap-4 mb-6" v-if="fields.length > 1">
        <div v-for="(field, index) in fields.slice(0, 2)" :key="index" class="flex flex-col gap-1 flex-1">
          <label class="text-sm font-medium text-gray-700">
            {{ field.label }}
            <span v-if="field.required" class="text-red-500">*</span>
          </label>
          <div class="border-b border-gray-300 flex items-center focus-within:border-purple-500">
            <input 
              :type="getFieldType(field)"
              :placeholder="field.placeholder" 
              :name="field.name"
              v-model="formData[field.name]"
              :required="field.required"
              :class="{ 'border-red-500': fieldErrors[field.name] }"
              class="w-full appearance-none bg-transparent border-none focus:outline-none text-[16px] leading-[24px] py-2" 
            />
            <component 
              v-if="field.icon" 
              :is="getIconComponent(field)"
              class="h-5 w-5 ml-2 text-gray-400" 
            />
            <button 
              v-if="field.type === 'password'"
              type="button" 
              @click="togglePasswordVisibility(field.name)"
              class="ml-2 text-gray-400 hover:text-gray-600"
            >
              <EyeIcon v-if="!showPasswords[field.name]" class="h-5 w-5" />
              <EyeOffIcon v-else class="h-5 w-5" />
            </button>
          </div>
          <span v-if="fieldErrors[field.name]" class="text-red-500 text-xs mt-1">
            {{ fieldErrors[field.name] }}
          </span>
          
          <!-- Password Strength Indicator -->
          <div v-if="field.name === 'password' && formData.password" class="mt-2">
            <div class="flex items-center space-x-2">
              <div class="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  :class="[
                    'h-2 rounded-full transition-all duration-300',
                    passwordStrength.color
                  ]"
                  :style="{ width: passwordStrength.width }"
                ></div>
              </div>
              <span :class="['text-xs font-medium', passwordStrength.textColor]">
                {{ passwordStrength.label }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Other Fields -->
      <div v-for="(field, index) in fields.slice(2)" :key="index" class="flex flex-col gap-1 mb-6">
        <label class="text-sm font-medium text-gray-700">
          {{ field.label }}
          <span v-if="field.required" class="text-red-500">*</span>
        </label>
        <div class="border-b border-gray-300 flex items-center focus-within:border-purple-500">
          <input 
            :type="getFieldType(field)"
            :placeholder="field.placeholder" 
            :name="field.name"
            v-model="formData[field.name]"
            :required="field.required"
            :class="{ 'border-red-500': fieldErrors[field.name] }"
            class="w-full appearance-none bg-transparent border-none focus:outline-none text-[16px] leading-[24px] py-2" 
          />
          <component 
            v-if="field.icon" 
            :is="getIconComponent(field)"
            class="h-5 w-5 ml-2 text-gray-400" 
          />
          <button 
            v-if="field.type === 'password'"
            type="button" 
            @click="togglePasswordVisibility(field.name)"
            class="ml-2 text-gray-400 hover:text-gray-600"
          >
            <EyeIcon v-if="!showPasswords[field.name]" class="h-5 w-5" />
            <EyeOffIcon v-else class="h-5 w-5" />
          </button>
        </div>
        <span v-if="fieldErrors[field.name]" class="text-red-500 text-xs mt-1">
          {{ fieldErrors[field.name] }}
        </span>
        
        <!-- Confirm Password Match Indicator -->
        <div v-if="field.name === 'confirmPassword' && formData.confirmPassword" class="mt-1">
          <div v-if="formData.password === formData.confirmPassword" class="flex items-center text-green-600 text-xs">
            <CheckIcon class="h-4 w-4 mr-1" />
            Passwords match
          </div>
          <div v-else class="flex items-center text-red-600 text-xs">
            <XIcon class="h-4 w-4 mr-1" />
            Passwords don't match
          </div>
        </div>
      </div>

      <!-- Terms and Conditions -->
      <div class="flex items-start mb-6">
        <input 
          type="checkbox" 
          id="terms"
          v-model="acceptTerms"
          class="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded mt-1"
        />
        <label for="terms" class="ml-2 text-sm text-gray-600">
          I agree to the 
          <a href="#" class="text-purple-600 hover:text-purple-500 underline">Terms of Service</a>
          and 
          <a href="#" class="text-purple-600 hover:text-purple-500 underline">Privacy Policy</a>
        </label>
      </div>
      
      <div class="flex justify-end items-center">
        <button
          type="submit"
          :disabled="loading || !isFormValid"
          class="bg-purple-600 text-white px-8 py-2 text-[18px] leading-[22px] rounded-[3px] hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          <span v-if="loading" class="mr-2">
            <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </span>
          {{ loading ? 'Processing...' : buttonText }}
        </button>
      </div>
    </form>
  </div>
</template>

<script>
export default {
  name: 'SignUpStep',
  props: {
    fields: { type: Array, required: true },
    buttonText: { type: String, required: true },
    loading: { type: Boolean, default: false },
    error: { type: String, default: null }
  },
  data() {
    return {
      formData: {},
      fieldErrors: {},
      showPasswords: {},
      acceptTerms: false
    };
  },
  computed: {
    isFormValid() {
      const hasRequiredFields = this.fields
        .filter(field => field.required)
        .every(field => this.formData[field.name]);
      
      const hasNoErrors = Object.keys(this.fieldErrors).length === 0;
      const passwordsMatch = this.formData.password === this.formData.confirmPassword;
      
      return hasRequiredFields && hasNoErrors && passwordsMatch && this.acceptTerms;
    },
    
    passwordStrength() {
      const password = this.formData.password || '';
      let score = 0;
      
      if (password.length >= 8) score++;
      if (/[a-z]/.test(password)) score++;
      if (/[A-Z]/.test(password)) score++;
      if (/\d/.test(password)) score++;
      if (/[^a-zA-Z\d]/.test(password)) score++;
      
      const levels = [
        { label: 'Very Weak', color: 'bg-red-500', textColor: 'text-red-600', width: '20%' },
        { label: 'Weak', color: 'bg-orange-500', textColor: 'text-orange-600', width: '40%' },
        { label: 'Fair', color: 'bg-yellow-500', textColor: 'text-yellow-600', width: '60%' },
        { label: 'Strong', color: 'bg-blue-500', textColor: 'text-blue-600', width: '80%' },
        { label: 'Very Strong', color: 'bg-green-500', textColor: 'text-green-600', width: '100%' }
      ];
      
      return levels[Math.max(0, score - 1)] || levels[0];
    }
  },
  methods: {
    handleSubmit() {
      this.fieldErrors = {};
      
      if (!this.validateForm()) {
        return;
      }
      
      this.$emit('next-step', this.formData);
    },
    
    validateForm() {
      let isValid = true;
      
      this.fields.forEach(field => {
        const value = this.formData[field.name];
        
        if (field.required && (!value || value.toString().trim() === '')) {
          this.fieldErrors[field.name] = `${field.label} is required`;
          isValid = false;
          return;
        }
        
        if (field.validation) {
          const validation = field.validation;
          
          if (validation.email && !this.isValidEmail(value)) {
            this.fieldErrors[field.name] = 'Please enter a valid email address';
            isValid = false;
          }
          
          if (validation.minLength && value && value.length < validation.minLength) {
            this.fieldErrors[field.name] = `${field.label} must be at least ${validation.minLength} characters`;
            isValid = false;
          }
          
          if (validation.pattern && value && !validation.pattern.test(value)) {
            this.fieldErrors[field.name] = this.getPatternErrorMessage(field);
            isValid = false;
          }
          
          if (validation.matchField) {
            const matchFieldValue = this.formData[validation.matchField];
            if (value !== matchFieldValue) {
              this.fieldErrors[field.name] = 'Passwords do not match';
              isValid = false;
            }
          }
        }
      });
      
      return isValid;
    },
    
    getPatternErrorMessage(field) {
      if (field.name === 'password') {
        return 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
      }
      return `Please enter a valid ${field.label.toLowerCase()}`;
    },
    
    isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    },
    
    getFieldType(field) {
      if (field.type === 'password' && this.showPasswords[field.name]) {
        return 'text';
      }
      return field.type;
    },
    
    togglePasswordVisibility(fieldName) {
      this.showPasswords[fieldName] = !this.showPasswords[fieldName];
    },
    
    getIconComponent(field) {
      // This would return the appropriate icon component based on field.icon
      // You'd need to import and register the icon components
      return 'div'; // Placeholder
    }
  },
  
  watch: {
    // Clear field errors when user starts typing
    formData: {
      handler(newData) {
        Object.keys(newData).forEach(key => {
          if (this.fieldErrors[key] && newData[key]) {
            delete this.fieldErrors[key];
          }
        });
      },
      deep: true
    }
  }
};
</script>