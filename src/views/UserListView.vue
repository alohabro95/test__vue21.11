<script setup>
import { computed, onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useUsersStore } from "../stores/users";

const usersStore = useUsersStore();
const { users, loading, error, availableCities } = storeToRefs(usersStore);

const searchQuery = ref("");
const cityFilter = ref("");

const filteredUsers = computed(() => {
  const normalizedSearch = searchQuery.value.trim().toLowerCase();
  return users.value.filter((user) => {
    const matchesSearch = !normalizedSearch || user.name.toLowerCase().includes(normalizedSearch) || user.username.toLowerCase().includes(normalizedSearch) || user.email.toLowerCase().includes(normalizedSearch);
    const matchesCity = !cityFilter.value || user.address?.city === cityFilter.value;
    return matchesSearch && matchesCity;
  });
});

function resetFilters() {
  searchQuery.value = "";
  cityFilter.value = "";
}

onMounted(() => {
  usersStore.fetchUsers().catch(() => {});
});
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Пользователи</h1>
        <p class="page__subtitle">Данные с JSONPlaceholder</p>
      </div>
      <button class="ghost" type="button" @click="usersStore.fetchUsers(true)" :disabled="loading">Обновить</button>
    </header>

    <div class="filters">
      <label class="filters__group">
        <span>Поиск</span>
        <input v-model="searchQuery" type="search" placeholder="Имя, юзернейм или email" />
      </label>
      <label class="filters__group">
        <span>Город</span>
        <select v-model="cityFilter">
          <option value="">Все</option>
          <option v-for="city in availableCities" :key="city" :value="city">
            {{ city }}
          </option>
        </select>
      </label>
      <button class="ghost" type="button" @click="resetFilters" :disabled="!searchQuery && !cityFilter">Сбросить</button>
    </div>

    <div v-if="error" class="state state--error">
      <p>{{ error }}</p>
      <button type="button" @click="usersStore.fetchUsers(true)">Повторить</button>
    </div>
    <div v-else-if="loading" class="state">
      <p>Загрузка...</p>
    </div>
    <div v-else class="table-wrapper">
      <p class="table-wrapper__meta">
        Найдено пользователей: <strong>{{ filteredUsers.length }}</strong>
      </p>
      <table>
        <thead>
          <tr>
            <th>Имя</th>
            <th>Юзернейм</th>
            <th>Email</th>
            <th>Город</th>
            <th>Компания</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredUsers" :key="user.id">
            <td>
              <RouterLink :to="`/users/${user.id}`">{{ user.name }}</RouterLink>
            </td>
            <td>{{ user.username }}</td>
            <td>
              <a :href="`mailto:${user.email}`">{{ user.email }}</a>
            </td>
            <td>{{ user.address?.city }}</td>
            <td>{{ user.company?.name }}</td>
          </tr>
          <tr v-if="!filteredUsers.length">
            <td colspan="5" class="state">Нет пользователей по выбранным условиям</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
