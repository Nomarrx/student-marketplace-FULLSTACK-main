<template>
  <div>
    <section class="hero-section d-flex align-items-center text-center text-white">
      <div class="container hero-content">
        <h1 class="display-3 fw-bold mb-3">Student Marketplace</h1>
        <p class="lead mb-4 fs-4">
          Buy and sell safely within the Saskatchewan Polytechnic community
        </p>
        <div class="d-flex justify-content-center gap-3">
          <router-link
            to="/browse"
            class="btn btn-light btn-lg px-5 fw-bold"
          >
            Browse Listings
          </router-link>
          
          <button
            @click="handlePostItem"
            class="btn btn-dark btn-lg px-5 fw-bold"
          >
            Post an Item
          </button>
        </div>
      </div>
      <div class="overlay"></div>
    </section>

    <section class="py-5 bg-white">
      <div class="container">
        <h2 class="text-center mb-5 fw-bold display-6">Shop by Category</h2>
        <div class="row g-4">
          <div v-for="category in categories" :key="category.id" class="col-md-3">
            <div class="card h-100 border-0 shadow-sm category-card">
              <div class="img-wrapper">
                <img :src="category.image" :alt="category.title" class="card-img-top">
              </div>
              <div class="card-body d-flex flex-column">
                <p class="text-muted mb-1">{{ category.label }}</p>
                <h4 class="card-title fw-bold">{{ category.title }}</h4>
                <p class="card-text text-muted small mb-3">{{ category.description }}</p>
                <router-link
                  :to="`/browse?category=${category.slug}`"
                  class="mt-auto text-decoration-none fw-bold text-dark stretched-link"
                >
                  {{ category.link }} <i class="bi bi-arrow-right"></i>
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-5 bg-light">
      <div class="container">
        <h2 class="text-center mb-5 fw-bold display-6">How it Works</h2>
        <div class="row g-4">
          <div v-for="step in steps" :key="step.number" class="col-md-3">
            <div class="card h-100 border-0 shadow-sm step-card overflow-hidden">
              <div class="card-body pb-0">
                <p class="text-secondary fw-bold mb-1">{{ step.label }}</p>
                <h4 class="card-title fw-bold mb-2">{{ step.title }}</h4>
                <p class="card-text text-muted">{{ step.description }}</p>
              </div>
              <div class="step-img-wrapper mt-3">
                <img :src="step.image" :alt="step.title" class="w-100 h-100 object-fit-cover">
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth'; // Import Auth

const router = useRouter();
const { isAuthenticated } = useAuth(); // Get auth status

// FIX: Handler to check auth before routing
const handlePostItem = () => {
  if (isAuthenticated.value) {
    router.push('/create-listing');
  } else {
    // Optional: You could save where they wanted to go
    // localStorage.setItem('redirectAfterLogin', '/create-listing');
    router.push('/login');
  }
};

const categories = ref([
  {
    id: 1,
    label: 'Textbooks and More',
    title: 'Textbooks',
    description: 'Find the right items for your campus life',
    link: 'View',
    slug: 'textbooks',
    image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 2,
    label: 'Tech for Students',
    title: 'Electronics',
    description: 'Discover affordable gadgets and tools',
    link: 'Explore',
    slug: 'electronics',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 3,
    label: 'Dorm Essentials',
    title: 'Furniture',
    description: 'Comfortable living starts here',
    link: 'Browse',
    slug: 'furniture',
    image: 'https://images.unsplash.com/photo-1505691723518-36a5ac3be353?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 4,
    label: 'Campus Fashion',
    title: 'Clothing',
    description: 'Style meets student budget',
    link: 'Shop',
    slug: 'clothing',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80'
  }
]);

const steps = ref([
  {
    number: 1,
    label: 'Step 1',
    title: 'Create Account',
    description: 'Sign up with your SaskPolytech email',
    image: 'https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=800&q=80'
  },
  {
    number: 2,
    label: 'Step 2',
    title: 'List Items',
    description: 'Post what you want to sell',
    image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80'
  },
  {
    number: 3,
    label: 'Step 3',
    title: 'Connect',
    description: 'Message interested buyers',
    image: 'https://images.unsplash.com/photo-1581091012184-5c2af7f92f30?auto=format&fit=crop&w=800&q=80'
  },
  {
    number: 4,
    label: 'Step 4',
    title: 'Meet Safely',
    description: 'Use campus meetup locations',
    image: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=800&q=80'
  }
]);
</script>

<style scoped>
/* Hero Section */
.hero-section {
  position: relative;
  background: url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=80') center/cover no-repeat;
  height: 500px;
}

.overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5); 
  z-index: 1;
}

.hero-content {
  position: relative;
  z-index: 2;
}

/* Category Cards */
.category-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  overflow: hidden;
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
}

.img-wrapper {
  height: 200px;
  overflow: hidden;
}

.img-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.category-card:hover .img-wrapper img {
  transform: scale(1.05);
}

/* Step Cards */
.step-card {
  border-radius: 12px;
}

.step-img-wrapper {
  height: 180px;
  overflow: hidden;
}

.step-img-wrapper img {
  object-fit: cover;
  border-bottom-left-radius: 12px;
  border-bottom-right-radius: 12px;
}
</style>