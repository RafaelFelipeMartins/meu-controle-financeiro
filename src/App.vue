<template>
  <div id="app">
    <HomeView />
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import HomeView from './views/HomeView.vue';

@Component({
  components: { HomeView }
})
export default class App extends Vue {}
</script>