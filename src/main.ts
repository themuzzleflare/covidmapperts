// Copyright © 2021-2022 Paul Tavitian

import { createApp } from 'vue';
import VueGtag from 'vue-gtag-next';
import App from './App.vue';
import './registerServiceWorker';
import router from './router';

createApp(App)
  .use(router)
  .use(VueGtag, { property: { id: 'UA-122946443-41' } })
  .mount('#app');
