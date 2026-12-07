import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "home",
    component: () => import("../pages/HomeView.vue")
  },
  {
    path: "/:project",
    name: "book",
    component: () => import("../pages/BookView.vue"),
    props: true
  },
  {
    path: "/:project/:volume(\\d+)/:chapter(\\d+)",
    name: "chapter",
    component: () => import("../pages/ChapterView.vue"),
    props: true
  },
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("../pages/NotFound.vue")
  }
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, saved) {
    return saved ?? { top: 0 };
  }
});
