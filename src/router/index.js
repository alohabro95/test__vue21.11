import { createRouter, createWebHistory } from "vue-router";

const UserListView = () => import("../views/UserListView.vue");
const UserDetailView = () => import("../views/UserDetailView.vue");

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "users",
      component: UserListView,
    },
    {
      path: "/users/:id",
      name: "user-detail",
      component: UserDetailView,
      props: true,
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/",
    },
  ],
});
