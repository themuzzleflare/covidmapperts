<!-- Copyright © 2021-2022 Paul Tavitian -->

<template>
  <Home/>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

import Home from '@/views/Home.vue';

export default defineComponent({
  name: 'App',
  components: { Home },
});
</script>

<style lang="scss">
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
</style>
