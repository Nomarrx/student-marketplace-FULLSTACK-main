<template>
  <div>
    <!-- Hero Section -->
    <section
      style="
        background: url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=80')
        center/cover no-repeat;
        padding: 120px 20px;
        color: white;
      "
    >
      <div class="container text-center">
        <h1 style="font-size: 56px; font-weight: bold; margin-bottom: 15px">
          Student Marketplace
        </h1>
        <p style="font-size: 20px; margin-bottom: 35px">
          Buy and sell safely within the Saskatchewan Polytechnic community
        </p>
        <div class="d-flex justify-content-center gap-3">
          <router-link
            to="/browse"
            class="btn btn-lg"
            style="
              background-color: white;
              color: black;
              border: 1px solid black;
              padding: 12px 40px;
            "
          >
            Browse Listings
          </router-link>

          <router-link
            to="/create-listing"
            class="btn btn-lg"
            style="background-color: #333; color: white; padding: 12px 40px"
          >
            Post an Item
          </router-link>
        </div>
      </div>
    </section>

    <!-- Shop by Category -->
    <section class="py-5" style="background-color: white">
      <div class="container">
        <h2 class="text-center mb-5" style="font-size: 32px; font-weight: bold">
          Shop by Category
        </h2>

        <div class="row g-4">
          <div v-for="category in categories" :key="category.id" class="col-md-3">
            <div
              class="card"
              style="
                width: 100%;
                height: 399px;
                border: 1px solid black;
                border-radius: 0;
                box-shadow: 0px 4px 4px rgba(0, 0, 0, 0.25);
              "
            >
              <img
                :src="category.image"
                alt=""
                style="height: 183px; width: 100%; object-fit: cover"
              />

              <div style="padding: 25px; height: 216px">
                <p style="font-size: 20px; margin-bottom: 10px">{{ category.label }}</p>
                <h3 style="font-size: 24px; font-weight: 600; margin-bottom: 15px">
                  {{ category.title }}
                </h3>
                <p style="font-size: 16px; color: #666; margin-bottom: 20px">
                  {{ category.description }}
                </p>
                <router-link
                  :to="`/browse?category=${category.slug}`"
                  style="font-size: 16px; color: black; text-decoration: none"
                >
                  {{ category.link }} →
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works -->
    <section class="py-5" style="background-color: #f5f5f5">
      <div class="container">
        <h2 class="text-center mb-5" style="font-size: 32px; font-weight: bold">
          How it Works
        </h2>

        <div class="row g-4">
          <div v-for="step in steps" :key="step.number" class="col-md-3">
            <div
              class="card"
              style="
                width: 100%;
                height: 358px;
                border: 1px solid black;
                border-radius: 0;
                box-shadow: 0px 4px 4px rgba(0, 0, 0, 0.25);
                position: relative;
              "
            >
              <div style="padding: 25px; height: 175px">
                <p style="font-size: 16px; color: #888; margin-bottom: 10px">
                  {{ step.label }}
                </p>
                <h3 style="font-size: 24px; font-weight: 600; margin-bottom: 15px">
                  {{ step.title }}
                </h3>
                <p style="font-size: 16px; color: #666">{{ step.description }}</p>
              </div>

              <img
                :src="step.image"
                alt=""
                style="
                  height: 183px;
                  width: 100%;
                  object-fit: cover;
                  position: absolute;
                  bottom: 0;
                "
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const categories = ref([
  {
    id: 1,
    label: 'Textbooks and More',
    title: 'Textbooks',
    description: 'Find the right items for your campus life',
    link: 'View',
    slug: 'textbooks',
    image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 2,
    label: 'Tech for Students',
    title: 'Electronics',
    description: 'Discover affordable gadgets and tools',
    link: 'Explore',
    slug: 'electronics',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 3,
    label: 'Dorm Essentials',
    title: 'Furniture',
    description: 'Comfortable living starts here',
    link: 'Browse',
    slug: 'furniture',
    image: 'https://images.unsplash.com/photo-1505691723518-36a5ac3be353?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 4,
    label: 'Campus Fashion',
    title: 'Clothing',
    description: 'Style meets student budget',
    link: 'Shop',
    slug: 'clothing',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80'
  }
]);

const steps = ref([
  {
    number: 1,
    label: 'Step 1',
    title: 'Create Account',
    description: 'Sign up with your SaskPolytech email',
    image: 'https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=1200&q=80'
  },
  {
    number: 2,
    label: 'Step 2',
    title: 'List Items',
    description: 'Post what you want to sell',
    image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=1200&q=80'
  },
  {
    number: 3,
    label: 'Step 3',
    title: 'Connect',
    description: 'Message interested buyers',
    image: 'https://images.unsplash.com/photo-1581091012184-5c2af7f92f30?auto=format&fit=crop&w=1200&q=80'
  },
  {
    number: 4,
    label: 'Step 4',
    title: 'Meet Safely',
    description: 'Use campus meetup locations',
    image: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=80'
  }
]);
</script>
