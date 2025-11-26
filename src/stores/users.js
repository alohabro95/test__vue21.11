import { defineStore } from "pinia";

const API_URL = "https://jsonplaceholder.typicode.com/users";

export const useUsersStore = defineStore("users", {
  state: () => ({
    users: [],
    loading: false,
    error: null,
    lastFetched: null,
  }),
  getters: {
    hasUsers: (state) => state.users.length > 0,
    getUserById: (state) => (id) => state.users.find((user) => String(user.id) === String(id)),
    availableCities: (state) => {
      const cities = state.users.map((user) => user.address?.city).filter(Boolean);
      return [...new Set(cities)].sort((a, b) => a.localeCompare(b));
    },
  },
  actions: {
    async fetchUsers(force = false) {
      if (this.loading) return;
      if (this.hasUsers && !force) return;
      this.loading = true;
      this.error = null;
      try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Не удалось получить пользователей");
        const data = await response.json();
        this.users = data;
        this.lastFetched = new Date();
      } catch (err) {
        this.error = err.message || "Неизвестная ошибка";
      } finally {
        this.loading = false;
      }
    },
    async ensureUser(id) {
      const existing = this.getUserById(id);
      if (existing) return existing;
      try {
        this.loading = true;
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error("Пользователь не найден");
        const data = await response.json();
        this.users = [...this.users.filter((user) => user.id !== data.id), data];
        return data;
      } catch (err) {
        this.error = err.message || "Неизвестная ошибка";
        throw err;
      } finally {
        this.loading = false;
      }
    },
  },
});
