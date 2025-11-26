<script setup>
import { computed, onMounted, watch, ref } from "vue";
import { useRoute } from "vue-router";
import { useUsersStore } from "../stores/users";

const props = defineProps({
  id: {
    type: [String, Number],
    required: true,
  },
});

const usersStore = useUsersStore();
const route = useRoute();
const localError = ref(null);

const user = computed(() => usersStore.getUserById(props.id));

async function loadUser(targetId) {
  localError.value = null;
  try {
    await usersStore.ensureUser(targetId);
  } catch (err) {
    localError.value = err.message || "Не удалось загрузить пользователя";
  }
}

onMounted(() => {
  loadUser(props.id);
});

watch(
  () => route.params.id,
  (nextId) => {
    if (nextId && nextId !== props.id) {
      loadUser(nextId);
    }
  }
);
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <p class="page__subtitle">
          <RouterLink to="/">← Все пользователи</RouterLink>
        </p>
        <h1>Карточка пользователя</h1>
      </div>
    </header>

    <div v-if="usersStore.loading" class="state">
      <p>Загрузка...</p>
    </div>
    <div v-else-if="localError" class="state state--error">
      <p>{{ localError }}</p>
      <button type="button" @click="loadUser(route.params.id)">Повторить</button>
    </div>
    <div v-else-if="user" class="detail">
      <section>
        <h2>Основное</h2>
        <ul>
          <li><strong>Имя:</strong> {{ user.name }}</li>
          <li><strong>Юзернейм:</strong> {{ user.username }}</li>
          <li>
            <strong>Email:</strong> <a :href="`mailto:${user.email}`">{{ user.email }}</a>
          </li>
          <li>
            <strong>Телефон:</strong> <a :href="`tel:${user.phone}`">{{ user.phone }}</a>
          </li>
          <li>
            <strong>Веб-сайт:</strong> <a :href="`https://${user.website}`" target="_blank">{{ user.website }}</a>
          </li>
        </ul>
      </section>

      <section>
        <h2>Адрес</h2>
        <ul>
          <li><strong>Город:</strong> {{ user.address?.city }}</li>
          <li><strong>Улица:</strong> {{ user.address?.street }}</li>
          <li><strong>Дом:</strong> {{ user.address?.suite }}</li>
          <li><strong>Индекс:</strong> {{ user.address?.zipcode }}</li>
        </ul>
      </section>

      <section>
        <h2>Компания</h2>
        <ul>
          <li><strong>Название:</strong> {{ user.company?.name }}</li>
          <li><strong>Слоган:</strong> {{ user.company?.catchPhrase }}</li>
          <li><strong>Сфера:</strong> {{ user.company?.bs }}</li>
        </ul>
      </section>
    </div>
    <div v-else class="state">
      <p>Пользователь не найден</p>
    </div>
  </section>
</template>
