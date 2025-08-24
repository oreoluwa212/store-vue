<template>
  <AuthLayout>
    <div class="text-navy flex flex-col justify-start gap-4">
      <div v-if="currentStep !== 3" class="mb-6">
        <div class="text-[34px] leading-[46px]">
          {{ currentStep === 1 ? 'Create your free account' : 'Complete your profile' }}
        </div>
        <div class="text-[18px] mt-2 leading-[18px]">
          Already registered? 
          <button @click="switchToLogin" class="text-green cursor-pointer hover:underline">
            Sign in
          </button>
        </div>
      </div>

      <!-- Login Form -->
      <div v-if="showLogin">
        <LoginForm @switch-to-register="showLogin = false" />
      </div>

      <!-- Registration Steps -->
      <div v-else>
        <SignUpStep 
          v-if="currentStep === 1" 
          :fields="stepOneFields" 
          :buttonText="buttonText.stepOne"
          :loading="loading"
          :error="error"
          @next-step="handleStepOne"
        />

        <SignUpStepTwo 
          v-else-if="currentStep === 2" 
          :fields="stepTwoFields" 
          :buttonText="buttonText.stepTwo"
          :loading="loading"
          :error="error"
          @next-step="handleStepTwo"
          @prev-step="goToStep(1)"
        />

        <SignUpStepThree 
          v-else-if="currentStep === 3" 
          :user="registeredUser"
          @go-dashboard="goToDashboard" 
        />
      </div>
    </div>
  </AuthLayout>
</template>

<script>
import { mapActions, mapState } from 'vuex';
import AuthLayout from '@/layouts/AuthLayout.vue';
import SignUpStep from '@/components/auth/SignUpStep.vue';
import SignUpStepTwo from '@/components/auth/SignUpStepTwo.vue';
import SignUpStepThree from '@/components/auth/SignUpStepThree.vue';
import LoginForm from '@/components/auth/LoginForm.vue';

export default {
  name: 'AuthPage',
  components: { 
    AuthLayout, 
    SignUpStep, 
    SignUpStepTwo, 
    SignUpStepThree,
    LoginForm 
  },
  data() {
    return {
      currentStep: 1,
      showLogin: false,
      registeredUser: null,
      stepOneData: {},
      stepTwoData: {},
      stepOneFields: [
        { 
          label: "First Name", 
          type: "text", 
          placeholder: "Joshua", 
          name: "firstName", 
          icon: "user",
          required: true,
          validation: {
            required: true,
            minLength: 2
          }
        },
        { 
          label: "Last Name", 
          type: "text", 
          placeholder: "Bakare", 
          name: "lastName", 
          icon: "user",
          required: true,
          validation: {
            required: true,
            minLength: 2
          }
        },
        { 
          label: "Email", 
          type: "email", 
          placeholder: "josh.bakery@gmail.com", 
          name: "email", 
          icon: "at",
          required: true,
          validation: {
            required: true,
            email: true
          }
        },
        { 
          label: "Password", 
          type: "password", 
          placeholder: "*************", 
          name: "password", 
          icon: "eye-on",
          required: true,
          validation: {
            required: true,
            minLength: 8,
            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/
          }
        },
        { 
          label: "Confirm Password", 
          type: "password", 
          placeholder: "*************", 
          name: "confirmPassword", 
          icon: "eye-on",
          required: true,
          validation: {
            required: true,
            matchField: 'password'
          }
        },
      ],
      stepTwoFields: [
        { 
          label: "Business Name", 
          type: "text", 
          placeholder: "Enter your business name", 
          name: "businessName", 
          icon: "office",
          required: false
        },
        { 
          label: "Business Address", 
          type: "text", 
          placeholder: "Enter your address", 
          name: "businessAddress", 
          icon: "map-pin",
          required: false
        },
        { 
          label: "Phone Number", 
          type: "tel", 
          placeholder: "Enter your phone number", 
          name: "phone", 
          icon: "phone",
          required: true,
          validation: {
            required: true,
            pattern: /^[\+]?[1-9][\d]{0,15}$/
          }
        },
      ],
      buttonText: {
        stepOne: "Continue",
        stepTwo: "Create Account",
      },
    };
  },
  computed: {
    ...mapState(['loading', 'error'])
  },
  methods: {
    ...mapActions(['register']),
    
    goToStep(step) {
      this.currentStep = step;
    },
    
    switchToLogin() {
      this.showLogin = !this.showLogin;
    },
    
    async handleStepOne(formData) {
      // Validate step one data
      const validationErrors = this.validateStepOne(formData);
      if (validationErrors.length > 0) {
        this.$store.commit('setError', validationErrors.join(', '));
        return;
      }
      
      this.stepOneData = formData;
      this.goToStep(2);
    },
    
    async handleStepTwo(formData) {
      // Validate step two data
      const validationErrors = this.validateStepTwo(formData);
      if (validationErrors.length > 0) {
        this.$store.commit('setError', validationErrors.join(', '));
        return;
      }
      
      this.stepTwoData = formData;
      
      // Combine all registration data
      const registrationData = {
        ...this.stepOneData,
        ...this.stepTwoData
      };
      
      try {
        const response = await this.register(registrationData);
        this.registeredUser = response.user;
        this.goToStep(3);
      } catch (error) {
        console.error('Registration failed:', error);
      }
    },
    
    validateStepOne(data) {
      const errors = [];
      
      if (!data.firstName || data.firstName.length < 2) {
        errors.push('First name must be at least 2 characters');
      }
      
      if (!data.lastName || data.lastName.length < 2) {
        errors.push('Last name must be at least 2 characters');
      }
      
      if (!data.email || !this.isValidEmail(data.email)) {
        errors.push('Please enter a valid email address');
      }
      
      if (!data.password || data.password.length < 8) {
        errors.push('Password must be at least 8 characters');
      }
      
      if (!this.isStrongPassword(data.password)) {
        errors.push('Password must contain at least one uppercase letter, one lowercase letter, and one number');
      }
      
      if (data.password !== data.confirmPassword) {
        errors.push('Passwords do not match');
      }
      
      return errors;
    },
    
    validateStepTwo(data) {
      const errors = [];
      
      if (!data.phone || !this.isValidPhone(data.phone)) {
        errors.push('Please enter a valid phone number');
      }
      
      return errors;
    },
    
    isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    },
    
    isStrongPassword(password) {
      const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
      return strongRegex.test(password);
    },
    
    isValidPhone(phone) {
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      return phoneRegex.test(phone.replace(/\s/g, ''));
    },
    
    goToDashboard() {
      this.$router.push('/');
    }
  }
};
</script>